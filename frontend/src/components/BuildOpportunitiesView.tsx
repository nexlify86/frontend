'use client';

import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Copy,
  Check,
  Search
} from 'lucide-react';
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

  useEffect(() => {
    loadOpportunities();
  }, [feasibility, difficulty, searchFilter]);

  const loadOpportunities = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBuildOpportunities({
        feasibility: feasibility || undefined,
        difficulty: difficulty || undefined,
        search: searchFilter || undefined
      });
      setItems(data.items);
    } catch (err: any) {
      setError(err?.message || 'Failed to load build opportunities. Please retry.');
    } finally {
      setLoading(false);
    }
  };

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
      {/* Header Overview (Calm, 1px border, no gradient) */}
      <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 space-y-1">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Build Ideas
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Project ideas directly inspired by real AI developments and verified problem bottlenecks.
        </p>
      </div>

      {/* Filter and Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={feasibility}
          aria-label="Filter by feasibility"
          onChange={(e) => setFeasibility(e.target.value)}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <option value="">All Feasibilities</option>
          <option value="High">High Feasibility</option>
          <option value="Medium">Medium Feasibility</option>
          <option value="Research">Research Grade</option>
        </select>

        <select
          value={difficulty}
          aria-label="Filter by difficulty"
          onChange={(e) => setDifficulty(e.target.value)}
          className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <option value="">All Difficulties</option>
          <option value="Beginner-friendly">Beginner-friendly</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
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

      {/* Skeleton Loading */}
      {loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading build ideas">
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
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">No build ideas found</p>
          <p className="text-sm mt-1">Adjust filters or run a scan to generate new project ideas.</p>
        </div>
      )}

      {/* Cards Grid: 1 col mobile, 2 tablet, max 3 desktop */}
      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => {
            const scope = getScopeBadge(item.difficulty, item.feasibility);
            return (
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
                aria-label={`Project: ${item.project_name}. Scope: ${scope}.`}
                className="group relative flex flex-col justify-between h-full p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 text-left"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                      {item.project_name}
                    </h2>

                    <button
                      type="button"
                      aria-label={`Copy blueprint for ${item.project_name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        copyBlueprint(item, idx);
                      }}
                      className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      {copiedId === `build-${idx}` ? (
                        <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded uppercase font-mono font-medium tracking-wide bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {scope}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      AI-generated
                    </span>
                  </div>

                  <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-3 leading-normal">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="truncate block">Ref: {item.discovery_title}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
