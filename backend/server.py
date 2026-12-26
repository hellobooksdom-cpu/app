import asyncio
from contextlib import asynccontextmanager, suppress
from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
from lib.db import client, db, ensure_indexes


# Startup runs before the yield, shutdown after it. Add your own setup/teardown here.
@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.index_task = asyncio.create_task(ensure_indexes())  # background: a big index build must not block boot
    from routers.notifications import ensure_defaults as _defaults
    from lib.notif import sync_loop as _sync
    await _defaults()
    app.state.sync_task = asyncio.create_task(_sync())  # exam-notification source sync (every 30 min by default)
    yield
    app.state.sync_task.cancel()
    app.state.index_task.cancel()  # stop a build still running before its client closes
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()


# Create the main app without a prefix
app = FastAPI(lifespan=lifespan)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.model_dump())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

from routers.admin import router as admin_router
from routers.auth import router as auth_router
from routers.content import router as content_router
from routers.dashboard import router as dashboard_router
from routers.mains import router as mains_router
from routers.mentor import router as mentor_router
from routers.news_quiz import router as news_quiz_router
from routers.questions import router as questions_router
from routers.site import router as site_router
from routers.tests import router as tests_router
from routers.billing import router as billing_router, webhook_router
from routers.alerts import router as alerts_router
from routers.notifications import admin as notif_admin_router, public as notif_public_router

for resource_router in (
    auth_router, content_router, questions_router,
    tests_router, mains_router, mentor_router, dashboard_router,
    site_router, admin_router, news_quiz_router,
    billing_router, webhook_router, alerts_router, notif_public_router, notif_admin_router,
):
    api_router.include_router(resource_router)

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
