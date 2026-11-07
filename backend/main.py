import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.config import settings
from backend.database.session import init_db
from backend.api.routes import router as api_router
from backend.agents.pipeline import research_pipeline

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables
    print("[AI Knowledge Agent] Initializing database...")
    await init_db()
    print("[AI Knowledge Agent] Database schema ready.")

    # Run initial scan in the background if enabled
    if settings.AUTO_SCAN_ON_STARTUP:
        print("[AI Knowledge Agent] Launching autonomous discovery scan on startup...")
        asyncio.create_task(research_pipeline.run_full_scan(max_items=settings.MAX_DISCOVERIES_PER_SCAN))

    yield

    print("[AI Knowledge Agent] Shutting down...")
    await research_pipeline.collector_manager.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Autonomous Agentic AI Innovation Research Platform",
    lifespan=lifespan
)

# Enable CORS for local Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_PREFIX)

@app.get("/api/health")
async def health_check():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "llm_gemini_configured": bool(settings.GEMINI_API_KEY),
        "llm_openai_configured": bool(settings.OPENAI_API_KEY),
        "github_token_configured": bool(settings.GITHUB_TOKEN)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)

