import hashlib
import secrets
import sqlite3
import os
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

DATABASE_PATH = Path(__file__).parent / "mitra.db"
ENV_PATH = Path(__file__).parent / ".env"
load_dotenv(ENV_PATH)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
GEMINI_API_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
)

app = FastAPI(title="MITRA AI Demo API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    mobile: str | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ChatRequest(BaseModel):
    message: str


def get_database():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def create_tables():
    connection = get_database()
    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            password_salt TEXT NOT NULL,
            mobile TEXT
        )
    """)
    connection.commit()
    connection.close()


def hash_password(password: str, salt: str):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()


create_tables()


@app.get("/api/health")
def health():
    return {"status": "ok", "mode": "demo"}


@app.post("/api/auth/register")
def register(request: RegisterRequest):
    if len(request.password) < 6:
        raise HTTPException(status_code=400, detail="Password must have at least 6 characters")

    connection = get_database()
    existing = connection.execute("SELECT id FROM users WHERE email = ?", (request.email.lower(),)).fetchone()
    if existing:
        connection.close()
        raise HTTPException(status_code=409, detail="This email already has a demo account")

    salt = secrets.token_hex(16)
    password_hash = hash_password(request.password, salt)
    connection.execute(
        "INSERT INTO users (name, email, password_hash, password_salt, mobile) VALUES (?, ?, ?, ?, ?)",
        (request.name.strip(), request.email.lower(), password_hash, salt, request.mobile),
    )
    connection.commit()
    connection.close()
    return {"message": "Account created"}


@app.post("/api/auth/login")
def login(request: LoginRequest):
    connection = get_database()
    user = connection.execute("SELECT * FROM users WHERE email = ?", (request.email.lower(),)).fetchone()
    connection.close()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    password_hash = hash_password(request.password, user["password_salt"])
    if password_hash != user["password_hash"]:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "name": user["name"],
        "email": user["email"],
        "mobile": user["mobile"],
    }


@app.post("/api/chat")
async def chat(request: ChatRequest):
    text = request.message.lower()
    if GEMINI_API_KEY:
        safety_prompt = (
            "You are MITRA, an educational health assistant. Give concise, general information. "
            "Never diagnose, prescribe, recommend medication dosage or claim certainty. "
            "Recommend a qualified healthcare professional for personal concerns and urgent warning signs. "
            "For emergencies, direct the user to local emergency services. "
            "Do not invent medicine, report or doctor verification data.\n\n"
            f"User question: {request.message}"
        )
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    GEMINI_API_URL,
                    params={"key": GEMINI_API_KEY},
                    json={
                        "contents": [{"parts": [{"text": safety_prompt}]}],
                        "generationConfig": {
                            "temperature": 0.3,
                            "maxOutputTokens": 300,
                        },
                    },
                )
            if response.status_code == 200:
                data = response.json()
                answer = data["candidates"][0]["content"]["parts"][0]["text"]
                return {"answer": answer, "mode": "gemini"}
        except (httpx.HTTPError, KeyError, IndexError, ValueError):
            pass

    text = request.message.lower()
    if "fever" in text or "temperature" in text:
        answer = "For a fever: rest, drink fluids and monitor the temperature. Seek qualified care for a high or persistent fever, difficulty breathing, confusion, severe weakness, dehydration or if a child or older adult is at higher risk."
    elif "blood" in text or "report" in text or "cbc" in text:
        answer = "Report values should be read together with the lab reference range and your medical history. I can explain common terms, but cannot confirm a diagnosis or decide whether treatment is needed."
    elif "sleep" in text or "insomnia" in text:
        answer = "Try a consistent sleep and wake time, limit caffeine later in the day and keep the bedroom quiet and comfortable. Persistent insomnia, loud snoring or severe daytime fatigue should be discussed with a healthcare professional."
    elif "water" in text or "hydrate" in text or "hydration" in text:
        answer = "General hydration needs vary with age, activity and health conditions. Sip fluids regularly and include water-rich foods unless a professional has given you a fluid restriction."
    elif "headache" in text or "head pain" in text:
        answer = "A headache may have many causes. Rest, hydration and avoiding known triggers may help for a mild headache. Seek urgent help for a sudden severe headache, weakness, confusion, fainting or a stiff neck."
    elif "cold" in text or "cough" in text or "throat" in text:
        answer = "For a mild cold or cough, rest, fluids and humid air may help. Seek care for breathing difficulty, chest pain, blue lips, high fever, dehydration or symptoms that persist or worsen."
    elif "exercise" in text or "walking" in text or "workout" in text:
        answer = "A gradual routine with age-appropriate walking or light activity is a common starting point. Stop for chest pain, fainting or unusual shortness of breath and ask a qualified professional before a strenuous plan if you have a health condition."
    elif "diet" in text or "nutrition" in text or "food" in text:
        answer = "A balanced pattern with vegetables, fruits, whole grains, adequate protein and hydration is generally helpful. Individual needs vary, especially with allergies, diabetes, kidney conditions or pregnancy."
    elif "medicine" in text or "tablet" in text or "capsule" in text:
        answer = "A medicine name, packaging label or a clear photo may help identify general information, but I cannot confirm identity from an image or prescribe dosage. Use the medicine label and pharmacist or doctor guidance."
    elif "emergency" in text or "chest pain" in text or "bleeding" in text or "suicidal" in text:
        answer = "These symptoms may need urgent professional care. Contact local emergency services now or go to the nearest emergency department. Do not wait for an online response."
    elif "hello" in text or "hi" in text or "hey" in text:
        answer = "Hello. I am a demo health assistant for general educational information. You can ask about fever, sleep, hydration, headaches, cough, exercise or nutrition."
    else:
        answer = "I can provide general educational health information, but I cannot diagnose, prescribe or determine medication dosage. Ask a clear question about a symptom, report, sleep, diet or fitness, or contact a qualified professional for personal advice."

    return {"answer": answer, "mode": "demo"}


@app.post("/api/reports/upload")
async def upload_report(file: UploadFile = File(...)):
    allowed_types = {"application/pdf", "image/jpeg", "image/png"}
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only PDF, JPG and PNG files are supported")

    return {
        "filename": file.filename,
        "content_type": file.content_type,
        "message": "Demo upload received. OCR and AI analysis are not yet implemented.",
    }
