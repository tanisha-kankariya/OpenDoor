from typing import Any, Dict, List


PROFILE_FIELDS = [
    ("full_name", "Full Name"),
    ("education_level", "Education Level"),
    ("college_university", "College / University"),
    ("course_branch", "Course & Branch"),
    ("academic_percentage", "Academic Percentage"),
    ("state", "State"),
    ("city", "City"),
    ("skills", "Skills"),
    ("career_interests", "Career Interests"),
]


def compute_profile_completion(student: Dict[str, Any]) -> Dict[str, Any]:
    completed = 0
    missing = []
    for key, label in PROFILE_FIELDS:
        val = student.get(key)
        if isinstance(val, list):
            has_val = len(val) > 0
        elif isinstance(val, (int, float)):
            has_val = val is not None
        else:
            has_val = bool(str(val or "").strip())
        if has_val:
            completed += 1
        else:
            missing.append(label)
    percent = round((completed / len(PROFILE_FIELDS)) * 100)
    return {
        "percentage": percent,
        "completed_count": completed,
        "total_count": len(PROFILE_FIELDS),
        "missing_fields": missing,
    }


def evaluate_eligibility(student: Optional[Dict[str, Any]], opportunity: Dict[str, Any]) -> Dict[str, Any]:
    """
    Deterministic rule-based eligibility check and transparent match score calculation.
    Distinguishes verified rules from AI-generated explanations.
    """
    rules = opportunity.get("eligibility_rules") or {}
    allowed_levels: List[str] = rules.get("education_levels") or []
    min_pct: float = float(rules.get("min_percentage") or 0.0)
    allowed_income: List[str] = rules.get("allowed_income_brackets") or []
    preferred_branches: List[str] = rules.get("preferred_branches") or []
    required_skills: List[str] = rules.get("required_skills") or []

    if not student:
        return {
            "opportunity_id": opportunity["id"],
            "status": "More information required",
            "match_score": 50,
            "match_breakdown": [
                {"criterion": "Profile Data", "points_earned": 0, "max_points": 100, "note": "Sign in and complete your profile to compute your personalized match score."}
            ],
            "satisfied_requirements": [],
            "missing_requirements": [],
            "missing_profile_fields": ["Student Profile (Sign in required)"],
            "next_steps": [
                "Create a free PathBridge student account or sign in.",
                "Fill in your education level, academic percentage, and skills."
            ],
            "verified_rules_note": "Based on verified opportunity rules. Sign in to run a personalized check.",
        }

    satisfied: List[str] = []
    missing_reqs: List[str] = []
    missing_fields: List[str] = []
    breakdown: List[Dict[str, Any]] = []

    # 1. Education Level (35 points)
    edu = (student.get("education_level") or "").strip()
    if allowed_levels:
        if not edu:
            missing_fields.append("Education Level")
            breakdown.append({"criterion": "Education Level", "points_earned": 0, "max_points": 35, "note": f"Required: {', '.join(allowed_levels)}. Your profile is missing Education Level."})
        elif edu in allowed_levels:
            satisfied.append(f"Education level '{edu}' matches eligible levels ({', '.join(allowed_levels)}).")
            breakdown.append({"criterion": "Education Level", "points_earned": 35, "max_points": 35, "note": f"Matched '{edu}'."})
        else:
            missing_reqs.append(f"Education level must be one of: {', '.join(allowed_levels)} (yours is '{edu}').")
            breakdown.append({"criterion": "Education Level", "points_earned": 0, "max_points": 35, "note": f"'{edu}' is outside {', '.join(allowed_levels)}."})
    else:
        satisfied.append("Open to all education levels.")
        breakdown.append({"criterion": "Education Level", "points_earned": 35, "max_points": 35, "note": "Open to all education levels."})

    # 2. Academic Percentage (30 points)
    pct = student.get("academic_percentage")
    if min_pct > 0:
        if pct is None:
            missing_fields.append("Academic Percentage")
            breakdown.append({"criterion": "Academic Score", "points_earned": 0, "max_points": 30, "note": f"Minimum {min_pct}% required. Add your percentage in Profile."})
        elif float(pct) >= min_pct:
            satisfied.append(f"Academic percentage ({pct}%) meets the minimum {min_pct}% requirement.")
            breakdown.append({"criterion": "Academic Score", "points_earned": 30, "max_points": 30, "note": f"{pct}% >= {min_pct}% minimum."})
        else:
            missing_reqs.append(f"Minimum academic percentage is {min_pct}% (your profile shows {pct}%).")
            breakdown.append({"criterion": "Academic Score", "points_earned": 0, "max_points": 30, "note": f"{pct}% is below {min_pct}%."})
    else:
        satisfied.append("No minimum academic percentage cutoff.")
        breakdown.append({"criterion": "Academic Score", "points_earned": 30, "max_points": 30, "note": "No minimum percentage cutoff."})

    # 3. Financial Background (15 points, only when relevant)
    income = (student.get("financial_background") or "").strip()
    if allowed_income:
        if not income or income == "Prefer not to say":
            missing_fields.append("Financial Background (Income Bracket)")
            breakdown.append({"criterion": "Financial Need Criteria", "points_earned": 0, "max_points": 15, "note": f"Opportunity requires income in: {', '.join(allowed_income)}."})
        elif income in allowed_income:
            satisfied.append(f"Family income bracket ('{income}') qualifies for financial criteria.")
            breakdown.append({"criterion": "Financial Need Criteria", "points_earned": 15, "max_points": 15, "note": f"Matched '{income}'."})
        else:
            missing_reqs.append(f"Requires family income in {', '.join(allowed_income)} (your profile shows '{income}').")
            breakdown.append({"criterion": "Financial Need Criteria", "points_earned": 0, "max_points": 15, "note": f"'{income}' outside eligible brackets."})
    else:
        breakdown.append({"criterion": "Financial Criteria", "points_earned": 15, "max_points": 15, "note": "Open regardless of financial background."})

    # 4. Skills & Course/Branch Alignment (20 points)
    student_skills = {s.strip().lower() for s in (student.get("skills") or []) if s.strip()}
    student_interests = {i.strip().lower() for i in (student.get("career_interests") or []) if i.strip()}
    course_branch = (student.get("course_branch") or "").strip().lower()

    skill_points = 20
    skill_notes = []
    if required_skills:
        req_lower = {s.lower() for s in required_skills}
        overlap = student_skills.intersection(req_lower)
        if not student_skills:
            missing_fields.append("Skills")
            skill_points = 5
            skill_notes.append(f"Recommended skills: {', '.join(required_skills)}.")
        elif overlap:
            satisfied.append(f"Matching skills found: {', '.join(sorted(overlap)).title()}.")
            skill_notes.append(f"Matched {len(overlap)} skill(s): {', '.join(sorted(overlap))}.")
        else:
            skill_points = 8
            skill_notes.append(f"Helpful skills to highlight or learn: {', '.join(required_skills)}.")
    else:
        skill_notes.append("No strict technical skill prerequisite.")

    if preferred_branches and course_branch:
        if any(b.lower() in course_branch or course_branch in b.lower() for b in preferred_branches):
            satisfied.append(f"Your course/branch ('{student.get('course_branch')}') aligns with preferred streams.")
        else:
            skill_points = max(0, skill_points - 5)
            skill_notes.append(f"Preferred branches: {', '.join(preferred_branches)}.")
    elif student_interests:
        cat_lower = opportunity.get("category", "").lower()
        title_desc = (opportunity.get("title", "") + " " + opportunity.get("description", "")).lower()
        if any(interest in title_desc or interest in cat_lower for interest in student_interests):
            skill_notes.append("Aligns with your career interests.")

    breakdown.append({
        "criterion": "Skills & Stream Alignment",
        "points_earned": skill_points,
        "max_points": 20,
        "note": " ".join(skill_notes) if skill_notes else "Good general fit.",
    })

    total_score = sum(item["points_earned"] for item in breakdown)

    if missing_reqs:
        status = "Not eligible"
        next_steps = [
            "Review the specific missing requirement(s) listed under 'Why Not Eligible?'.",
            "Use Opportunity Radar to find alternative programmes that match your current profile.",
            "Ask PathBridge Buddy for similar opportunities you qualify for right now."
        ]
    elif missing_fields:
        status = "More information required"
        next_steps = [
            f"Update your profile with: {', '.join(missing_fields)}.",
            "Re-run the eligibility check to confirm your final status."
        ]
    else:
        status = "Eligible"
        next_steps = [
            "Save this opportunity to your Deadline Tracker.",
            "Check the Document Checklist and mark required documents as prepared.",
            "Open PathBridge Buddy for step-by-step application guidance."
        ]

    return {
        "opportunity_id": opportunity["id"],
        "status": status,
        "match_score": min(100, max(0, int(total_score))),
        "match_breakdown": breakdown,
        "satisfied_requirements": satisfied,
        "missing_requirements": missing_reqs,
        "missing_profile_fields": missing_fields,
        "next_steps": next_steps,
        "verified_rules_note": "Eligibility status and match breakdown are computed deterministically from the opportunity's verified criteria and your profile.",
    }
