import asyncio
from datetime import datetime
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.database.session import AsyncSessionLocal
from backend.models.schema import (
    Discovery,
    UnderstandingAnalysis,
    CriticalAnalysis,
    BuildOpportunity,
    OpenSourceOpportunity,
    ScanJob
)
from backend.models.dto import RawDiscovery, BuildOpportunityDTO, OpenSourceOpportunityDTO
from backend.collectors.manager import CollectorManager
from backend.agents.discovery_agent import DiscoveryAgent
from backend.agents.understanding_agent import UnderstandingAgent
from backend.agents.critical_analysis_agent import CriticalAnalysisAgent
from backend.agents.innovation_agent import InnovationAgent
from backend.agents.opensource_agent import OpenSourceAgent
from backend.services.quality import (
    deduplicate_by_source_and_title,
    extract_real_github_repo,
    merge_list_unique,
    normalize_title,
    normalize_url,
    verify_source_excerpt,
)

class ResearchPipeline:
    def __init__(self):
        self.collector_manager = CollectorManager()
        self.discovery_agent = DiscoveryAgent()
        self.understanding_agent = UnderstandingAgent()
        self.critical_agent = CriticalAnalysisAgent()
        self.innovation_agent = InnovationAgent()
        self.opensource_agent = OpenSourceAgent()

    async def run_full_scan(self, sources: Optional[List[str]] = None, max_items: int = 25, analyze_immediately: bool = True) -> ScanJob:
        """Execute autonomous scan across internet sources, ingest discoveries, and run multi-agent analysis."""
        async with AsyncSessionLocal() as db:
            scan_job = ScanJob(
                started_at=datetime.utcnow(),
                sources_scanned=sources or list(self.collector_manager.collectors.keys()),
                status="running"
            )
            db.add(scan_job)
            await db.commit()
            await db.refresh(scan_job)

            try:
                # 1. Collect from all sources
                raw_items = await self.collector_manager.collect_all(sources=sources, limit_per_source=max(4, max_items // 3))
                scan_job.items_found = len(raw_items)

                ingested_discoveries = []
                # 2. Ingest into database
                for raw in raw_items:
                    # Check if already exists
                    stmt = select(Discovery).where(Discovery.external_id == raw.external_id)
                    res = await db.execute(stmt)
                    existing = res.scalar_one_or_none()
                    if not existing:
                        disc = Discovery(
                            external_id=raw.external_id,
                            title=raw.title,
                            url=raw.url,
                            source=raw.source,
                            author=raw.author,
                            publication_date=raw.publication_date,
                            collected_at=datetime.utcnow(),
                            created_at=datetime.utcnow(),
                            category=raw.category,
                            raw_content=raw.raw_content,
                            metrics=raw.metrics,
                            status="discovered",
                            novelty_score=raw.novelty_score
                        )
                        db.add(disc)
                        await db.commit()
                        await db.refresh(disc)
                        ingested_discoveries.append(disc)
                    else:
                        ingested_discoveries.append(existing)

                # 3. Multi-agent processing on newly ingested discoveries or unanalyzed ones
                items_to_analyze = [d for d in ingested_discoveries if d.status == "discovered"]
                # Limit immediate analysis to prevent rate exhaustion
                items_to_analyze = items_to_analyze[:12]

                analyzed_count = 0
                if analyze_immediately:
                    for disc in items_to_analyze:
                        try:
                            await self.analyze_discovery(disc.id, db)
                            analyzed_count += 1
                        except Exception as ex:
                            print(f"[ResearchPipeline] Failed analyzing discovery {disc.id}: {ex}")

                scan_job.items_analyzed = analyzed_count
                scan_job.completed_at = datetime.utcnow()
                scan_job.status = "completed"
                scan_job.log_summary = f"Scanned {len(raw_items)} discoveries, analyzed {analyzed_count} innovations."
                await db.commit()
                return scan_job

            except Exception as e:
                scan_job.status = "failed"
                scan_job.log_summary = f"Pipeline encountered error: {str(e)}"
                scan_job.completed_at = datetime.utcnow()
                await db.commit()
                raise e

    async def analyze_discovery(self, discovery_id: int, db: AsyncSession):
        """Run the full 5-agent pipeline on a single discovery."""
        stmt = select(Discovery).where(Discovery.id == discovery_id)
        res = await db.execute(stmt)
        disc = res.scalar_one_or_none()
        if not disc:
            return

        disc.status = "analyzing"
        await db.commit()

        # Agent 1: Categorization & Novelty Refinement
        raw_dto = RawDiscovery(
            external_id=disc.external_id,
            title=disc.title,
            url=disc.url,
            source=disc.source,
            author=disc.author,
            category=disc.category,
            raw_content=disc.raw_content,
            novelty_score=disc.novelty_score
        )
        agent1_meta = await self.discovery_agent.process(raw_dto)
        disc.category = agent1_meta.get("category", disc.category)
        disc.novelty_score = float(agent1_meta.get("novelty_score", disc.novelty_score))

        # Agent 2: Understanding Agent
        understanding = await self.understanding_agent.analyze(
            title=disc.title,
            source=disc.source,
            url=disc.url,
            content=disc.raw_content
        )
        # Delete old understanding if re-analyzing
        stmt_u = select(UnderstandingAnalysis).where(UnderstandingAnalysis.discovery_id == disc.id)
        existing_u = (await db.execute(stmt_u)).scalar_one_or_none()
        if existing_u:
            await db.delete(existing_u)

        db_understanding = UnderstandingAnalysis(
            discovery_id=disc.id,
            simple_explanation=understanding.simple_explanation,
            technology_stack=understanding.technology_stack,
            problem_solved=understanding.problem_solved,
            target_users=understanding.target_users,
            practical_applications=understanding.practical_applications
        )
        db.add(db_understanding)

        # Agent 3: Critical Analysis Agent
        critical_eval = await self.critical_agent.evaluate(
            title=disc.title,
            explanation=understanding.simple_explanation,
            tech_stack=understanding.technology_stack,
            problem_solved=understanding.problem_solved,
            content=disc.raw_content
        )
        stmt_c = select(CriticalAnalysis).where(CriticalAnalysis.discovery_id == disc.id)
        existing_c = (await db.execute(stmt_c)).scalar_one_or_none()
        if existing_c:
            await db.delete(existing_c)

        db_critical = CriticalAnalysis(
            discovery_id=disc.id,
            limitations=critical_eval.limitations,
            weaknesses=critical_eval.weaknesses,
            missing_features=critical_eval.missing_features,
            unsolved_problems=critical_eval.unsolved_problems,
            improvement_opportunities=critical_eval.improvement_opportunities
        )
        db.add(db_critical)

        # Agent 4: Innovation Agent (Build Opportunities)
        build_ideas = await self.innovation_agent.generate_ideas(
            title=disc.title,
            url=disc.url,
            explanation=understanding.simple_explanation,
            problem_solved=understanding.problem_solved,
            limitations=critical_eval.limitations,
            improvement_opportunities=critical_eval.improvement_opportunities,
            content=disc.raw_content
        )
        # Remove existing build ideas for this discovery
        stmt_b = select(BuildOpportunity).where(BuildOpportunity.discovery_id == disc.id)
        for old_b in (await db.execute(stmt_b)).scalars():
            await db.delete(old_b)

        # Verify verbatim source excerpt and deduplicate by (source_url, normalized title)
        verified_build_ideas = [
            idea
            for idea in build_ideas
            if verify_source_excerpt(idea.source_excerpt, disc.raw_content, item_label=idea.project_name)
        ]

        def _merge_build(a: BuildOpportunityDTO, b: BuildOpportunityDTO) -> BuildOpportunityDTO:
            a.technical_stack = merge_list_unique(a.technical_stack, b.technical_stack)
            if not a.tagline and b.tagline:
                a.tagline = b.tagline
            if not a.architecture_overview and b.architecture_overview:
                a.architecture_overview = b.architecture_overview
            if not a.why_valuable and b.why_valuable:
                a.why_valuable = b.why_valuable
            return a

        deduped_build_ideas, _ = deduplicate_by_source_and_title(
            verified_build_ideas,
            get_source_url=lambda i: i.source_url or disc.url,
            get_title=lambda i: i.project_name,
            merge_fn=_merge_build,
        )

        # Check existing rows across other discoveries for (source_url, normalized_title)
        existing_build_rows = (await db.execute(select(BuildOpportunity))).scalars().all()
        existing_build_map = {
            (normalize_url(row.source_url), normalize_title(row.project_name)): row
            for row in existing_build_rows
            if row.discovery_id != disc.id
        }

        for idea in deduped_build_ideas:
            src_url = idea.source_url or disc.url
            key = (normalize_url(src_url), normalize_title(idea.project_name))
            if key in existing_build_map:
                existing_row = existing_build_map[key]
                existing_row.technical_stack = merge_list_unique(
                    existing_row.technical_stack or [], idea.technical_stack
                )
                continue
            db_idea = BuildOpportunity(
                discovery_id=disc.id,
                project_name=idea.project_name,
                tagline=idea.tagline,
                description=idea.description,
                technical_stack=idea.technical_stack,
                feasibility=idea.feasibility,
                difficulty=idea.difficulty,
                architecture_overview=idea.architecture_overview,
                why_valuable=idea.why_valuable,
                source_url=src_url,
                source_excerpt=idea.source_excerpt.strip(),
                created_at=datetime.utcnow(),
            )
            db.add(db_idea)

        # Agent 5: Open Source Opportunity Agent
        os_ideas = await self.opensource_agent.identify_opportunities(
            title=disc.title,
            source=disc.source,
            url=disc.url,
            tech_stack=understanding.technology_stack,
            missing_features=critical_eval.missing_features,
            improvement_opportunities=critical_eval.improvement_opportunities,
            content=disc.raw_content,
        )
        stmt_o = select(OpenSourceOpportunity).where(OpenSourceOpportunity.discovery_id == disc.id)
        for old_o in (await db.execute(stmt_o)).scalars():
            await db.delete(old_o)

        verified_os_ideas = [
            op
            for op in os_ideas
            if verify_source_excerpt(op.source_excerpt, disc.raw_content, item_label=op.proposed_feature)
        ]

        def _merge_os(a: OpenSourceOpportunityDTO, b: OpenSourceOpportunityDTO) -> OpenSourceOpportunityDTO:
            a.implementation_steps = merge_list_unique(a.implementation_steps, b.implementation_steps)
            if not a.repo_name and b.repo_name:
                a.repo_name = b.repo_name
                a.repo_url = b.repo_url
            return a

        deduped_os_ideas, _ = deduplicate_by_source_and_title(
            verified_os_ideas,
            get_source_url=lambda o: o.source_url or disc.url,
            get_title=lambda o: o.proposed_feature,
            merge_fn=_merge_os,
        )

        existing_os_rows = (await db.execute(select(OpenSourceOpportunity))).scalars().all()
        existing_os_map = {
            (normalize_url(row.source_url), normalize_title(row.proposed_feature)): row
            for row in existing_os_rows
            if row.discovery_id != disc.id
        }

        for os_op in deduped_os_ideas:
            src_url = os_op.source_url or disc.url
            key = (normalize_url(src_url), normalize_title(os_op.proposed_feature))
            if key in existing_os_map:
                existing_row = existing_os_map[key]
                existing_row.implementation_steps = merge_list_unique(
                    existing_row.implementation_steps or [], os_op.implementation_steps
                )
                continue
            real_repo_name, real_repo_url = extract_real_github_repo(
                os_op.repo_url or disc.url, disc.raw_content
            )
            db_os = OpenSourceOpportunity(
                discovery_id=disc.id,
                repo_name=real_repo_name,
                repo_url=real_repo_url,
                contribution_type=os_op.contribution_type,
                proposed_feature=os_op.proposed_feature,
                implementation_steps=os_op.implementation_steps,
                difficulty=os_op.difficulty,
                source_url=src_url,
                source_excerpt=os_op.source_excerpt.strip(),
                created_at=datetime.utcnow(),
            )
            db.add(db_os)

        disc.status = "analyzed"
        await db.commit()

research_pipeline = ResearchPipeline()

