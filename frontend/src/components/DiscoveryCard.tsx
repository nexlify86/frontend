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
  // Problem statement: bold, 2 lines max
  const problemStatement = discovery.problem_solved || discovery.simple_explanation || discovery.title;

  // Status badge: Candidate or Confirmed
  const isConfirmed = discovery.status === 'analyzed';
  const statusLabel = isConfirmed ? 'Confirmed' : 'Candidate';

  // Evidence summary: e.g. "Source: GitHub" or formatted source
  const sourceNameMap: Record<string, string> = {
    arxiv: 'arXiv',
    github: 'GitHub',
    hackernews: 'Hacker News',
    reddit: 'Reddit',
    huggingface: 'Hugging Face',
    blogs: 'AI Research Blogs'
  };
  const sourceLabel = sourceNameMap[discovery.source] || discovery.source;
  const evidenceSummary = `Source: ${sourceLabel}`;

  // Last seen date
  const lastSeenDate = new Date(discovery.publication_date || discovery.collected_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Existing solutions: count, or "None found"
  const solutionsCount = (discovery.build_opportunities_count || 0) + (discovery.opensource_opportunities_count || 0);
  const solutionsText = solutionsCount > 0 ? `${solutionsCount} reference solutions` : 'None found';

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(discovery);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(discovery)}
      onKeyDown={handleKeyDown}
      aria-label={`Problem: ${problemStatement}. Status: ${statusLabel}.`}
      className="group relative flex flex-col justify-between h-full p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 text-left"
    >
      <div className="space-y-3">
        {/* Top: 1. Problem Statement & Bookmark */}
        <div className="flex items-start justify-between gap-3">
          {/* 1. Problem Statement (bold, 2 lines max) */}
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
            {problemStatement}
          </h2>

          {/* Bookmark button with accessible label and visible tooltip */}
          <div className="relative group/btn shrink-0">
            <button
              type="button"
              aria-label={discovery.is_saved ? `Remove bookmark for ${problemStatement}` : `Bookmark ${problemStatement}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(discovery.id);
              }}
              className={`p-1.5 rounded-md border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                discovery.is_saved
                  ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                  : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${discovery.is_saved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
            {/* Visible Tooltip */}
            <span
              role="tooltip"
              className="pointer-events-none absolute -top-8 right-0 z-10 hidden group-hover/btn:block whitespace-nowrap rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-2 py-0.5 text-xs font-medium shadow-sm"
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
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {statusLabel}
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
            {discovery.category}
          </span>
        </div>

        {/* 3. Evidence summary */}
        <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-2 leading-normal">
          {evidenceSummary} • Ref: {discovery.title}
        </p>
      </div>

      {/* Bottom Metadata: 4. Last seen date, 5. Existing solutions */}
      <div className="pt-3 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
        {/* 4. Last seen date */}
        <span>Seen {lastSeenDate}</span>

        {/* 5. Existing solutions: count, or "None found" */}
        <span className="font-medium text-zinc-800 dark:text-zinc-200">
          {solutionsText}
        </span>
      </div>
    </div>
  );
};
