from data.skills_data import CAREER_TRACKS

# Skills that unlock other skills faster if learned early (rough priority weighting)
FOUNDATIONAL_SKILLS = {"python", "statistics", "data structures", "linux", "html", "css", "sql"}


def analyze_skill_gap(target_career: str, student_skills: list):
    track = CAREER_TRACKS.get(target_career)
    if not track:
        return {"error": f"Unknown career track '{target_career}'"}

    required = track["skills"]
    student_set = set(s.lower() for s in student_skills)
    required_set = set(required)

    have = sorted(student_set & required_set)
    missing = sorted(required_set - student_set)

    # Priority score: foundational skills first, then rest in the order defined for the track
    def priority(skill):
        return (0 if skill in FOUNDATIONAL_SKILLS else 1, required.index(skill))

    missing_prioritized = sorted(missing, key=priority)

    readiness_percent = round((len(have) / len(required_set)) * 100, 1) if required_set else 0

    return {
        "target_career": target_career,
        "required_skills": required,
        "skills_you_have": have,
        "missing_skills": missing_prioritized,
        "skill_readiness_percent": readiness_percent,
    }
