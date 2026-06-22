"""Lightweight security middleware: per-IP rate limiting, request body-size cap,
and basic hardening headers. In-memory (single local process) — no deps."""

import time
from collections import deque

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from . import config


class SecurityMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self._hits: dict[str, deque] = {}

    async def dispatch(self, request: Request, call_next):
        if request.method == "OPTIONS":
            return await call_next(request)

        # reject oversized payloads early
        cl = request.headers.get("content-length")
        if cl and cl.isdigit() and int(cl) > config.MAX_BODY_BYTES:
            return JSONResponse({"error": "payload too large"}, status_code=413)

        # sliding-window per-IP rate limit
        ip = request.client.host if request.client else "local"
        now = time.monotonic()
        dq = self._hits.setdefault(ip, deque())
        while dq and now - dq[0] > config.RATE_WINDOW:
            dq.popleft()
        if len(dq) >= config.RATE_LIMIT:
            return JSONResponse({"error": "rate limit exceeded"}, status_code=429)
        dq.append(now)

        resp = await call_next(request)
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["Referrer-Policy"] = "no-referrer"
        return resp
