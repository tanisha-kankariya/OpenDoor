import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import settings
from app.database import db

security = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except Exception:
        return False


def create_access_token(student_id: str, email: str) -> str:
    payload = {
        "sub": student_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")


def register_student(full_name: str, email: str, password: str) -> Dict[str, Any]:
    email_norm = email.strip().lower()
    if db.use_supabase and db.supabase is not None:
        try:
            auth_res = db.supabase.auth.sign_up({"email": email_norm, "password": password})
            if not auth_res.user:
                raise HTTPException(status_code=400, detail="Supabase registration failed")
            student_id = auth_res.user.id
            student = db.create_student(student_id, full_name.strip(), email_norm, "")
            token = auth_res.session.access_token if auth_res.session else create_access_token(student_id, email_norm)
            return {"token": token, "student": student, "auth_mode": "supabase"}
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Registration error: {exc}")

    existing = db.get_student_by_email(email_norm)
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    student_id = str(uuid.uuid4())
    pw_hash = hash_password(password)
    student = db.create_student(student_id, full_name.strip(), email_norm, pw_hash)
    token = create_access_token(student_id, email_norm)
    return {"token": token, "student": student, "auth_mode": "local_demo"}


def login_student(email: str, password: str) -> Dict[str, Any]:
    email_norm = email.strip().lower()
    if db.use_supabase and db.supabase is not None:
        try:
            auth_res = db.supabase.auth.sign_in_with_password({"email": email_norm, "password": password})
            if not auth_res.user or not auth_res.session:
                raise HTTPException(status_code=401, detail="Invalid email or password.")
            student = db.get_student_by_id(auth_res.user.id)
            if not student:
                student = db.create_student(auth_res.user.id, email_norm.split("@")[0], email_norm, "")
            return {"token": auth_res.session.access_token, "student": student, "auth_mode": "supabase"}
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=401, detail="Invalid email or password.")

    student_row = db.get_student_by_email(email_norm)
    if not student_row or not verify_password(password, student_row.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    student = db.get_student_by_id(student_row["id"])
    token = create_access_token(student_row["id"], email_norm)
    return {"token": token, "student": student, "auth_mode": "local_demo"}


def get_current_student(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Dict[str, Any]:
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in.",
        )
    token = credentials.credentials

    if db.use_supabase and db.supabase is not None:
        try:
            user_res = db.supabase.auth.get_user(token)
            if user_res and user_res.user:
                student = db.get_student_by_id(user_res.user.id)
                if student:
                    return student
        except Exception:
            pass

    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        student_id = payload.get("sub")
        if not student_id:
            raise HTTPException(status_code=401, detail="Invalid token.")
        student = db.get_student_by_id(student_id)
        if not student:
            raise HTTPException(status_code=401, detail="Student account not found.")
        return student
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication token.")


def get_optional_student(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[Dict[str, Any]]:
    if not credentials or not credentials.credentials:
        return None
    try:
        return get_current_student(credentials)
    except HTTPException:
        return None
