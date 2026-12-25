from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from backend.config import settings

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

async def init_db():
    # Ensure all models are imported so Base.metadata is fully populated
    import backend.models.schema  # noqa: F401
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        if "sqlite" in settings.DATABASE_URL:
            await _migrate_sqlite_columns(conn)

async def _migrate_sqlite_columns(conn):
    """Add new columns to existing SQLite tables without dropping data."""
    migrations = [
        ("discoveries", "created_at", "DATETIME"),
        ("build_opportunities", "source_url", "VARCHAR(1000) DEFAULT ''"),
        ("build_opportunities", "source_excerpt", "TEXT DEFAULT ''"),
        ("build_opportunities", "created_at", "DATETIME"),
        ("opensource_opportunities", "source_url", "VARCHAR(1000) DEFAULT ''"),
        ("opensource_opportunities", "source_excerpt", "TEXT DEFAULT ''"),
        ("opensource_opportunities", "created_at", "DATETIME"),
    ]
    for table, col, col_type in migrations:
        res = await conn.execute(text(f"PRAGMA table_info({table})"))
        existing_cols = {row[1] for row in res.fetchall()}
        if col not in existing_cols:
            await conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}"))
            if table == "discoveries" and col == "created_at":
                await conn.execute(text("UPDATE discoveries SET created_at = collected_at WHERE created_at IS NULL"))
