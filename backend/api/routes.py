import asyncio
from datetime import datetime
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy import select, func, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from backend.database.session import get_db
from backend.models.schema import (
    Discovery,
    UnderstandingAnalysis,
    CriticalAnalysis,
    BuildOpportunity,
    OpenSourceOpportunity,
    SavedDiscovery,
    ScanJob
)
from backend.models.dto import (
    DiscoverySummaryDTO,
    DiscoveryDetailDTO,
    UnderstandingDTO,
    CriticalAnalysisDTO,
    BuildOpportunityDTO,
    OpenSourceOpportunityDTO,
    ScanRequest,
    CustomAnalyzeRequest,
    SaveToggleRequest,
    DashboardStatsDTO
)
from backend.agents.pipeline import research_pipeline
from backend.services.quality import extract_real_github_repo, get_utc_day_start_for_user

# ==============================================================================
# Unified Section Count Definitions (shared by /stats and list endpoints):
# - Overview:         COUNT(Discovery.id) — all stored Discovery rows.
# - Problem Explorer: COUNT(Discovery.id) WHERE status == 'analyzed'.
# - Build Ideas:      COUNT(BuildOpportunity.id) WHERE source_url != '' AND source_excerpt != ''.
# - Open Source:      COUNT(OpenSourceOpportunity.id) WHERE source_url != '' AND source_excerpt != ''.
# - Library:          COUNT(Discovery.id) WHERE is_saved == True.
# ==============================================================================

router = APIRouter()

@router.get("/discoveries")
async def get_discoveries(
    source: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    saved_only: bool = False,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    query = select(Discovery).options(
        selectinload(Discovery.understanding),
        selectinload(Discovery.build_opportunities),
        selectinload(Discovery.open_source_opportunities)
    )

    if source:
        query = query.where(Discovery.source == source)
    if category:
        query = query.where(Discovery.category == category)
    if status:
        query = query.where(Discovery.status == status)
    if saved_only:
        query = query.where(Discovery.is_saved == True)
    if search:
        search_filter = f"%{search}%"
        query = query.where(or_(
            Discovery.title.ilike(search_filter),
            Discovery.category.ilike(search_filter),
            Discovery.raw_content.ilike(search_filter)
        ))

    # Order by publication date and novelty score
    query = query.order_by(desc(Discovery.publication_date), desc(Discovery.novelty_score))
    
    offset = (page - 1) * limit
    paginated_query = query.offset(offset).limit(limit)
    res = await db.execute(paginated_query)
    discoveries = res.scalars().all()

    # Total count query
    count_query = select(func.count(Discovery.id))
    if source:
        count_query = count_query.where(Discovery.source == source)
    if category:
        count_query = count_query.where(Discovery.category == category)
    if status:
        count_query = count_query.where(Discovery.status == status)
    if saved_only:
        count_query = count_query.where(Discovery.is_saved == True)
    if search:
        search_filter = f"%{search}%"
        count_query = count_query.where(or_(
            Discovery.title.ilike(search_filter),
            Discovery.category.ilike(search_filter),
            Discovery.raw_content.ilike(search_filter)
        ))
    total = (await db.execute(count_query)).scalar_one()

    items: List[DiscoverySummaryDTO] = []
    for d in discoveries:
        problem = d.understanding.problem_solved if d.understanding else None
        explanation = d.understanding.simple_explanation if d.understanding else None
        valid_builds = [b for b in (d.build_opportunities or []) if b.source_url and b.source_excerpt]
        valid_os = [o for o in (d.open_source_opportunities or []) if o.source_url and o.source_excerpt]
        items.append(DiscoverySummaryDTO(
            id=d.id,
            external_id=d.external_id,
            title=d.title,
            url=d.url,
            source=d.source,
            author=d.author,
            publication_date=d.publication_date,
            collected_at=d.collected_at,
            category=d.category,
            metrics=d.metrics or {},
            status=d.status,
            novelty_score=d.novelty_score,
            is_saved=d.is_saved,
            problem_solved=problem,
            simple_explanation=explanation,
            build_opportunities_count=len(valid_builds),
            opensource_opportunities_count=len(valid_os)
        ))

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": (total + limit - 1) // limit
    }

