from abc import ABC, abstractmethod
from typing import List
import httpx
from backend.models.dto import RawDiscovery

class BaseCollector(ABC):
    def __init__(self, name: str):
        self.name = name
        self.client = httpx.AsyncClient(
            headers={
                "User-Agent": "AI-Knowledge-Agent/1.0 (Autonomous Innovation Research Platform; contact@research.ai)"
            },
            timeout=20.0,
            follow_redirects=True
        )

    @abstractmethod
    async def collect(self, limit: int = 15) -> List[RawDiscovery]:
        """Fetch raw discoveries from the source."""
        pass

    async def close(self):
        await self.client.aclose()

