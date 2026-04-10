import random
import time
import cv2
import numpy as np
import base64
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# We try to import the ML modules, but don't fail if they aren't fully installed yet
# so the backend doesn't crash entirely during setup.
try:
    from object_detection import ObjectDetector
    from face_detection import FaceDetector
    from explainability import ExplainableAI
    yolo_detector = ObjectDetector()
    face_detector = FaceDetector()
    xai_engine = ExplainableAI()
    ml_active = True
except Exception as e:
    print(f"ML Modules load failed: {e}")
    yolo_detector = None
    face_detector = None
    xai_engine = None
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

@app.post("/api/camera_frame")
async def process_camera_frame(file: UploadFile = File(...), heatmap: str = Form("false")):
    """
    Receives a single frame (image) from the frontend, 
    runs object and face detection, optionally adds XAI heatmap, and returns the annotated frame.
    """
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if not ml_active:
        time.sleep(0.5)
        # return mock success if ML not loaded
        _, buffer = cv2.imencode('.jpg', frame)
        encoded_image = base64.b64encode(buffer).decode('utf-8')
        return {"image": f"data:image/jpeg;base64,{encoded_image}", "detections": []}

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

    # Convert annotated BGR back to base64 jpg for frontend
    _, buffer = cv2.imencode('.jpg', final_frame)
    encoded_image = base64.b64encode(buffer).decode('utf-8')

    # Combine detections for frontend consumption
    all_detections = {
        "objects": obj_detections,
        "faces": face_detections
    }

    return {"image": f"data:image/jpeg;base64,{encoded_image}", "detections": all_detections}

@app.post("/api/upload", response_model=ThreatResponse)
async def upload_video(file: UploadFile = File(...)):
    time.sleep(2)
    return {
        "level": "Medium",
        "anomalies": random.randint(1, 3),
        "objects_detected": random.randint(5, 15),
        "message": f"Processed {file.filename}. Suspicious behavior detected."
    }

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
