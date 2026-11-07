from typing import Dict, Any, List
from backend.models.dto import RawDiscovery
from backend.llm.provider import llm_provider

class DiscoveryAgent:
    """Agent 1: Ingests raw data from collectors, dedupes, scores, and categorizes."""
    
    SYSTEM_PROMPT = """You are Agent 1 - Discovery Agent for the AI Knowledge Agent platform.
Your objective is to inspect an incoming raw discovery, clean up its metadata, categorize it accurately into one of the designated AI domains, and score its technical novelty and impact (from 1.0 to 10.0).

Categories must strictly be one of:
- LLMs & Foundations
- Agentic Systems
- Computer Vision & Multimodal
- Efficient Inference & Hardware
- Robotics & Embodied AI
- Developer Tools & Infra
- AI Safety & Alignment
"""

    async def process(self, raw: RawDiscovery) -> Dict[str, Any]:
        prompt = f"""Evaluate this discovery:
Title: {raw.title}
Source: {raw.source}
URL: {raw.url}
Author: {raw.author}
Raw Content/Summary:
{raw.raw_content[:1500]}

Respond with a JSON object:
{{
  "refined_title": "Clean, standardized title",
  "category": "one of the designated categories",
  "novelty_score": 8.5,
  "tags": ["tag1", "tag2", "tag3"],
  "high_signal_summary": "1-2 sentence core signal summary"
}}
"""
        try:
            res = await llm_provider.generate_json(prompt, self.SYSTEM_PROMPT)
            if res and "category" in res:
                return res
        except Exception as e:
            print(f"[DiscoveryAgent] Error: {e}")

        # Fallback default
        return {
            "refined_title": raw.title,
            "category": raw.category or "General AI",
            "novelty_score": raw.novelty_score or 7.5,
            "tags": ["AI", raw.source, "Research"],
            "high_signal_summary": raw.title
        }

