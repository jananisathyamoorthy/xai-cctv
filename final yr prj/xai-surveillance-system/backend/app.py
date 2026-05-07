import random
import time
import cv2
import numpy as np
import base64
import threading
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import tempfile
import os

ml_active = False
ml_error_msg = "None"
try:
    from object_detection import ObjectDetector
    from face_detection import FaceDetector
    from explainability import ExplainableAI
    from reasoning_engine import ReasoningEngine
    from alert_system import trigger_alert
    
    yolo_detector = ObjectDetector()
    face_detector = FaceDetector()
    xai_engine = ExplainableAI()
    reasoning_engine = ReasoningEngine()
    ml_active = True
except Exception as e:
    print(f"ML Modules load failed: {e}")
    yolo_detector = None
    face_detector = None
    xai_engine = None
    reasoning_engine = None
    trigger_alert = None
    ml_active = False

app = FastAPI(title="Explainable AI CCTV Surveillance System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ThreatResponse(BaseModel):
    level: str
    anomalies: int
    objects_detected: int
    message: str

@app.get("/")
def read_root():
    return {"status": "XAI Surveillance System", "ml_active": ml_active}

@app.get("/api/stats")
def get_stats():
    return {
        "active_cameras": 4,
        "threats_detected": random.randint(5, 20),
        "critical_alerts": random.randint(0, 5),
        "faces_analyzed": random.randint(1000, 2000),
    }

@app.get("/api/alerts")
def get_recent_alerts():
    return [
        {"id": 1, "type": "Unknown Person Detected", "zone": 1, "time": "2 mins ago", "level": "High"},
        {"id": 2, "type": "Suspicious Loitering", "zone": 3, "time": "15 mins ago", "level": "Medium"},
        {"id": 3, "type": "Abandoned Object", "zone": 2, "time": "45 mins ago", "level": "Low"}
    ]

# Globals for async explanation
last_explanation_time = 0
cached_explanation = "System active. No explanation available."
is_explaining = False

def fetch_explanation(detections, frame_copy, collision_data):
    global cached_explanation, is_explaining, last_explanation_time
    try:
        _, new_explanation = reasoning_engine.generate_explanation(detections, frame=frame_copy, collision_data=collision_data)
        cached_explanation = new_explanation
        last_explanation_time = time.time()
        
        # Check for alert keywords
        upper_text = new_explanation.upper()
        if "HIGH THREAT" in upper_text or "CRITICAL" in upper_text:
            if trigger_alert:
                trigger_alert("CRITICAL EMERGENCY DETECTED", new_explanation)
        elif "MEDIUM THREAT" in upper_text:
            if trigger_alert:
                trigger_alert("SECURITY WARNING", new_explanation)
                
    except Exception as e:
        print(f"Explanation thread error: {e}")
    finally:
        is_explaining = False

@app.post("/api/camera_frame")
def process_camera_frame(file: UploadFile = File(...), heatmap: str = Form("false")):
    """
    Receives a single frame (image) from the frontend, 
    runs object and face detection, optionally adds XAI heatmap, and returns the annotated frame.
    """
    contents = file.file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # Downscale the frame to massively reduce processing lag
    height, width = frame.shape[:2]
    if width > 640:
        scale = 640 / width
        frame = cv2.resize(frame, (640, int(height * scale)))

    if not ml_active:
        time.sleep(0.05)
        # return mock success if ML not loaded
        _, buffer = cv2.imencode('.jpg', frame)
        encoded_image = base64.b64encode(buffer).decode('utf-8')
        return {
            "image": f"data:image/jpeg;base64,{encoded_image}", 
            "detections": [], 
            "explanation": "Initializing AI analysis engine..."
        }

    # Run AI Models
    # 1. Object Detection (YOLO)
    annotated_frame, obj_detections = yolo_detector.detect(frame)
    
    # 2. Face Detection
    # Pass the YOLO annotated frame so boxes overlap
    final_frame, face_detections = face_detector.detect_and_recognize(annotated_frame)

    # 3. Apply Heatmap if requested
    if heatmap == "true":
        all_detections_list = obj_detections + face_detections
        final_frame = xai_engine.apply_heatmap(final_frame, all_detections_list)

    # 4. Simple Collision Detection for Accidents
    collision_data = None
    vehicles = [d for d in obj_detections if d['label'] in ['car', 'bus', 'truck', 'motorcycle', 'airplane']]
    if len(vehicles) >= 2:
        for i in range(len(vehicles)):
            for j in range(i + 1, len(vehicles)):
                b1 = vehicles[i]['bbox']
                b2 = vehicles[j]['bbox']
                # Check for overlap (simplified)
                if not (b1[2] < b2[0] or b1[0] > b2[2] or b1[3] < b2[1] or b1[1] > b2[3]):
                    collision_data = {"pair": [vehicles[i]['label'], vehicles[j]['label']], "iou": 0.5}
                    break

    # Convert annotated BGR back to base64 jpg for frontend
    _, buffer = cv2.imencode('.jpg', final_frame)
    encoded_image = base64.b64encode(buffer).decode('utf-8')

    # Combine detections for frontend consumption
    all_detections = {
        "objects": obj_detections,
        "faces": face_detections
    }

    global is_explaining, cached_explanation, last_explanation_time
    explanation_text = cached_explanation
    
    if ml_active and reasoning_engine:
        current_time = time.time()
        # Only call LLM if not currently explaining and it's been at least 2.0 seconds
        if not is_explaining and (current_time - last_explanation_time > 2.0):
            is_explaining = True
            threading.Thread(target=fetch_explanation, args=(all_detections, frame.copy(), collision_data)).start()

    return {"image": f"data:image/jpeg;base64,{encoded_image}", "detections": all_detections, "explanation": explanation_text}

@app.post("/api/upload", response_model=ThreatResponse)
async def upload_video(file: UploadFile = File(...)):
    # Save the uploaded video to a temporary file
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as temp_video:
        temp_video.write(await file.read())
        temp_video_path = temp_video.name

    try:
        cap = cv2.VideoCapture(temp_video_path)
        if not cap.isOpened():
            return {"level": "Low", "anomalies": 0, "objects_detected": 0, "message": "Failed to open video."}

        # Scan multiple frames across the video to find the most relevant one
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        
        # Check frames at 1s, 3s, 5s, and 7s (if they exist)
        frame_indices = [int(1 * fps), int(3 * fps), int(5 * fps), int(7 * fps)]
        frame_indices = [f for f in frame_indices if f < total_frames]
        
        if not frame_indices:
            frame_indices = [0]
            
        best_frame = None
        best_detections = []
        
        for idx in frame_indices:
            cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            success, candidate_frame = cap.read()
            if success and candidate_frame is not None:
                # Resize candidate for detection speed
                h, w = candidate_frame.shape[:2]
                if w > 640:
                    scale = 640 / w
                    candidate_frame = cv2.resize(candidate_frame, (640, int(h * scale)))
                
                _, detections = yolo_detector.detect(candidate_frame)
                
                # If we find a "Threat" object (airplane, gun, weapon, fire, smoke, cell phone, remote, etc.), use this frame immediately
                if any(d['label'] in ['airplane', 'gun', 'weapon', 'fire', 'smoke', 'cell phone', 'remote', 'scissors', 'baseball bat', 'bottle'] for d in detections):
                    best_frame = candidate_frame
                    best_detections = detections
                    break
                
                # Otherwise, keep the frame with the most objects
                if len(detections) >= len(best_detections):
                    best_frame = candidate_frame
                    best_detections = detections

        cap.release()
        
        if best_frame is None:
            return {"level": "Low", "anomalies": 0, "objects_detected": 0, "message": "Failed to extract valid frames."}
            
        frame = best_frame
        obj_detections = best_detections
        
        # Get explanation
        explanation_text = f"Processed {file.filename}."
        level = "Low"
        anomalies = 0

        if ml_active and reasoning_engine:
            detections_dict = {"objects": obj_detections, "faces": []}
            _, exp = reasoning_engine.generate_explanation(detections_dict, frame=frame.copy())
            explanation_text = exp

            upper_text = exp.upper()
            if "HIGH THREAT" in upper_text:
                level = "High"
                anomalies = 1
                if trigger_alert:
                    trigger_alert("CRITICAL ACCIDENT DETECTED", exp)
            elif "MEDIUM THREAT" in upper_text:
                level = "Medium"
                anomalies = 1
                if trigger_alert:
                    trigger_alert("WEAPON THREAT DETECTED", exp)
            elif "NORMAL" in upper_text:
                level = "Low"
            else:
                level = "Medium"

        return {
            "level": level,
            "anomalies": anomalies,
            "objects_detected": len(obj_detections),
            "message": explanation_text
        }
    finally:
        if os.path.exists(temp_video_path):
            os.remove(temp_video_path)

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
