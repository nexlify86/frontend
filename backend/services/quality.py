import logging
import re
from datetime import datetime, timedelta, timezone
from typing import Callable, Dict, Iterable, List, Optional, Tuple, TypeVar
from zoneinfo import ZoneInfo

logger = logging.getLogger("unmelty.quality")

T = TypeVar("T")

_NON_REPO_GITHUB_OWNERS = {
    "topics",
    "trending",
    "explore",
    "orgs",
    "settings",
    "search",
    "marketplace",
    "sponsors",
    "features",
    "pricing",
    "enterprise",
    "about",
    "blog",
    "collections",
    "events",
    "login",
    "signup",
}

_GITHUB_REPO_RE = re.compile(
    r"https?://(?:www\.)?github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)(?:[/?#].*)?$"
)
_GITHUB_TEXT_RE = re.compile(
    r"https?://(?:www\.)?github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)"
)


def normalize_title(title: str) -> str:
    """Normalize a title or feature name for deduplication."""
    cleaned = re.sub(r"\s+", " ", (title or "").strip().lower())
    cleaned = re.sub(r"^[^\w]+|[^\w]+$", "", cleaned)
    return cleaned


def normalize_url(url: str) -> str:
    """Normalize a URL by trimming whitespace and trailing slashes."""
    return (url or "").strip().rstrip("/").lower()


def extract_real_github_repo(url: str, raw_content: str = "") -> Tuple[str, str]:
    """
    Extract a real GitHub repository (owner/repo, canonical_url) from a URL or source text.
    Returns ("", "") if no valid repository exists (rejecting topics, trending, placeholders).
    """
    candidates: List[Tuple[str, str]] = []
    if url:
        m = _GITHUB_REPO_RE.match(url.strip())
        if m:
            candidates.append((m.group(1), m.group(2)))

    if raw_content:
        for m in _GITHUB_TEXT_RE.finditer(raw_content):
            candidates.append((m.group(1), m.group(2)))

    for owner, repo in candidates:
        owner_l = owner.lower()
        repo_clean = repo.removesuffix(".git")
        if owner_l in _NON_REPO_GITHUB_OWNERS:
            continue
        if not repo_clean or repo_clean.lower() in {"issues", "pulls", "wiki", "releases"}:
            continue
        full_name = f"{owner}/{repo_clean}"
        return full_name, f"https://github.com/{full_name}"

    return "", ""


def verify_source_excerpt(excerpt: str, source_text: str, item_label: str = "") -> bool:
    """
    Verify that the given excerpt appears verbatim in the stored source text.
    Rejects and logs any item where the excerpt is empty or not found verbatim.
    """
    clean_excerpt = (excerpt or "").strip()
    if len(clean_excerpt) < 10:
        logger.warning(
            "Rejected item %r: missing or too-short source_excerpt (%d chars).",
            item_label,
            len(clean_excerpt),
        )
        return False

    if not source_text or clean_excerpt not in source_text:
        logger.warning(
            "Rejected item %r: source_excerpt not found verbatim in stored source text.",
            item_label,
        )
        return False

    return True


def merge_list_unique(base: List[str], incoming: List[str]) -> List[str]:
    """Merge two string lists preserving order and uniqueness."""
    seen = set(base)
    merged = list(base)
    for item in incoming:
        if item and item not in seen:
            seen.add(item)
            merged.append(item)
    return merged


def deduplicate_by_source_and_title(
    items: Iterable[T],
    get_source_url: Callable[[T], str],
    get_title: Callable[[T], str],
    merge_fn: Optional[Callable[[T, T], T]] = None,
) -> Tuple[List[T], int]:
    """
    Deduplicate items by (normalized source_url, normalized title).
    Merges duplicates into one item using merge_fn when provided.
    Returns (unique_items, duplicates_merged_count).
    """
    by_key: Dict[Tuple[str, str], T] = {}
    order: List[Tuple[str, str]] = []
    merged_count = 0

    for item in items:
        key = (normalize_url(get_source_url(item)), normalize_title(get_title(item)))
        if key in by_key:
            merged_count += 1
            if merge_fn is not None:
                by_key[key] = merge_fn(by_key[key], item)
        else:
            by_key[key] = item
            order.append(key)

    return [by_key[k] for k in order], merged_count


def get_utc_day_start_for_user(
    tz_name: Optional[str] = None,
    tz_offset_minutes: Optional[int] = None,
    now_utc: Optional[datetime] = None,
) -> datetime:
    """
    Compute the UTC-naive datetime corresponding to 00:00:00 of the current day
    in the user's timezone.
    tz_offset_minutes follows JS Date.getTimezoneOffset() (UTC - local, e.g., -330 for UTC+5:30).
    """
    ref_utc = now_utc or datetime.now(timezone.utc)
    if ref_utc.tzinfo is None:
        ref_utc = ref_utc.replace(tzinfo=timezone.utc)

    if tz_name:
        try:
            user_tz = ZoneInfo(tz_name)
            local_now = ref_utc.astimezone(user_tz)
            local_start = local_now.replace(hour=0, minute=0, second=0, microsecond=0)
            return local_start.astimezone(timezone.utc).replace(tzinfo=None)
        except Exception:
            pass

    if tz_offset_minutes is not None:
        # JS getTimezoneOffset() returns UTC - Local in minutes
        offset = timedelta(minutes=-tz_offset_minutes)
        user_tz = timezone(offset)
        local_now = ref_utc.astimezone(user_tz)
        local_start = local_now.replace(hour=0, minute=0, second=0, microsecond=0)
        return local_start.astimezone(timezone.utc).replace(tzinfo=None)

    return ref_utc.replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=None)
