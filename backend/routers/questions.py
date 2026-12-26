"""PYQ practice arena + AI Examiner (topic-to-MCQ generation)."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query

from lib.ai import generate_question
from lib.auth import add_xp, current_user, require_user, touch_activity
from lib.db import db
from models.content import (
    AttemptCreate,
    AttemptResult,
    ExaminerRequest,
    Option,
    Question,
    QuestionPublic,
)

router = APIRouter()


@router.get("/questions", response_model=list[QuestionPublic])
async def list_questions(
    kind: str = "pyq",
    subject: str | None = None,
    year: int | None = None,
    difficulty: str | None = None,
    limit: int = Query(default=20, le=100),
    skip: int = 0,
):
    query: dict = {"kind": kind}
    if subject:
        query["subject"] = subject
    if year:
        query["year"] = year
    if difficulty:
        query["difficulty"] = difficulty
    docs = await db.questions.find(query).sort("year", -1).skip(skip).to_list(limit)
    return [QuestionPublic(**d) for d in docs]


@router.get("/questions/next", response_model=QuestionPublic)
async def next_question(
    subject: str | None = None,
    year: int | None = None,
    difficulty: str | None = None,
    user: dict | None = Depends(current_user),
):
    """Serve one unseen question, freshest PYQ first; seen questions only recycle after exhaustion."""
    query: dict = {"kind": "pyq"}
    if subject:
        query["subject"] = subject
    if year:
        query["year"] = year
    if difficulty:
        query["difficulty"] = difficulty

    if user:
        attempted = await db.attempts.find({"user_id": user["id"]}, {"question_id": 1}).to_list(2000)
        seen = [a["question_id"] for a in attempted]
        query["id"] = {"$nin": seen}
        docs = await db.questions.find(query).sort("year", -1).to_list(1000)
        if not docs:  # exhausted this filter — recycle any question under it
            query.pop("id")
            docs = await db.questions.find(query).sort("year", -1).to_list(1000)
    else:
        docs = await db.questions.find(query).sort("year", -1).to_list(1000)
    if not docs:
        raise HTTPException(status_code=404, detail="no questions match this filter")
    return QuestionPublic(**docs[0])


@router.post("/questions/{question_id}/attempt", response_model=AttemptResult)
async def attempt_question(question_id: str, input: AttemptCreate, user: dict = Depends(require_user)):
    question = await db.questions.find_one({"id": question_id})
    if not question:
        raise HTTPException(status_code=404, detail="question not found")
    selected = input.selected.strip().upper()
    if selected not in {opt["key"] for opt in question["options"]}:
        raise HTTPException(status_code=422, detail=f"selected must be one of {[o['key'] for o in question['options']]}")

    correct = selected == question["answer_key"]
    await db.attempts.insert_one(
        {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "question_id": question_id,
            "selected": selected,
            "is_correct": correct,
            "created_at": datetime.now(timezone.utc),
        }
    )
    user = await touch_activity(user)
    xp = 5 if correct else 1
    await add_xp(user, xp)

    # Community distribution: % of all attempts per option key.
    counts: dict[str, int] = {opt["key"]: 0 for opt in question["options"]}
    total = 0
    async for a in db.attempts.find({"question_id": question_id}):
        sel = a.get("selected")
        if sel in counts:
            counts[sel] += 1
            total += 1
    community = {k: round(v * 100 / total) if total else 0 for k, v in counts.items()}

    return AttemptResult(
        correct=correct,
        answer_key=question["answer_key"],
        explanation=question["explanation"],
        source=question.get("source"),
        trap_note=question.get("trap_note"),
        community=community,
        xp_gained=xp,
        streak_count=user.get("streak_count", 0),
    )


# --- AI Examiner ---

@router.post("/examiner/generate", response_model=Question)
async def examiner_generate(input: ExaminerRequest, user: dict = Depends(require_user)):
    if not input.topic.strip():
        raise HTTPException(status_code=422, detail="topic is required")
    try:
        raw = await generate_question(input.topic.strip(), input.style)
    except Exception as exc:  # provider/budget errors surface as a clean 502
        raise HTTPException(status_code=502, detail=f"examiner AI unavailable: {exc}") from exc

    options = [
        Option(key=o["key"].upper(), text=o["text"])
        for o in raw.get("options", [])
        if o.get("key") and o.get("text")
    ][:4]
    if len(options) != 4:
        raise HTTPException(status_code=502, detail="examiner AI returned a malformed question")
    answer_key = (raw.get("answer_key") or "").upper()
    if answer_key not in {o.key for o in options}:
        raise HTTPException(status_code=502, detail="examiner AI returned an invalid answer key")

    doc = {
        "id": str(uuid.uuid4()),
        "kind": "ai",
        "year": None,
        "exam": "AI Examiner",
        "subject": raw.get("subject", "Polity"),
        "topic": input.topic.strip()[:120],
        "question_text": raw["question_text"],
        "options": [o.model_dump() for o in options],
        "answer_key": answer_key,
        "explanation": raw.get("explanation", ""),
        "source": "Generated by AI Examiner",
        "trap_note": raw.get("trap_note"),
        "difficulty": raw.get("difficulty", "medium"),
        "ca_id": None,
        "created_by": user["id"],
        "created_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc),
    }
    await db.questions.insert_one(doc)
    return Question(**doc)


@router.get("/examiner/my-questions", response_model=list[Question])
async def my_generated(user: dict = Depends(require_user)):
    docs = await db.questions.find({"created_by": user["id"]}).sort("created_at", -1).to_list(20)
    return [Question(**d) for d in docs]
