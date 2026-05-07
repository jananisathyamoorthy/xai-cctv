import cv2
import numpy as np

class ExplainableAI:
    def __init__(self):
        pass

    def apply_heatmap(self, frame, detections):
        """
        Applies a mock Grad-CAM style heatmap to regions where objects/anomalies were detected.
        In a real scenario, this would extract activation maps from the last conv layer of the CNN.
        """
        if not detections:
            return frame

        # Create an empty overlay for the heatmap
        overlay = np.zeros_like(frame)
        
        for det in detections:
            bbox = det.get('bbox', None)
            if not bbox: continue
            
            x1, y1, x2, y2 = bbox
            cx = int((x1 + x2) / 2)
            cy = int((y1 + y2) / 2)
            radius = int(max((x2 - x1), (y2 - y1)) / 2) + 10
            
            # Draw a hot blurred circle centered on the detection
            cv2.circle(overlay, (cx, cy), radius, (0, 0, 255), -1) # Red heatmap center

        # Apply gaussian blur to the overlay to make it look like a smooth heatmap
        overlay = cv2.GaussianBlur(overlay, (31, 31), 0)

        # Apply a colormap (simulation of jet)
        heatmap = cv2.applyColorMap(overlay[:, :, 2], cv2.COLORMAP_JET)

        # Blend the frame with the heatmap (only on non-zero regions)
        mask = overlay[:, :, 2] > 0
        blended = frame.copy()
        blended[mask] = cv2.addWeighted(frame[mask], 0.6, heatmap[mask], 0.4, 0)
        
        return blended
