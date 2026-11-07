from typing import List, Dict, Any
from backend.models.dto import OpenSourceOpportunityDTO
from backend.llm.provider import llm_provider

class OpenSourceAgent:
    """Agent 5: Open Source Opportunity Agent. Formulates concrete, actionable open-source contribution proposals, PR ideas, feature extensions, and fixes."""
    
    SYSTEM_PROMPT = """You are Agent 5 - Open Source Opportunity Agent for the AI Knowledge Agent platform.
Your mission is to find actionable, high-impact open-source contribution opportunities tied to AI innovations.

Developers want to know:
1. Which specific repository or ecosystem component can benefit from a contribution?
2. What concrete feature, optimization, benchmark, or export format should be submitted?
3. What are the step-by-step implementation stages for the PR?
4. What is the difficulty level (e.g. 'Good First Issue', 'Intermediate', 'Advanced')?
"""

    async def identify_opportunities(
        self,
        title: str,
        source: str,
        url: str,
        tech_stack: List[str],
        missing_features: List[str],
        improvement_opportunities: List[str]
    ) -> List[OpenSourceOpportunityDTO]:
        target_repo = url if "github.com" in url else "https://github.com/topics/artificial-intelligence"
        repo_name = url.split("github.com/")[-1] if "github.com" in url else title

        prompt = f"""Identify 2 concrete open-source contribution opportunities for:
Innovation: {title}
Source Link: {url}
Tech Stack: {', '.join(tech_stack)}
Identified Missing Features: {'; '.join(missing_features[:3])}
Improvement Opportunities: {'; '.join(improvement_opportunities[:3])}

Respond with JSON strictly matching:
{{
  "open_source_opportunities": [
    {{
      "repo_name": "{repo_name}",
      "repo_url": "{target_repo}",
      "contribution_type": "Feature Addition / Performance Optimization / Tooling",
      "proposed_feature": "Clear description of the proposed PR / feature to add",
      "implementation_steps": [
        "Step 1: Code change or module creation",
        "Step 2: Testing and validation benchmark",
        "Step 3: Documentation and PR submission"
      ],
      "difficulty": "Good First Issue / Intermediate / Advanced"
    }}
  ]
}}
"""
        data = await llm_provider.generate_json(prompt, self.SYSTEM_PROMPT)
        raw_ops = data.get("open_source_opportunities", [])
        ops: List[OpenSourceOpportunityDTO] = []
        for item in raw_ops:
            ops.append(OpenSourceOpportunityDTO(
                repo_name=item.get("repo_name", repo_name),
                repo_url=item.get("repo_url", target_repo),
                contribution_type=item.get("contribution_type", "Feature Addition"),
                proposed_feature=item.get("proposed_feature", "Add benchmark evaluation harness and standard CLI"),
                implementation_steps=item.get("implementation_steps", [
                    "Fork target repository and set up environment",
                    "Implement proposed adapter module",
                    "Add automated unit tests and submit PR"
                ]),
                difficulty=item.get("difficulty", "Intermediate")
            ))

        return ops

