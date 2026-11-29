-- PathBridge Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to initialize the database.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Students table (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    education_level TEXT, -- e.g., 'High School', 'Undergraduate', 'Postgraduate', 'Diploma'
    college_university TEXT,
    course_branch TEXT,
    academic_percentage NUMERIC(5,2),
    state TEXT,
    city TEXT,
    skills TEXT[] DEFAULT '{}',
    career_interests TEXT[] DEFAULT '{}',
    financial_background TEXT, -- Optional: e.g., 'Below 2.5 LPA', '2.5 - 5 LPA', '5 - 8 LPA', 'Above 8 LPA', 'Prefer not to say'
    preferred_language TEXT DEFAULT 'English',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Opportunities table
CREATE TABLE IF NOT EXISTS public.opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    organization TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN (
        'Scholarships',
        'Internships',
        'Fellowships',
        'Competitions and hackathons',
        'Free courses and certifications',
        'Mentorship programmes'
    )),
    description TEXT NOT NULL,
    eligibility_summary TEXT NOT NULL,
    eligibility_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    benefits TEXT NOT NULL,
    deadline DATE NOT NULL,
    application_link TEXT NOT NULL,
    source_name TEXT NOT NULL,
    last_verified_date DATE NOT NULL,
    required_documents TEXT[] DEFAULT '{}',
    application_steps TEXT[] DEFAULT '{}',
    is_hidden_gem BOOLEAN DEFAULT FALSE, -- Used for Opportunity Radar
    is_sample_data BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Saved Opportunities table
CREATE TABLE IF NOT EXISTS public.saved_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, opportunity_id)
);

-- 4. Applications table
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'Interested' CHECK (status IN (
        'Interested',
        'Saved',
        'In Progress',
        'Applied',
        'Selected',
        'Not Selected'
    )),
    notes TEXT DEFAULT '',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, opportunity_id)
);

-- 5. Student Documents table
CREATE TABLE IF NOT EXISTS public.student_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    document_name TEXT NOT NULL,
    category TEXT DEFAULT 'General',
    is_prepared BOOLEAN DEFAULT FALSE,
    notes TEXT DEFAULT '',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, document_name)
);

-- 6. Deadline Reminders table
CREATE TABLE IF NOT EXISTS public.deadline_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    remind_on DATE NOT NULL,
    is_dismissed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, opportunity_id)
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deadline_reminders ENABLE ROW LEVEL SECURITY;

-- Opportunities are publicly readable by all authenticated & anonymous users
CREATE POLICY "Opportunities are publicly readable"
    ON public.opportunities FOR SELECT
    USING (true);

-- Students can only view and update their own profile
CREATE POLICY "Students can view own profile"
    ON public.students FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Students can insert own profile"
    ON public.students FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Students can update own profile"
    ON public.students FOR UPDATE
    USING (auth.uid() = id);

-- Saved opportunities: student-owned only
CREATE POLICY "Students manage own saved opportunities"
    ON public.saved_opportunities FOR ALL
    USING (auth.uid() = student_id)
    WITH CHECK (auth.uid() = student_id);

-- Applications: student-owned only
CREATE POLICY "Students manage own applications"
    ON public.applications FOR ALL
    USING (auth.uid() = student_id)
    WITH CHECK (auth.uid() = student_id);

-- Student documents: student-owned only
CREATE POLICY "Students manage own documents"
    ON public.student_documents FOR ALL
    USING (auth.uid() = student_id)
    WITH CHECK (auth.uid() = student_id);

-- Deadline reminders: student-owned only
CREATE POLICY "Students manage own reminders"
    ON public.deadline_reminders FOR ALL
    USING (auth.uid() = student_id)
    WITH CHECK (auth.uid() = student_id);

-- ==========================================
-- SEED SAMPLE DEMO OPPORTUNITIES
-- ==========================================

