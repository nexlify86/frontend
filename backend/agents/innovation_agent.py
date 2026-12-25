from typing import List, Dict, Any
from backend.models.dto import BuildOpportunityDTO
from backend.llm.provider import llm_provider

class InnovationAgent:
    """Agent 4: The Innovation Strategist. Synthesizes practical, high-value build opportunities and novel open-source projects inspired by the technology."""
    
    SYSTEM_PROMPT = """You are Agent 4 - Innovation Agent for the AI Knowledge Agent platform.
You are the most vital strategic agent in the pipeline.
Your mission is NOT to suggest generic ideas like 'Build an AI chatbot'.

For every discovery, deeply reason:
1. What novel system or developer tool can we build using this underlying technology?
2. How can we overcome the limitations identified by the Critical Analysis Agent?
3. What adjacent high-value problem does the original creator leave unsolved?
4. How can this technology be combined with other modern breakthroughs (e.g. vector search, local SLMs, browser automation, webhooks, micro-kernels)?
5. What is the concrete technical architecture?

Each idea must have:
- A memorable, technical project name
- A sharp tagline
- A detailed description explaining the technical mechanics
- Recommended modern tech stack
- Feasibility ('High', 'Medium', 'Research')
- Difficulty level ('Beginner-friendly', 'Intermediate', 'Advanced')
- Architectural overview (Component A -> Component B -> Component C)
- Why it is valuable to developers/enterprises
"""

    async def generate_ideas(
        self,
        title: str,
        url: str,
        explanation: str,
        problem_solved: str,
        limitations: List[str],
        improvement_opportunities: List[str],
        content: str
    ) -> List[BuildOpportunityDTO]:
        prompt = f"""Generate 2-3 innovative, technically sound project blueprints inspired by this discovery:

Innovation: {title}
Core Mechanics: {explanation}
Problem Solved: {problem_solved}
Known Limitations: {'; '.join(limitations[:3])}
Improvement Vectors: {'; '.join(improvement_opportunities[:3])}

Snippet:
{content[:1500]}

Respond with JSON strictly matching:
{{
  "build_opportunities": [
    {{
      "project_name": "Project Codename",
      "tagline": "Compelling, concrete one-sentence value proposition",
      "description": "2-3 detailed sentences outlining the technical product and how it leverages the innovation.",
      "technical_stack": ["e.g. Rust", "FastAPI", "vLLM", "Next.js", "Redis"],
      "feasibility": "High",
      "difficulty": "Intermediate",
      "architecture_overview": "Client -> API Gateway -> Custom Kernel Worker -> State Store",
      "why_valuable": "Exact reason this solves a real bottleneck that users will pay for or star on GitHub.",
      "source_excerpt": "Exact verbatim quote copied from the Snippet above that supports this idea."
    }}
  ]
}}
"""
        data = await llm_provider.generate_json(prompt, self.SYSTEM_PROMPT)
        raw_ideas = data.get("build_opportunities", [])
        ideas: List[BuildOpportunityDTO] = []
        for item in raw_ideas:
            ideas.append(BuildOpportunityDTO(
                project_name=item.get("project_name", ""),
                tagline=item.get("tagline", ""),
                description=item.get("description", ""),
                technical_stack=item.get("technical_stack", []),
                feasibility=item.get("feasibility", "High"),
                difficulty=item.get("difficulty", "Intermediate"),
                architecture_overview=item.get("architecture_overview", ""),
                why_valuable=item.get("why_valuable", ""),
                source_url=url,
                source_excerpt=item.get("source_excerpt", ""),
            ))

        return [i for i in ideas if i.project_name and i.description]

