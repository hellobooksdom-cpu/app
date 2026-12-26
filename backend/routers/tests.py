"""Reinforcement test series: catalog, paper, timed submission with negative marking."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from lib.auth import add_xp, require_user, touch_activity
from lib.db import db
from models.content import (
    Question,
    QuestionPublic,
    ReviewItem,
    TestAttemptOut,
    TestDetail,
    TestResult,
    TestSeriesOut,
    TestSubmit,
)

router = APIRouter(prefix="/tests")


def _out(doc: dict) -> TestSeriesOut:
    return TestSeriesOut(
        id=doc["id"], title=doc["title"], description=doc.get("description", ""),
        subject=doc["subject"], kind=doc["kind"], duration_mins=doc["duration_mins"],
        marks_per_q=doc.get("marks_per_q", 2.0), negative=doc.get("negative", 0.66),
        question_count=len(doc.get("question_ids", [])),
    )


@router.get("", response_model=list[TestSeriesOut])
async def list_tests():
    docs = await db.tests.find().sort("created_at", -1).to_list(50)
    return [_out(d) for d in docs]


@router.get("/my-attempts", response_model=list[TestAttemptOut])
async def my_attempts(user: dict = Depends(require_user)):
    docs = await db.test_attempts.find({"user_id": user["id"]}).sort("submitted_at", -1).to_list(50)
    out = []
    for d in docs:
        test = await db.tests.find_one({"id": d["test_id"]})
        out.append(TestAttemptOut(
            id=d["id"], test_id=d["test_id"], test_title=test["title"] if test else "Test",
            score=d["score"], max_score=d["max_score"], correct=d["correct"],
            wrong=d["wrong"], unattempted=d["unattempted"], submitted_at=d["submitted_at"],
        ))
    return out


@router.get("/{test_id}", response_model=TestDetail)
async def get_test(test_id: str):
    doc = await db.tests.find_one({"id": test_id})
    if not doc:
        raise HTTPException(status_code=404, detail="test not found")
    questions = await db.questions.find({"id": {"$in": doc["question_ids"]}}).to_list(200)
    by_id = {q["id"]: q for q in questions}
    ordered = [by_id[qid] for qid in doc["question_ids"] if qid in by_id]
    return TestDetail(test=_out(doc), questions=[QuestionPublic(**q) for q in ordered])


@router.post("/{test_id}/submit", response_model=TestResult)
async def submit_test(test_id: str, input: TestSubmit, user: dict = Depends(require_user)):
    test = await db.tests.find_one({"id": test_id})
    if not test:
        raise HTTPException(status_code=404, detail="test not found")
    questions = await db.questions.find({"id": {"$in": test["question_ids"]}}).to_list(200)
    by_id = {q["id"]: q for q in questions}

    correct = wrong = unattempted = 0
    score = 0.0
    review = []
    for qid in test["question_ids"]:
        q = by_id.get(qid)
        if not q:
            continue
        selected = (input.answers.get(qid) or "").strip().upper() or None
        if selected is None:
            unattempted += 1
            is_correct = False
        elif selected == q["answer_key"]:
            correct += 1
            is_correct = True
            score += test.get("marks_per_q", 2.0)
        else:
            wrong += 1
            is_correct = False
            score -= test.get("negative", 0.66)
        review.append(ReviewItem(question=Question(**q), selected=selected, correct=is_correct))

    result = TestResult(
        test_id=test_id,
        test_title=test["title"],
        score=round(score, 2),
        max_score=round(test.get("marks_per_q", 2.0) * len(test["question_ids"]), 2),
        correct=correct, wrong=wrong, unattempted=unattempted,
        accuracy=round(correct * 100 / max(1, correct + wrong), 1),
        review=review,
        submitted_at=datetime.now(timezone.utc),
    )
    await db.test_attempts.insert_one({
        "id": result.id, "user_id": user["id"], "test_id": test_id,
        "score": result.score, "max_score": result.max_score,
        "correct": correct, "wrong": wrong, "unattempted": unattempted,
        "submitted_at": result.submitted_at,
    })
    user = await touch_activity(user)
    await add_xp(user, correct * 4)
    return result
