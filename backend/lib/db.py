"""Shared Mongo handle — import `client`/`db` from here (server.py, routers, seed.py)."""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

load_dotenv(Path(__file__).parent.parent / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

logger = logging.getLogger(__name__)

# One entry per collection: every field a route filters, sorts, or dedupes on. Applied by ensure_indexes() at startup.
INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [IndexModel([("timestamp", DESCENDING)], name="timestamp_desc")],
    "users": [
        IndexModel([("email", ASCENDING)], name="email", unique=True),
        IndexModel([("id", ASCENDING)], name="id", unique=True),
    ],
    "sessions": [IndexModel([("token", ASCENDING)], name="token", unique=True)],
    "current_affairs": [IndexModel([("date", DESCENDING)], name="date_desc")],
    "questions": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("kind", ASCENDING), ("year", DESCENDING)], name="kind_year"),
        IndexModel([("ca_id", ASCENDING)], name="ca_id"),
        IndexModel([("created_by", ASCENDING), ("created_at", DESCENDING)], name="creator_recent"),
    ],
    "attempts": [
        IndexModel([("user_id", ASCENDING), ("created_at", DESCENDING)], name="user_recent"),
        IndexModel([("question_id", ASCENDING)], name="question"),
    ],
    "tests": [IndexModel([("kind", ASCENDING)], name="kind")],
    "test_attempts": [
        IndexModel([("user_id", ASCENDING), ("submitted_at", DESCENDING)], name="user_recent"),
        IndexModel([("test_id", ASCENDING)], name="test"),
    ],
    "mains_questions": [IndexModel([("date", DESCENDING)], name="date_desc")],
    "mains_answers": [
        IndexModel([("user_id", ASCENDING), ("submitted_at", DESCENDING)], name="user_recent"),
        IndexModel([("question_id", ASCENDING)], name="question"),
    ],
    "ca_reads": [
        IndexModel([("user_id", ASCENDING), ("ca_id", ASCENDING)], name="user_ca", unique=True),
    ],
    "mentor_messages": [IndexModel([("user_id", ASCENDING), ("created_at", ASCENDING)], name="user_timeline")],
    "media": [IndexModel([("storage_path", ASCENDING)], name="storage_path")],
    "materials": [IndexModel([("created_at", DESCENDING)], name="created_desc")],
    "translations": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
    "daily_quizzes": [IndexModel([("date", ASCENDING)], name="date", unique=True)],
    "boards": [IndexModel([("slug", ASCENDING)], name="slug", unique=True)],
    "board_posts": [IndexModel([("board_id", ASCENDING), ("created_at", DESCENDING)], name="board_recent"),
                    IndexModel([("slug", ASCENDING)], name="slug"), IndexModel([("source_key", ASCENDING)], name="source_key", sparse=True),
                    IndexModel([("state", ASCENDING), ("updated_at", DESCENDING)], name="state_updated")],
    "courses": [IndexModel([("created_at", ASCENDING)], name="created")],
    "entitlements": [IndexModel([("user_id", ASCENDING), ("course_id", ASCENDING)], name="user_course", unique=True)],
    "payments": [IndexModel([("order_id", ASCENDING)], name="order", sparse=True), IndexModel([("subscription_id", ASCENDING)], name="sub", sparse=True)],
    "webhook_events": [IndexModel([("event_id", ASCENDING)], name="event", unique=True)],
    "rzp_plans": [IndexModel([("course_id", ASCENDING), ("amount", ASCENDING)], name="course_amount", unique=True)],
    "otps": [IndexModel([("user_id", ASCENDING)], name="user", unique=True)],
    "notif_categories": [IndexModel([("name", ASCENDING)], name="name", unique=True)],
    "sync_logs": [IndexModel([("at", DESCENDING)], name="at")],
    "admin_logs": [IndexModel([("at", DESCENDING)], name="at")],
    "notif_history": [IndexModel([("post_id", ASCENDING), ("at", DESCENDING)], name="post_at")],
    "site_settings": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)
