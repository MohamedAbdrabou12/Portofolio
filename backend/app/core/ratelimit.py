"""Fixed-window rate limiting keyed by a salted hash of the client IP.

Redis is used when REDIS_URL is configured (shared across workers); otherwise an in-process
store is used, which is correct for a single worker (development and tests).
Raw IP addresses are never stored.
"""

from __future__ import annotations

import hashlib
import hmac
import logging
import time
from dataclasses import dataclass
from typing import Protocol

from fastapi import Request

from app.core.config import Settings
from app.core.errors import RateLimitedError

logger = logging.getLogger("app.ratelimit")


@dataclass(frozen=True, slots=True)
class Limit:
    name: str
    max_requests: int
    window_seconds: int


class Store(Protocol):
    async def hit(self, key: str, window_seconds: int) -> tuple[int, int]:
        """Increment the counter for ``key``; return (count, seconds until reset)."""
        ...


class MemoryStore:
    def __init__(self) -> None:
        self._data: dict[str, tuple[int, float]] = {}

    async def hit(self, key: str, window_seconds: int) -> tuple[int, int]:
        now = time.monotonic()
        count, reset_at = self._data.get(key, (0, now + window_seconds))
        if now >= reset_at:
            count, reset_at = 0, now + window_seconds
        count += 1
        self._data[key] = (count, reset_at)
        if len(self._data) > 50_000:  # bound memory: drop expired entries
            self._data = {k: v for k, v in self._data.items() if v[1] > now}
        return count, max(1, int(reset_at - now))


class RedisStore:
    def __init__(self, url: str) -> None:
        from redis.asyncio import Redis

        self._redis = Redis.from_url(url, decode_responses=True)

    async def hit(self, key: str, window_seconds: int) -> tuple[int, int]:
        async with self._redis.pipeline(transaction=True) as pipe:
            pipe.incr(key)
            pipe.expire(key, window_seconds, nx=True)
            pipe.ttl(key)
            count, _, ttl = await pipe.execute()
        return int(count), max(1, int(ttl))


def build_store(settings: Settings) -> Store:
    return RedisStore(settings.redis_url) if settings.redis_url else MemoryStore()


def client_ip(request: Request, trusted_proxies: int, proxy_header: bool = False) -> str:
    """Client IP, honouring X-Forwarded-For only for the configured number of trusted proxies.

    With ``proxy_header`` (PROXY_SECRET set), ProxySecretMiddleware has already verified that the
    request came through the edge proxy, which sets X-Client-IP itself, so that value is trusted.
    """
    if proxy_header and (ip := request.headers.get("x-client-ip", "").strip()):
        return ip[:64]
    if trusted_proxies > 0:
        forwarded = request.headers.get("x-forwarded-for", "")
        hops = [h.strip() for h in forwarded.split(",") if h.strip()]
        if len(hops) >= trusted_proxies:
            return hops[-trusted_proxies]
    return request.client.host if request.client else "unknown"


def client_fingerprint(request: Request, settings: Settings) -> str:
    ip = client_ip(request, settings.trusted_proxy_count, settings.proxy_secret is not None)
    salt = settings.ip_hash_salt.get_secret_value().encode()
    return hmac.new(salt, ip.encode(), hashlib.sha256).hexdigest()[:32]


async def enforce(
    request: Request, settings: Settings, limit: Limit, *, scope: str | None = None
) -> str:
    """Count this request against ``limit``. Returns the client fingerprint."""
    fingerprint = client_fingerprint(request, settings)
    store: Store = request.app.state.ratelimit_store
    key = f"rl:{limit.name}:{scope or fingerprint}"
    try:
        count, reset = await store.hit(key, limit.window_seconds)
    except Exception:  # fail open on a broken cache, but say so in the logs
        logger.warning("ratelimit_store_error", extra={"limit": limit.name})
        return fingerprint
    if count > limit.max_requests:
        logger.info("rate_limited", extra={"limit": limit.name})
        raise RateLimitedError(
            "Too many requests. Please try again later.",
            details={"retry_after": reset},
            headers={"Retry-After": str(reset)},
        )
    return fingerprint
