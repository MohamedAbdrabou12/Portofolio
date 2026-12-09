"""Environment-based application settings.

All configuration comes from environment variables (or a local ``.env`` file in development).
Secrets are never hardcoded; production refuses to start with insecure defaults.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal

from fastapi import Depends, Request
from pydantic import Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict
from sqlalchemy.engine import URL, make_url

BACKEND_DIR = Path(__file__).resolve().parents[2]
REPO_DIR = BACKEND_DIR.parent
# A serverless bundle (scripts/build-vercel.mjs) ships content/ inside the backend folder.
_BUNDLED_CONTENT = BACKEND_DIR / "content"
DEFAULT_CONTENT_DIR = _BUNDLED_CONTENT if _BUNDLED_CONTENT.is_dir() else REPO_DIR / "content"

# Long enough for HS256 key-length checks, but rejected in production (see validator below).
_INSECURE_DEFAULT = "dev-insecure-change-me-dev-insecure-change-me"


_BLANK_IS_UNSET = frozenset(
    {
        "email_from",
        "notify_email_to",
        "smtp_host",
        "smtp_port",
        "smtp_username",
        "smtp_password",
        "resend_api_key",
        "site_url",
        "anthropic_api_key",
        "llm_model",
    }
)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Mohamed Abdrabou.ai API"
    version: str = "0.1.0"
    environment: Literal["development", "test", "production"] = "development"
    log_level: str = "INFO"

    # Database: async SQLAlchemy URL. SQLite for local/tests, PostgreSQL in Docker/production.
    # Either set DATABASE_URL directly, or the DATABASE_HOST/PORT/NAME/USER/PASSWORD parts below
    # (the URL is then built with proper escaping, so passwords with special characters work).
    database_url: str = f"sqlite+aiosqlite:///{(BACKEND_DIR / 'dev.db').as_posix()}"
    database_host: str | None = None
    database_port: int = 5432
    database_name: str | None = None
    database_user: str | None = None
    # Empty password: libpq/asyncpg fall back to the user's pgpass file.
    database_password: SecretStr | None = None
    database_echo: bool = False

    redis_url: str | None = None

    # HTTP hardening
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )
    max_body_bytes: int = 64 * 1024
    trusted_proxy_count: int = 0
    # Free hosting (docs/DEPLOYMENT.md#free-hosting): when set, every API request except the
    # liveness probes must carry X-Proxy-Secret, so only the edge proxy can reach the backend,
    # and the client IP is taken from the proxy's X-Client-IP header.
    proxy_secret: SecretStr | None = None

    # Secrets
    jwt_secret: SecretStr = SecretStr(_INSECURE_DEFAULT)
    ip_hash_salt: SecretStr = SecretStr(_INSECURE_DEFAULT)

    # Email notifications (ADR-015). "disabled" keeps notifications queued as pending.
    email_provider: Literal["disabled", "smtp", "resend"] = "disabled"
    notify_email_to: str = "mohamedabdrabou840@gmail.com"
    email_from: str = "Mohamed Abdrabou.ai <no-reply@localhost>"
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: SecretStr | None = None
    smtp_starttls: bool = True
    smtp_ssl: bool = False
    resend_api_key: SecretStr | None = None
    # Public site origin used for dashboard links in emails (e.g. https://example.com).
    site_url: str | None = None
    notification_poll_seconds: int = 30
    notification_dispatcher: bool = True
    # Serverless hosts (Vercel) may freeze a process between requests, so a background loop is not
    # guaranteed to run. Inline mode delivers due notifications inside the request instead.
    notification_inline: bool = False
    notification_inline_timeout: float = 8.0

    # Admin sessions (ADR-016)
    admin_session_hours: int = 8
    # Secure cookies need HTTPS; browsers also accept them on http://localhost.
    admin_cookie_secure: bool = True

    # MIRA assistant (docs/AI_ASSISTANT.md). "offline" answers from retrieved passages only.
    llm_provider: Literal["offline", "anthropic"] = "offline"
    llm_model: str = "claude-opus-5-5"
    anthropic_api_key: SecretStr | None = None
    mira_max_input_chars: int = 1000
    mira_max_history: int = 8
    # LLM calls per UTC day across all visitors; past it MIRA answers in offline mode.
    mira_daily_llm_budget: int = 500
    knowledge_dir: Path = BACKEND_DIR / "knowledge"

    # Content
    content_dir: Path = DEFAULT_CONTENT_DIR
    seed_on_startup: bool = True

    @model_validator(mode="before")
    @classmethod
    def _blank_means_default(cls, data: object) -> object:
        # docker compose passes unset variables as "": treat them as "not set" for these fields.
        if isinstance(data, dict):
            return {k: v for k, v in data.items() if not (k in _BLANK_IS_UNSET and v == "")}
        return data

    @model_validator(mode="after")
    def _email_provider_configured(self) -> Settings:
        if self.email_provider == "smtp" and not self.smtp_host:
            raise ValueError("EMAIL_PROVIDER=smtp requires SMTP_HOST")
        if self.email_provider == "resend" and not self.resend_api_key:
            raise ValueError("EMAIL_PROVIDER=resend requires RESEND_API_KEY")
        if self.llm_provider == "anthropic" and not self.anthropic_api_key:
            raise ValueError("LLM_PROVIDER=anthropic requires ANTHROPIC_API_KEY")
        return self

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _split_origins(cls, value: object) -> object:
        if isinstance(value, str):
            return [o.strip() for o in value.split(",") if o.strip()]
        return value

    @field_validator("database_url", mode="after")
    @classmethod
    def _async_driver(cls, value: str) -> str:
        """Accept the plain libpq URLs hosted databases hand out (e.g. Neon).

        ``postgres://`` and ``postgresql://`` become ``postgresql+asyncpg://``;
        libpq's ``sslmode`` and
        ``channel_binding`` (unknown to asyncpg) become asyncpg's ``ssl`` parameter.
        """
        if not value.startswith(("postgres://", "postgresql://")):
            return value
        url = make_url(value.replace("postgres://", "postgresql://", 1)).set(
            drivername="postgresql+asyncpg"
        )
        query = dict(url.query)
        sslmode = query.pop("sslmode", None)
        query.pop("channel_binding", None)
        if sslmode and sslmode != "disable" and "ssl" not in query:
            query["ssl"] = "require"
        return url.set(query=query).render_as_string(hide_password=False)

    @model_validator(mode="after")
    def _compose_database_url(self) -> Settings:
        if "database_url" not in self.model_fields_set and self.database_host:
            password = self.database_password.get_secret_value() if self.database_password else None
            self.database_url = URL.create(
                "postgresql+asyncpg",
                username=self.database_user,
                password=password or None,
                host=self.database_host,
                port=self.database_port,
                database=self.database_name,
            ).render_as_string(hide_password=False)
        return self

    @property
    def database_url_safe(self) -> str:
        """The database URL with the password masked: the only form that may be logged."""
        return make_url(self.database_url).render_as_string(hide_password=True)

    @model_validator(mode="after")
    def _reject_insecure_production(self) -> Settings:
        if self.environment == "production":
            for name in ("jwt_secret", "ip_hash_salt"):
                secret: SecretStr = getattr(self, name)
                if (
                    secret.get_secret_value() == _INSECURE_DEFAULT
                    or len(secret.get_secret_value()) < 32
                ):
                    raise ValueError(f"{name.upper()} must be set to a strong value in production")
            if self.database_url.startswith("sqlite"):
                raise ValueError("SQLite is not allowed in production; set DATABASE_URL")
            if not self.admin_cookie_secure:
                raise ValueError("ADMIN_COOKIE_SECURE must be true in production")
        return self

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()


def app_settings(request: Request) -> Settings:
    """Settings bound to the running application (lets tests inject their own)."""
    settings: Settings = request.app.state.settings
    return settings


SettingsDep = Annotated[Settings, Depends(app_settings)]
