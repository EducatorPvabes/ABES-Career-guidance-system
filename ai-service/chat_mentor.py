import os
import re
import requests

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"


def _rule_based_reply(message: str, student_context: dict):
    text = message.lower()
    cgpa_match = re.search(r"(\d+(\.\d+)?)\s*cgpa", text)

    if "cgpa" in text and cgpa_match:
        cgpa = float(cgpa_match.group(1))
        if cgpa < 6.5:
            return (
                f"A {cgpa} CGPA can still lead to a great career. Focus on building 2-3 strong projects "
                "and a solid GitHub profile — many companies weigh practical skills and coding rounds "
                "heavily. I'd suggest starting with the Skill Gap Analysis for your target role, then "
                "following the generated roadmap. Consistency matters more than CGPA alone."
            )
        return (
            f"A {cgpa} CGPA is solid. Pair it with strong projects and clear communication in interviews, "
            "and you'll be competitive for most placement drives. Try the Career Recommendation tool to "
            "see which roles match your profile best."
        )

    if "resume" in text:
        return "Upload your resume in the Resume Analyzer — it will give you an ATS score, list missing sections, and suggest concrete fixes."

    if "interview" in text:
        return "Head to Interview Prep — based on your resume, it generates technical, HR, and behavioral questions with feedback."

    if "roadmap" in text or "skill" in text:
        return "Pick a target career on the Career Recommendation page, and I'll generate a personalized skill-gap analysis plus a month-by-month roadmap."

    if "company" in text or "eligib" in text:
        return "Check the Company Eligibility Checker on your dashboard — it compares your profile against each company's criteria and explains why you are or aren't eligible."

    return (
        "I can help with career direction, resume feedback, skill gaps, roadmaps, and interview prep. "
        "Tell me your CGPA, current skills, or the role you're targeting, and I'll give specific advice."
    )


def _gemini_reply(message: str, student_context: dict):
    prompt = (
        "You are an AI career mentor for engineering students. Be concise, practical, and encouraging. "
        f"Student context: {student_context}. Student message: {message}"
    )
    try:
        resp = requests.post(
            f"{GEMINI_URL}?key={GEMINI_API_KEY}",
            json={"contents": [{"parts": [{"text": prompt}]}]},
            timeout=15,
        )
        resp.raise_for_status()
        data = resp.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception:
        # fall back gracefully if the API call fails for any reason
        return _rule_based_reply(message, student_context)


def get_mentor_reply(message: str, student_context: dict = None):
    student_context = student_context or {}
    if GEMINI_API_KEY:
        return _gemini_reply(message, student_context)
    return _rule_based_reply(message, student_context)
