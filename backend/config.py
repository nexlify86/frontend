import os
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseModel):
    PROJECT_NAME: str = "AI Knowledge Agent"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./ai_knowledge_agent.db")
    
    # LLM Keys
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    
    # Collector APIs (Optional tokens for higher rate limits)
    GITHUB_TOKEN: str = os.getenv("GITHUB_TOKEN", "")
    
    # Agent behavior
    MAX_DISCOVERIES_PER_SCAN: int = int(os.getenv("MAX_DISCOVERIES_PER_SCAN", "30"))
    MAX_ITEMS_TO_ANALYZE: int = int(os.getenv("MAX_ITEMS_TO_ANALYZE", "15"))
    AUTO_SCAN_ON_STARTUP: bool = os.getenv("AUTO_SCAN_ON_STARTUP", "true").lower() in ("true", "1", "yes")

settings = Settings()

