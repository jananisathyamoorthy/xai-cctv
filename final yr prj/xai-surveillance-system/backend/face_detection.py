import cv2
import torch
from facenet_pytorch import MTCNN, InceptionResnetV1
from PIL import Image

class FaceDetector:
    def __init__(self):
        self.device = torch.device('cuda:0' if torch.cuda.is_available() else 'cpu')
        
        # MTCNN for Face Detection
        self.mtcnn = MTCNN(keep_all=True, device=self.device)
        
        # FaceNet for Face Recognition / embedding extraction
        self.resnet = InceptionResnetV1(pretrained='vggface2').eval().to(self.device)
        
        # In a complete system, we would load known embeddings from the database here
        self.known_faces = {} 

    def detect_and_recognize(self, cv2_frame):
        """
        Detects faces in an OpenCV frame using MTCNN, returns bounding boxes
        and recognition results.
        """
        # Convert OpenCV BGR to RGB for MTCNN/PIL
        rgb_frame = cv2.cvtColor(cv2_frame, cv2.COLOR_BGR2RGB)
        pil_image = Image.fromarray(rgb_frame)
        
        # Detect boxes
        boxes, probs = self.mtcnn.detect(pil_image)
        
        detections = []
        annotated_frame = cv2_frame.copy()
        
        if boxes is not None:
            # We can also get cropped faces directly to calculate embeddings
            # faces = self.mtcnn(pil_image)
            # embeddings = self.resnet(faces)
            
            for box, prob in zip(boxes, probs):
                if prob < 0.85:
                    continue
                    
                x1, y1, x2, y2 = [int(b) for b in box]
                
                # Default identity
                identity = "Unknown"
                
                # In full pipeline: Compare embedding of cropped face against DB
                
                detections.append({
                    "identity": identity,
                    "confidence": float(prob),
                    "bbox": [x1, y1, x2, y2]
                })
                
                # Draw box
                cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), (255, 0, 0), 2)
                cv2.putText(annotated_frame, f"{identity} ({prob:.2f})", 
                            (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 2)
                            
        return annotated_frame, detections
