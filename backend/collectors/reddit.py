import feedparser
from datetime import datetime
from typing import List
from backend.collectors.base import BaseCollector
from backend.models.dto import RawDiscovery

class RedditCollector(BaseCollector):
    def __init__(self):
        super().__init__("reddit")
        self.rss_feeds = [
            ("https://www.reddit.com/r/MachineLearning/new/.rss", "r/MachineLearning"),
            ("https://www.reddit.com/r/LocalLLaMA/new/.rss", "r/LocalLLaMA"),
            ("https://simonwillison.net/atom/everything/", "AI Engineering & Notes"),
            ("https://huggingface.co/blog/feed.xml", "Hugging Face Research Blog")
        ]

    async def collect(self, limit: int = 15) -> List[RawDiscovery]:
        discoveries: List[RawDiscovery] = []
        headers = {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }

        for feed_url, source_label in self.rss_feeds:
            try:
                resp = await self.client.get(feed_url, headers=headers)
                if resp.status_code != 200:
                    continue

                feed = feedparser.parse(resp.text)
                for entry in feed.entries[:max(3, limit // 3)]:
                    title = entry.title.replace("\n", " ").strip()
                    if not title:
                        continue

                    # Filter for AI relevance if general feed
                    lower_all = (title + " " + getattr(entry, "summary", "")).lower()
                    if not any(k in lower_all for k in ["ai", "model", "llm", "agent", "prompt", "neural", "vision", "dataset", "learning", "gpu"]):
                        continue

                    link = entry.link
                    summary = getattr(entry, "summary", "")[:1000]
                    author = getattr(entry, "author", source_label)
                    entry_id = getattr(entry, "id", link)

                    pub_date = datetime.utcnow()
                    if hasattr(entry, "published_parsed") and entry.published_parsed:
                        try:
                            pub_date = datetime(*entry.published_parsed[:6])
                        except Exception:
                            pass

                    cat = "General AI"
                    if any(w in lower_all for w in ["agent", "agents", "tool", "swarm", "autonomous"]):
                        cat = "Agentic Systems"
                    elif any(w in lower_all for w in ["llm", "llama", "deepseek", "qwen", "reasoning", "quant"]):
                        cat = "LLMs & Foundations"
                    elif any(w in lower_all for w in ["vision", "diffusion", "flux", "video", "multimodal"]):
                        cat = "Computer Vision & Multimodal"

                    source_type = "reddit" if "reddit" in source_label.lower() else "blogs"

                    discoveries.append(RawDiscovery(
                        external_id=f"rss:{abs(hash(entry_id))}",
                        title=title,
                        url=link,
                        source=source_type,
                        author=f"{author} ({source_label})",
                        publication_date=pub_date,
                        category=cat,
                        raw_content=f"{source_label} Innovation Update\nTitle: {title}\nLink: {link}\n\nSummary:\n{summary}",
                        metrics={"feed_source": source_label},
                        novelty_score=7.8
                    ))
                    if len(discoveries) >= limit:
                        break
            except Exception as e:
                print(f"[RedditCollector] Error fetching {feed_url}: {e}")

            if len(discoveries) >= limit:
                break

        return discoveries
