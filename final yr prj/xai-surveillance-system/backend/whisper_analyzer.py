import whisper
import os
import tempfile
import numpy as np

class WhisperAnalyzer:
    def __init__(self, model_size="base"):
        print(f"⌛ Loading Whisper model ({model_size})...")
        self.model = whisper.load_model(model_size)
        print("✅ Whisper model loaded.")

    def transcribe_file(self, file_path):
        """Transcribes an audio or video file."""
        if not os.path.exists(file_path):
            return "File not found."
            
        try:
            result = self.model.transcribe(file_path)
            return result["text"].strip()
        except Exception as e:
            return f"Transcription error: {e}"

    def transcribe_audio_data(self, audio_data, sample_rate=16000):
        """
        Transcribes raw audio data (numpy array).
        Expects 16kHz mono audio.
        """
        try:
            # Whisper expects a float32 numpy array
            audio = audio_data.astype(np.float32)
            result = self.model.transcribe(audio)
            return result["text"].strip()
        except Exception as e:
            return f"Live transcription error: {e}"
