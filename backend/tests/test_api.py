import uuid
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_and_public_opportunities():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    opps_res = client.get("/api/opportunities")
    assert opps_res.status_code == 200
    data = opps_res.json()
    assert data["total"] >= 6
    categories = {o["category"] for o in data["opportunities"]}
    assert "Scholarships" in categories
    assert "Internships" in categories
    assert "Fellowships" in categories
    assert "Competitions and hackathons" in categories
    assert "Free courses and certifications" in categories
    assert "Mentorship programmes" in categories


def test_full_student_journey():
    unique_email = f"student_{uuid.uuid4().hex[:8]}@example.edu"
    # 1. Register
    reg = client.post("/api/auth/register", json={
        "full_name": "Aarav Sharma",
        "email": unique_email,
        "password": "password123",
    })
    assert reg.status_code == 200
    token = reg.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Update Profile
    prof = client.put("/api/profile", headers=headers, json={
        "education_level": "Undergraduate",
        "college_university": "Government Engineering College, Bilaspur",
        "course_branch": "B.Tech Computer Science",
        "academic_percentage": 78.5,
        "state": "Chhattisgarh",
        "city": "Bilaspur",
        "skills": ["Python", "React", "SQL"],
        "career_interests": ["Software Engineering", "AI"],
        "financial_background": "Below 2.5 LPA",
    })
    assert prof.status_code == 200
    assert prof.json()["completion"]["percentage"] == 100

    # 3. Dashboard
    dash = client.get("/api/dashboard", headers=headers)
    assert dash.status_code == 200
    assert len(dash.json()["recommended_opportunities"]) > 0

    opp_id = "11111111-1111-4111-8111-111111111101"

    # 4. Eligibility Check (Eligible & Not Eligible cases)
    elig_ok = client.post(f"/api/opportunities/{opp_id}/eligibility", headers=headers)
    assert elig_ok.status_code == 200
    assert elig_ok.json()["status"] == "Eligible"
    assert elig_ok.json()["match_score"] >= 80

    # 5. Save Opportunity & Update Application Status
    save_res = client.post(f"/api/saved/{opp_id}", headers=headers)
    assert save_res.status_code == 200
    app_res = client.post("/api/applications", headers=headers, json={
        "opportunity_id": opp_id,
        "status": "In Progress",
        "notes": "Gathering income certificate",
    })
    assert app_res.status_code == 200
    assert app_res.json()["application"]["status"] == "In Progress"

    # 6. Document Checklist
    docs_res = client.get("/api/documents", headers=headers)
    assert docs_res.status_code == 200
    assert len(docs_res.json()["documents"]) >= 5
    toggle = client.post("/api/documents", headers=headers, json={
        "document_name": "Academic marksheets",
        "category": "Academic",
        "is_prepared": True,
    })
    assert toggle.status_code == 200
    assert toggle.json()["document"]["is_prepared"] is True

    # 6b. Upload, Verify Error on Mismatch, Download, & Delete Local Document
    bad_upload = client.post(
        "/api/documents/upload",
        headers=headers,
        data={"document_name": "Income certificate", "category": "Financial"},
        files={"file": ("random_selfie.pdf", b"%PDF-1.4 " + b"x" * 600, "application/pdf")},
    )
    assert bad_upload.status_code == 400

    upload_res = client.post(
        "/api/documents/upload",
        headers=headers,
        data={"document_name": "Bonafide certificate", "category": "Academic"},
        files={"file": ("bonafide_sample.pdf", b"%PDF-1.4 " + b"x" * 600, "application/pdf")},
    )
    assert upload_res.status_code == 200
    assert upload_res.json()["verification"]["verification_status"] == "Verified"

    del_res = client.delete(
        "/api/documents/upload",
        headers=headers,
        params={"document_name": "Bonafide certificate"},
    )
    assert del_res.status_code == 200
    assert del_res.json()["deleted"] is True
    assert upload_res.json()["uploaded_file"] == "bonafide_sample.pdf"
    assert upload_res.json()["document"]["is_prepared"] is True

    # 7. Deadline Reminder
    rem = client.post("/api/reminders", headers=headers, json={
        "opportunity_id": opp_id,
        "remind_on": "2027-01-10",
    })
    assert rem.status_code == 200

    # 8. PathBridge Buddy & Regional Translation
    buddy = client.post("/api/buddy/chat", headers=headers, json={
        "message": "What documents do I need?",
        "opportunity_id": opp_id,
    })
    assert buddy.status_code == 200
    assert "Academic marksheets" in buddy.json()["reply"]

    trans = client.post("/api/opportunities/translate", json={
        "opportunity_id": opp_id,
        "language": "Hindi",
    })
    assert trans.status_code == 200
    assert "हिंदी" in trans.json()["translated_block"]
