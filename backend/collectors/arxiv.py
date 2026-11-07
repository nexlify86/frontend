import feedparser
from datetime import datetime
from typing import List
from backend.collectors.base import BaseCollector
from backend.models.dto import RawDiscovery

class ArxivCollector(BaseCollector):
    def __init__(self):
        super().__init__("arxiv")
        self.endpoint = "https://export.arxiv.org/api/query"

    async def collect(self, limit: int = 15) -> List[RawDiscovery]:
        discoveries: List[RawDiscovery] = []
        # Categories: cs.AI (Artificial Intelligence), cs.LG (Machine Learning), cs.CL (Computation and Language), cs.CV (Computer Vision)
        query = "cat:cs.AI OR cat:cs.CL OR cat:cs.CV OR cat:cs.LG"
        params = {
            "search_query": query,
            "sortBy": "submittedDate",
            "sortOrder": "descending",
            "max_results": str(limit)
        }

        try:
            resp = await self.client.get(self.endpoint, params=params)
            if resp.status_code != 200:
                print(f"[ArxivCollector] Error {resp.status_code}: {resp.text[:100]}")
                return discoveries

            feed = feedparser.parse(resp.text)
            for entry in feed.entries:
                external_id = entry.id
                title = entry.title.replace("\n", " ").strip()
                summary = entry.summary.replace("\n", " ").strip()
                link = entry.link
                author_names = [a.name for a in getattr(entry, "authors", [])]
                author_str = ", ".join(author_names[:3]) + (" et al." if len(author_names) > 3 else "") if author_names else "arXiv Researcher"

                # Parse publication date
                pub_date = datetime.utcnow()
                if hasattr(entry, "published_parsed") and entry.published_parsed:
                    try:
                        pub_date = datetime(*entry.published_parsed[:6])
                    except Exception:
                        pass

                # Primary category
                cat = "Machine Learning & AI"
                if hasattr(entry, "tags") and entry.tags:
                    first_term = entry.tags[0].get("term", "").lower()
                    if "cs.cl" in first_term:
                        cat = "LLMs & Natural Language"
                    elif "cs.cv" in first_term:
                        cat = "Computer Vision & Multimodal"
                    elif "cs.ro" in first_term:
                        cat = "Robotics & Embodied AI"
                    elif "cs.ai" in first_term:
                        cat = "Agentic Systems & AI"

                discoveries.append(RawDiscovery(
                    external_id=external_id,
                    title=title,
                    url=link,
                    source="arxiv",
                    author=author_str,
                    publication_date=pub_date,
                    category=cat,
                    raw_content=summary,
                    metrics={"paper_id": external_id.split("/")[-1], "pdf_url": link.replace("/abs/", "/pdf/") + ".pdf"},
                    novelty_score=8.5
                ))
        except Exception as e:
            print(f"[ArxivCollector] Exception occurred: {e}")

        return discoveries

