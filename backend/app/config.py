"""Application configuration loaded from environment variables.

The repository-root ``.env`` file is loaded for local development. Real
environments should provide ``DATABASE_URL`` through their own environment
rather than shipping a file.
"""

import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[1]
ROOT_DIR = BACKEND_DIR.parent

# Load the monorepo-level .env if present; existing environment variables win.
load_dotenv(ROOT_DIR / ".env", override=False)


def _database_url() -> str:
    url = os.getenv("DATABASE_URL")
    if not url:
        raise RuntimeError(
            "DATABASE_URL is not set. Add it to the repository root .env file "
            "or export it before starting the backend or running migrations. "
            "See .env.example for the expected format."
        )
    # The application uses psycopg 3; accept the common libpq-style URL too.
    for prefix in ("postgresql://", "postgres://"):
        if url.startswith(prefix):
            return f"postgresql+psycopg://{url[len(prefix):]}"
    return url


@dataclass(frozen=True)
class Settings:
    database_url: str = field(default_factory=_database_url)
    embedding_provider: str = field(
        default_factory=lambda: os.getenv("EMBEDDING_PROVIDER", "openai-compatible").lower()
    )
    embedding_model: str = field(
        default_factory=lambda: os.getenv(
            "EMBEDDING_MODEL", "all-minilm"
        )
    )
    embedding_api_key: str | None = field(
        default_factory=lambda: os.getenv("EMBEDDING_API_KEY", "ollama")
    )
    embedding_base_url: str = field(
        default_factory=lambda: os.getenv(
            "EMBEDDING_BASE_URL", "http://127.0.0.1:11434/v1"
        ).rstrip("/")
    )
    embedding_dimensions: int = field(
        default_factory=lambda: int(os.getenv("EMBEDDING_DIMENSIONS", "384"))
    )
    knowledge_chunk_size: int = field(
        default_factory=lambda: int(os.getenv("KNOWLEDGE_CHUNK_SIZE", "900"))
    )
    knowledge_chunk_overlap: int = field(
        default_factory=lambda: int(os.getenv("KNOWLEDGE_CHUNK_OVERLAP", "120"))
    )
    knowledge_retrieval_top_k: int = field(
        default_factory=lambda: int(os.getenv("KNOWLEDGE_RETRIEVAL_TOP_K", "5"))
    )
    llm_provider: str = field(
        default_factory=lambda: os.getenv("LLM_PROVIDER", "ollama").lower()
    )
    llm_model: str = field(default_factory=lambda: os.getenv("LLM_MODEL", "qwen3:4b"))
    llm_api_key: str | None = field(default_factory=lambda: os.getenv("LLM_API_KEY"))
    ollama_api_key: str | None = field(
        default_factory=lambda: os.getenv("OLLAMA_API_KEY", "ollama")
    )
    llm_base_url: str = field(
        default_factory=lambda: os.getenv(
            "LLM_BASE_URL", "http://localhost:11434/v1"
        ).rstrip("/")
    )
    llm_timeout_seconds: float = field(
        default_factory=lambda: float(os.getenv("LLM_TIMEOUT_SECONDS", "120"))
    )
    answer_relevance_threshold: float = field(
        default_factory=lambda: float(os.getenv("ANSWER_RELEVANCE_THRESHOLD", "0.42"))
    )
    conversation_history_limit: int = field(
        default_factory=lambda: int(os.getenv("CONVERSATION_HISTORY_LIMIT", "12"))
    )
    # Lifecycle email. "outbox" records each email without sending anything.
    email_transport: str = field(
        default_factory=lambda: os.getenv("EMAIL_TRANSPORT", "outbox").lower()
    )
    email_from: str = field(
        default_factory=lambda: os.getenv("EMAIL_FROM", "Flowbase <hello@flowbase.app>")
    )
    app_base_url: str = field(
        default_factory=lambda: os.getenv("APP_BASE_URL", "http://localhost:3000").rstrip("/")
    )
    # Required on staff endpoints when set (see app/api/security.py).
    careloop_admin_api_key: str | None = field(
        default_factory=lambda: os.getenv("CARELOOP_ADMIN_API_KEY") or None
    )
    # Public URL of this API, used in one-click unsubscribe headers.
    api_public_url: str = field(
        default_factory=lambda: os.getenv("API_PUBLIC_URL", "http://localhost:8000").rstrip("/")
    )
    # Signs unsubscribe links. Set a long random value in any shared deployment.
    email_unsubscribe_secret: str = field(
        default_factory=lambda: os.getenv("EMAIL_UNSUBSCRIBE_SECRET", "dev-only-unsubscribe-secret")
    )
    smtp_host: str = field(default_factory=lambda: os.getenv("SMTP_HOST", "localhost"))
    smtp_port: int = field(default_factory=lambda: int(os.getenv("SMTP_PORT", "1025")))
    smtp_username: str | None = field(default_factory=lambda: os.getenv("SMTP_USERNAME"))
    smtp_password: str | None = field(default_factory=lambda: os.getenv("SMTP_PASSWORD"))
    smtp_starttls: bool = field(
        default_factory=lambda: os.getenv("SMTP_STARTTLS", "false").lower() == "true"
    )


settings = Settings()
