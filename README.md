# MITRA - AI Healthcare Assistant

MITRA is a student-led healthcare AI demo developed for the HackNexus hackathon. It provides a premium React interface and a Python FastAPI backend for general health assistance and educational wellness guidance.

## Technology

- **Frontend:** JavaScript, React and Vite
- **Backend:** Python and FastAPI
- **Database:** SQLite for the demo
- **AI:** Gemini API integration through the backend
- **Styling:** Responsive CSS

## Features

- Demo registration and login
- AI health assistant with basic educational answers
- PDF, JPG and PNG report upload interface
- Fitness and diet guidance
- Medicine information interface
- Basic user profile
- Medical safety disclaimers

## Run locally

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

### Backend

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Create `backend/.env` from `backend/.env.example` and add `GEMINI_API_KEY` for live AI responses.

## Safety

MITRA is educational only. It does not diagnose, prescribe, confirm medicine identity or replace qualified healthcare professionals.
