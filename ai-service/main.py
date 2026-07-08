from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

from resume_parser import analyze_resume
from career_predictor import predictor
from skill_gap import analyze_skill_gap
from roadmap_generator import generate_roadmap
from chat_mentor import get_mentor_reply

app = FastAPI(title="Career Guidance AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-service"}


@app.post("/resume/analyze")
async def resume_analyze(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported.")
    content = await file.read()
    try:
        result = analyze_resume(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {e}")
    return result


class CareerPredictRequest(BaseModel):
    cgpa: float
    coding_score: float = 50
    communication_score: float = 50
    skills: List[str] = []
    interests: List[str] = []


@app.post("/career/predict")
def career_predict(req: CareerPredictRequest):
    results = predictor.predict(req.cgpa, req.coding_score, req.communication_score, req.skills, req.interests)
    return {"recommendations": results}


class SkillGapRequest(BaseModel):
    target_career: str
    skills: List[str] = []


@app.post("/skill-gap")
def skill_gap(req: SkillGapRequest):
    result = analyze_skill_gap(req.target_career, req.skills)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result


class RoadmapRequest(BaseModel):
    target_career: str
    missing_skills: List[str] = []
    months: int = 6


@app.post("/roadmap")
def roadmap(req: RoadmapRequest):
    plan = generate_roadmap(req.target_career, req.missing_skills, req.months)
    return {"target_career": req.target_career, "months": req.months, "roadmap": plan}


class PlacementReadinessRequest(BaseModel):
    cgpa: float
    ats_score: float
    skill_readiness_percent: float
    coding_score: float = 50
    communication_score: float = 50
    certifications_count: int = 0


@app.post("/placement-readiness")
def placement_readiness(req: PlacementReadinessRequest):
    cgpa_score = min(100, (req.cgpa / 10) * 100)
    cert_score = min(100, req.certifications_count * 20)

    weighted = (
        0.20 * cgpa_score +
        0.20 * req.ats_score +
        0.25 * req.skill_readiness_percent +
        0.15 * req.coding_score +
        0.10 * req.communication_score +
        0.10 * cert_score
    )
    readiness = round(min(100, weighted), 1)

    if readiness >= 80:
        band = "Excellent — you're placement ready"
    elif readiness >= 60:
        band = "Good — a few gaps to close"
    elif readiness >= 40:
        band = "Fair — focus on the roadmap for 2-3 months"
    else:
        band = "Needs work — start with fundamentals and resume basics"

    return {"placement_readiness_percent": readiness, "band": band}


class ChatRequest(BaseModel):
    message: str
    student_context: Optional[dict] = None


@app.post("/chat")
def chat(req: ChatRequest):
    reply = get_mentor_reply(req.message, req.student_context)
    return {"reply": reply}
