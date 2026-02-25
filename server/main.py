# =====================================
# Face Attendance System (Flask + SQLite)
# =====================================

import cv2
import numpy as np
import torch
import mediapipe as mp
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import sqlalchemy
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy import JSON
from facenet_pytorch import InceptionResnetV1

# -------------------------------
# Flask Setup
# -------------------------------
app = Flask(__name__)
CORS(app, origins=["http://127.0.0.1:3000"])

# -------------------------------
# SQLite Setup
# -------------------------------
DATABASE_URL = "sqlite:///./attendance.db"

engine = sqlalchemy.create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

# -------------------------------
# Models
# -------------------------------
class Student(Base):
    __tablename__ = "students"

    id = sqlalchemy.Column(sqlalchemy.Integer, primary_key=True)
    name = sqlalchemy.Column(sqlalchemy.String)
    roll_number = sqlalchemy.Column(sqlalchemy.String, unique=True)
    department = sqlalchemy.Column(sqlalchemy.String)
    embeddings = sqlalchemy.Column(JSON)
    upper_embeddings = sqlalchemy.Column(JSON)
    created_at = sqlalchemy.Column(sqlalchemy.DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# -------------------------------
# FaceNet Model
# -------------------------------
resnet = InceptionResnetV1(pretrained='vggface2').eval()

# -------------------------------
# MediaPipe
# -------------------------------
mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(
    static_image_mode=True,
    refine_landmarks=True
)

# -------------------------------
# Utility
# -------------------------------
def extract_embedding(image):
    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    results = face_mesh.process(rgb)

    if not results.multi_face_landmarks:
        return None

    face = results.multi_face_landmarks[0]
    h, w = image.shape[:2]

    xs = [lm.x for lm in face.landmark]
    ys = [lm.y for lm in face.landmark]

    left = max(int(min(xs) * w) - 20, 0)
    right = min(int(max(xs) * w) + 20, w)
    top = max(int(min(ys) * h) - 20, 0)
    bottom = min(int(max(ys) * h) + 20, h)

    face_crop = image[top:bottom, left:right]

    if face_crop.size == 0:
        return None

    face_crop = cv2.resize(face_crop, (160, 160))
    face_tensor = torch.tensor(face_crop).permute(
        2, 0, 1
    ).unsqueeze(0).float() / 255.0

    embedding = resnet(face_tensor).detach().numpy()[0]
    embedding = embedding / np.linalg.norm(embedding)

    return embedding

# -------------------------------
# Routes
# -------------------------------

@app.route("/")
def home():
    return jsonify({"status": "Flask Face Attendance Running"})

# -------------------------------
# REGISTER
# -------------------------------
@app.route("/register", methods=["POST"])
def register():
    try:
        # -------------------------------
        # 1️⃣ Get uploaded file
        # -------------------------------
        if "file" not in request.files:
            return jsonify({
                "registered": False,
                "message": "No file uploaded"
            }), 400

        file = request.files["file"]

        # -------------------------------
        # 2️⃣ Convert file to OpenCV image
        # -------------------------------
        img_array = np.frombuffer(file.read(), np.uint8)
        img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

        if img is None:
            return jsonify({
                "registered": False,
                "message": "Invalid image format"
            }), 400

        # -------------------------------
        # 3️⃣ Extract face embedding
        # -------------------------------
        embedding = extract_embedding(img)

        if embedding is None:
            return jsonify({
                "registered": False,
                "message": "Face not detected"
            }), 400

        # -------------------------------
        # 4️⃣ Get headers
        # -------------------------------
        name = request.headers.get("X-User-Name")
        roll = request.headers.get("X-User-Roll")
        dept = request.headers.get("X-User-Dept")

        if not name or not roll or not dept:
            return jsonify({
                "registered": False,
                "message": "Missing required headers"
            }), 400

        # -------------------------------
        # 5️⃣ Save to database
        # -------------------------------
        db = SessionLocal()

        try:
            # Check duplicate roll number
            existing = db.query(Student).filter_by(
                roll_number=roll
            ).first()

            if existing:
                return jsonify({
                    "registered": False,
                    "message": "Roll number already registered",
                    "user": {
                        "name": existing.name,
                        "roll_number": existing.roll_number,
                        "department": existing.department
                    }
                }), 400

            # Save student
            student = Student(
                name=name,
                roll_number=roll,
                department=dept,
                embeddings=embedding.tolist(),
                upper_embeddings=[]
            )

            db.add(student)
            db.commit()

            return jsonify({
                "registered": True,
                "message": "User registered successfully",
                "user": {
                    "name": name,
                    "roll_number": roll,
                    "department": dept
                }
            }), 200

        finally:
            db.close()

    except Exception as e:
        # 🔥 This prevents silent 500 crashes
        print("🔥 REGISTER ERROR:", str(e))
        return jsonify({
            "registered": False,
            "message": "Internal server error",
            "error": str(e)
        }), 500
# -------------------------------
# RECOGNIZE
# -------------------------------
@app.route("/recognize", methods=["POST"])
def recognize():
    file = request.files.get("file")

    if not file:
        return jsonify({"recognized": False, "message": "No file"}), 400

    img_array = np.frombuffer(file.read(), np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

    if img is None:
        return jsonify({"recognized": False, "message": "Invalid image"}), 400

    embedding = extract_embedding(img)

    if embedding is None:
        return jsonify({"recognized": False, "message": "No face detected"})

    db = SessionLocal()

    try:
        students = db.query(Student).all()

        best_score = -1
        matched = None

        for student in students:
            stored = np.array(student.embeddings)
            stored = stored / np.linalg.norm(stored)
            score = np.dot(stored, embedding)

            if score > 0.55 and score > best_score:
                best_score = score
                matched = student

        if not matched:
            return jsonify({"recognized": False, "message": "Face not recognized"})

        return jsonify({
            "recognized": True,
            "similarity": round(float(best_score), 3),
            "user": {
                "id": matched.id,
                "name": matched.name,
                "roll_number": matched.roll_number,
                "department": matched.department,
            }
        })

    finally:
        db.close()

@app.route("/blink_challenge", methods=["POST"])
def blink_challenge():
    try:
        user_id = request.args.get("user_id")

        if not user_id:
            return jsonify({"error": "Missing user_id"}), 400

        if "file" not in request.files:
            return jsonify({"blinked": False}), 400

        file = request.files["file"]
        img_array = np.frombuffer(file.read(), np.uint8)
        img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

        if img is None:
            return jsonify({"blinked": False}), 400

        # dummy success test
        return jsonify({"blinked": False})

    except Exception as e:
        print("🔥 BLINK ERROR:", str(e))
        return jsonify({"error": str(e)}), 500
# -------------------------------
# Run
# -------------------------------
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=True)