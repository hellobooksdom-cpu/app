"""Razorpay REST client (user's own account). Keys are read at call time; never logged."""

import hashlib
import hmac
import logging
import os

import httpx
from fastapi import HTTPException

logger = logging.getLogger(__name__)
RZP_API = "https://api.razorpay.com/v1"


def configured() -> bool:
    return bool(os.environ.get("RAZORPAY_KEY_ID") and os.environ.get("RAZORPAY_KEY_SECRET"))


def key_id() -> str:
    return os.environ.get("RAZORPAY_KEY_ID", "")


def sign(message: str | bytes, secret: str) -> str:
    data = message.encode() if isinstance(message, str) else message
    return hmac.new(secret.encode(), data, hashlib.sha256).hexdigest()


def valid_signature(message: str, signature: str) -> bool:
    return hmac.compare_digest(sign(message, os.environ["RAZORPAY_KEY_SECRET"]), signature or "")


async def rzp(method: str, path: str, json: dict | None = None) -> dict:
    if not configured():
        raise HTTPException(503, "Online payments are not set up yet")
    async with httpx.AsyncClient(timeout=15, auth=(os.environ["RAZORPAY_KEY_ID"], os.environ["RAZORPAY_KEY_SECRET"])) as client:
        try:
            resp = await client.request(method, f"{RZP_API}{path}", json=json)
        except httpx.HTTPError as exc:
            logger.warning("Razorpay unreachable: %s", type(exc).__name__)
            raise HTTPException(502, "Payment provider is unreachable, try again") from exc
    if resp.status_code in (401, 403):
        logger.error("Razorpay rejected the API keys (%s)", resp.status_code)
        raise HTTPException(502, "Payment provider rejected our credentials")
    if resp.status_code == 429:
        raise HTTPException(429, "Too many payment requests, try again shortly")
    if resp.is_error:
        logger.warning("Razorpay %s %s failed: %s %s", method, path.split("/")[1], resp.status_code, resp.text[:300])
        raise HTTPException(502, "Payment provider error, try again")
    return resp.json()
