"""Signed unsubscribe links and the opt-out rule.

Links carry the customer ID and an HMAC of it, so a link can unsubscribe only
the customer it was sent to and cannot be forged by changing the ID.
Transactional emails (account created, cancellation confirmed) still send after
an opt-out; nudges, tips and announcements stop.
"""

from __future__ import annotations

import hashlib
import hmac
from urllib.parse import urlencode

from app.config import settings


def make_token(customer_id: int) -> str:
    digest = hmac.new(
        settings.email_unsubscribe_secret.encode(), f"unsubscribe:{customer_id}".encode(), hashlib.sha256
    ).hexdigest()
    return digest[:32]


def verify_token(customer_id: int, token: str) -> bool:
    return hmac.compare_digest(make_token(customer_id), token or "")


def unsubscribe_page_url(customer_id: int) -> str:
    """Human-facing page with a confirm button (safe against link scanners)."""
    query = urlencode({"c": customer_id, "t": make_token(customer_id)})
    return f"{settings.app_base_url}/unsubscribe?{query}"


def one_click_url(customer_id: int) -> str:
    """RFC 8058 endpoint mail clients POST to from their own unsubscribe button."""
    query = urlencode({"c": customer_id, "t": make_token(customer_id)})
    return f"{settings.api_public_url}/api/v1/emails/unsubscribe/one-click?{query}"
