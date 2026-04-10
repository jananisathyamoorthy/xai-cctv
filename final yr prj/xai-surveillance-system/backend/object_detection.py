import cv2
from ultralytics import YOLO

class ObjectDetector:
    def __init__(self, model_path="yolov8n.pt"):
        # Load the YOLO model (nano version for speed)
        # In a real deployed environment, we might use yolov8s or an optimized model
        self.model = YOLO(model_path)
        
        # Define what we consider "Suspicious Objects" or relevant objects
        # COCO IDs for YOLOv8:
        # 0: person, 24: backpack, 26: handbag, 27: tie, 28: suitcase, 
        # 43: knife (or relevant weapon ID if custom trained), 73: laptop
        self.target_classes = [0, 24, 26, 28, 43] 

    def detect(self, frame):
        """
        Runs YOLOv8 detection on an OpenCV frame.
        Returns the modified frame with bounding boxes and a list of detections.
        """
        # Run inference on the frame
        results = self.model(frame, classes=self.target_classes, conf=0.4, verbose=False)
        
        detections = []
        # Annotate the frame and extract labels
        annotated_frame = results[0].plot() # Draws bounding boxes
        
        for box in results[0].boxes:
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])
            class_name = self.model.names[class_id]
            coords = box.xyxy[0].tolist() # [x1, y1, x2, y2]
            
            detections.append({
                "label": class_name,
                "confidence": confidence,
                "bbox": coords
            })
            
        return annotated_frame, detections
