'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';
import { BuildOpportunityItem } from '../types';
import { fetchBuildOpportunities } from '../lib/api';

interface BuildOpportunitiesViewProps {
  onSelectDiscovery: (discoveryId: number) => void;
  searchFilter?: string;
}

export const BuildOpportunitiesView: React.FC<BuildOpportunitiesViewProps> = ({
  onSelectDiscovery,
  searchFilter = ''
}) => {
  const [items, setItems] = useState<BuildOpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feasibility, setFeasibility] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBuildOpportunities({
        feasibility: feasibility || undefined,
        difficulty: difficulty || undefined,
        search: searchFilter || undefined
      });
      setItems(data.items);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load build ideas. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [feasibility, difficulty, searchFilter]);

  useEffect(() => {
    let active = true;
    fetchBuildOpportunities({
      feasibility: feasibility || undefined,
      difficulty: difficulty || undefined,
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
          setError(err instanceof Error ? err.message : 'Failed to load build ideas. Please retry.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [feasibility, difficulty, searchFilter]);

  const copyBlueprint = (item: BuildOpportunityItem, idx: number) => {
    const text = `# ${item.project_name}\n${item.tagline}\n\nInspired by: ${item.discovery_title} (${item.discovery_url})\nCategory: ${item.category}\nFeasibility: ${item.feasibility} | Difficulty: ${item.difficulty}\n\n## Description\n${item.description}\n\n## Technical Architecture\n${item.architecture_overview}\n\n## Tech Stack\n${item.technical_stack.join(', ')}\n\n## Value Proposition\n${item.why_valuable}`;
    navigator.clipboard.writeText(text);
    setCopiedId(`build-${idx}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getScopeBadge = (diff: string, feas: string) => {
    const d = (diff || '').toLowerCase();
    const f = (feas || '').toLowerCase();
    if (d.includes('beginner') || f.includes('high')) return 'weekend';
    if (d.includes('advanced') || f.includes('research')) return 'research';
    return 'month';
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-zinc-950 dark:text-zinc-50">Build Ideas</h1>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          Project ideas directly inspired by real AI developments and verified problem bottlenecks.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={feasibility}
          aria-label="Filter by feasibility"
          onChange={(e) => {
            setLoading(true);
            setFeasibility(e.target.value);
          }}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100"
        >
          <option value="">All Feasibilities</option>
          <option value="High">High Feasibility</option>
          <option value="Medium">Medium Feasibility</option>
          <option value="Research">Research Grade</option>
        </select>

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
          <option value="Beginner-friendly">Beginner-friendly</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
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

      {/* Skeleton Loading */}
      {loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading build ideas">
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
          <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">No build ideas found</p>
          <p className="text-sm mt-2">Adjust filters or run a scan to generate new project ideas.</p>
        </div>
      )}

      {/* Cards Grid */}
      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item, idx) => {
            const scope = getScopeBadge(item.difficulty, item.feasibility);
            return (
              <article
                key={idx}
                className="group relative flex flex-col justify-between h-full p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-600 dark:hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 line-clamp-2 leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectDiscovery(item.discovery_id)}
                        className="text-left group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors after:absolute after:inset-0 focus:outline-none"
                      >
                        {item.project_name}
                      </button>
                    </h3>

                    <div className="relative z-10 shrink-0">
                      <button
                        type="button"
                        aria-label={`Copy blueprint for ${item.project_name}`}
                        onClick={() => copyBlueprint(item, idx)}
                        className="p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50"
                      >
                        {copiedId === `build-${idx}` ? (
                          <Check className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                        ) : (
                          <Copy className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded uppercase font-mono font-semibold tracking-wide bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                      {scope}
                    </span>
                    <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                      AI-generated
                    </span>
                  </div>

                  <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-3 leading-normal">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
                  <span className="truncate block">Source: {item.discovery_title}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
