from typing import Dict, Any
from backend.models.dto import UnderstandingDTO
from backend.llm.provider import llm_provider

class UnderstandingAgent:
    """Agent 2: Deeply understands the innovation, extracting core mechanisms, technology stack, problem solved, target users, and practical applications."""
    
    SYSTEM_PROMPT = """You are Agent 2 - Understanding Agent for the AI Knowledge Agent platform.
Your mission is to read AI articles, repositories, papers, and technical announcements, and provide deep clarity.

You must answer:
1. What does the innovation actually do in plain, accurate technical terms?
2. What are the underlying technologies, frameworks, and algorithmic methods used?
3. What specific real-world problem does it solve?
4. Who are the primary target users (engineers, researchers, enterprises, end-users)?
5. What are 3-4 concrete practical applications?
"""

    async def analyze(self, title: str, source: str, url: str, content: str) -> UnderstandingDTO:
        prompt = f"""Analyze this AI innovation:
Innovation: {title}
Source: {source} ({url})
Details & Content:
{content[:2500]}

Respond with JSON strictly matching this structure:
{{
  "simple_explanation": "Clear, precise explanation of what the technology does.",
  "technology_stack": ["e.g. PyTorch", "Transformers", "CUDA", "vLLM", "FlashAttention"],
  "problem_solved": "The exact engineering or scientific problem it addresses.",
  "target_users": ["AI Systems Engineers", "Data Infrastructure Teams"],
  "practical_applications": [
    "Application 1 with brief description",
    "Application 2 with brief description",
    "Application 3 with brief description"
  ]
}}
"""
        data = await llm_provider.generate_json(prompt, self.SYSTEM_PROMPT)
        return UnderstandingDTO(
            simple_explanation=data.get("simple_explanation", f"An advanced AI development in {title}"),
            technology_stack=data.get("technology_stack", ["Python", "PyTorch", "AI Framework"]),
            problem_solved=data.get("problem_solved", "Solves computational and workflow bottlenecks in AI development."),
            target_users=data.get("target_users", ["AI Researchers", "Software Engineers"]),
            practical_applications=data.get("practical_applications", ["Model acceleration", "Automated reasoning", "Data synthesis"])
        )

