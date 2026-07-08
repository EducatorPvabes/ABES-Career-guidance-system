def generate_roadmap(target_career: str, missing_skills: list, months: int = 6):
    """
    Distributes missing skills across the given number of months.
    Last month is always reserved for projects + interview prep.
    """
    if months < 2:
        months = 2

    project_month_label = "Build 2 portfolio projects using your new skills"
    interview_month_label = "Mock interviews, resume polish, and applications"

    skill_months = max(1, months - 2)  # reserve last 2 months for projects + interview prep
    roadmap = []

    if not missing_skills:
        roadmap.append({
            "month": 1,
            "focus": "Deepen existing skills",
            "topics": ["Advanced practice problems", "System design basics", "Open source contribution"],
        })
        roadmap.append({"month": 2, "focus": project_month_label, "topics": ["Portfolio project 1", "Portfolio project 2"]})
        roadmap.append({"month": 3, "focus": interview_month_label, "topics": ["Mock interviews", "Resume review", "Applications"]})
        return roadmap

    # split missing skills roughly evenly across the skill-learning months
    chunks = [[] for _ in range(skill_months)]
    for i, skill in enumerate(missing_skills):
        chunks[i % skill_months].append(skill)

    for i, chunk in enumerate(chunks, start=1):
        if chunk:
            roadmap.append({
                "month": i,
                "focus": f"Learn: {', '.join(chunk)}",
                "topics": chunk,
            })

    next_month = len(roadmap) + 1
    roadmap.append({"month": next_month, "focus": project_month_label,
                     "topics": [f"Project applying {', '.join(missing_skills[-2:]) if len(missing_skills) >= 2 else missing_skills[-1]}"]})
    roadmap.append({"month": next_month + 1, "focus": interview_month_label,
                     "topics": ["Technical mock interviews", "HR round prep", "Apply to 20+ companies"]})

    return roadmap
