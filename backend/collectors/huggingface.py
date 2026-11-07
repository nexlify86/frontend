from datetime import datetime
from typing import List
from backend.collectors.base import BaseCollector
from backend.models.dto import RawDiscovery

class HuggingFaceCollector(BaseCollector):
    def __init__(self):
        super().__init__("huggingface")
        self.endpoint = "https://huggingface.co/api/daily_papers"

    async def collect(self, limit: int = 15) -> List[RawDiscovery]:
        discoveries: List[RawDiscovery] = []
        try:
            resp = await self.client.get(self.endpoint)
            if resp.status_code != 200:
                print(f"[HuggingFaceCollector] Status {resp.status_code}: {resp.text[:100]}")
                return discoveries

            items = resp.json()
            if not isinstance(items, list):
                return discoveries

            for item in items[:limit]:
                paper = item.get("paper", {})
                paper_id = paper.get("id") or item.get("id")
                title = paper.get("title") or item.get("title", "")
                summary = paper.get("summary") or item.get("summary", "")
                upvotes = item.get("upvotes", 0)
                published_at_str = paper.get("publishedAt")
                authors = paper.get("authors", [])
                author_names = [a.get("name", "") for a in authors if isinstance(a, dict)]
                author_str = ", ".join(author_names[:3]) + (" et al." if len(author_names) > 3 else "") if author_names else "AI Researcher"

                pub_date = datetime.utcnow()
                if published_at_str:
                    try:
                        pub_date = datetime.fromisoformat(published_at_str.replace("Z", "+00:00")).replace(tzinfo=None)
                    except Exception:
                        pass

                # Categorize
                lower_text = (title + " " + summary).lower()
                cat = "Machine Learning & AI"
                if any(w in lower_text for w in ["agent", "multi-agent", "tool-use", "planning"]):
                    cat = "Agentic Systems"
                elif any(w in lower_text for w in ["llm", "language model", "reasoning", "cot", "attention"]):
                    cat = "LLMs & Foundations"
                elif any(w in lower_text for w in ["vision", "diffusion", "image", "video", "multimodal", "visual"]):
                    cat = "Computer Vision & Multimodal"
                elif any(w in lower_text for w in ["quantization", "sparse", "inference", "pruning", "speedup"]):
                    cat = "Efficient Inference & Hardware"
                elif any(w in lower_text for w in ["robotics", "manipulation", "locomotion"]):
                    cat = "Robotics & Embodied AI"

                url = f"https://huggingface.co/papers/{paper_id}" if paper_id else "https://huggingface.co/papers"
                arxiv_url = f"https://arxiv.org/abs/{paper_id}" if paper_id else url

                raw_summary = (
                    f"Hugging Face Daily Papers Curated Innovation\n"
                    f"Title: {title}\n"
                    f"Paper Link: {url}\n"
                    f"arXiv Link: {arxiv_url}\n"
                    f"Community Upvotes: {upvotes}\n\n"
                    f"Abstract / Summary:\n{summary}"
                )

                discoveries.append(RawDiscovery(
                    external_id=f"hf:paper:{paper_id}",
                    title=title,
                    url=url,
                    source="huggingface",
                    author=author_str,
                    publication_date=pub_date,
                    category=cat,
                    raw_content=raw_summary,
                    metrics={
                        "upvotes": upvotes,
                        "paper_id": paper_id,
                        "arxiv_url": arxiv_url
                    },
                    novelty_score=min(9.9, 7.5 + (upvotes / 100.0))
                ))
        except Exception as e:
            print(f"[HuggingFaceCollector] Exception: {e}")

        return discoveries

