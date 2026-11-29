from typing import Any, Dict, List, Optional
import httpx

from app.config import settings


LANGUAGE_DEMO_LABELS = {
    "Hindi": {
        "heading": "हिंदी सारांश (Demo Mode Translation)",
        "prefix": "अवसर सारांश:",
        "eligibility_prefix": "पात्रता मानदंड:",
        "benefits_prefix": "लाभ:",
        "note": "नोट: यह एक डेमो अनुवाद है। लाइव AI अनुवाद के लिए .env में GEMINI_API_KEY जोड़ें।",
    },
    "Tamil": {
        "heading": "தமிழ் சுருக்கம் (Demo Mode Translation)",
        "prefix": "வாய்ப்பு விவரம்:",
        "eligibility_prefix": "தகுதி வரம்புகள்:",
        "benefits_prefix": "நன்மைகள்:",
        "note": "குறிப்பு: இது டெமோ மொழிபெயர்ப்பு. நேரடி AI மொழிபெயர்ப்பிற்கு .env இல் API விசையைச் சேர்க்கவும்.",
    },
    "Telugu": {
        "heading": "తెలుగు సారాంశం (Demo Mode Translation)",
        "prefix": "అవకాశం వివరాలు:",
        "eligibility_prefix": "అర్హత ప్రమాణాలు:",
        "benefits_prefix": "ప్రయోజనాలు:",
        "note": "గమనిక: ఇది డెమో అనువాదం. లైవ్ AI అనువాదం కోసం .env లో API కీని జోడించండి.",
    },
    "Bengali": {
        "heading": "বাংলা সারাংশ (Demo Mode Translation)",
        "prefix": "সুযোগের বিবরণ:",
        "eligibility_prefix": "যোগ্যতার শর্তাবলী:",
        "benefits_prefix": "সুবিধাসমূহ:",
        "note": "দ্রষ্টব্য: এটি একটি ডেমো অনুবাদ। লাইভ AI অনুবাদের জন্য .env-এ API কী যোগ করুন।",
    },
    "Marathi": {
        "heading": "मराठी सारांश (Demo Mode Translation)",
        "prefix": "संधीचा तपशील:",
        "eligibility_prefix": "पात्रता निकष:",
        "benefits_prefix": "फायदे:",
        "note": "टीप: हे डेमो भाषांतर आहे. थेट AI भाषांतरासाठी .env मध्ये API की जोडा.",
    },
    "Kannada": {
        "heading": "ಕನ್ನಡ ಸಾರಾಂಶ (Demo Mode Translation)",
        "prefix": "ಅವಕಾಶದ ವಿವರ:",
        "eligibility_prefix": "ಅರ್ಹತಾ ಮಾನದಂಡ:",
        "benefits_prefix": "ಪ್ರಯೋಜನಗಳು:",
        "note": "ಸೂಚನೆ: ಇದು ಡೆಮೊ ಅನುವಾದವಾಗಿದೆ. ಲೈವ್ AI ಅನುವಾದಕ್ಕಾಗಿ .env ನಲ್ಲಿ API ಕೀ ಸೇರಿಸಿ.",
    },
}


async def _call_llm(system_prompt: str, user_prompt: str) -> Optional[str]:
    if settings.ai_mode == "gemini":
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
        )
        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}],
                }
            ],
            "generationConfig": {"temperature": 0.4, "maxOutputTokens": 600},
        }
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                resp = await client.post(url, json=payload)
                resp.raise_for_status()
                data = resp.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]
        except Exception as exc:
            print(f"[Gemini API Error] {exc}")
            return None

    return None


