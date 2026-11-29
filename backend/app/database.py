import json
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.config import settings
from app.seed_data import SAMPLE_OPPORTUNITIES, DEFAULT_CHECKLIST_DOCUMENTS

DB_PATH = Path(__file__).resolve().parent.parent / "pathbridge_local.db"


class DatabaseClient:
    """
    Unified data layer for PathBridge.
    - Uses Supabase PostgreSQL via supabase-py when SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are configured.
    - Falls back cleanly to a local SQLite database for zero-config hackathon testing and development.
    """

    def __init__(self) -> None:
        self.use_supabase = settings.use_supabase
        self.supabase = None
        if self.use_supabase:
            try:
                from supabase import create_client
                self.supabase = create_client(
                    settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
                )
            except Exception:
                self.use_supabase = False
        if not self.use_supabase:
            self._init_sqlite()

    def _get_conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_sqlite(self) -> None:
        with self._get_conn() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS students (
                    id TEXT PRIMARY KEY,
                    full_name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    education_level TEXT DEFAULT '',
                    college_university TEXT DEFAULT '',
                    course_branch TEXT DEFAULT '',
                    academic_percentage REAL,
                    state TEXT DEFAULT '',
                    city TEXT DEFAULT '',
                    skills TEXT DEFAULT '[]',
                    career_interests TEXT DEFAULT '[]',
                    financial_background TEXT DEFAULT '',
                    preferred_language TEXT DEFAULT 'English',
                    created_at TEXT,
                    updated_at TEXT
                );

                CREATE TABLE IF NOT EXISTS opportunities (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    organization TEXT NOT NULL,
                    category TEXT NOT NULL,
                    description TEXT NOT NULL,
                    eligibility_summary TEXT NOT NULL,
                    eligibility_rules TEXT NOT NULL,
                    benefits TEXT NOT NULL,
                    deadline TEXT NOT NULL,
                    application_link TEXT NOT NULL,
                    source_name TEXT NOT NULL,
                    last_verified_date TEXT NOT NULL,
                    required_documents TEXT DEFAULT '[]',
                    application_steps TEXT DEFAULT '[]',
                    is_hidden_gem INTEGER DEFAULT 0,
                    is_sample_data INTEGER DEFAULT 1
                );

                CREATE TABLE IF NOT EXISTS saved_opportunities (
                    id TEXT PRIMARY KEY,
                    student_id TEXT NOT NULL,
                    opportunity_id TEXT NOT NULL,
                    created_at TEXT,
                    UNIQUE(student_id, opportunity_id)
                );

                CREATE TABLE IF NOT EXISTS applications (
                    id TEXT PRIMARY KEY,
                    student_id TEXT NOT NULL,
                    opportunity_id TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'Interested',
                    notes TEXT DEFAULT '',
                    updated_at TEXT,
                    UNIQUE(student_id, opportunity_id)
                );

                CREATE TABLE IF NOT EXISTS student_documents (
                    id TEXT PRIMARY KEY,
                    student_id TEXT NOT NULL,
                    document_name TEXT NOT NULL,
                    category TEXT DEFAULT 'General',
                    is_prepared INTEGER DEFAULT 0,
                    notes TEXT DEFAULT '',
                    updated_at TEXT,
                    UNIQUE(student_id, document_name)
                );

                CREATE TABLE IF NOT EXISTS deadline_reminders (
                    id TEXT PRIMARY KEY,
                    student_id TEXT NOT NULL,
                    opportunity_id TEXT NOT NULL,
                    remind_on TEXT NOT NULL,
                    is_dismissed INTEGER DEFAULT 0,
                    created_at TEXT,
                    UNIQUE(student_id, opportunity_id)
                );
                """
            )
            # Seed sample opportunities if empty
            count = conn.execute("SELECT COUNT(*) FROM opportunities").fetchone()[0]
            if count == 0:
                for opp in SAMPLE_OPPORTUNITIES:
                    conn.execute(
                        """
                        INSERT INTO opportunities (
                            id, title, organization, category, description,
                            eligibility_summary, eligibility_rules, benefits, deadline,
                            application_link, source_name, last_verified_date,
                            required_documents, application_steps, is_hidden_gem, is_sample_data
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            opp["id"],
                            opp["title"],
                            opp["organization"],
                            opp["category"],
                            opp["description"],
                            opp["eligibility_summary"],
                            json.dumps(opp["eligibility_rules"]),
                            opp["benefits"],
                            opp["deadline"],
                            opp["application_link"],
                            opp["source_name"],
                            opp["last_verified_date"],
                            json.dumps(opp["required_documents"]),
                            json.dumps(opp["application_steps"]),
                            1 if opp.get("is_hidden_gem") else 0,
                            1 if opp.get("is_sample_data", True) else 0,
                        ),
                    )
            conn.commit()

    def _now(self) -> str:
        return datetime.now(timezone.utc).isoformat()

    def _row_to_student(self, row: sqlite3.Row) -> Dict[str, Any]:
        d = dict(row)
        d.pop("password_hash", None)
        d["skills"] = json.loads(d.get("skills") or "[]")
        d["career_interests"] = json.loads(d.get("career_interests") or "[]")
        return d

    def _row_to_opp(self, row: sqlite3.Row) -> Dict[str, Any]:
        d = dict(row)
        d["eligibility_rules"] = json.loads(d.get("eligibility_rules") or "{}")
        d["required_documents"] = json.loads(d.get("required_documents") or "[]")
        d["application_steps"] = json.loads(d.get("application_steps") or "[]")
        d["is_hidden_gem"] = bool(d.get("is_hidden_gem"))
        d["is_sample_data"] = bool(d.get("is_sample_data"))
        return d

    # --- Students ---
    def get_student_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            res = self.supabase.table("students").select("*").eq("email", email).execute()
            return res.data[0] if res.data else None
        with self._get_conn() as conn:
            row = conn.execute("SELECT * FROM students WHERE email = ?", (email,)).fetchone()
            if not row:
                return None
            d = dict(row)
            d["skills"] = json.loads(d.get("skills") or "[]")
            d["career_interests"] = json.loads(d.get("career_interests") or "[]")
            return d

    def get_student_by_id(self, student_id: str) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            res = self.supabase.table("students").select("*").eq("id", student_id).execute()
            return res.data[0] if res.data else None
        with self._get_conn() as conn:
            row = conn.execute("SELECT * FROM students WHERE id = ?", (student_id,)).fetchone()
            return self._row_to_student(row) if row else None

    def create_student(self, student_id: str, full_name: str, email: str, password_hash: str) -> Dict[str, Any]:
        now = self._now()
        if self.use_supabase:
            payload = {
                "id": student_id,
                "full_name": full_name,
                "email": email,
                "skills": [],
                "career_interests": [],
                "preferred_language": "English",
            }
            res = self.supabase.table("students").insert(payload).execute()
            student = res.data[0]
        else:
            with self._get_conn() as conn:
                conn.execute(
                    """
                    INSERT INTO students (id, full_name, email, password_hash, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (student_id, full_name, email, password_hash, now, now),
                )
                conn.commit()
            student = self.get_student_by_id(student_id)
        # Initialize default reusable documents
        self.init_default_documents(student_id)
        return student

    def update_student(self, student_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        allowed_fields = {
            "full_name", "education_level", "college_university", "course_branch",
            "academic_percentage", "state", "city", "skills", "career_interests",
            "financial_background", "preferred_language"
        }
        clean = {k: v for k, v in updates.items() if k in allowed_fields and v is not None}
        if not clean:
            return self.get_student_by_id(student_id)
        clean["updated_at"] = self._now()

        if self.use_supabase:
            self.supabase.table("students").update(clean).eq("id", student_id).execute()
            return self.get_student_by_id(student_id)

        set_clauses = []
        values = []
        for k, v in clean.items():
            set_clauses.append(f"{k} = ?")
            if k in ("skills", "career_interests"):
                values.append(json.dumps(v))
            else:
                values.append(v)
        values.append(student_id)
        with self._get_conn() as conn:
            conn.execute(
                f"UPDATE students SET {', '.join(set_clauses)} WHERE id = ?",
                values,
            )
            conn.commit()
        return self.get_student_by_id(student_id)

    # --- Opportunities ---
    def list_opportunities(self) -> List[Dict[str, Any]]:
        if self.use_supabase:
            res = self.supabase.table("opportunities").select("*").execute()
            if not res.data:
                return SAMPLE_OPPORTUNITIES
            return res.data
        with self._get_conn() as conn:
            rows = conn.execute("SELECT * FROM opportunities").fetchall()
            return [self._row_to_opp(r) for r in rows]

    def get_opportunity(self, opp_id: str) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            res = self.supabase.table("opportunities").select("*").eq("id", opp_id).execute()
            if res.data:
                return res.data[0]
            return next((o for o in SAMPLE_OPPORTUNITIES if o["id"] == opp_id), None)
        with self._get_conn() as conn:
            row = conn.execute("SELECT * FROM opportunities WHERE id = ?", (opp_id,)).fetchone()
            return self._row_to_opp(row) if row else None

    # --- Saved Opportunities ---
    def list_saved_ids(self, student_id: str) -> List[str]:
        if self.use_supabase:
            res = self.supabase.table("saved_opportunities").select("opportunity_id").eq("student_id", student_id).execute()
            return [r["opportunity_id"] for r in res.data]
        with self._get_conn() as conn:
            rows = conn.execute(
                "SELECT opportunity_id FROM saved_opportunities WHERE student_id = ?",
                (student_id,),
            ).fetchall()
            return [r["opportunity_id"] for r in rows]

    def save_opportunity(self, student_id: str, opp_id: str) -> bool:
        if self.use_supabase:
            self.supabase.table("saved_opportunities").upsert(
                {"student_id": student_id, "opportunity_id": opp_id},
                on_conflict="student_id,opportunity_id",
            ).execute()
            return True
        with self._get_conn() as conn:
            conn.execute(
                """
                INSERT OR IGNORE INTO saved_opportunities (id, student_id, opportunity_id, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (str(uuid.uuid4()), student_id, opp_id, self._now()),
            )
            conn.commit()
        return True

    def unsave_opportunity(self, student_id: str, opp_id: str) -> bool:
        if self.use_supabase:
            self.supabase.table("saved_opportunities").delete().eq("student_id", student_id).eq("opportunity_id", opp_id).execute()
            return True
        with self._get_conn() as conn:
            conn.execute(
                "DELETE FROM saved_opportunities WHERE student_id = ? AND opportunity_id = ?",
                (student_id, opp_id),
            )
            conn.commit()
        return True

    # --- Applications ---
    def list_applications(self, student_id: str) -> List[Dict[str, Any]]:
        if self.use_supabase:
            res = self.supabase.table("applications").select("*").eq("student_id", student_id).execute()
            return res.data
        with self._get_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM applications WHERE student_id = ? ORDER BY updated_at DESC",
                (student_id,),
            ).fetchall()
            return [dict(r) for r in rows]

    def upsert_application(self, student_id: str, opp_id: str, status: str, notes: str = "") -> Dict[str, Any]:
        now = self._now()
        if self.use_supabase:
            res = self.supabase.table("applications").upsert(
                {
                    "student_id": student_id,
                    "opportunity_id": opp_id,
                    "status": status,
                    "notes": notes,
                    "updated_at": now,
                },
                on_conflict="student_id,opportunity_id",
            ).execute()
            return res.data[0]
        with self._get_conn() as conn:
            existing = conn.execute(
                "SELECT id FROM applications WHERE student_id = ? AND opportunity_id = ?",
                (student_id, opp_id),
            ).fetchone()
            if existing:
                conn.execute(
                    "UPDATE applications SET status = ?, notes = ?, updated_at = ? WHERE id = ?",
                    (status, notes, now, existing["id"]),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO applications (id, student_id, opportunity_id, status, notes, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (str(uuid.uuid4()), student_id, opp_id, status, notes, now),
                )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM applications WHERE student_id = ? AND opportunity_id = ?",
                (student_id, opp_id),
            ).fetchone()
            return dict(row)

    # --- Documents ---
    def init_default_documents(self, student_id: str) -> None:
        for doc in DEFAULT_CHECKLIST_DOCUMENTS:
            self.upsert_document(student_id, doc["document_name"], doc["category"], False, "")

    def list_documents(self, student_id: str) -> List[Dict[str, Any]]:
        if self.use_supabase:
            res = self.supabase.table("student_documents").select("*").eq("student_id", student_id).execute()
            return res.data
        with self._get_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM student_documents WHERE student_id = ? ORDER BY category, document_name",
                (student_id,),
            ).fetchall()
            result = []
            for r in rows:
                d = dict(r)
                d["is_prepared"] = bool(d["is_prepared"])
                result.append(d)
            return result

    def upsert_document(
        self, student_id: str, document_name: str, category: str, is_prepared: bool, notes: str = ""
    ) -> Dict[str, Any]:
        now = self._now()
        if self.use_supabase:
            res = self.supabase.table("student_documents").upsert(
                {
                    "student_id": student_id,
                    "document_name": document_name,
                    "category": category,
                    "is_prepared": is_prepared,
                    "notes": notes,
                    "updated_at": now,
                },
                on_conflict="student_id,document_name",
            ).execute()
            return res.data[0]
        with self._get_conn() as conn:
            existing = conn.execute(
                "SELECT id FROM student_documents WHERE student_id = ? AND document_name = ?",
                (student_id, document_name),
            ).fetchone()
            if existing:
                conn.execute(
                    """
                    UPDATE student_documents
                    SET category = ?, is_prepared = ?, notes = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (category, 1 if is_prepared else 0, notes, now, existing["id"]),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO student_documents (id, student_id, document_name, category, is_prepared, notes, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (str(uuid.uuid4()), student_id, document_name, category, 1 if is_prepared else 0, notes, now),
                )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM student_documents WHERE student_id = ? AND document_name = ?",
                (student_id, document_name),
            ).fetchone()
            d = dict(row)
            d["is_prepared"] = bool(d["is_prepared"])
            return d

    def delete_document(self, student_id: str, document_name: str) -> bool:
        if self.use_supabase:
            self.supabase.table("student_documents").delete().eq("student_id", student_id).eq("document_name", document_name).execute()
            return True
        with self._get_conn() as conn:
            conn.execute(
                "DELETE FROM student_documents WHERE student_id = ? AND document_name = ?",
                (student_id, document_name),
            )
            conn.commit()
        return True

    # --- Deadline Reminders ---
    def list_reminders(self, student_id: str) -> List[Dict[str, Any]]:
        if self.use_supabase:
            res = self.supabase.table("deadline_reminders").select("*").eq("student_id", student_id).execute()
            return res.data
        with self._get_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM deadline_reminders WHERE student_id = ? ORDER BY remind_on ASC",
                (student_id,),
            ).fetchall()
            result = []
            for r in rows:
                d = dict(r)
                d["is_dismissed"] = bool(d["is_dismissed"])
                result.append(d)
            return result

    def upsert_reminder(self, student_id: str, opp_id: str, remind_on: str) -> Dict[str, Any]:
        now = self._now()
        if self.use_supabase:
            res = self.supabase.table("deadline_reminders").upsert(
                {
                    "student_id": student_id,
                    "opportunity_id": opp_id,
                    "remind_on": remind_on,
                    "is_dismissed": False,
                },
                on_conflict="student_id,opportunity_id",
            ).execute()
            return res.data[0]
        with self._get_conn() as conn:
            existing = conn.execute(
                "SELECT id FROM deadline_reminders WHERE student_id = ? AND opportunity_id = ?",
                (student_id, opp_id),
            ).fetchone()
            if existing:
                conn.execute(
                    "UPDATE deadline_reminders SET remind_on = ?, is_dismissed = 0 WHERE id = ?",
                    (remind_on, existing["id"]),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO deadline_reminders (id, student_id, opportunity_id, remind_on, is_dismissed, created_at)
                    VALUES (?, ?, ?, ?, 0, ?)
                    """,
                    (str(uuid.uuid4()), student_id, opp_id, remind_on, now),
                )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM deadline_reminders WHERE student_id = ? AND opportunity_id = ?",
                (student_id, opp_id),
            ).fetchone()
            d = dict(row)
            d["is_dismissed"] = bool(d["is_dismissed"])
            return d

    def delete_reminder(self, student_id: str, opp_id: str) -> bool:
        if self.use_supabase:
            self.supabase.table("deadline_reminders").delete().eq("student_id", student_id).eq("opportunity_id", opp_id).execute()
            return True
        with self._get_conn() as conn:
            conn.execute(
                "DELETE FROM deadline_reminders WHERE student_id = ? AND opportunity_id = ?",
                (student_id, opp_id),
            )
            conn.commit()
        return True


db = DatabaseClient()
