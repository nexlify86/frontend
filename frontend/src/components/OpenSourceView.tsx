'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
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

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOpenSourceOpportunities({
        difficulty: difficulty || undefined,
        contribution_type: contributionType || undefined,
        search: searchFilter || undefined
      });
      setItems(data.items);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load open source opportunities. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [difficulty, contributionType, searchFilter]);

  useEffect(() => {
    let active = true;
    fetchOpenSourceOpportunities({
      difficulty: difficulty || undefined,
      contribution_type: contributionType || undefined,
      search: searchFilter || undefined
    })
      .then((data) => {
        if (active) {
          setItems(data.items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load open source opportunities. Please retry.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [difficulty, contributionType, searchFilter]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-zinc-950 dark:text-zinc-50">Open Source</h1>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          Identified technical gaps, missing features, and contribution proposals for existing open-source repositories.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={difficulty}
          aria-label="Filter by difficulty"
          onChange={(e) => {
            setLoading(true);
            setDifficulty(e.target.value);
          }}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100"
        >
          <option value="">All Difficulties</option>
          <option value="Good First Issue">Good First Issue</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          value={contributionType}
          aria-label="Filter by contribution type"
          onChange={(e) => {
            setLoading(true);
            setContributionType(e.target.value);
          }}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100"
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
        <div role="alert" className="p-4 rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100 text-sm space-y-2">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadOpportunities}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 text-white hover:bg-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading open source opportunities">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 animate-pulse space-y-4 h-48">
              <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="text-center py-16 p-6 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
          <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">No open source opportunities found</p>
          <p className="text-sm mt-2">Adjust filters or run a scan to detect new repositories.</p>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item, idx) => (
            <article
              key={idx}
              className="group relative flex flex-col justify-between h-full p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-600 dark:hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                    {item.contribution_type}
                  </span>

                  {item.repo_url && (
                    <div className="relative z-10 shrink-0">
                      <a
                        href={item.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open repository ${item.repo_name} (opens in new tab)`}
                        className="inline-flex p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-blue-700 dark:hover:text-blue-400"
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>

                <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50 line-clamp-2 leading-snug">
                  <button
                    type="button"
                    onClick={() => onSelectDiscovery(item.discovery_id)}
                    className="text-left group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors after:absolute after:inset-0 focus:outline-none"
                  >
                    {item.proposed_feature}
                  </button>
                </h2>

                {item.repo_name && (
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 font-mono truncate">
                    Repo: {item.repo_name}
                  </p>
                )}

                {item.implementation_steps && item.implementation_steps.length > 0 && (
                  <div className="text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
                    <span className="font-semibold block text-zinc-900 dark:text-zinc-100">Steps:</span>
                    <ul className="list-disc list-inside space-y-1 text-xs text-zinc-700 dark:text-zinc-300 line-clamp-3">
                      {item.implementation_steps.slice(0, 3).map((step, sIdx) => (
                        <li key={sIdx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
                <span className="truncate block">Source: {item.discovery_title}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
