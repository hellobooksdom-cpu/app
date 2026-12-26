"""Auth routes: signup / login / logout / me — httpOnly cookie sessions."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response

from lib.auth import (
    COOKIE_NAME,
    add_xp,
    create_session,
    current_user,
    destroy_session,
    hash_password,
    role_of,
    set_session_cookie,
    touch_activity,
    verify_password,
)
from lib.db import db
from models.auth import UserCreate, UserLogin, UserOut

router = APIRouter(prefix="/auth")


def _out(doc: dict) -> UserOut:
    return UserOut(
        id=doc["id"],
        name=doc["name"],
        email=doc["email"],
        streak_count=doc.get("streak_count", 0),
        streak_last=doc.get("streak_last"),
        xp=doc.get("xp", 0),
        role=role_of(doc),
        created_at=doc.get("created_at") or datetime.now(timezone.utc),
    )


@router.post("/signup", response_model=UserOut)
async def signup(input: UserCreate, response: Response):
    if len(input.password) < 8:
        raise HTTPException(status_code=422, detail="password must be at least 8 characters")
    email = input.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="an account with this email already exists")
    doc = {
        "id": str(uuid.uuid4()),
        "name": input.name.strip() or "Aspirant",
        "email": email,
        "password_hash": hash_password(input.password),
        "created_at": datetime.now(timezone.utc),
        "streak_count": 0,
        "streak_last": None,
        "xp": 0,
    }
    await db.users.insert_one(doc)
    set_session_cookie(response, await create_session(doc["id"]))
    return _out(doc)


@router.post("/login", response_model=UserOut)
async def login(input: UserLogin, response: Response):
    doc = await db.users.find_one({"email": input.email.lower()})
    if not doc or not verify_password(input.password, doc.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="invalid email or password")
    await touch_activity(doc)  # a returning login keeps the streak alive
    set_session_cookie(response, await create_session(doc["id"]))
    return _out(doc)


@router.post("/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get(COOKIE_NAME)
    if token:
        await destroy_session(token)
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me", response_model=UserOut)
async def me(user: dict | None = Depends(current_user)):
    if user is None:
        raise HTTPException(status_code=401, detail="not signed in")
    return _out(user)
