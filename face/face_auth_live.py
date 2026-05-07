import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

import cv2
import numpy as np
import time
import threading
from mtcnn import MTCNN
from keras_facenet import FaceNet
from scipy.spatial.distance import cosine
from flask import Flask, render_template, Response, jsonify
from flask_cors import CORS

# -----------------------
# Initialize Flask App
# -----------------------
app = Flask(__name__)
CORS(app)

# -----------------------
# Global State
# -----------------------
auth_state = {
    "authenticated": False,
    "user": "Unknown",
    "looking": False,
    "unauthorized": False,
    "last_seen": 0,
    "camera_released": False
}
state_lock = threading.Lock()

# -----------------------
# Initialize Models
# -----------------------
print("Loading AI models... components may take a few seconds.")
detector = MTCNN()
embedder = FaceNet()

# -----------------------
# Load Stored Embeddings
# -----------------------
try:
    data = np.load("embeddings/face_embeddings.npz", allow_pickle=True)
    known_embeddings = data["embeddings"]
    known_names = data["names"]
    print(f"Loaded {len(known_names)} known face embeddings.")
except Exception as e:
    print(f"Error loading embeddings: {e}")
    known_embeddings = []
    known_names = []

# -----------------------
# Settings
# -----------------------
THRESHOLD = 0.4
MIN_FACE_SIZE = 80
CONFIDENCE_THRESHOLD = 0.90

# -----------------------
# Background Processing Thread
# -----------------------
class BackgroundCamera:
    def __init__(self):
        self.video = cv2.VideoCapture(0, cv2.CAP_DSHOW)
        if not self.video.isOpened():
            print("❌ Could not open webcam")
        
        self.output_frame = None
        self.stopped = False
        self.t = threading.Thread(target=self._update, args=())
        self.t.daemon = True
        self.t.start()

    def _update(self):
        while not self.stopped:
            if self.video is None or not self.video.isOpened():
                time.sleep(1)
                continue

            success, frame = self.video.read()
            if not success:
                continue

            frame = cv2.resize(frame, (640, 480))
            display_frame = frame.copy()
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

            with state_lock:
                auth_state["looking"] = False
                auth_state["unauthorized"] = False

            # Detect faces
            try:
                faces = detector.detect_faces(rgb)
            except Exception as e:
                faces = []

            if faces:
                with state_lock:
                    auth_state["looking"] = True
                
                for face in faces:
                    if face.get('confidence', 0) < CONFIDENCE_THRESHOLD:
                        continue

                    x, y, w, h = face['box']
                    x, y, w, h = max(0, x), max(0, y), max(0, w), max(0, h)
                    x2, y2 = min(x + w, rgb.shape[1]), min(y + h, rgb.shape[0])

                    if (x2 - x) < MIN_FACE_SIZE or (y2 - y) < MIN_FACE_SIZE:
                        continue

                    face_img = rgb[y:y2, x:x2]
                    if face_img.size == 0: continue
                    
                    face_img = cv2.resize(face_img, (160, 160))
                    
                    try:
                        emb = embedder.embeddings([face_img])[0]
                        distances = np.array([cosine(emb, e) for e in known_embeddings])
                        min_dist = distances.min()

                        if min_dist < THRESHOLD:
                            name = known_names[distances.argmin()]
                            with state_lock:
                                auth_state["authenticated"] = True
                                auth_state["user"] = name
                                auth_state["unauthorized"] = False
                                auth_state["last_seen"] = time.time()
                            
                            color = (0, 255, 0)
                            label = f"VERIFIED: {name}"
                        else:
                            with state_lock:
                                auth_state["unauthorized"] = True
                            color = (0, 0, 255)
                            label = "UNAUTHORIZED"
                    except:
                        color = (255, 255, 255)
                        label = "Processing..."

                    cv2.rectangle(display_frame, (x, y), (x2, y2), color, 2)
                    cv2.putText(display_frame, label, (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

            with state_lock:
                if auth_state["authenticated"] and time.time() - auth_state["last_seen"] > 3:
                    # After 3 seconds of verification, auto-release camera to prevent ResourceBusy errors
                    pass # We will handle release explicitly via API for better experience

            ret, jpeg = cv2.imencode('.jpg', display_frame)
            if ret:
                self.output_frame = jpeg.tobytes()

    def stop(self):
        self.stopped = True
        if self.video and self.video.isOpened():
            self.video.release()
            self.video = None
        print("Camera hardware released.")

camera = BackgroundCamera()

def gen_frames():
    while True:
        with state_lock:
            if auth_state["camera_released"]:
                break
        if camera.output_frame is not None:
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + camera.output_frame + b'\r\n\r\n')
        time.sleep(0.05)

# -----------------------
# Routes
# -----------------------
@app.route('/')
def index():
    return render_template('login.html')

@app.route('/video_feed')
def video_feed():
    with state_lock:
        if auth_state["camera_released"]:
            return "Camera released", 404
    return Response(gen_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/auth_status')
def auth_status():
    with state_lock:
        return jsonify(auth_state)

@app.route('/release_camera', methods=['POST'])
def release_camera():
    with state_lock:
        auth_state["camera_released"] = True
    camera.stop()
    return jsonify({"status": "released"})

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)