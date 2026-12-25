import logging
import unittest
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import List

from backend.services.quality import (
    deduplicate_by_source_and_title,
    extract_real_github_repo,
    get_utc_day_start_for_user,
    merge_list_unique,
    normalize_title,
    verify_source_excerpt,
)


@dataclass
class DummyIdea:
    source_url: str
    title: str
    stack: List[str] = field(default_factory=list)
    note: str = ""


class TestDataQuality(unittest.TestCase):
    def test_deduplicate_by_source_and_normalized_title_merges_items(self):
        items = [
            DummyIdea(
                source_url="https://github.com/org/repo/",
                title="  Fast Kernel   Adapter! ",
                stack=["Python", "CUDA"],
                note="",
            ),
            DummyIdea(
                source_url="https://github.com/org/repo",
                title="fast kernel adapter",
                stack=["CUDA", "Triton"],
                note="Adds FP8 support",
            ),
            DummyIdea(
                source_url="https://arxiv.org/abs/2501.00001",
                title="Fast Kernel Adapter",
                stack=["PyTorch"],
                note="Different source URL stays separate",
            ),
        ]

        def merge_ideas(primary: DummyIdea, dup: DummyIdea) -> DummyIdea:
            primary.stack = merge_list_unique(primary.stack, dup.stack)
            if not primary.note and dup.note:
                primary.note = dup.note
            return primary

        deduped, merged_count = deduplicate_by_source_and_title(
            items,
            get_source_url=lambda i: i.source_url,
            get_title=lambda i: i.title,
            merge_fn=merge_ideas,
        )

        self.assertEqual(merged_count, 1)
        self.assertEqual(len(deduped), 2)
        self.assertEqual(deduped[0].stack, ["Python", "CUDA", "Triton"])
        self.assertEqual(deduped[0].note, "Adds FP8 support")
        self.assertEqual(deduped[1].source_url, "https://arxiv.org/abs/2501.00001")

    def test_extract_real_github_repo_rejects_placeholders(self):
        self.assertEqual(
            extract_real_github_repo("https://github.com/topics/artificial-intelligence"),
            ("", ""),
        )
        self.assertEqual(
            extract_real_github_repo("https://github.com/trending"),
            ("", ""),
        )
        self.assertEqual(
            extract_real_github_repo("https://arxiv.org/abs/2501.00001", "No repo here"),
            ("", ""),
        )
        self.assertEqual(
            extract_real_github_repo("https://github.com/microsoft/agent-governance-toolkit"),
            ("microsoft/agent-governance-toolkit", "https://github.com/microsoft/agent-governance-toolkit"),
        )
        self.assertEqual(
            extract_real_github_repo(
                "https://news.ycombinator.com/item?id=123",
                "Code released at https://github.com/vllm-project/vllm.git for testing.",
            ),
            ("vllm-project/vllm", "https://github.com/vllm-project/vllm"),
        )

    def test_verify_source_excerpt_verbatim_and_logs_rejection(self):
        source = "GitHub Repository: langgenius/dify\nDescription: Build Agentic workflows and RAG pipelines."
        self.assertTrue(
            verify_source_excerpt(
                "Build Agentic workflows and RAG pipelines.",
                source,
                item_label="Valid Idea",
            )
        )

        with self.assertLogs("unmelty.quality", level=logging.WARNING) as cm:
            ok = verify_source_excerpt(
                "Fabricated excerpt not in source",
                source,
                item_label="Bad Idea",
            )
        self.assertFalse(ok)
        self.assertTrue(any("Bad Idea" in msg for msg in cm.output))

        with self.assertLogs("unmelty.quality", level=logging.WARNING):
            self.assertFalse(verify_source_excerpt("", source, item_label="Empty Excerpt"))

    def test_timezone_day_start_calculation(self):
        # 2026-12-25 20:00:00 UTC is 2026-12-26 01:30:00 in Asia/Karachi (+05:00) / +05:30
        ref_utc = datetime(2026, 12, 25, 20, 0, 0, tzinfo=timezone.utc)
        # In UTC+5:00 (offset -300), local day is 2026-12-26 00:00:00 -> 2026-12-25 19:00:00 UTC
        start_utc = get_utc_day_start_for_user(tz_offset_minutes=-300, now_utc=ref_utc)
        self.assertEqual(start_utc, datetime(2026, 12, 25, 19, 0, 0))

        # Using IANA timezone
        start_karachi = get_utc_day_start_for_user(tz_name="Asia/Karachi", now_utc=ref_utc)
        self.assertEqual(start_karachi, datetime(2026, 12, 25, 19, 0, 0))

    def test_normalize_title(self):
        self.assertEqual(normalize_title("  Hello,   World! "), "hello,   world".replace("   ", " "))


if __name__ == "__main__":
    unittest.main()
