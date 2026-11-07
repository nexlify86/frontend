import asyncio
from typing import List, Dict, Any, Optional
import httpx
from bs4 import BeautifulSoup
from backend.collectors.arxiv import ArxivCollector
from backend.collectors.github import GitHubCollector
from backend.collectors.hackernews import HackerNewsCollector
from backend.collectors.reddit import RedditCollector
from backend.collectors.huggingface import HuggingFaceCollector
from backend.models.dto import RawDiscovery
from datetime import datetime

class CollectorManager:
    def __init__(self):
        self.collectors = {
            "arxiv": ArxivCollector(),
            "github": GitHubCollector(),
            "hackernews": HackerNewsCollector(),
            "reddit": RedditCollector(),
            "huggingface": HuggingFaceCollector()
        }

    async def collect_all(self, sources: Optional[List[str]] = None, limit_per_source: int = 10) -> List[RawDiscovery]:
        active_sources = sources or list(self.collectors.keys())
        tasks = []
        for src in active_sources:
            if src in self.collectors:
                tasks.append(self.collectors[src].collect(limit=limit_per_source))

        results = await asyncio.gather(*tasks, return_exceptions=True)
        all_discoveries: List[RawDiscovery] = []
        for res in results:
            if isinstance(res, list):
                all_discoveries.extend(res)
            elif isinstance(res, Exception):
                print(f"[CollectorManager] Error in collector task: {res}")

        # Deduplicate by external_id and url
        unique_discoveries = []
        seen_ids = set()
        seen_urls = set()
        for d in all_discoveries:
            norm_url = d.url.strip().lower()
            if d.external_id not in seen_ids and norm_url not in seen_urls:
                seen_ids.add(d.external_id)
                seen_urls.add(norm_url)
                unique_discoveries.append(d)

        # Sort by novelty and publication date
        unique_discoveries.sort(key=lambda x: (x.novelty_score, x.publication_date), reverse=True)
        return unique_discoveries

    async def fetch_custom_url(self, url: str, title_hint: Optional[str] = None) -> RawDiscovery:
        """Fetch and parse metadata from a custom user-submitted URL (arXiv, GitHub, or general webpage)."""
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=True, headers={"User-Agent": "AI-Knowledge-Agent/1.0"}) as client:
            resp = await client.get(url)
            html = resp.text
            soup = BeautifulSoup(html, "html.parser")

            title = title_hint
            if not title:
                title_tag = soup.find("title")
                title = title_tag.text.strip() if title_tag else url

            # Extract main text
            paragraphs = [p.text.strip() for p in soup.find_all("p") if len(p.text.strip()) > 30]
            main_text = "\n\n".join(paragraphs[:10])

            # Guess source & category
            source = "custom"
            if "arxiv.org" in url:
                source = "arxiv"
            elif "github.com" in url:
                source = "github"
            elif "huggingface.co" in url:
                source = "huggingface"

            return RawDiscovery(
                external_id=f"custom:{abs(hash(url))}",
                title=title,
                url=url,
                source=source,
                author="Community Submitted",
                publication_date=datetime.utcnow(),
                category="General AI",
                raw_content=main_text or f"Analyzed web target: {title}",
                metrics={"user_submitted": True},
                novelty_score=8.0
            )

    async def close(self):
        for c in self.collectors.values():
            await c.close()

