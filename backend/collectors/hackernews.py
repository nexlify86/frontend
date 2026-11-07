from datetime import datetime
from typing import List
from backend.collectors.base import BaseCollector
from backend.models.dto import RawDiscovery

class HackerNewsCollector(BaseCollector):
    def __init__(self):
        super().__init__("hackernews")
        self.endpoint = "https://hn.algolia.com/api/v1/search_by_date"

    async def collect(self, limit: int = 15) -> List[RawDiscovery]:
        discoveries: List[RawDiscovery] = []
        # Query for high-relevance AI stories
        params = {
            "query": "AI OR LLM OR \"autonomous agent\" OR \"deep learning\" OR \"transformer\"",
            "tags": "story",
            "hitsPerPage": str(min(limit * 2, 40))
        }

        try:
            resp = await self.client.get(self.endpoint, params=params)
            if resp.status_code != 200:
                print(f"[HackerNewsCollector] Status {resp.status_code}: {resp.text[:100]}")
                return discoveries

            data = resp.json()
            hits = data.get("hits", [])
            for hit in hits:
                # Prioritize stories with some engagement or insightful topics
                points = hit.get("points") or 0
                num_comments = hit.get("num_comments") or 0
                title = hit.get("title", "")
                
                # Filter out pure noise / low-effort submissions
                if not title:
                    continue

                obj_id = hit.get("objectID")
                url = hit.get("url") or f"https://news.ycombinator.com/item?id={obj_id}"
                author = hit.get("author", "HN Member")
                created_at_str = hit.get("created_at")

                pub_date = datetime.utcnow()
                if created_at_str:
                    try:
                        pub_date = datetime.fromisoformat(created_at_str.replace("Z", "+00:00")).replace(tzinfo=None)
                    except Exception:
                        pass

                # Categorize
                lower_title = title.lower()
                cat = "General AI"
                if any(w in lower_title for w in ["agent", "agents", "autonomous", "swarm"]):
                    cat = "Agentic Systems"
                elif any(w in lower_title for w in ["llm", "gpt", "claude", "gemini", "llama", "prompt"]):
                    cat = "LLMs & Foundations"
                elif any(w in lower_title for w in ["vision", "image", "video", "flux", "diffusion"]):
                    cat = "Computer Vision & Multimodal"
                elif any(w in lower_title for w in ["inference", "gpu", "cuda", "vllm", "quantization", "gguf"]):
                    cat = "Efficient Inference & Hardware"
                elif any(w in lower_title for w in ["robot", "robotics"]):
                    cat = "Robotics & Embodied AI"

                raw_summary = (
                    f"Hacker News Technical Discussion\n"
                    f"Title: {title}\n"
                    f"Target URL: {url}\n"
                    f"Points: {points} | Comments: {num_comments}\n"
                    f"HN Discussion Link: https://news.ycombinator.com/item?id={obj_id}\n"
                    f"Story Snippet: {hit.get('story_text') or 'Direct technical link submission'}"
                )

                discoveries.append(RawDiscovery(
                    external_id=f"hn:{obj_id}",
                    title=title,
                    url=url,
                    source="hackernews",
                    author=author,
                    publication_date=pub_date,
                    category=cat,
                    raw_content=raw_summary,
                    metrics={
                        "points": points,
                        "comments": num_comments,
                        "hn_id": obj_id,
                        "discussion_url": f"https://news.ycombinator.com/item?id={obj_id}"
                    },
                    novelty_score=min(9.5, 6.5 + (points / 150.0))
                ))
                if len(discoveries) >= limit:
                    break
        except Exception as e:
            print(f"[HackerNewsCollector] Exception: {e}")

        return discoveries

