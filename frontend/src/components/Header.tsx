'use client';

import React from 'react';
import { Search } from 'lucide-react';
import { DashboardStats } from '../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  stats?: DashboardStats | null;
  onOpenScanModal: () => void;
  onOpenCustomModal: () => void;
  isScanning: boolean;
  remainingRunsToday?: number;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  stats,
  onOpenScanModal,
  onOpenCustomModal,
  isScanning,
  remainingRunsToday = 10
}) => {
  // Compute real stats directly from stored rows
  const confirmedProblems = stats?.analyzed_count ?? 0;
  const newToday = stats?.discoveries_today ?? 0;
  const sourcesCheckedToday = stats?.sources_breakdown
    ? Object.keys(stats.sources_breakdown).filter((k) => (stats.sources_breakdown[k] || 0) > 0).length
    : 0;

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 sm:px-6 py-4 space-y-3">
      {/* Search Input: Full-width in the page header */}
      <div className="relative w-full">
        <label htmlFor="search-input" className="sr-only">
          Search problems, repos, papers
        </label>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
          <Search className="w-4 h-4" aria-hidden="true" />
        </div>
        <input
          id="search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search problems, repos, papers"
          className="w-full pl-9 pr-4 py-2 text-base rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 dark:placeholder-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 focus-visible:border-transparent transition-colors"
        />
      </div>

      {/* Header Actions & One line of real stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-sm">
        {/* One line of real stats computed from stored rows */}
        <div
          role="status"
          aria-live="polite"
          className="text-sm text-zinc-600 dark:text-zinc-300 font-normal flex items-center flex-wrap gap-x-2"
        >
          <span>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{confirmedProblems}</strong> confirmed problems
          </span>
          <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">•</span>
          <span>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{newToday}</strong> new today
          </span>
          <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">•</span>
          <span>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{sourcesCheckedToday}</strong> sources checked today
          </span>
        </div>

        {/* Action buttons with visible labels */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCustomModal}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors"
          >
            Add Target URL
          </button>

          <button
            type="button"
            onClick={onOpenScanModal}
            disabled={isScanning || remainingRunsToday <= 0}
            aria-disabled={isScanning || remainingRunsToday <= 0}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-blue-700 dark:bg-blue-600 text-white hover:bg-blue-800 dark:hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 transition-colors"
          >
            {isScanning ? 'Running Scan...' : `Run Pipeline (${remainingRunsToday} left today)`}
          </button>
        </div>
      </div>
    </header>
  );
};