async def generate_eligibility_explanation(
    student: Optional[Dict[str, Any]],
    opportunity: Dict[str, Any],
    rule_result: Dict[str, Any],
) -> Dict[str, str]:
    status = rule_result["status"]
    if settings.ai_mode != "demo":
        system_prompt = (
            "You are PathBridge Eligibility Advisor. Explain eligibility clearly and honestly in simple English. "
            "Never contradict the verified rule engine results. Do not invent eligibility rules."
        )
        user_prompt = (
            f"Opportunity: {opportunity['title']} ({opportunity['organization']})\n"
            f"Verified Status: {status}\n"
            f"Satisfied: {rule_result['satisfied_requirements']}\n"
            f"Missing Requirements: {rule_result['missing_requirements']}\n"
            f"Missing Profile Fields: {rule_result['missing_profile_fields']}\n"
            f"Student Education: {student.get('education_level') if student else 'Guest'}, "
            f"Percentage: {student.get('academic_percentage') if student else 'Unknown'}\n"
            "Write a friendly 3-4 sentence explanation of why they got this result and what to do next."
        )
        ai_text = await _call_llm(system_prompt, user_prompt)
        if ai_text:
            return {"ai_explanation": ai_text.strip(), "ai_mode": settings.ai_mode}

    # Clearly labelled Demo Mode explanation
    if status == "Eligible":
        text = (
            f"[AI Demo Mode] Great news! Based on the verified rules for '{opportunity['title']}', "
            f"your profile meets all core criteria (Match Score: {rule_result['match_score']}%). "
            f"Focus on preparing your required documents ({', '.join(opportunity.get('required_documents', [])[:3])}) "
            f"before the {opportunity['deadline']} deadline."
        )
    elif status == "Not eligible":
        reasons = "; ".join(rule_result["missing_requirements"])
        text = (
            f"[AI Demo Mode] You are currently not eligible for '{opportunity['title']}' because: {reasons} "
            "Don't get discouraged — check Opportunity Radar on PathBridge for scholarships, fellowships, or "
            "internships tailored to your exact academic stage and background."
        )
    else:
        fields = ", ".join(rule_result["missing_profile_fields"])
        text = (
            f"[AI Demo Mode] We need a bit more information ({fields}) to give you a final eligibility verdict. "
            "Complete those fields in your Student Profile, and PathBridge will immediately verify every requirement."
        )
    return {"ai_explanation": text, "ai_mode": "demo"}


async def chat_with_buddy(
    message: str,
    student: Optional[Dict[str, Any]],
    opportunity: Optional[Dict[str, Any]],
    language: str = "English",
    history: Optional[List[Dict[str, str]]] = None,
) -> Dict[str, str]:
    opp_context = ""
    if opportunity:
        opp_context = (
            f"\nSelected Opportunity: {opportunity['title']} by {opportunity['organization']}\n"
            f"Category: {opportunity['category']}\n"
            f"Eligibility: {opportunity['eligibility_summary']}\n"
            f"Benefits: {opportunity['benefits']}\n"
            f"Deadline: {opportunity['deadline']}\n"
            f"Required Documents: {', '.join(opportunity.get('required_documents', []))}\n"
            f"Steps: {', '.join(opportunity.get('application_steps', []))}\n"
        )

    student_context = ""
    if student:
        student_context = (
            f"\nStudent Profile: {student.get('full_name')}, "
            f"Education: {student.get('education_level') or 'Not set'}, "
            f"Course: {student.get('course_branch') or 'Not set'}, "
            f"State/City: {student.get('city') or ''}, {student.get('state') or ''}, "
            f"Skills: {', '.join(student.get('skills') or [])}\n"
        )

    if settings.ai_mode != "demo":
        system_prompt = (
            "You are PathBridge Buddy, a warm, encouraging AI mentor helping students from small towns and "
            "underrepresented backgrounds understand and apply for opportunities. "
            "Use simple, jargon-free language. Give structured, actionable steps. "
            f"Respond in {language}."
        )
        history_text = ""
        if history:
            recent = history[-4:]
            history_text = "\n".join(f"{h.get('role', 'user')}: {h.get('content', '')}" for h in recent)
        user_prompt = f"{student_context}{opp_context}\nConversation:\n{history_text}\nStudent question: {message}"
        ai_reply = await _call_llm(system_prompt, user_prompt)
        if ai_reply:
            return {"reply": ai_reply.strip(), "ai_mode": settings.ai_mode}

    # Rich, helpful Demo Mode responses
    msg_lower = message.lower()
    if any(k in msg_lower for k in ["scam", "fake", "upi", "fee", "whatsapp", "otp", "fraud"]):
        reply = (
            "[PathBridge Scam Shield — Demo Mode]\n\n"
            "🚩 **High-Risk Red Flags Detected:**\n"
            "• Legitimate scholarships and government/NGO fellowships **never** charge a ₹199 registration fee or ask for UPI/OTP transfers.\n"
            "• Always verify the official `.gov.in`, `.org`, or verified institution domain before uploading Aadhaar or bank details.\n"
            "• Check the opportunity directly inside PathBridge's verified directory instead of forwarded WhatsApp links."
        )
    elif opportunity and any(k in msg_lower for k in ["document", "paper", "certificate", "upload"]):
        docs = opportunity.get("required_documents", [])
        reply = (
            f"[PathBridge Buddy — Demo Mode]\n\n"
            f"For **{opportunity['title']}**, you only need these specific documents:\n"
            + "\n".join(f"• {d}" for d in docs)
            + "\n\nTip: Scan each document clearly in PDF format (under 2MB) and mark them off in your PathBridge Document Checklist!"
        )
    elif opportunity and any(k in msg_lower for k in ["step", "apply", "how", "process", "guide"]):
        steps = opportunity.get("application_steps", [])
        reply = (
            f"[PathBridge Buddy — Demo Mode]\n\n"
            f"Here is your simple step-by-step plan for **{opportunity['title']}**:\n"
            + "\n".join(f"{idx + 1}. {s}" for idx, s in enumerate(steps))
            + f"\n\nTarget deadline: **{opportunity['deadline']}**. Try to finish 3 days early to avoid last-minute portal slowdowns."
        )
    elif any(k in msg_lower for k in ["draft", "essay", "sop", "answer", "statement", "write"]):
        name = student.get("full_name", "Student") if student else "Student"
        course = student.get("course_branch", "your field of study") if student else "your field of study"
        city = student.get("city") or student.get("state") or "your hometown" if student else "your hometown"
        target = opportunity["title"] if opportunity else "this opportunity"
        reply = (
            f"[PathBridge Buddy — Demo Mode]\n\n"
            f"Here is a strong, honest starter draft you can customize for **{target}**:\n\n"
            f"\"I am {name}, currently pursuing {course} from {city}. Growing up with limited access to formal career networks, "
            f"I have built strong self-discipline and hands-on curiosity. Through {target}, I aim to deepen my skills, "
            f"contribute to real-world projects, and bring these learnings back to peers in my community.\"\n\n"
            "To make it even stronger, add 1 specific project, competition, or challenge you overcame!"
        )
    else:
        opp_hint = f" about **{opportunity['title']}**" if opportunity else ""
        reply = (
            f"[PathBridge Buddy — Demo Mode]\n\n"
            f"I'm here to help you{opp_hint}! You can ask me to:\n"
            "• **Explain eligibility** in simple terms\n"
            "• **List step-by-step instructions** to apply\n"
            "• **Clarify required documents** (like bonafide or income certificates)\n"
            "• **Draft or improve** your application short-answer response\n\n"
            "*(Note: Live LLM API key is not configured, so you are seeing PathBridge Buddy's structured Demo Mode.)*"
        )

    return {"reply": reply, "ai_mode": "demo"}


