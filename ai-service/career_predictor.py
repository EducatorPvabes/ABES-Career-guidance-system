import numpy as np
from sklearn.ensemble import RandomForestClassifier
from data.skills_data import CAREER_TRACKS

CAREER_LIST = list(CAREER_TRACKS.keys())


def _skill_match_ratio(student_skills, track_skills):
    if not track_skills:
        return 0.0
    student_set = set(s.lower() for s in student_skills)
    track_set = set(track_skills)
    matched = student_set & track_set
    return len(matched) / len(track_set)


def _build_feature_vector(cgpa, coding_score, communication_score, skill_ratio):
    # Features: cgpa (0-10), coding_score (0-100), communication_score (0-100), skill_ratio (0-1)
    return np.array([cgpa, coding_score, communication_score, skill_ratio])


def _generate_synthetic_dataset(n_per_class=150, seed=42):
    """
    Generates a synthetic training dataset so a real ML model (RandomForest)
    backs the career prediction, instead of pure if/else rules.
    Each class is centered on a plausible profile for that career track.
    """
    rng = np.random.default_rng(seed)
    X, y = [], []

    # rough "ideal profile" centers per career (cgpa, coding, communication, skill_ratio)
    centers = {
        "Software Engineer":        (8.0, 80, 65, 0.7),
        "Data Scientist":           (8.2, 70, 60, 0.7),
        "ML Engineer":              (8.5, 82, 55, 0.75),
        "Cyber Security":           (7.5, 65, 60, 0.65),
        "Cloud Engineer":           (7.6, 68, 62, 0.65),
        "UI/UX Designer":           (7.0, 40, 80, 0.6),
        "DevOps Engineer":          (7.4, 70, 58, 0.65),
        "Research / Higher Studies": (8.8, 60, 70, 0.6),
    }

    for label, (cgpa_c, coding_c, comm_c, ratio_c) in centers.items():
        for _ in range(n_per_class):
            cgpa = np.clip(rng.normal(cgpa_c, 0.6), 4.0, 10.0)
            coding = np.clip(rng.normal(coding_c, 12), 0, 100)
            comm = np.clip(rng.normal(comm_c, 12), 0, 100)
            ratio = np.clip(rng.normal(ratio_c, 0.15), 0, 1)
            X.append([cgpa, coding, comm, ratio])
            y.append(label)

    return np.array(X), np.array(y)


class CareerPredictor:
    def __init__(self):
        X, y = _generate_synthetic_dataset()
        self.model = RandomForestClassifier(n_estimators=150, max_depth=8, random_state=42)
        self.model.fit(X, y)

    def predict(self, cgpa, coding_score, communication_score, student_skills, interests=None):
        interests = interests or []
        results = []

        for career, info in CAREER_TRACKS.items():
            skill_ratio = _skill_match_ratio(student_skills, info["skills"])
            feature_vec = _build_feature_vector(cgpa, coding_score, communication_score, skill_ratio)

            # Model probability for this class
            proba_all = self.model.predict_proba([feature_vec])[0]
            class_index = list(self.model.classes_).index(career)
            model_confidence = proba_all[class_index]

            # Interest boost: if student explicitly mentioned interest matching this career
            interest_boost = 0.15 if any(i.lower() in career.lower() or career.lower() in i.lower() for i in interests) else 0.0

            final_score = min(1.0, (0.5 * skill_ratio) + (0.4 * model_confidence) + interest_boost)

            results.append({
                "career": career,
                "match_percent": round(final_score * 100, 1),
                "skill_match_percent": round(skill_ratio * 100, 1),
                "model_confidence_percent": round(float(model_confidence) * 100, 1),
                "description": info["description"],
            })

        results.sort(key=lambda r: r["match_percent"], reverse=True)
        return results


# Singleton instance, trained once when the service starts
predictor = CareerPredictor()
