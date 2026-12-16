'use client';

import React from 'react';
import { Bookmark } from 'lucide-react';
import { DiscoverySummary } from '../types';

interface DiscoveryCardProps {
  discovery: DiscoverySummary;
  onSelect: (discovery: DiscoverySummary) => void;
  onToggleSave: (id: number) => void;
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({
  discovery,
  onSelect,
  onToggleSave
}) => {
  const problemStatement = discovery.problem_solved || discovery.simple_explanation || discovery.title;
  const isConfirmed = discovery.status === 'analyzed';
  const statusLabel = isConfirmed ? 'Confirmed' : 'Candidate';

  const sourceNameMap: Record<string, string> = {
    arxiv: 'arXiv',
    github: 'GitHub',
    hackernews: 'Hacker News',
    reddit: 'Reddit',
    huggingface: 'Hugging Face',
    blogs: 'AI Research Blogs',
    twitter: 'X',
    x: 'X'
  };
  const sourceLabel = sourceNameMap[discovery.source] || discovery.source;
  const evidenceSummary = `1 source: ${sourceLabel} — ${discovery.title}`;

  const lastSeenDate = new Date(discovery.collected_at || discovery.publication_date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const solutionsCount = (discovery.build_opportunities_count || 0) + (discovery.opensource_opportunities_count || 0);
  const solutionsText = solutionsCount > 0 ? `${solutionsCount} existing solutions` : 'None found';

  return (
    <article className="group relative flex flex-col justify-between h-full p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-600 dark:hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors">
      <div className="space-y-4">
        {/* Top Row: 1. Problem statement + Bookmark */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 line-clamp-2 leading-snug">
            <button
              type="button"
              onClick={() => onSelect(discovery)}
              className="text-left group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors after:absolute after:inset-0 focus:outline-none"
            >
              {problemStatement}
            </button>
          </h3>

          {/* Bookmark button positioned above stretched card link */}
          <div className="relative z-10 group/btn shrink-0">
            <button
              type="button"
              aria-label={discovery.is_saved ? `Remove bookmark for ${problemStatement}` : `Bookmark ${problemStatement}`}
              aria-pressed={discovery.is_saved}
              onClick={() => onToggleSave(discovery.id)}
              className={`p-2 rounded-md border transition-colors ${
                discovery.is_saved
                  ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200'
                  : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${discovery.is_saved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
            <span
              role="tooltip"
              className="pointer-events-none absolute -top-8 right-0 z-20 hidden group-hover/btn:block group-focus-within/btn:block whitespace-nowrap rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-2 py-1 text-xs font-medium"
            >
              {discovery.is_saved ? 'Bookmarked' : 'Bookmark'}
            </span>
          </div>
        </div>

        {/* 2. Status badge: Candidate or Confirmed */}
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
              isConfirmed
                ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700'
            }`}
          >
            {statusLabel}
          </span>
          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
            {discovery.category}
          </span>
        </div>

        {/* 3. Evidence summary */}
        <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-2 leading-normal">
          {evidenceSummary}
        </p>
      </div>

      {/* Bottom Row: 4. Last seen date, 5. Existing solutions */}
      <div className="pt-4 mt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs text-zinc-700 dark:text-zinc-300">
        <span>Seen {lastSeenDate}</span>
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          {solutionsText}
        </span>
      </div>
    </article>
  );
};