INSERT INTO public.opportunities (
    id, title, organization, category, description,
    eligibility_summary, eligibility_rules, benefits, deadline,
    application_link, source_name, last_verified_date,
    required_documents, application_steps, is_hidden_gem, is_sample_data
) VALUES
(
    '11111111-1111-4111-8111-111111111101',
    'Merit-cum-Means Rural STEM Scholarship (Sample)',
    'Vidya Setu Foundation (Sample Org)',
    'Scholarships',
    'Financial support for undergraduate students from small towns and rural districts pursuing engineering, science, or mathematics degrees.',
    'Undergraduate students with at least 65% in previous exam and annual family income below 5 LPA. Priority for non-metro cities.',
    '{"education_levels":["Undergraduate"],"min_percentage":65.0,"allowed_income_brackets":["Below 2.5 LPA","2.5 - 5 LPA"],"preferred_branches":["Computer Science","Engineering","Science","Mathematics","IT","Electronics"],"required_skills":[]}'::jsonb,
    'INR 50,000 per year tuition support + INR 10,000 book & laptop allowance',
    '2027-01-15',
    'https://example.org/pathbridge-demo/rural-stem-scholarship',
    'PathBridge Verified Sample Dataset',
    '2026-11-20',
    ARRAY['Academic marksheets','Income certificate','Identity proof','Bank details','Bonafide certificate'],
    ARRAY['Verify your college bonafide status and latest semester marksheet.','Obtain an official family income certificate from your local Tehsildar/revenue office.','Fill out the online scholarship form and upload PDFs under 2MB each.','Submit bank passbook front page for Direct Benefit Transfer (DBT).'],
    TRUE,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111102',
    'First-Gen Tech Summer Internship Programme (Sample)',
    'OpenCivic Labs India (Sample Org)',
    'Internships',
    'Paid 10-week remote software & data internship designed specifically for first-generation college students and tier-2/tier-3 campuses.',
    'Undergraduate or Postgraduate students in CS/IT/allied branches with Python or Web Development skills and minimum 60% aggregate.',
    '{"education_levels":["Undergraduate","Postgraduate"],"min_percentage":60.0,"allowed_income_brackets":[],"preferred_branches":["Computer Science","IT","Engineering","Data Science","BCA","MCA"],"required_skills":["Python","JavaScript","React","SQL","HTML","CSS"]}'::jsonb,
    'INR 20,000/month stipend + 1:1 industry mentorship + pre-placement interview',
    '2026-12-28',
    'https://example.org/pathbridge-demo/first-gen-tech-internship',
    'PathBridge Verified Sample Dataset',
    '2026-11-22',
    ARRAY['Academic marksheets','Identity proof','Bonafide certificate','Updated Resume / CV'],
    ARRAY['Prepare a 1-page resume highlighting 1-2 personal or college projects.','Include links to your GitHub or live project demo if available.','Answer two short essay questions on problem-solving and teamwork.','Complete the 45-minute foundational coding assessment after applying.'],
    FALSE,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111103',
    'Grassroots Social Innovation Fellowship (Sample)',
    'JanKalyan Youth Network (Sample Org)',
    'Fellowships',
    'A 6-month part-time fellowship supporting students building local solutions in education, healthcare, agriculture, or climate resilience.',
    'Open to Undergraduate, Postgraduate, and Diploma students across all streams with strong community interest.',
    '{"education_levels":["Undergraduate","Postgraduate","Diploma"],"min_percentage":50.0,"allowed_income_brackets":[],"preferred_branches":[],"required_skills":[]}'::jsonb,
    'INR 12,000/month fellowship grant + INR 25,000 micro-project seed fund',
    '2027-01-30',
    'https://example.org/pathbridge-demo/grassroots-fellowship',
    'PathBridge Verified Sample Dataset',
    '2026-11-18',
    ARRAY['Identity proof','Bonafide certificate','2-page Project Idea Proposal'],
    ARRAY['Identify a real community challenge in your town or district.','Draft a simple 2-page proposal describing the problem, your solution, and expected impact.','Submit the application along with your student ID or bonafide certificate.','Shortlisted candidates attend a 15-minute online conversation in English or regional language.'],
    TRUE,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111104',
    'National CivicTech Student Hackathon 2027 (Sample)',
    'Bharat Digital Builders (Sample Org)',
    'Competitions and hackathons',
    '48-hour online + regional hub hackathon where student teams build accessible public-good software tools.',
    'Open to High School, Diploma, Undergraduate, and Postgraduate students in teams of 2-4.',
    '{"education_levels":["High School","Diploma","Undergraduate","Postgraduate"],"min_percentage":0.0,"allowed_income_brackets":[],"preferred_branches":[],"required_skills":[]}'::jsonb,
    'INR 2,50,000 prize pool + cloud credits + direct startup incubation interviews',
    '2026-12-20',
    'https://example.org/pathbridge-demo/civictech-hackathon',
    'PathBridge Verified Sample Dataset',
    '2026-11-25',
    ARRAY['Identity proof','College / School Student ID Card'],
    ARRAY['Form a team of 2 to 4 students (cross-college teams allowed).','Choose one of the 4 problem statements (Education, Healthcare, FinTech, Accessibility).','Submit a 5-slide idea deck before the registration deadline.','Selected teams build and demo a working prototype during the hackathon weekend.'],
    FALSE,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111105',
    'Applied AI & Cloud Foundations Free Certification (Sample)',
    'SkillBharat Open Academy (Sample Org)',
    'Free courses and certifications',
    '100% free, self-paced 8-week certification track covering Python, APIs, SQL, and practical AI deployment with zero exam fee.',
    'Open to all students (High School, Diploma, UG, PG) with basic computer literacy. Low-bandwidth video option included.',
    '{"education_levels":["High School","Diploma","Undergraduate","Postgraduate"],"min_percentage":0.0,"allowed_income_brackets":[],"preferred_branches":[],"required_skills":[]}'::jsonb,
    'Verified digital certificate + 3 portfolio projects + job board access',
    '2027-02-15',
    'https://example.org/pathbridge-demo/ai-cloud-free-cert',
    'PathBridge Verified Sample Dataset',
    '2026-11-21',
    ARRAY['Identity proof'],
    ARRAY['Create a free learner account using your student email or personal email.','Select your preferred learning track and download offline-friendly study notes.','Complete weekly quizzes with at least 70% score.','Submit the final capstone mini-project to unlock your certificate.'],
    TRUE,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111106',
    'BridgeToIndustry 1:1 Career Mentorship Cohort (Sample)',
    'Udaan Alumni Collective (Sample Org)',
    'Mentorship programmes',
    '12-week structured mentorship pairing students from non-metro colleges with engineers, designers, and researchers.',
    'Undergraduate or Postgraduate students with at least 60% marks who are seeking career guidance, resume reviews, and mock interviews.',
    '{"education_levels":["Undergraduate","Postgraduate"],"min_percentage":60.0,"allowed_income_brackets":[],"preferred_branches":[],"required_skills":[]}'::jsonb,
    'Bi-weekly 1:1 mentor calls + resume & LinkedIn overhaul + 2 mock interviews',
    '2027-01-10',
    'https://example.org/pathbridge-demo/bridgetoindustry-mentorship',
    'PathBridge Verified Sample Dataset',
    '2026-11-19',
    ARRAY['Academic marksheets','Updated Resume / CV'],
    ARRAY['Complete your career interest profile and choose 2 target domains.','Write a 150-word note on what you hope to learn from a mentor.','Upload your current resume (even a basic draft is welcome).','Confirm your availability for 1 hour every alternate weekend.'],
    TRUE,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111107',
    'State Post-Matric Excellence Scholarship (Sample)',
    'State Higher Education Trust (Sample Org)',
    'Scholarships',
    'Tuition fee waiver and hostel allowance for meritorious students from economically weaker sections.',
    'Undergraduate or Diploma students with minimum 75% marks and family income below 2.5 LPA.',
    '{"education_levels":["Undergraduate","Diploma"],"min_percentage":75.0,"allowed_income_brackets":["Below 2.5 LPA"],"preferred_branches":[],"required_skills":[]}'::jsonb,
    'Full tuition reimbursement up to INR 75,000/year + INR 1,500/month hostel support',
    '2026-12-31',
    'https://example.org/pathbridge-demo/post-matric-excellence',
    'PathBridge Verified Sample Dataset',
    '2026-11-24',
    ARRAY['Academic marksheets','Income certificate','Identity proof','Bank details','Bonafide certificate'],
    ARRAY['Keep your Aadhaar-linked bank account details ready.','Get your bonafide certificate signed by your college principal or registrar.','Upload scanned copies of your previous year marksheet and income certificate.','Track institutional verification status after submission.'],
    FALSE,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111108',
    'Women & Non-Metro Product Design Internship (Sample)',
    'KalaCraft Digital Studio (Sample Org)',
    'Internships',
    '8-week paid UI/UX & product design internship welcoming self-taught designers from tier-2 and tier-3 towns.',
    'Undergraduate or Postgraduate students with UI/UX, Figma, or Frontend interest and 55%+ marks.',
    '{"education_levels":["Undergraduate","Postgraduate"],"min_percentage":55.0,"allowed_income_brackets":[],"preferred_branches":["Design","Computer Science","IT","Arts","Media"],"required_skills":["Figma","UI/UX","CSS","HTML","React"]}'::jsonb,
    'INR 18,000/month stipend + design portfolio review + remote work equipment allowance',
    '2027-01-20',
    'https://example.org/pathbridge-demo/product-design-internship',
    'PathBridge Verified Sample Dataset',
    '2026-11-23',
    ARRAY['Identity proof','Design Portfolio or Case Study PDF'],
    ARRAY['Pick one everyday app you use and document 3 UX improvements in a PDF or Figma link.','Fill out the short application form with your portfolio link.','Attend a 30-minute portfolio walkthrough if shortlisted.'],
    TRUE,
    TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

-- Explicit Data API role grants
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON public.opportunities TO anon, authenticated, service_role;
GRANT ALL ON public.students, public.saved_opportunities, public.applications, public.student_documents, public.deadline_reminders TO authenticated, service_role;
GRANT ALL ON public.opportunities TO service_role;
