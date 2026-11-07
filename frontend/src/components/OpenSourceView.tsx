'use client';

import React, { useState, useEffect } from 'react';
import {
  GitPullRequest,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { OpenSourceOpportunityItem } from '../types';
import { fetchOpenSourceOpportunities } from '../lib/api';

interface OpenSourceViewProps {
  onSelectDiscovery: (discoveryId: number) => void;
  searchFilter?: string;
}

export const OpenSourceView: React.FC<OpenSourceViewProps> = ({
  onSelectDiscovery,
  searchFilter = ''
}) => {
  const [items, setItems] = useState<OpenSourceOpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<string>('');
  const [contributionType, setContributionType] = useState<string>('');

  useEffect(() => {
    loadOpportunities();
  }, [difficulty, contributionType, searchFilter]);

  const loadOpportunities = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOpenSourceOpportunities({
        difficulty: difficulty || undefined,
        contribution_type: contributionType || undefined,
        search: searchFilter || undefined
      });
      setItems(data.items);
    } catch (err: any) {
      setError(err?.message || 'Failed to load open source opportunities. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (Calm, 1px border) */}
      <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 space-y-1">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Open Source Opportunities
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Identified technical gaps, missing features, and contribution proposals for existing open-source repositories.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={difficulty}
          aria-label="Filter by difficulty"
          onChange={(e) => setDifficulty(e.target.value)}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <option value="">All Difficulties</option>
          <option value="Good First Issue">Good First Issue</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          value={contributionType}
          aria-label="Filter by contribution type"
          onChange={(e) => setContributionType(e.target.value)}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <option value="">All Contribution Types</option>
          <option value="Performance Optimization">Performance Optimization</option>
          <option value="Feature Addition">Feature Addition</option>
          <option value="Developer Experience & CLI">Developer Experience & CLI</option>
          <option value="Testing & Benchmarks">Testing & Benchmarks</option>
        </select>
      </div>

      {/* Error state */}
      {error && (
        <div role="alert" className="p-4 rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200 text-sm space-y-2">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadOpportunities}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading open source opportunities">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 animate-pulse space-y-3 h-48">
              <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="text-center py-16 p-6 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">No open source opportunities found</p>
          <p className="text-sm mt-1">Adjust filters or run a scan to detect new repositories.</p>
        </div>
      )}

      {/* Grid: 1 col mobile, 2 tablet, max 3 desktop */}
      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDiscovery(item.discovery_id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDiscovery(item.discovery_id);
                }
              }}
              aria-label={`Contribution: ${item.proposed_feature} on ${item.repo_name}`}
              className="group relative flex flex-col justify-between h-full p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 text-left"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700">
                    {item.contribution_type}
                  </span>

                  {item.repo_url && (
                    <a
                      href={item.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open repository ${item.repo_name} (opens in new tab)`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 rounded text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {item.proposed_feature}
                </h2>

                <p className="text-xs text-zinc-600 dark:text-zinc-400 font-mono truncate">
                  Repo: {item.repo_name}
                </p>

                {item.implementation_steps && item.implementation_steps.length > 0 && (
                  <div className="text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
                    <span className="font-semibold block text-zinc-900 dark:text-zinc-100">Checklist:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3">
                      {item.implementation_steps.slice(0, 3).map((step, sIdx) => (
                        <li key={sIdx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="pt-3 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-xs text-zinc-600 dark:text-zinc-400">
                <span className="truncate block">Ref: {item.discovery_title}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
