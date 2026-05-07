import cv2
import torch
import os
import numpy as np
from facenet_pytorch import MTCNN, InceptionResnetV1
from PIL import Image

class FaceDetector:
    def __init__(self):
        self.device = torch.device('cuda:0' if torch.cuda.is_available() else 'cpu')
        
        # MTCNN for Face Detection
        self.mtcnn = MTCNN(keep_all=True, device=self.device)
        
        # FaceNet for Face Recognition / embedding extraction
        self.resnet = InceptionResnetV1(pretrained='vggface2').eval().to(self.device)
        
        self.known_faces = {}
        self._load_known_faces()

    def _load_known_faces(self):
        dataset_path = r"c:\Users\HP\Desktop\xai cctv\face\dataset"
        cache_path = r"c:\Users\HP\Desktop\xai cctv\face\dataset_embeddings_cache.npz"
        
        # Load from cache if it exists to save startup time
        if os.path.exists(cache_path):
            print("Loading known faces from cache...")
            try:
                data = np.load(cache_path)
                for name in data.files:
                    self.known_faces[name] = data[name]
                print(f"Successfully loaded {len(self.known_faces)} identities from cache.")
                return
            except Exception as e:
                print(f"Failed to load cache: {e}. Rebuilding...")

        if not os.path.exists(dataset_path):
            print(f"Dataset path {dataset_path} not found.")
            return
            
        print("Calculating known face embeddings (this might take a minute but will be cached)...")
        for person_name in os.listdir(dataset_path):
            person_dir = os.path.join(dataset_path, person_name)
            if not os.path.isdir(person_dir):
                continue
                
            embeddings = []
            for img_name in os.listdir(person_dir):
                img_path = os.path.join(person_dir, img_name)
                try:
                    img = Image.open(img_path).convert('RGB')
                    face = self.mtcnn(img)
                    if face is not None:
                        if face.ndim == 4:
                            face = face[0]
                        face = face.unsqueeze(0).to(self.device)
                        emb = self.resnet(face).detach().cpu().numpy()[0]
                        embeddings.append(emb)
                except Exception as e:
                    print(f"Error loading {img_path}: {e}")
            
            if embeddings:
                self.known_faces[person_name] = np.mean(embeddings, axis=0)
                print(f"Computed embeddings for {person_name} ({len(embeddings)} images)")
        
        # Save to cache
        if self.known_faces:
            try:
                np.savez(cache_path, **self.known_faces)
                print(f"Saved embeddings to cache: {cache_path}")
            except Exception as e:
                print(f"Failed to save cache: {e}")
        print("Finished loading known faces.")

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
            # Get cropped faces for embedding extraction without re-running detection
            faces = self.mtcnn.extract(pil_image, boxes, save_path=None)
            embeddings = None
            if faces is not None:
                embeddings = self.resnet(faces.to(self.device)).detach().cpu().numpy()
            
            for i, (box, prob) in enumerate(zip(boxes, probs)):
                if prob < 0.85:
                    continue
                    
                x1, y1, x2, y2 = [int(b) for b in box]
                
                # Default identity
                identity = "Unknown"
                
                # Compare embedding against known faces
                if embeddings is not None and i < len(embeddings):
                    emb = embeddings[i]
                    min_dist = float('inf')
                    best_match = "Unknown"
                    
                    for name, known_emb in self.known_faces.items():
                        dist = np.linalg.norm(emb - known_emb)
                        if dist < min_dist:
                            min_dist = dist
                            best_match = name
                    
                    # Euclidean distance threshold (1.0 is typical for facenet-pytorch)
                    if min_dist < 1.0:
                        identity = best_match
                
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
