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

BACKEND_DIR = Path(__file__).resolve().parents[2]
REPO_DIR = BACKEND_DIR.parent

_INSECURE_DEFAULT = "dev-insecure-change-me"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "MOHAMED.AI API"
    version: str = "0.1.0"
    environment: Literal["development", "test", "production"] = "development"
    log_level: str = "INFO"

    # Database: async SQLAlchemy URL. SQLite for local/tests, PostgreSQL in Docker/production.
    database_url: str = f"sqlite+aiosqlite:///{(BACKEND_DIR / 'dev.db').as_posix()}"
    database_echo: bool = False

    redis_url: str | None = None

    # HTTP hardening
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )
    max_body_bytes: int = 64 * 1024
    trusted_proxy_count: int = 0

    # Secrets
    jwt_secret: SecretStr = SecretStr(_INSECURE_DEFAULT)
    ip_hash_salt: SecretStr = SecretStr(_INSECURE_DEFAULT)

    # Content
    content_dir: Path = REPO_DIR / "content"
    seed_on_startup: bool = True

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _split_origins(cls, value: object) -> object:
        if isinstance(value, str):
            return [o.strip() for o in value.split(",") if o.strip()]
        return value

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
