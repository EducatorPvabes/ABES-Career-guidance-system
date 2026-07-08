import re
import io
import pdfplumber
from data.skills_data import ALL_SKILLS, RESUME_SECTIONS


def extract_text_from_pdf(file_bytes: bytes) -> str:
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            text += page_text + "\n"
    return text


def extract_email(text: str):
    match = re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", text)
    return match.group(0) if match else None


def extract_phone(text: str):
    match = re.search(r"(\+?\d{1,3}[-.\s]?)?\d{10}", text)
    return match.group(0) if match else None


def extract_skills(text: str):
    lower = text.lower()
    found = [skill for skill in ALL_SKILLS if skill in lower]
    return sorted(set(found))


def extract_sections_present(text: str):
    lower = text.lower()
    return {section: (section in lower) for section in RESUME_SECTIONS}


def compute_ats_score(text: str, skills_found: list, sections: dict):
    score = 0
    breakdown = {}

    # 1. Sections present (40 points)
    section_score = sum(10 for s in ["education", "experience", "projects", "skills"] if sections.get(s))
    breakdown["sections"] = section_score
    score += section_score

    # 2. Skills keyword density (30 points, capped)
    skills_score = min(30, len(skills_found) * 3)
    breakdown["skills"] = skills_score
    score += skills_score

    # 3. Length / detail check (15 points)
    word_count = len(text.split())
    if word_count >= 300:
        length_score = 15
    elif word_count >= 150:
        length_score = 10
    else:
        length_score = 5
    breakdown["length"] = length_score
    score += length_score

    # 4. Contact info present (15 points)
    contact_score = 0
    if extract_email(text):
        contact_score += 8
    if extract_phone(text):
        contact_score += 7
    breakdown["contact_info"] = contact_score
    score += contact_score

    return min(100, score), breakdown


def generate_suggestions(sections: dict, skills_found: list, ats_score: int):
    suggestions = []
    for section in ["education", "experience", "projects", "skills", "certifications"]:
        if not sections.get(section):
            suggestions.append(f"Add a clear '{section.title()}' section to your resume.")
    if len(skills_found) < 5:
        suggestions.append("List more relevant technical skills explicitly (as keywords), not just inside paragraphs.")
    if ats_score < 60:
        suggestions.append("Your resume may struggle with ATS filters. Use standard section headers and avoid tables/images for key content.")
    if not suggestions:
        suggestions.append("Your resume covers the key sections well. Focus on quantifying achievements with numbers.")
    return suggestions


def analyze_resume(file_bytes: bytes):
    text = extract_text_from_pdf(file_bytes)
    skills_found = extract_skills(text)
    sections = extract_sections_present(text)
    ats_score, breakdown = compute_ats_score(text, skills_found, sections)
    suggestions = generate_suggestions(sections, skills_found, ats_score)

    return {
        "email": extract_email(text),
        "phone": extract_phone(text),
        "skills_found": skills_found,
        "sections_present": sections,
        "ats_score": ats_score,
        "ats_breakdown": breakdown,
        "suggestions": suggestions,
        "word_count": len(text.split()),
        "raw_text_preview": text[:800],
    }
