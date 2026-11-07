from datetime import datetime
from typing import List
from backend.collectors.base import BaseCollector
from backend.models.dto import RawDiscovery
from backend.config import settings

class GitHubCollector(BaseCollector):
    def __init__(self):
        super().__init__("github")
        self.endpoint = "https://api.github.com/search/repositories"

    async def collect(self, limit: int = 15) -> List[RawDiscovery]:
        discoveries: List[RawDiscovery] = []
        headers = {
            "Accept": "application/vnd.github.v3+json"
        }
        if settings.GITHUB_TOKEN:
            headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"

        # Valid GitHub search query with concrete keyword terms
        queries = [
            "ai agent language:python stars:>30",
            "llm tools framework language:python",
            "deep learning inference language:python stars:>50"
        ]

        for query in queries:
            params = {
                "q": query,
                "sort": "updated",
                "order": "desc",
                "per_page": str(min(limit, 10))
            }

            try:
                resp = await self.client.get(self.endpoint, params=params, headers=headers)
                if resp.status_code != 200:
                    print(f"[GitHubCollector] Status {resp.status_code}: {resp.text[:120]}")
                    continue

                data = resp.json()
                items = data.get("items", [])
                for item in items:
                    repo_id = item.get("id")
                    name = item.get("name", "")
                    full_name = item.get("full_name", "")
                    html_url = item.get("html_url", "")
                    description = item.get("description") or f"Open-source AI project {name}"
                    owner = item.get("owner", {}).get("login", "GitHub Developer")
                    stars = item.get("stargazers_count", 0)
                    forks = item.get("forks_count", 0)
                    issues = item.get("open_issues_count", 0)
                    language = item.get("language") or "Python"
                    topics = item.get("topics", [])

                    cat = "Developer Tools & Infra"
                    joined = f"{full_name} {description} {' '.join(topics)}".lower()
                    if any(k in joined for k in ["agent", "multi-agent", "swarm", "autonomous", "workflow"]):
                        cat = "Agentic Systems"
                    elif any(k in joined for k in ["llm", "large language model", "transformer", "prompt", "reasoning"]):
                        cat = "LLMs & Foundations"
                    elif any(k in joined for k in ["vision", "diffusion", "image", "video", "multimodal"]):
                        cat = "Computer Vision & Multimodal"
                    elif any(k in joined for k in ["quantization", "inference", "vllm", "onnx", "cuda", "triton", "gguf"]):
                        cat = "Efficient Inference & Hardware"
                    elif any(k in joined for k in ["robotics", "embodied", "ros"]):
                        cat = "Robotics & Embodied AI"

                    updated_at_str = item.get("updated_at")
                    pub_date = datetime.utcnow()
                    if updated_at_str:
                        try:
                            pub_date = datetime.fromisoformat(updated_at_str.replace("Z", "+00:00")).replace(tzinfo=None)
                        except Exception:
                            pass

                    raw_summary = (
                        f"GitHub Repository: {full_name}\n"
                        f"Description: {description}\n"
                        f"Primary Language: {language}\n"
                        f"Topics: {', '.join(topics)}\n"
                        f"Stars: {stars:,} | Forks: {forks:,} | Open Issues: {issues}"
                    )

                    discoveries.append(RawDiscovery(
                        external_id=f"github:{repo_id}:{full_name}",
                        title=f"{full_name}: {description[:75]}",
                        url=html_url,
                        source="github",
                        author=owner,
                        publication_date=pub_date,
                        category=cat,
                        raw_content=raw_summary,
                        metrics={
                            "stars": stars,
                            "forks": forks,
                            "open_issues": issues,
                            "language": language,
                            "topics": topics
                        },
                        novelty_score=min(9.8, 6.5 + (stars / 2500.0))
                    ))
                    if len(discoveries) >= limit:
                        break
            except Exception as e:
                print(f"[GitHubCollector] Exception: {e}")

            if len(discoveries) >= limit:
                break

        return discoveries