async def translate_opportunity(opportunity: Dict[str, Any], language: str) -> Dict[str, Any]:
    if language.lower() == "english":
        return {
            "language": "English",
            "title": opportunity["title"],
            "description": opportunity["description"],
            "eligibility_summary": opportunity["eligibility_summary"],
            "benefits": opportunity["benefits"],
            "ai_mode": "native",
            "note": "",
        }

    if settings.ai_mode != "demo":
        system_prompt = (
            f"Translate the following student opportunity details accurately into simple, natural {language}. "
            "Keep numbers, percentages, and currency clear. Return plain text with 3 labeled lines: "
            "Description:, Eligibility:, Benefits:."
        )
        user_prompt = (
            f"Title: {opportunity['title']}\n"
            f"Description: {opportunity['description']}\n"
            f"Eligibility: {opportunity['eligibility_summary']}\n"
            f"Benefits: {opportunity['benefits']}"
        )
        ai_text = await _call_llm(system_prompt, user_prompt)
        if ai_text:
            return {
                "language": language,
                "title": opportunity["title"],
                "translated_block": ai_text.strip(),
                "ai_mode": settings.ai_mode,
                "note": f"Translated into {language} using PathBridge AI.",
            }

    labels = LANGUAGE_DEMO_LABELS.get(
        language,
        {
            "heading": f"{language} Summary (Demo Mode)",
            "prefix": "Summary:",
            "eligibility_prefix": "Eligibility:",
            "benefits_prefix": "Benefits:",
            "note": "Demo translation mode active.",
        },
    )
    translated_block = (
        f"{labels['heading']}\n"
        f"• {labels['prefix']} {opportunity['description']}\n"
        f"• {labels['eligibility_prefix']} {opportunity['eligibility_summary']}\n"
        f"• {labels['benefits_prefix']} {opportunity['benefits']}"
    )
    return {
        "language": language,
        "title": opportunity["title"],
        "translated_block": translated_block,
        "ai_mode": "demo",
        "note": labels["note"],
    }
