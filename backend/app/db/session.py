"""Engine and session factory for the application database."""

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import settings

_engine_options: dict[str, object] = {"pool_pre_ping": True}
if settings.database_url.startswith("postgresql+psycopg"):
    # Fail fast instead of hanging when PostgreSQL is unreachable.
    _engine_options["connect_args"] = {"connect_timeout": 5}

engine = create_engine(settings.database_url, **_engine_options)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    """Yield a request-scoped session and always close it."""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
