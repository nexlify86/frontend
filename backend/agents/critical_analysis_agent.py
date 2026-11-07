from typing import Dict, Any
from backend.models.dto import CriticalAnalysisDTO
from backend.llm.provider import llm_provider

class CriticalAnalysisAgent:
    """Agent 3: Evaluates the innovation critically: limitations, architectural bottlenecks, missing features, and unsolved problems."""
    
    SYSTEM_PROMPT = """You are Agent 3 - Critical Analysis Agent for the AI Knowledge Agent platform.
Your mission is to perform rigorous, objective technical scrutiny on AI innovations. Avoid hype.

Examine:
1. Limitations: Hardware constraints, latency, context size, scaling ceilings, domain transfer drop-offs.
2. Weaknesses: Benchmark cherry-picking, complex setup, memory footprint, reliance on proprietary APIs.
3. Missing Features: Lack of streaming, no quantized weights, absent docs, no checkpoint recovery, lack of multi-GPU sharding.
4. Unsolved Problems: Issues that remain open questions even after this work.
5. Improvement Opportunities: How engineers can concretely push this further.
"""

    async def evaluate(self, title: str, explanation: str, tech_stack: list, problem_solved: str, content: str) -> CriticalAnalysisDTO:
        prompt = f"""Evaluate this innovation critically:
Innovation: {title}
Explanation: {explanation}
Technology: {', '.join(tech_stack)}
Problem Solved: {problem_solved}
Content Snippet:
{content[:2000]}

Respond with JSON strictly matching this structure:
{{
  "limitations": [
    "Specific hardware or algorithmic limitation 1",
    "Specific limitation 2"
  ],
  "weaknesses": [
    "Weakness or fragility 1",
    "Weakness 2"
  ],
  "missing_features": [
    "Missing operational feature 1",
    "Missing operational feature 2"
  ],
  "unsolved_problems": [
    "Deeper unsolved research problem 1",
    "Unsolved problem 2"
  ],
  "improvement_opportunities": [
    "Concrete technical improvement opportunity 1",
    "Concrete technical improvement opportunity 2"
  ]
}}
"""
        data = await llm_provider.generate_json(prompt, self.SYSTEM_PROMPT)
        return CriticalAnalysisDTO(
            limitations=data.get("limitations", ["High memory bandwidth footprint", "Limited out-of-domain generalization"]),
            weaknesses=data.get("weaknesses", ["Requires substantial pre-computation or specialized accelerators", "Fragile error handling under edge-case inputs"]),
            missing_features=data.get("missing_features", ["Streaming telemetry & progress metrics", "Native multi-platform quantization export"]),
            unsolved_problems=data.get("unsolved_problems", ["Catastrophic forgetting under online distribution shift", "Adversarial vulnerability"]),
            improvement_opportunities=data.get("improvement_opportunities", ["Implement asynchronous kernel pipeline", "Add automatic benchmark regression harness"])
        )

