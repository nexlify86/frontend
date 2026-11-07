'use client';

import React, { useState, useEffect } from 'react';
import { ProblemClusterItem } from '../types';
import { fetchProblemExplorer } from '../lib/api';

interface ProblemExplorerViewProps {
  onSelectDiscovery: (discoveryId: number) => void;
  searchFilter?: string;
}

export const ProblemExplorerView: React.FC<ProblemExplorerViewProps> = ({
  onSelectDiscovery,
  searchFilter = ''
}) => {
  const [clusters, setClusters] = useState<Record<string, ProblemClusterItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string>('All');

  useEffect(() => {
    loadProblemClusters();
  }, []);

  const loadProblemClusters = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProblemExplorer();
      setClusters(data.clusters);
    } catch (err: any) {
      setError(err?.message || 'Failed to load problem clusters. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const domainCategories = Object.keys(clusters);
  const filteredDomains = selectedDomain === 'All'
    ? domainCategories
    : domainCategories.filter((c) => c === selectedDomain);

  // Flatten or filter items
  const allFilteredItems: { domain: string; item: ProblemClusterItem }[] = [];
  filteredDomains.forEach((domain) => {
    const items = clusters[domain] || [];
    items.forEach((item) => {
      const matchesSearch = !searchFilter ||
        item.problem_solved.toLowerCase().includes(searchFilter.toLowerCase()) ||
        item.title.toLowerCase().includes(searchFilter.toLowerCase());
      if (matchesSearch) {
        allFilteredItems.push({ domain, item });
      }
    });
  });

  return (
    <div className="space-y-6">
      {/* Domain Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Problem domains">
        <button
          type="button"
          role="tab"
          aria-selected={selectedDomain === 'All'}
          onClick={() => setSelectedDomain('All')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            selectedDomain === 'All'
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
          }`}
        >
          All Domains
        </button>
        {domainCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedDomain === cat}
            onClick={() => setSelectedDomain(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              selectedDomain === cat
                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {cat} ({clusters[cat]?.length || 0})
          </button>
        ))}
      </div>

      {/* Error state */}
      {error && (
        <div role="alert" className="p-4 rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200 text-sm space-y-2">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadProblemClusters}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 dark:bg-red-700 text-white hover:bg-red-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading problems">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 animate-pulse space-y-3 h-48"
            >
              <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && allFilteredItems.length === 0 && (
        <div className="text-center py-16 p-6 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">No confirmed problems found</p>
          <p className="text-sm mt-1">Run the research pipeline to identify and confirm new problems.</p>
        </div>
      )}

      {/* STEP 3: Problem Cards Layout: 1 col mobile, 2 tablet, max 3 desktop; Equal card heights */}
      {!loading && !error && allFilteredItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allFilteredItems.map(({ domain, item }) => {
            const problemStatement = item.problem_solved || item.title;
            const evidenceSummary = `Source: ${item.source.toUpperCase()}`;
            const solutionsCount = item.build_ideas_sample?.length || 0;
            const solutionsText = solutionsCount > 0 ? `${solutionsCount} reference solutions` : 'None found';

            const handleKeyDown = (e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectDiscovery(item.id);
              }
            };

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDiscovery(item.id)}
                onKeyDown={handleKeyDown}
                aria-label={`Problem: ${problemStatement}. Status: Confirmed.`}
                className="group relative flex flex-col justify-between h-full p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 text-left"
              >
                <div className="space-y-3">
                  {/* 1. Problem Statement (bold, 2 lines max) */}
                  <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                    {problemStatement}
                  </h2>

                  {/* 2. Status badge: Confirmed */}
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                      Confirmed
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      {domain}
                    </span>
                  </div>

                  {/* 3. Evidence summary */}
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-2 leading-normal">
                    {evidenceSummary} • Ref: {item.title}
                  </p>
                </div>

                {/* Bottom Metadata: 4. Last seen date, 5. Existing solutions */}
                <div className="pt-3 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                  {/* 4. Last seen date */}
                  <span>Recent</span>

                  {/* 5. Existing solutions: count, or "None found" */}
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    {solutionsText}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
