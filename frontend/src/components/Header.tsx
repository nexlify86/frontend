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
  remainingRunsToday: number;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  stats,
  onOpenScanModal,
  onOpenCustomModal,
  isScanning,
  remainingRunsToday
}) => {
  const confirmedProblems = stats?.analyzed_count ?? 0;
  const newToday = stats?.discoveries_today ?? 0;

  // Compute sources checked today from stored stats
  const isLastScanToday = stats?.last_scan
    ? new Date(stats.last_scan).toDateString() === new Date().toDateString()
    : false;
  const activeSourceCount = stats?.sources_breakdown
    ? Object.values(stats.sources_breakdown).filter((count) => count > 0).length
    : 0;
  const sourcesCheckedToday = (newToday > 0 || isLastScanToday) ? activeSourceCount : 0;

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 sm:px-6 py-4 space-y-4">
      {/* Full-width search input */}
      <div className="relative w-full">
        <label htmlFor="search-input" className="sr-only">
          Search problems, repos, papers
        </label>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-600 dark:text-zinc-400">
          <Search className="w-4 h-4" aria-hidden="true" />
        </div>
        <input
          id="search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search problems, repos, papers."
          className="w-full pl-9 pr-4 py-2 text-base rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 placeholder-zinc-600 dark:placeholder-zinc-400 transition-colors"
        />
      </div>

      {/* One line of real stats + explicit labeled actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-zinc-700 dark:text-zinc-300 flex items-center flex-wrap gap-x-2 gap-y-1"
        >
          <span>
            <strong className="font-semibold text-zinc-950 dark:text-zinc-50">{confirmedProblems}</strong> confirmed problems
          </span>
          <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">•</span>
          <span>
            <strong className="font-semibold text-zinc-950 dark:text-zinc-50">{newToday}</strong> new today
          </span>
          <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">•</span>
          <span>
            <strong className="font-semibold text-zinc-950 dark:text-zinc-50">{sourcesCheckedToday}</strong> sources checked today
          </span>
        </p>

        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCustomModal}
            className="px-3 py-2 text-xs font-medium rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Add Target URL
          </button>

          <button
            type="button"
            onClick={onOpenScanModal}
            disabled={isScanning || remainingRunsToday <= 0}
            className="px-3 py-2 text-xs font-semibold rounded-md bg-blue-700 dark:bg-blue-600 text-white hover:bg-blue-800 dark:hover:bg-blue-500 disabled:bg-zinc-200 disabled:text-zinc-600 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors"
          >
            {isScanning ? 'Running...' : `Run Pipeline (${remainingRunsToday} left today)`}
          </button>
        </div>
      </div>
    </header>
  );
};
