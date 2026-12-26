"""Current affairs (ExamRobot's CA Carta): priority-filtered daily news + linked MCQs."""

from fastapi import APIRouter, Depends, HTTPException

from lib.auth import add_xp, current_user, require_user, touch_activity, utcnow
from lib.db import db
from models.content import CurrentAffairDetail, CurrentAffairOut, QuestionPublic

router = APIRouter(prefix="/current-affairs")


@router.get("", response_model=list[CurrentAffairOut])
async def list_affairs(priority: str | None = None, limit: int = 30, user: dict | None = Depends(current_user)):
    query = {"priority": priority} if priority else {}
    docs = await db.current_affairs.find(query).sort("date", -1).to_list(limit)
    read_ids: set[str] = set()
    if user:
        reads = await db.ca_reads.find({"user_id": user["id"]}).to_list(1000)
        read_ids = {r["ca_id"] for r in reads}
    return [CurrentAffairOut(**{**d, "read": d["id"] in read_ids}) for d in docs]


@router.get("/{ca_id}", response_model=CurrentAffairDetail)
async def get_affair(ca_id: str, user: dict | None = Depends(current_user)):
    doc = await db.current_affairs.find_one({"id": ca_id})
    if not doc:
        raise HTTPException(status_code=404, detail="current affair not found")
    read = False
    if user:
        read = await db.ca_reads.find_one({"user_id": user["id"], "ca_id": ca_id}) is not None
    questions = await db.questions.find({"ca_id": ca_id}).sort("created_at", 1).to_list(10)
    return CurrentAffairDetail(
        affair=CurrentAffairOut(**{**doc, "read": read}),
        questions=[QuestionPublic(**q) for q in questions],
    )


@router.post("/{ca_id}/read")
async def mark_read(ca_id: str, user: dict = Depends(require_user)):
    affair = await db.current_affairs.find_one({"id": ca_id})
    if not affair:
        raise HTTPException(status_code=404, detail="current affair not found")
    first = await db.ca_reads.find_one({"user_id": user["id"], "ca_id": ca_id}) is None
    if first:
        await db.ca_reads.insert_one({"user_id": user["id"], "ca_id": ca_id, "read_at": utcnow()})
        user = await touch_activity(user)
        await add_xp(user, 2)
    return {"ok": True, "read": True}
