"""
Sample Demo Opportunities Dataset for PathBridge.
All entries are clearly marked with is_sample_data=True for hackathon demonstration.
"""

SAMPLE_OPPORTUNITIES = [
    {
        "id": "11111111-1111-4111-8111-111111111101",
        "title": "Merit-cum-Means Rural STEM Scholarship (Sample)",
        "organization": "Vidya Setu Foundation (Sample Org)",
        "category": "Scholarships",
        "description": "Financial support for undergraduate students from small towns and rural districts pursuing engineering, science, or mathematics degrees.",
        "eligibility_summary": "Undergraduate students with at least 65% in previous exam and annual family income below 5 LPA. Priority for non-metro cities.",
        "eligibility_rules": {
            "education_levels": ["Undergraduate"],
            "min_percentage": 65.0,
            "allowed_income_brackets": ["Below 2.5 LPA", "2.5 - 5 LPA"],
            "preferred_branches": ["Computer Science", "Engineering", "Science", "Mathematics", "IT", "Electronics"],
            "required_skills": []
        },
        "benefits": "INR 50,000 per year tuition support + INR 10,000 book & laptop allowance",
        "deadline": "2027-01-15",
        "application_link": "https://example.org/pathbridge-demo/rural-stem-scholarship",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-20",
        "required_documents": [
            "Academic marksheets",
            "Income certificate",
            "Identity proof",
            "Bank details",
            "Bonafide certificate"
        ],
        "application_steps": [
            "Verify your college bonafide status and latest semester marksheet.",
            "Obtain an official family income certificate from your local Tehsildar/revenue office.",
            "Fill out the online scholarship form and upload PDFs under 2MB each.",
            "Submit bank passbook front page for Direct Benefit Transfer (DBT)."
        ],
        "is_hidden_gem": True,
        "is_sample_data": True
    },
    {
        "id": "11111111-1111-4111-8111-111111111102",
        "title": "First-Gen Tech Summer Internship Programme (Sample)",
        "organization": "OpenCivic Labs India (Sample Org)",
        "category": "Internships",
        "description": "Paid 10-week remote software & data internship designed specifically for first-generation college students and tier-2/tier-3 campuses.",
        "eligibility_summary": "Undergraduate or Postgraduate students in CS/IT/allied branches with Python or Web Development skills and minimum 60% aggregate.",
        "eligibility_rules": {
            "education_levels": ["Undergraduate", "Postgraduate"],
            "min_percentage": 60.0,
            "allowed_income_brackets": [],
            "preferred_branches": ["Computer Science", "IT", "Engineering", "Data Science", "BCA", "MCA"],
            "required_skills": ["Python", "JavaScript", "React", "SQL", "HTML", "CSS"]
        },
        "benefits": "INR 20,000/month stipend + 1:1 industry mentorship + pre-placement interview",
        "deadline": "2026-12-28",
        "application_link": "https://example.org/pathbridge-demo/first-gen-tech-internship",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-22",
        "required_documents": [
            "Academic marksheets",
            "Identity proof",
            "Bonafide certificate",
            "Updated Resume / CV"
        ],
        "application_steps": [
            "Prepare a 1-page resume highlighting 1-2 personal or college projects.",
            "Include links to your GitHub or live project demo if available.",
            "Answer two short essay questions on problem-solving and teamwork.",
            "Complete the 45-minute foundational coding assessment after applying."
        ],
        "is_hidden_gem": False,
        "is_sample_data": True
    },
    {
        "id": "11111111-1111-4111-8111-111111111103",
        "title": "Grassroots Social Innovation Fellowship (Sample)",
        "organization": "JanKalyan Youth Network (Sample Org)",
        "category": "Fellowships",
        "description": "A 6-month part-time fellowship supporting students building local solutions in education, healthcare, agriculture, or climate resilience.",
        "eligibility_summary": "Open to Undergraduate, Postgraduate, and Diploma students across all streams with strong community interest.",
        "eligibility_rules": {
            "education_levels": ["Undergraduate", "Postgraduate", "Diploma"],
            "min_percentage": 50.0,
            "allowed_income_brackets": [],
            "preferred_branches": [],
            "required_skills": []
        },
        "benefits": "INR 12,000/month fellowship grant + INR 25,000 micro-project seed fund",
        "deadline": "2027-01-30",
        "application_link": "https://example.org/pathbridge-demo/grassroots-fellowship",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-18",
        "required_documents": [
            "Identity proof",
            "Bonafide certificate",
            "2-page Project Idea Proposal"
        ],
        "application_steps": [
            "Identify a real community challenge in your town or district.",
            "Draft a simple 2-page proposal describing the problem, your solution, and expected impact.",
            "Submit the application along with your student ID or bonafide certificate.",
            "Shortlisted candidates attend a 15-minute online conversation in English or regional language."
        ],
        "is_hidden_gem": True,
        "is_sample_data": True
    },
    {
        "id": "11111111-1111-4111-8111-111111111104",
        "title": "National CivicTech Student Hackathon 2027 (Sample)",
        "organization": "Bharat Digital Builders (Sample Org)",
        "category": "Competitions and hackathons",
        "description": "48-hour online + regional hub hackathon where student teams build accessible public-good software tools.",
        "eligibility_summary": "Open to High School, Diploma, Undergraduate, and Postgraduate students in teams of 2-4.",
        "eligibility_rules": {
            "education_levels": ["High School", "Diploma", "Undergraduate", "Postgraduate"],
            "min_percentage": 0.0,
            "allowed_income_brackets": [],
            "preferred_branches": [],
            "required_skills": []
        },
        "benefits": "INR 2,50,000 prize pool + cloud credits + direct startup incubation interviews",
        "deadline": "2026-12-20",
        "application_link": "https://example.org/pathbridge-demo/civictech-hackathon",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-25",
        "required_documents": [
            "Identity proof",
            "College / School Student ID Card"
        ],
        "application_steps": [
            "Form a team of 2 to 4 students (cross-college teams allowed).",
            "Choose one of the 4 problem statements (Education, Healthcare, FinTech, Accessibility).",
            "Submit a 5-slide idea deck before the registration deadline.",
            "Selected teams build and demo a working prototype during the hackathon weekend."
        ],
        "is_hidden_gem": False,
        "is_sample_data": True
    },
    {
        "id": "11111111-1111-4111-8111-111111111105",
        "title": "Applied AI & Cloud Foundations Free Certification (Sample)",
        "organization": "SkillBharat Open Academy (Sample Org)",
        "category": "Free courses and certifications",
        "description": "100% free, self-paced 8-week certification track covering Python, APIs, SQL, and practical AI deployment with zero exam fee.",
        "eligibility_summary": "Open to all students (High School, Diploma, UG, PG) with basic computer literacy. Low-bandwidth video option included.",
        "eligibility_rules": {
            "education_levels": ["High School", "Diploma", "Undergraduate", "Postgraduate"],
            "min_percentage": 0.0,
            "allowed_income_brackets": [],
            "preferred_branches": [],
            "required_skills": []
        },
        "benefits": "Verified digital certificate + 3 portfolio projects + job board access",
        "deadline": "2027-02-15",
        "application_link": "https://example.org/pathbridge-demo/ai-cloud-free-cert",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-21",
        "required_documents": [
            "Identity proof"
        ],
        "application_steps": [
            "Create a free learner account using your student email or personal email.",
            "Select your preferred learning track and download offline-friendly study notes.",
            "Complete weekly quizzes with at least 70% score.",
            "Submit the final capstone mini-project to unlock your certificate."
        ],
        "is_hidden_gem": True,
        "is_sample_data": True
    },
    {
        "id": "11111111-1111-4111-8111-111111111106",
        "title": "BridgeToIndustry 1:1 Career Mentorship Cohort (Sample)",
        "organization": "Udaan Alumni Collective (Sample Org)",
        "category": "Mentorship programmes",
        "description": "12-week structured mentorship pairing students from non-metro colleges with engineers, designers, and researchers.",
        "eligibility_summary": "Undergraduate or Postgraduate students with at least 60% marks who are seeking career guidance, resume reviews, and mock interviews.",
        "eligibility_rules": {
            "education_levels": ["Undergraduate", "Postgraduate"],
            "min_percentage": 60.0,
            "allowed_income_brackets": [],
            "preferred_branches": [],
            "required_skills": []
        },
        "benefits": "Bi-weekly 1:1 mentor calls + resume & LinkedIn overhaul + 2 mock interviews",
        "deadline": "2027-01-10",
        "application_link": "https://example.org/pathbridge-demo/bridgetoindustry-mentorship",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-19",
        "required_documents": [
            "Academic marksheets",
            "Updated Resume / CV"
        ],
        "application_steps": [
            "Complete your career interest profile and choose 2 target domains.",
            "Write a 150-word note on what you hope to learn from a mentor.",
            "Upload your current resume (even a basic draft is welcome).",
            "Confirm your availability for 1 hour every alternate weekend."
        ],
        "is_hidden_gem": True,
        "is_sample_data": True
    },
    {
        "id": "11111111-1111-4111-8111-111111111107",
        "title": "State Post-Matric Excellence Scholarship (Sample)",
        "organization": "State Higher Education Trust (Sample Org)",
        "category": "Scholarships",
        "description": "Tuition fee waiver and hostel allowance for meritorious students from economically weaker sections.",
        "eligibility_summary": "Undergraduate or Diploma students with minimum 75% marks and family income below 2.5 LPA.",
        "eligibility_rules": {
            "education_levels": ["Undergraduate", "Diploma"],
            "min_percentage": 75.0,
            "allowed_income_brackets": ["Below 2.5 LPA"],
            "preferred_branches": [],
            "required_skills": []
        },
        "benefits": "Full tuition reimbursement up to INR 75,000/year + INR 1,500/month hostel support",
        "deadline": "2026-12-31",
        "application_link": "https://example.org/pathbridge-demo/post-matric-excellence",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-24",
        "required_documents": [
            "Academic marksheets",
            "Income certificate",
            "Identity proof",
            "Bank details",
            "Bonafide certificate"
        ],
        "application_steps": [
            "Keep your Aadhaar-linked bank account details ready.",
            "Get your bonafide certificate signed by your college principal or registrar.",
            "Upload scanned copies of your previous year marksheet and income certificate.",
            "Track institutional verification status after submission."
        ],
        "is_hidden_gem": False,
        "is_sample_data": True
    },
    {
        "id": "11111111-1111-4111-8111-111111111108",
        "title": "Women & Non-Metro Product Design Internship (Sample)",
        "organization": "KalaCraft Digital Studio (Sample Org)",
        "category": "Internships",
        "description": "8-week paid UI/UX & product design internship welcoming self-taught designers from tier-2 and tier-3 towns.",
        "eligibility_summary": "Undergraduate or Postgraduate students with UI/UX, Figma, or Frontend interest and 55%+ marks.",
        "eligibility_rules": {
            "education_levels": ["Undergraduate", "Postgraduate"],
            "min_percentage": 55.0,
            "allowed_income_brackets": [],
            "preferred_branches": ["Design", "Computer Science", "IT", "Arts", "Media"],
            "required_skills": ["Figma", "UI/UX", "CSS", "HTML", "React"]
        },
        "benefits": "INR 18,000/month stipend + design portfolio review + remote work equipment allowance",
        "deadline": "2027-01-20",
        "application_link": "https://example.org/pathbridge-demo/product-design-internship",
        "source_name": "PathBridge Verified Sample Dataset",
        "last_verified_date": "2026-11-23",
        "required_documents": [
            "Identity proof",
            "Design Portfolio or Case Study PDF"
        ],
        "application_steps": [
            "Pick one everyday app you use and document 3 UX improvements in a PDF or Figma link.",
            "Fill out the short application form with your portfolio link.",
            "Attend a 30-minute portfolio walkthrough if shortlisted."
        ],
        "is_hidden_gem": True,
        "is_sample_data": True
    }
]

DEFAULT_CHECKLIST_DOCUMENTS = [
    {"document_name": "Academic marksheets", "category": "Academic"},
    {"document_name": "Income certificate", "category": "Financial"},
    {"document_name": "Identity proof", "category": "Identity"},
    {"document_name": "Bank details", "category": "Financial"},
    {"document_name": "Bonafide certificate", "category": "Academic"},
    {"document_name": "Updated Resume / CV", "category": "Career"},
]