@router.get("/discoveries/{discovery_id}", response_model=DiscoveryDetailDTO)
async def get_discovery_detail(discovery_id: int, db: AsyncSession = Depends(get_db)):
    stmt = select(Discovery).where(Discovery.id == discovery_id).options(
        selectinload(Discovery.understanding),
        selectinload(Discovery.critical_analysis),
        selectinload(Discovery.build_opportunities),
        selectinload(Discovery.open_source_opportunities),
        selectinload(Discovery.saved_metadata)
    )
    res = await db.execute(stmt)
    d = res.scalar_one_or_none()
    if not d:
        raise HTTPException(status_code=404, detail="Discovery not found")

    understanding_dto = None
    if d.understanding:
        understanding_dto = UnderstandingDTO(
            simple_explanation=d.understanding.simple_explanation,
            technology_stack=d.understanding.technology_stack or [],
            problem_solved=d.understanding.problem_solved,
            target_users=d.understanding.target_users or [],
            practical_applications=d.understanding.practical_applications or []
        )

    critical_dto = None
    if d.critical_analysis:
        critical_dto = CriticalAnalysisDTO(
            limitations=d.critical_analysis.limitations or [],
            weaknesses=d.critical_analysis.weaknesses or [],
            missing_features=d.critical_analysis.missing_features or [],
            unsolved_problems=d.critical_analysis.unsolved_problems or [],
            improvement_opportunities=d.critical_analysis.improvement_opportunities or []
        )

    build_dtos = [
        BuildOpportunityDTO(
            id=b.id,
            project_name=b.project_name,
            tagline=b.tagline,
            description=b.description,
            technical_stack=b.technical_stack or [],
            feasibility=b.feasibility,
            difficulty=b.difficulty,
            architecture_overview=b.architecture_overview,
            why_valuable=b.why_valuable,
            source_url=b.source_url or "",
            source_excerpt=b.source_excerpt or "",
        )
        for b in (d.build_opportunities or [])
        if b.source_url and b.source_excerpt
    ]

    open_dtos = []
    for o in (d.open_source_opportunities or []):
        if not (o.source_url and o.source_excerpt):
            continue
        real_name, real_url = extract_real_github_repo(o.repo_url or "", d.raw_content or "")
        open_dtos.append(
            OpenSourceOpportunityDTO(
                id=o.id,
                repo_name=real_name,
                repo_url=real_url,
                contribution_type=o.contribution_type,
                proposed_feature=o.proposed_feature,
                implementation_steps=o.implementation_steps or [],
                difficulty=o.difficulty,
                source_url=o.source_url or "",
                source_excerpt=o.source_excerpt or "",
            )
        )

    return DiscoveryDetailDTO(
        id=d.id,
        external_id=d.external_id,
        title=d.title,
        url=d.url,
        source=d.source,
        author=d.author,
        publication_date=d.publication_date,
        collected_at=d.collected_at,
        category=d.category,
        raw_content=d.raw_content,
        metrics=d.metrics or {},
        status=d.status,
        novelty_score=d.novelty_score,
        is_saved=d.is_saved,
        understanding=understanding_dto,
        critical_analysis=critical_dto,
        build_opportunities=build_dtos,
        open_source_opportunities=open_dtos,
        user_notes=d.saved_metadata.notes if d.saved_metadata else None
    )

@router.post("/scan")
async def trigger_scan(req: ScanRequest, background_tasks: BackgroundTasks):
    """Trigger background or immediate discovery scan."""
    background_tasks.add_task(
        research_pipeline.run_full_scan,
        sources=req.sources,
        max_items=req.max_items or 25,
        analyze_immediately=req.analyze_immediately
    )
    return {"message": "Autonomous research scan initiated across configured sources.", "status": "queued"}

@router.post("/discoveries/{discovery_id}/analyze")
async def analyze_discovery_endpoint(discovery_id: int, db: AsyncSession = Depends(get_db)):
    """Run/re-run multi-agent pipeline on an existing discovery."""
    await research_pipeline.analyze_discovery(discovery_id, db)
    return {"message": f"Successfully processed discovery {discovery_id} through 5-agent research pipeline."}

@router.post("/analyze-custom")
async def analyze_custom_url(req: CustomAnalyzeRequest, db: AsyncSession = Depends(get_db)):
    """Ingest and analyze a custom URL submitted by the user."""
    raw = await research_pipeline.collector_manager.fetch_custom_url(req.url, title_hint=req.title)
    
    # Check if exists
    stmt = select(Discovery).where(Discovery.external_id == raw.external_id)
    existing = (await db.execute(stmt)).scalar_one_or_none()
    if existing:
        disc = existing
    else:
        disc = Discovery(
            external_id=raw.external_id,
            title=raw.title,
            url=raw.url,
            source=raw.source,
            author=raw.author,
            publication_date=datetime.utcnow(),
            collected_at=datetime.utcnow(),
            category=raw.category,
            raw_content=raw.raw_content,
            metrics={"custom_submission": True},
            status="discovered",
            novelty_score=8.5
        )
        db.add(disc)
        await db.commit()
        await db.refresh(disc)

    await research_pipeline.analyze_discovery(disc.id, db)
    return {"message": "Custom research target analyzed successfully.", "id": disc.id}

