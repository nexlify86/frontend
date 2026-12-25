from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from backend.database.session import Base

class Discovery(Base):
    __tablename__ = "discoveries"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(255), unique=True, index=True, nullable=False)
    title = Column(String(500), nullable=False, index=True)
    url = Column(String(1000), nullable=False)
    source = Column(String(50), nullable=False, index=True)  # arxiv, github, hackernews, reddit, huggingface
    author = Column(String(255), default="Unknown")
    publication_date = Column(DateTime, default=datetime.utcnow)
    collected_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    category = Column(String(100), default="General AI", index=True)
    raw_content = Column(Text, default="")
    metrics = Column(JSON, default=dict)  # {"stars": 120, "points": 85, "comments": 20, "downloads": 500}
    status = Column(String(50), default="discovered", index=True)  # discovered, analyzed, failed
    novelty_score = Column(Float, default=7.0)
    is_saved = Column(Boolean, default=False, index=True)

    # Relationships
    understanding = relationship("UnderstandingAnalysis", back_populates="discovery", uselist=False, cascade="all, delete-orphan")
    critical_analysis = relationship("CriticalAnalysis", back_populates="discovery", uselist=False, cascade="all, delete-orphan")
    build_opportunities = relationship("BuildOpportunity", back_populates="discovery", cascade="all, delete-orphan")
    open_source_opportunities = relationship("OpenSourceOpportunity", back_populates="discovery", cascade="all, delete-orphan")
    saved_metadata = relationship("SavedDiscovery", back_populates="discovery", uselist=False, cascade="all, delete-orphan")

class UnderstandingAnalysis(Base):
    __tablename__ = "understanding_analyses"

    id = Column(Integer, primary_key=True, index=True)
    discovery_id = Column(Integer, ForeignKey("discoveries.id", ondelete="CASCADE"), unique=True, nullable=False)
    simple_explanation = Column(Text, nullable=False)
    technology_stack = Column(JSON, default=list)  # ["PyTorch", "Transformers", "CUDA"]
    problem_solved = Column(Text, nullable=False)
    target_users = Column(JSON, default=list)  # ["AI Engineers", "Robotics Researchers"]
    practical_applications = Column(JSON, default=list)  # ["Automated CAD inspection", "Real-time subtitle sync"]
    analyzed_at = Column(DateTime, default=datetime.utcnow)

    discovery = relationship("Discovery", back_populates="understanding")

class CriticalAnalysis(Base):
    __tablename__ = "critical_analyses"

    id = Column(Integer, primary_key=True, index=True)
    discovery_id = Column(Integer, ForeignKey("discoveries.id", ondelete="CASCADE"), unique=True, nullable=False)
    limitations = Column(JSON, default=list)
    weaknesses = Column(JSON, default=list)
    missing_features = Column(JSON, default=list)
    unsolved_problems = Column(JSON, default=list)
    improvement_opportunities = Column(JSON, default=list)

    discovery = relationship("Discovery", back_populates="critical_analysis")

class BuildOpportunity(Base):
    __tablename__ = "build_opportunities"

    id = Column(Integer, primary_key=True, index=True)
    discovery_id = Column(Integer, ForeignKey("discoveries.id", ondelete="CASCADE"), nullable=False, index=True)
    project_name = Column(String(255), nullable=False)
    tagline = Column(String(500), default="")
    description = Column(Text, nullable=False)
    technical_stack = Column(JSON, default=list)
    feasibility = Column(String(50), default="High")  # High, Medium, Research
    difficulty = Column(String(50), default="Intermediate")  # Beginner, Intermediate, Advanced
    architecture_overview = Column(Text, default="")
    why_valuable = Column(Text, default="")
    source_url = Column(String(1000), default="")
    source_excerpt = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    discovery = relationship("Discovery", back_populates="build_opportunities")

class OpenSourceOpportunity(Base):
    __tablename__ = "opensource_opportunities"

    id = Column(Integer, primary_key=True, index=True)
    discovery_id = Column(Integer, ForeignKey("discoveries.id", ondelete="CASCADE"), nullable=False, index=True)
    repo_name = Column(String(255), default="")
    repo_url = Column(String(500), default="")
    contribution_type = Column(String(100), default="Feature Addition")
    proposed_feature = Column(Text, nullable=False)
    implementation_steps = Column(JSON, default=list)
    difficulty = Column(String(50), default="Intermediate")  # Good First Issue, Intermediate, Advanced
    source_url = Column(String(1000), default="")
    source_excerpt = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    discovery = relationship("Discovery", back_populates="open_source_opportunities")

class SavedDiscovery(Base):
    __tablename__ = "saved_discoveries"

    id = Column(Integer, primary_key=True, index=True)
    discovery_id = Column(Integer, ForeignKey("discoveries.id", ondelete="CASCADE"), unique=True, nullable=False)
    saved_at = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text, default="")

    discovery = relationship("Discovery", back_populates="saved_metadata")

class ScanJob(Base):
    __tablename__ = "scan_jobs"

    id = Column(Integer, primary_key=True, index=True)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    sources_scanned = Column(JSON, default=list)
    items_found = Column(Integer, default=0)
    items_analyzed = Column(Integer, default=0)
    status = Column(String(50), default="running")  # running, completed, failed
    log_summary = Column(Text, default="")

