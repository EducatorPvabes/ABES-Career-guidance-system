# Reference data used across the AI service.
# Each career track maps to a list of required skills (lowercase) and a short description.

CAREER_TRACKS = {
    "Software Engineer": {
        "skills": ["python", "java", "c++", "data structures", "algorithms", "git",
                   "sql", "oop", "system design", "rest api"],
        "description": "Builds and maintains software applications and services."
    },
    "Data Scientist": {
        "skills": ["python", "statistics", "machine learning", "pandas", "numpy",
                   "sql", "data visualization", "scikit-learn", "deep learning", "excel"],
        "description": "Extracts insights from data and builds predictive models."
    },
    "ML Engineer": {
        "skills": ["python", "machine learning", "deep learning", "tensorflow",
                   "pytorch", "statistics", "mlops", "sql", "data structures", "docker"],
        "description": "Designs, trains and deploys machine learning models in production."
    },
    "Cyber Security": {
        "skills": ["networking", "linux", "cryptography", "penetration testing",
                   "security tools", "python", "cloud security", "risk assessment",
                   "firewalls", "ethical hacking"],
        "description": "Protects systems, networks and data from digital attacks."
    },
    "Cloud Engineer": {
        "skills": ["aws", "azure", "docker", "kubernetes", "linux", "networking",
                   "terraform", "ci/cd", "python", "system design"],
        "description": "Designs and manages cloud infrastructure and deployments."
    },
    "UI/UX Designer": {
        "skills": ["figma", "design thinking", "wireframing", "html", "css",
                   "user research", "prototyping", "typography", "javascript", "accessibility"],
        "description": "Designs intuitive and delightful user experiences."
    },
    "DevOps Engineer": {
        "skills": ["docker", "kubernetes", "ci/cd", "linux", "aws", "git",
                   "terraform", "monitoring", "scripting", "networking"],
        "description": "Automates and streamlines software delivery and infrastructure."
    },
    "Research / Higher Studies": {
        "skills": ["research methodology", "statistics", "academic writing",
                   "python", "machine learning", "linear algebra", "calculus",
                   "literature review", "latex", "presentation skills"],
        "description": "Pursues advanced research or higher education (MS/PhD)."
    },
}

# Flat list of all known skills, used for resume keyword extraction.
ALL_SKILLS = sorted({s for track in CAREER_TRACKS.values() for s in track["skills"]} | {
    "communication", "leadership", "teamwork", "problem solving", "html", "css",
    "javascript", "react", "node.js", "mongodb", "express", "flask", "django",
    "spring boot", "kotlin", "swift", "r", "tableau", "power bi", "nlp",
    "computer vision", "hadoop", "spark", "kafka", "graphql", "typescript"
})

RESUME_SECTIONS = ["education", "experience", "projects", "skills", "certifications",
                   "achievements", "summary", "objective"]
