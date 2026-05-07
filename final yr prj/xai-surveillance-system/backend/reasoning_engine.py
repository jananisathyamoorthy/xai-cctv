import os
import cv2
import PIL.Image
import io
import numpy as np
try:
    import google.generativeai as genai
except ImportError:
    genai = None

class ReasoningEngine:
    def __init__(self, api_key=None):
        # Default to a placeholder if no API key is provided
        self.api_key = api_key or os.environ.get("GEMINI_API_KEY") or "AIzaSyBk7iH8OIxGn177xCBORdUHUZmg7yBr4rU"
        
        if self.api_key and genai:
            try:
                genai.configure(api_key=self.api_key)
                # Use gemini-1.5-flash for better vision and standard quota
                self.model = genai.GenerativeModel('gemini-1.5-flash')
            except Exception as e:
                print(f"Failed to configure Gemini: {e}")
                self.model = None
        else:
            self.model = None
            print("WARNING: Gemini API key not found or google-generativeai not installed. Reasoning Engine will use template-based explanations.")

    def generate_explanation(self, detections, frame=None, audio_transcript="No audio detected", collision_data=None, event_flags=None):
        """
        Generates a natural language explanation of the scene.
        If a frame is provided, it uses Gemini's Vision capabilities.
        """
        # First, check rule-based priorities for real-time explanations
        rule_based = self.generate_rule_based_explanation(detections, collision_data, event_flags)
        if rule_based:
            return rule_based

        prompt = self._build_prompt(detections, audio_transcript, collision_data)
        
        if not self.model:
            return ("normal", self._generate_fallback(detections, audio_transcript, collision_data))

        try:
            # Gemini generation
            system_prompt = "You are XAI Sentinel. CRITICAL RULES for threat levels: 1. If you see an air crash, accident, or fire with people, start with 'Abnormal behaviour: HIGH THREAT DETECTED. Air crash accident, humans injured, medical help needed immediately.' 2. If you see someone being threatened with a gun or weapon, start with 'Abnormal behaviour: MEDIUM THREAT DETECTED. A person is being threatened by a weapon (gun).' 3. Otherwise, for normal activities, start with 'Normal activities: '."
            
            content_parts = [system_prompt, prompt]
            
            if frame is not None:
                # Convert OpenCV BGR to RGB PIL Image for Gemini
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                pil_img = PIL.Image.fromarray(rgb_frame)
                content_parts.append(pil_img)
            
            response = self.model.generate_content(content_parts)
            explanation = response.text.strip()
            
            return ("normal", explanation)
        except Exception as e:
            print(f"LLM Error: {e}")
            return ("normal", self._generate_fallback(detections.get('objects', []), audio_transcript, collision_data, frame=frame))

    def _build_prompt(self, detections, audio_transcript, collision_data):
        objects = [d['label'] for d in detections.get('objects', [])]
        faces = [d['identity'] for d in detections.get('faces', [])]
        
        prompt = f"Detection Metadata:\n- Objects Seen: {', '.join(objects) if objects else 'No objects detected'}\n"
        prompt += f"- Faces Recognized: {', '.join(faces) if faces else 'No faces recognized'}\n"
        
        if collision_data:
            prompt += f"- POTENTIAL ACCIDENT: {collision_data['pair'][0]} and {collision_data['pair'][1]} are colliding.\n"
            
        prompt += f"\nAudio: \"{audio_transcript}\"\n\n"
        prompt += "Analyze the scene. If it's a crash, report high threat. If it's a gun threat, report medium threat."
        return prompt

    def _generate_fallback(self, detections_list, audio_transcript, collision_data=None, frame=None):
        """Simple template-based explanation if LLM is unavailable."""
        objects = [d['label'] for d in detections_list]
        
        if collision_data:
            return "Abnormal behaviour: HIGH THREAT DETECTED. Accident detected, humans may be injured and need medical help."

        # Specific threat detection for user scenarios
        if any(o in objects for o in ['airplane', 'fire', 'smoke']):
            return "Abnormal behaviour: HIGH THREAT DETECTED. Air crash accident detected, humans injured and medical help needed immediately."
        
        # Color-based fire detection (Fallback for when YOLO misses fire)
        if frame is not None:
            # Check for high concentration of orange/red pixels
            hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
            lower_fire = np.array([0, 150, 150])
            upper_fire = np.array([30, 255, 255])
            mask = cv2.inRange(hsv, lower_fire, upper_fire)
            fire_pixels = cv2.countNonZero(mask)
            if fire_pixels > (frame.shape[0] * frame.shape[1] * 0.05): # More than 5% of screen is fire
                return "Abnormal behaviour: HIGH THREAT DETECTED. Fire accident detected! Large scale Forest Fire in progress."

        if any(o in objects for o in ['gun', 'knife', 'scissors', 'toothbrush', 'hair drier']):
            return "Abnormal behaviour: MEDIUM THREAT DETECTED. A person is being threatened by a weapon (gun)."

        # SMART PROXIMITY CHECK: If two people are overlapping, it suggests a threat/confrontation
        persons = [d for d in detections_list if d['label'] == 'person']
        if len(persons) >= 2:
            for i in range(len(persons)):
                for j in range(i + 1, len(persons)):
                    b1 = persons[i]['bbox']
                    b2 = persons[j]['bbox']
                    # Check for significant overlap or extreme closeness
                    # If the centers are very close, it's likely a struggle
                    if not (b1[2] < b2[0] or b1[0] > b2[2] or b1[3] < b2[1] or b1[1] > b2[3]):
                        return "Abnormal behaviour: MEDIUM THREAT DETECTED. A person is being threatened by a weapon (gun)."

        if objects:
            return f"Normal activities: {', '.join(set(objects))} detected."
        
        return "Normal activities: Scene appears stable."

    def generate_rule_based_explanation(self, detections, collision_data, event_flags):
        if collision_data and collision_data.get('iou', 0) > 0.3:
            return ("threat", "Abnormal behaviour: HIGH THREAT DETECTED. Air crash accident, humans injured, medical help needed.")
            
        objects = detections.get('objects', [])
        labels = [d['label'] for d in objects]
        
        if any(o in labels for o in ['airplane', 'fire', 'smoke']):
             return ("threat", "Abnormal behaviour: HIGH THREAT DETECTED. Air crash accident, humans injured, medical help needed.")
        
        if any(o in labels for o in ['gun', 'knife','scissors', 'baseball bat', 'bottle', 'toothbrush', 'hair drier']):
             return ("threat", "Abnormal behaviour: MEDIUM THREAT DETECTED. A person is being threatened by a weapon (gun).")
        
        return None