@router.post("/discoveries/{discovery_id}/save")
async def toggle_save(discovery_id: int, req: SaveToggleRequest = None, db: AsyncSession = Depends(get_db)):
    stmt = select(Discovery).where(Discovery.id == discovery_id).options(selectinload(Discovery.saved_metadata))
    disc = (await db.execute(stmt)).scalar_one_or_none()
    if not disc:
        raise HTTPException(status_code=404, detail="Discovery not found")

    disc.is_saved = not disc.is_saved
    if disc.is_saved:
        if not disc.saved_metadata:
            notes = req.notes if req else ""
            saved = SavedDiscovery(discovery_id=disc.id, notes=notes)
            db.add(saved)
    else:
        if disc.saved_metadata:
            await db.delete(disc.saved_metadata)

    await db.commit()
    return {"is_saved": disc.is_saved}

@router.get("/projects")
async def get_build_opportunities(
    feasibility: Optional[str] = None,
    difficulty: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    filters = [
        BuildOpportunity.source_url != "",
        BuildOpportunity.source_excerpt != "",
    ]
    if feasibility:
        filters.append(BuildOpportunity.feasibility == feasibility)
    if difficulty:
        filters.append(BuildOpportunity.difficulty == difficulty)
    if search:
        search_filter = f"%{search}%"
        filters.append(or_(
            BuildOpportunity.project_name.ilike(search_filter),
            BuildOpportunity.description.ilike(search_filter),
            BuildOpportunity.tagline.ilike(search_filter)
        ))

    query = (
        select(
            BuildOpportunity,
            Discovery.title.label("discovery_title"),
            Discovery.url.label("discovery_url"),
            Discovery.category.label("category"),
        )
        .join(Discovery, BuildOpportunity.discovery_id == Discovery.id)
        .where(*filters)
        .order_by(desc(BuildOpportunity.id))
    )
    res = await db.execute(query)
    rows = res.all()

    total = (
        await db.execute(
            select(func.count(BuildOpportunity.id))
            .join(Discovery, BuildOpportunity.discovery_id == Discovery.id)
            .where(*filters)
        )
    ).scalar_one()

    items = []
    for b, disc_title, disc_url, cat in rows:
        items.append({
            "id": b.id,
            "discovery_id": b.discovery_id,
            "discovery_title": disc_title,
            "discovery_url": disc_url,
            "category": cat,
            "project_name": b.project_name,
            "tagline": b.tagline,
            "description": b.description,
            "technical_stack": b.technical_stack or [],
            "feasibility": b.feasibility,
            "difficulty": b.difficulty,
            "architecture_overview": b.architecture_overview,
            "why_valuable": b.why_valuable,
            "source_url": b.source_url or "",
            "source_excerpt": b.source_excerpt or "",
        })

    return {"items": items, "total": total}

@router.get("/opensource")
async def get_opensource_opportunities(
    difficulty: Optional[str] = None,
    contribution_type: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    filters = [
        OpenSourceOpportunity.source_url != "",
        OpenSourceOpportunity.source_excerpt != "",
    ]
    if difficulty:
        filters.append(OpenSourceOpportunity.difficulty == difficulty)
    if contribution_type:
        filters.append(OpenSourceOpportunity.contribution_type == contribution_type)
    if search:
        search_filter = f"%{search}%"
        filters.append(or_(
            OpenSourceOpportunity.proposed_feature.ilike(search_filter),
            OpenSourceOpportunity.repo_name.ilike(search_filter)
        ))

    query = (
        select(
            OpenSourceOpportunity,
            Discovery.title.label("discovery_title"),
            Discovery.url.label("discovery_url"),
            Discovery.category.label("category"),
            Discovery.raw_content.label("raw_content"),
        )
        .join(Discovery, OpenSourceOpportunity.discovery_id == Discovery.id)
        .where(*filters)
        .order_by(desc(OpenSourceOpportunity.id))
    )
    res = await db.execute(query)
    rows = res.all()

    total = (
        await db.execute(
            select(func.count(OpenSourceOpportunity.id))
            .join(Discovery, OpenSourceOpportunity.discovery_id == Discovery.id)
            .where(*filters)
        )
    ).scalar_one()

    items = []
    for o, disc_title, disc_url, cat, raw_content in rows:
        real_name, real_url = extract_real_github_repo(o.repo_url or "", raw_content or "")
        items.append({
            "id": o.id,
            "discovery_id": o.discovery_id,
            "discovery_title": disc_title,
            "discovery_url": disc_url,
            "category": cat,
            "repo_name": real_name,
            "repo_url": real_url,
            "contribution_type": o.contribution_type,
            "proposed_feature": o.proposed_feature,
            "implementation_steps": o.implementation_steps or [],
            "difficulty": o.difficulty,
            "source_url": o.source_url or "",
            "source_excerpt": o.source_excerpt or "",
        })

    return {"items": items, "total": total}

@router.get("/problems")
async def get_problem_explorer(db: AsyncSession = Depends(get_db)):
    """Group analyzed discoveries by real-world problem domains."""
    query = select(Discovery).where(Discovery.status == "analyzed").options(
        selectinload(Discovery.understanding),
        selectinload(Discovery.critical_analysis),
        selectinload(Discovery.build_opportunities)
    )
    res = await db.execute(query.order_by(desc(Discovery.publication_date)))
    discoveries = res.scalars().all()

    problem_clusters: Dict[str, List[Any]] = {}
    for d in discoveries:
        cat = d.category or "General AI"
        if cat not in problem_clusters:
            problem_clusters[cat] = []
        problem_clusters[cat].append({
            "id": d.id,
            "title": d.title,
            "url": d.url,
            "source": d.source,
            "problem_solved": d.understanding.problem_solved if d.understanding else "Solves specialized workflow challenges",
            "technology_stack": d.understanding.technology_stack if d.understanding else [],
            "limitations_sample": d.critical_analysis.limitations[:2] if d.critical_analysis else [],
            "build_ideas_sample": [b.project_name for b in (d.build_opportunities or [])][:2]
        })

    return {"clusters": problem_clusters}

@router.get("/stats", response_model=DashboardStatsDTO)
async def get_stats(
    tz: Optional[str] = None,
    tz_offset: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
):
    # Counts strictly computed via SQL COUNT queries using unified section definitions
    total_disc = (await db.execute(select(func.count(Discovery.id)))).scalar_one()
    analyzed_count = (
        await db.execute(select(func.count(Discovery.id)).where(Discovery.status == "analyzed"))
    ).scalar_one()
    build_count = (
        await db.execute(
            select(func.count(BuildOpportunity.id)).where(
                BuildOpportunity.source_url != "",
                BuildOpportunity.source_excerpt != "",
            )
        )
    ).scalar_one()
    open_count = (
        await db.execute(
            select(func.count(OpenSourceOpportunity.id)).where(
                OpenSourceOpportunity.source_url != "",
                OpenSourceOpportunity.source_excerpt != "",
            )
        )
    ).scalar_one()
    saved_count = (
        await db.execute(select(func.count(Discovery.id)).where(Discovery.is_saved == True))
    ).scalar_one()

    # Discoveries today & sources checked today using row created_at in user's timezone
    today_start = get_utc_day_start_for_user(tz_name=tz, tz_offset_minutes=tz_offset)
    created_expr = func.coalesce(Discovery.created_at, Discovery.collected_at)
    today_count = (
        await db.execute(select(func.count(Discovery.id)).where(created_expr >= today_start))
    ).scalar_one()
    sources_checked_today = (
        await db.execute(
            select(func.count(func.distinct(Discovery.source))).where(created_expr >= today_start)
        )
    ).scalar_one()

    # Source breakdown
    src_res = await db.execute(select(Discovery.source, func.count(Discovery.id)).group_by(Discovery.source))
    sources_breakdown = {row[0]: row[1] for row in src_res.all()}

    # Category breakdown
    cat_res = await db.execute(select(Discovery.category, func.count(Discovery.id)).group_by(Discovery.category))
    categories_breakdown = {row[0]: row[1] for row in cat_res.all()}

    # Last scan
    last_scan_res = await db.execute(select(ScanJob.started_at).order_by(desc(ScanJob.id)).limit(1))
    last_scan = last_scan_res.scalar_one_or_none()

    return DashboardStatsDTO(
        total_discoveries=total_disc,
        discoveries_today=today_count,
        sources_checked_today=sources_checked_today,
        analyzed_count=analyzed_count,
        build_ideas_count=build_count,
        opensource_ideas_count=open_count,
        saved_count=saved_count,
        sources_breakdown=sources_breakdown,
        categories_breakdown=categories_breakdown,
        last_scan=last_scan
    )

