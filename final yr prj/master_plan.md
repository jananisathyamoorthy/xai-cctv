 Explainable AI CCTV Surveillance System (Web-Based)
1. Project Title

Explainable AI Based CCTV Surveillance System for Intelligent Threat Detection

2. Project Overview

This project implements a web-based intelligent surveillance system that analyzes live camera feeds or uploaded video files to detect security threats in real time.

The system integrates:

Face Detection & Recognition

Object Detection

Anomaly Detection

Explainable AI Visualization

Unlike traditional surveillance systems, this system provides transparent AI explanations for every detection decision.

The platform allows security operators to monitor video feeds through a modern dashboard interface.

The system detects:

Known individuals

Suspicious objects (weapons, bags)

Anomalous activities

Unknown persons

It also generates visual explanations using Explainable AI techniques.

3. System Features
3.1 Input Options

The system supports two input modes:

Mode 1: Live Camera

Uses webcam or CCTV camera

Real-time video analysis

Continuous monitoring

Mode 2: Video Upload

Upload recorded CCTV footage

System processes frame-by-frame

Generates threat alerts

4. Core AI Modules
4.1 Face Detection

Techniques used:

Haar Cascade (fast screening)

MTCNN (precise detection)

Output:

Face bounding boxes

Landmark detection

Confidence scores

4.2 Face Recognition

Model:

FaceNet

Process:

Face alignment

Feature embedding (128D)

Compare with database

Identify known / unknown

Output:

Person identity

Similarity score

4.3 Object Detection

Model:

YOLOv8

Detects objects such as:

Person

Backpack

Suitcase

Vehicle

Knife

Gun

Output:

Bounding boxes

Object labels

Confidence scores

4.4 Anomaly Detection

Architecture:

CNN + LSTM Hybrid

Process:

CNN extracts spatial features

LSTM analyzes temporal patterns

Detects unusual behavior

Examples:

Fighting

Running

Loitering

Suspicious movement

Abandoned objects

Output:

Anomaly score

Normal / Anomaly classification

5. Explainable AI (XAI)

The system provides explainable insights using:

Grad-CAM

Shows heatmap of important regions in frames.

Example:
Highlight weapon or aggressive behavior.

LIME

Highlights image segments influencing prediction.

SHAP

Shows feature contribution to prediction.

Output:

Visual heatmaps

Feature importance

Explanation graphs

6. Threat Assessment Engine

The system combines results from all modules.

Threat levels:

Low
Normal activity

Medium
Suspicious behavior detected

High
Suspicious object + anomaly

Critical
Weapon detected or watchlist person

Alerts include:

Camera ID

Timestamp

Threat level

Screenshot evidence

AI explanation

7. Web Application Architecture
Frontend

Technology:

React.js

Pages:

Dashboard

Live Camera Page

Upload Video Page

Alerts Panel

Analytics

System Logs

Features:

Video stream viewer

Detection overlay boxes

Heatmap visualization

Threat alerts

Backend

Technology:

Python (FastAPI or Flask)

Responsibilities:

Video processing

AI inference

API endpoints

Threat scoring

Alert management

AI Engine

Libraries:

PyTorch

OpenCV

Ultralytics YOLOv8

FaceNet

SHAP

LIME

Grad-CAM

8. System Architecture
Camera / Video Input
        │
        ▼
Video Frame Extraction
        │
        ▼
Preprocessing
        │
        ▼
Multi AI Pipeline
 ├ Face Detection
 ├ Face Recognition
 ├ Object Detection
 └ Anomaly Detection
        │
        ▼
Explainable AI Module
 (GradCAM / LIME / SHAP)
        │
        ▼
Threat Assessment Engine
        │
        ▼
Web Dashboard Alerts
9. Tech Stack

Frontend
React
TailwindCSS
Chart.js

Backend
Python
FastAPI / Flask

AI Models
YOLOv8
FaceNet
MTCNN
CNN-LSTM

Libraries
OpenCV
PyTorch
SHAP
LIME

Database
MongoDB / PostgreSQL

10. Folder Structure
xai-surveillance-system/

backend/
   app.py
   video_processor.py
   threat_engine.py
   face_detection.py
   object_detection.py
   anomaly_detection.py
   explainability.py

frontend/
   src/
      components/
      pages/
      services/

models/
   yolov8.pt
   facenet_model.pth

database/
   faces_db

uploads/

outputs/

master_plan.md
README.md
11. Web Dashboard Modules
Dashboard

Shows:

Live threat level

Active cameras

Detected anomalies

Alerts timeline

Live Camera Page

Start / Stop camera

Real-time detection overlay

Heatmap explanation toggle

Upload Video Page

Upload CCTV video

Process video

Download analysis report

Alerts Panel

Displays:

Threat type

Screenshot evidence

AI explanation

12. Deployment

Development

Local GPU machine

Production

Docker container

Deployment options:

AWS EC2

Google Cloud

Azure

13. Future Enhancements

Multi-camera tracking

Edge device deployment

Privacy-preserving AI

Mobile alerts

Automated incident reporting

14. Expected Output

The system will produce:

Real-time threat detection

Visual AI explanations

Security alerts

Surveillance analytics dashboard