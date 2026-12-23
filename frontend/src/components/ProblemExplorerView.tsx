'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DiscoverySummary } from '../types';
import { fetchDiscoveries, toggleSaveDiscovery } from '../lib/api';
import { DiscoveryCard } from './DiscoveryCard';

interface ProblemExplorerViewProps {
  onSelectDiscovery: (discoveryId: number) => void;
  onStatsUpdated?: () => void;
  searchFilter?: string;
}

export const ProblemExplorerView: React.FC<ProblemExplorerViewProps> = ({
  onSelectDiscovery,
  onStatsUpdated,
  searchFilter = ''
}) => {
  const [items, setItems] = useState<DiscoverySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string>('All');

  const loadProblems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDiscoveries({
        status: 'analyzed',
        search: searchFilter || undefined,
        limit: 100
      });
      setItems(data.items);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load confirmed problems. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [searchFilter]);

  useEffect(() => {
    let active = true;
    fetchDiscoveries({
      status: 'analyzed',
      search: searchFilter || undefined,
      limit: 100
    })
      .then((data) => {
        if (active) {
          setItems(data.items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load confirmed problems. Please retry.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchFilter]);

  const handleToggleSave = async (id: number) => {
    try {
      const res = await toggleSaveDiscovery(id);
      setItems((prev) =>
        prev.map((d) => (d.id === id ? { ...d, is_saved: res.is_saved } : d))
      );
      if (onStatsUpdated) onStatsUpdated();
    } catch (err) {
      console.error('Failed to toggle save', err);
    }
  };

  const domainCounts = items.reduce<Record<string, number>>((acc, item) => {
    const cat = item.category || 'General AI';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const domainCategories = Object.keys(domainCounts).sort();

  const filteredItems = selectedDomain === 'All'
    ? items
    : items.filter((item) => (item.category || 'General AI') === selectedDomain);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-zinc-950 dark:text-zinc-50">Problem Explorer</h1>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          Real-world bottlenecks and engineering challenges identified from analyzed discoveries.
        </p>
      </div>

      {/* Domain Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" role="tablist" aria-label="Problem domains">
        <button
          type="button"
          role="tab"
          aria-selected={selectedDomain === 'All'}
          onClick={() => setSelectedDomain('All')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
            selectedDomain === 'All'
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold'
              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700'
          }`}
        >
          All Domains ({items.length})
        </button>
        {domainCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedDomain === cat}
            onClick={() => setSelectedDomain(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              selectedDomain === cat
                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700'
            }`}
          >
            {cat} ({domainCounts[cat]})
          </button>
        ))}
      </div>

      {/* Error state */}
      {error && (
        <div role="alert" className="p-4 rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100 text-sm space-y-2">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadProblems}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 text-white hover:bg-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Skeleton Loading */}
      {loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading problems">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 animate-pulse space-y-4 h-48"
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
      {!loading && !error && filteredItems.length === 0 && (
        <div className="text-center py-16 p-6 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
          <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">No confirmed problems found</p>
          <p className="text-sm mt-2">Run the research pipeline to identify and confirm new problems.</p>
        </div>
      )}

      {/* Problem Cards Grid: 1 col mobile, 2 tablet, 3 desktop */}
      {!loading && !error && filteredItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <DiscoveryCard
              key={item.id}
              discovery={item}
              onSelect={(d) => onSelectDiscovery(d.id)}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
};
