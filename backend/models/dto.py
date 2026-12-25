from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class RawDiscovery(BaseModel):
    external_id: str
    title: str
    url: str
    source: str
    author: str = "Unknown"
    publication_date: datetime = Field(default_factory=datetime.utcnow)
    category: str = "General AI"
    raw_content: str = ""
    metrics: Dict[str, Any] = Field(default_factory=dict)
    novelty_score: float = 7.0

class UnderstandingDTO(BaseModel):
    simple_explanation: str
    technology_stack: List[str] = []
    problem_solved: str
    target_users: List[str] = []
    practical_applications: List[str] = []

class CriticalAnalysisDTO(BaseModel):
    limitations: List[str] = []
    weaknesses: List[str] = []
    missing_features: List[str] = []
    unsolved_problems: List[str] = []
    improvement_opportunities: List[str] = []

class BuildOpportunityDTO(BaseModel):
    id: Optional[int] = None
    project_name: str
    tagline: str = ""
    description: str
    technical_stack: List[str] = []
    feasibility: str = "High"
    difficulty: str = "Intermediate"
    architecture_overview: str = ""
    why_valuable: str = ""
    source_url: str = ""
    source_excerpt: str = ""

class OpenSourceOpportunityDTO(BaseModel):
    id: Optional[int] = None
    repo_name: str = ""
    repo_url: str = ""
    contribution_type: str = "Feature Addition"
    proposed_feature: str
    implementation_steps: List[str] = []
    difficulty: str = "Intermediate"
    source_url: str = ""
    source_excerpt: str = ""

class DiscoverySummaryDTO(BaseModel):
    id: int
    external_id: str
    title: str
    url: str
    source: str
    author: str
    publication_date: datetime
    collected_at: datetime
    category: str
    metrics: Dict[str, Any]
    status: str
    novelty_score: float
    is_saved: bool
    problem_solved: Optional[str] = None
    simple_explanation: Optional[str] = None
    build_opportunities_count: int = 0
    opensource_opportunities_count: int = 0

class DiscoveryDetailDTO(BaseModel):
    id: int
    external_id: str
    title: str
    url: str
    source: str
    author: str
    publication_date: datetime
    collected_at: datetime
    category: str
    raw_content: str
    metrics: Dict[str, Any]
    status: str
    novelty_score: float
    is_saved: bool
    understanding: Optional[UnderstandingDTO] = None
    critical_analysis: Optional[CriticalAnalysisDTO] = None
    build_opportunities: List[BuildOpportunityDTO] = []
    open_source_opportunities: List[OpenSourceOpportunityDTO] = []
    user_notes: Optional[str] = None

class ScanRequest(BaseModel):
    sources: Optional[List[str]] = None  # e.g. ["arxiv", "github", "hackernews", "reddit", "huggingface"]
    max_items: Optional[int] = 20
    analyze_immediately: bool = True

class CustomAnalyzeRequest(BaseModel):
    url: str
    title: Optional[str] = None
    source_hint: Optional[str] = "custom"
    notes: Optional[str] = None

class SaveToggleRequest(BaseModel):
    notes: Optional[str] = ""

class DashboardStatsDTO(BaseModel):
    total_discoveries: int
    discoveries_today: int
    sources_checked_today: int = 0
    analyzed_count: int
    build_ideas_count: int
    opensource_ideas_count: int
    saved_count: int
    sources_breakdown: Dict[str, int]
    categories_breakdown: Dict[str, int]
    last_scan: Optional[datetime] = None

