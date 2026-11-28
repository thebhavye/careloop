"""Staff-only access for admin endpoints.

Customer-facing endpoints (`/answer`, conversation `/updates`, unsubscribe,
`/health`) stay public. Everything an agent or operator uses requires the
`X-Careloop-Admin-Key` header to match `CARELOOP_ADMIN_API_KEY`.

The Next.js proxy adds that header server-side after the staff member signs in,
so the key never reaches a browser. When the variable is unset (local
development), admin endpoints stay open and a warning is logged once.
"""

from __future__ import annotations

import hmac
import logging

from fastapi import Depends, Header, HTTPException, status

from app.config import settings

logger = logging.getLogger(__name__)
_warned = False


def require_admin(x_careloop_admin_key: str | None = Header(default=None)) -> None:
    global _warned
    expected = settings.careloop_admin_api_key
    if not expected:
        if not _warned:
            logger.warning("admin_endpoints_unprotected: set CARELOOP_ADMIN_API_KEY to require a key")
            _warned = True
        return
    if not x_careloop_admin_key or not hmac.compare_digest(x_careloop_admin_key, expected):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Admin key required")


AdminOnly = [Depends(require_admin)]
