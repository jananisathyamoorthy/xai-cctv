import requests
import threading
import time

# User provided contact details
EMAIL = "svjpjana203813@gmail.com"
PHONE_NUMBER = "+917604990180"

# Cooldown mechanism to prevent spamming alerts
# We'll only send one alert every 60 seconds
last_alert_time = 0
COOLDOWN_PERIOD = 60

def _send_email(subject, message):
    url = f"https://formsubmit.co/ajax/{EMAIL}"
    data = {
        "subject": f"🚨 XAI CCTV Alert: {subject}",
        "message": message,
        "_captcha": "false"
    }
    try:
        response = requests.post(url, json=data)
        if response.status_code == 200:
            print("Email alert sent successfully.")
        else:
            print(f"Email alert failed with status {response.status_code}: {response.text}")
    except Exception as e:
        print(f"Error sending email alert: {e}")

def _send_sms(message):
    url = "https://textbelt.com/text"
    data = {
        "phone": PHONE_NUMBER,
        "message": f"🚨 XAI CCTV Alert: {message}",
        "key": "textbelt" # Free tier key (1 per day per IP)
    }
    try:
        response = requests.post(url, data=data)
        result = response.json()
        if result.get("success"):
            print("SMS alert sent successfully.")
        else:
            print(f"SMS alert failed: {result.get('error')}")
    except Exception as e:
        print(f"Error sending SMS alert: {e}")

def trigger_alert(threat_type, description):
    global last_alert_time
    current_time = time.time()
    
    # Check cooldown
    if current_time - last_alert_time < COOLDOWN_PERIOD:
        print(f"⏳ Alert suppressed (cooldown active). Threat: {threat_type}")
        return
        
    last_alert_time = current_time
    print(f"[!] TRIGGERING ALERTS FOR: {threat_type} [!]")
    
    # Run in background threads so it doesn't block the video stream
    email_thread = threading.Thread(target=_send_email, args=(threat_type, description))
    sms_thread = threading.Thread(target=_send_sms, args=(description,))
    
    email_thread.start()
    sms_thread.start()

# For testing
if __name__ == "__main__":
    trigger_alert("Test Accident", "A simulated accident was detected on Camera 1.")
