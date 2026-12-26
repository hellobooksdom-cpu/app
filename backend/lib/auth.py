"""Cookie-session auth: pbkdf2 password hashing, session tokens, current-user dependency."""

import hashlib
import os
import secrets
from datetime import date, datetime, timedelta, timezone

from fastapi import HTTPException, Request, Response

from lib.dates import today_iso
from lib.db import db

COOKIE_NAME = "kr_session"
SESSION_DAYS = 30
_PBKDF2_ITERATIONS = 120_000


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), _PBKDF2_ITERATIONS)
    return f"pbkdf2${_PBKDF2_ITERATIONS}${salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _, iterations, salt, digest = stored.split("$")
        calc = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), int(iterations))
        return secrets.compare_digest(calc.hex(), digest)
    except (ValueError, AttributeError):
        return False


async def create_session(user_id: str) -> str:
    token = secrets.token_urlsafe(32)
    await db.sessions.insert_one(
        {"token": token, "user_id": user_id, "created_at": utcnow(),
         "expires_at": utcnow() + timedelta(days=SESSION_DAYS)}
    )
    return token


def set_session_cookie(response: Response, token: str) -> None:
    # httpOnly cookie on our own origin — rides same-origin /api fetches, never stored in JS.
    response.set_cookie(
        COOKIE_NAME, token, httponly=True, samesite="lax",
        max_age=SESSION_DAYS * 86400, path="/",
    )


async def destroy_session(token: str) -> None:
    await db.sessions.delete_one({"token": token})


async def current_user(request: Request) -> dict | None:
    """The logged-in user document, or None."""
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        return None
    session = await db.sessions.find_one({"token": token})
    if not session:
        return None
    expires = session.get("expires_at")
    if expires and expires.replace(tzinfo=timezone.utc) < utcnow():
        await db.sessions.delete_one({"token": token})
        return None
    return await db.users.find_one({"id": session["user_id"]})


async def require_user(request: Request) -> dict:
    user = await current_user(request)
    if user is None:
        raise HTTPException(status_code=401, detail="sign in to continue")
    return user


def admin_emails() -> set[str]:
    return {e.strip().lower() for e in os.environ.get("ADMIN_EMAILS", "").split(",") if e.strip()}


def role_of(user: dict) -> str:
    # Role derives from the configured admin list at request time — never from client input.
    return "admin" if user.get("email", "").lower() in admin_emails() else "student"


async def require_admin(request: Request) -> dict:
    user = await require_user(request)
    if role_of(user) != "admin":
        raise HTTPException(status_code=403, detail="admin access only")
    return user


async def touch_activity(user: dict) -> dict:
    """Advance the daily streak on any authenticated study action."""
    today = today_iso()
    last = user.get("streak_last")
    if last == today:
        return user
    yesterday = (date.fromisoformat(today) - timedelta(days=1)).isoformat()
    streak = user.get("streak_count", 0) + 1 if last == yesterday else 1
    await db.users.update_one(
        {"id": user["id"]}, {"$set": {"streak_last": today, "streak_count": streak}}
    )
    user["streak_last"], user["streak_count"] = today, streak
    return user


async def add_xp(user: dict, amount: int) -> None:
    await db.users.update_one({"id": user["id"]}, {"$inc": {"xp": amount}})
