'use client';

import React, { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { Navigation } from '../components/Navigation';
import { Header } from '../components/Header';
import { DiscoveryCard } from '../components/DiscoveryCard';
import { DiscoveryDetailModal } from '../components/DiscoveryDetailModal';
import { BuildOpportunitiesView } from '../components/BuildOpportunitiesView';
import { OpenSourceView } from '../components/OpenSourceView';
import { ProblemExplorerView } from '../components/ProblemExplorerView';
import { CustomTargetModal } from '../components/CustomTargetModal';
import { ScanModal } from '../components/ScanModal';
import {
  DiscoverySummary,
  DashboardStats
} from '../types';
import {
  fetchDiscoveries,
  fetchStats,
  toggleSaveDiscovery
} from '../lib/api';

const SECTION_TITLES: Record<string, { title: string; subtitle: string }> = {
  github: {
    title: 'GitHub',
    subtitle: 'AI repositories and engineering projects indexed from GitHub.'
  },
  reddit: {
    title: 'Reddit',
    subtitle: 'Community technical threads and discussions.'
  },
  x: {
    title: 'X',
    subtitle: 'Updates and technical posts collected from X.'
  },
  trending: {
    title: 'Trending',
    subtitle: 'Highest-scoring recent AI innovations and breakthroughs.'
  },
  papers: {
    title: 'Research Papers',
    subtitle: 'Recent arXiv preprints and research publications.'
  },
  saved: {
    title: 'Library',
    subtitle: 'Saved problems and discoveries bookmarked for review.'
  },
  discoveries: {
    title: 'Overview',
    subtitle: 'Complete chronological log of all ingested discoveries.'
  }
};

function getTodayKey() {
  return `ai_knowledge_runs_${new Date().toISOString().slice(0, 10)}`;
}

function subscribeRuns(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('runs-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('runs-change', callback);
  };
}

function getRunsSnapshot(): number {
  const stored = localStorage.getItem(getTodayKey());
  if (stored !== null) {
    const parsed = parseInt(stored, 10);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 10;
}

function getServerRunsSnapshot(): number {
  return 10;
}

export default function Home() {
  const [activeSection, setActiveSection] = useState('problems');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [discoveries, setDiscoveries] = useState<DiscoverySummary[]>([]);
  const [totalDiscoveries, setTotalDiscoveries] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pipeline run state
  const [isScanning, setIsScanning] = useState(false);
  const [scanStartTime, setScanStartTime] = useState<string | null>(null);
  const remainingRunsToday = useSyncExternalStore(subscribeRuns, getRunsSnapshot, getServerRunsSnapshot);

  // Search and Pagination
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<number | null>(null);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  }, []);

  const getDiscoveriesParams = useCallback(() => {
    let sourceFilter: string | undefined = undefined;
    let savedOnly = false;

    if (activeSection === 'github') {
      sourceFilter = 'github';
    } else if (activeSection === 'reddit') {
      sourceFilter = 'reddit';
    } else if (activeSection === 'x') {
      sourceFilter = 'twitter';
    } else if (activeSection === 'papers') {
      sourceFilter = 'arxiv';
    } else if (activeSection === 'saved') {
      savedOnly = true;
    }

    return {
      source: sourceFilter,
      category: selectedCategory && selectedCategory !== 'All Categories' ? selectedCategory : undefined,
      search: search || undefined,
      saved_only: savedOnly,
      page,
      limit: 18
    };
  }, [activeSection, selectedCategory, search, page]);

  const loadDiscoveries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDiscoveries(getDiscoveriesParams());
      setDiscoveries(res.items);
      setTotalDiscoveries(res.total);
      setTotalPages(res.total_pages);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load discoveries. Please check your connection and retry.');
    } finally {
      setLoading(false);
    }
  }, [getDiscoveriesParams]);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        console.error('Failed to load stats', err);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!['discoveries', 'github', 'reddit', 'x', 'trending', 'papers', 'saved'].includes(activeSection)) {
      return;
    }
    let active = true;
    fetchDiscoveries(getDiscoveriesParams())
      .then((res) => {
        if (active) {
          setDiscoveries(res.items);
          setTotalDiscoveries(res.total);
          setTotalPages(res.total_pages);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load discoveries. Please check your connection and retry.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeSection, getDiscoveriesParams]);

  useEffect(() => {
    if (!isScanning) return;
    const interval = setInterval(async () => {
      await loadStats();
      if (['discoveries', 'github', 'reddit', 'x', 'trending', 'papers', 'saved'].includes(activeSection)) {
        await loadDiscoveries();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [isScanning, activeSection, loadStats, loadDiscoveries]);

  const handleToggleSave = async (id: number) => {
    try {
      const res = await toggleSaveDiscovery(id);
      setDiscoveries((prev) =>
        prev.map((d) => (d.id === id ? { ...d, is_saved: res.is_saved } : d))
      );
      loadStats();
    } catch (err) {
      console.error('Failed to toggle save', err);
    }
  };

  const handleScanStarted = () => {
    setIsScanning(true);
    const now = new Date().toLocaleTimeString();
    setScanStartTime(now);
    const next = Math.max(0, getRunsSnapshot() - 1);
    localStorage.setItem(getTodayKey(), String(next));
    window.dispatchEvent(new Event('runs-change'));
    setTimeout(() => {
      setIsScanning(false);
      setScanStartTime(null);
      loadStats();
    }, 20000);
  };

  const handleCustomAnalyzed = (newId: number) => {
    loadStats();
    loadDiscoveries();
    setSelectedDiscoveryId(newId);
  };

  const sectionMeta = SECTION_TITLES[activeSection];

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 flex flex-col md:flex-row font-sans">
      {/* Single Navigation */}
      <Navigation
        activeSection={activeSection}
        onSelectSection={(section) => {
          if (['discoveries', 'github', 'reddit', 'x', 'trending', 'papers', 'saved'].includes(section)) {
            setLoading(true);
          }
          setActiveSection(section);
          setPage(1);
        }}
        stats={stats}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header with full-width search and one line of real stats */}
        <Header
          searchQuery={search}
          onSearchChange={(q) => {
            setLoading(true);
            setSearch(q);
            setPage(1);
          }}
          stats={stats}
          onOpenScanModal={() => setIsScanModalOpen(true)}
          onOpenCustomModal={() => setIsCustomModalOpen(true)}
          isScanning={isScanning}
          remainingRunsToday={remainingRunsToday}
        />

        {/* Pipeline Run Status Feedback Line */}
        {isScanning && (
          <div
            role="status"
            aria-live="polite"
            className="bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-800 px-4 sm:px-6 py-2 text-xs text-blue-950 dark:text-blue-100 flex flex-wrap items-center justify-between gap-2"
          >
            <span>
              Pipeline running across sources (started at <strong>{scanStartTime}</strong>).
            </span>
            <span className="text-zinc-700 dark:text-zinc-300">
              {remainingRunsToday} runs remaining today
            </span>
          </div>
        )}

        {/* Main Body */}
        <main id="main-content" className="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
          {activeSection === 'problems' && (
            <ProblemExplorerView
              onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
              onStatsUpdated={loadStats}
              searchFilter={search}
            />
          )}

          {activeSection === 'build-ideas' && (
            <BuildOpportunitiesView
              onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
              searchFilter={search}
            />
          )}

          {activeSection === 'opensource' && (
            <OpenSourceView
              onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
              searchFilter={search}
            />
          )}

          {['discoveries', 'github', 'reddit', 'x', 'trending', 'papers', 'saved'].includes(activeSection) && (
            <div className="space-y-6">
              {sectionMeta && (
                <div className="space-y-2">
                  <h1 className="text-zinc-950 dark:text-zinc-50">{sectionMeta.title}</h1>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{sectionMeta.subtitle}</p>
                </div>
              )}

              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" role="tablist" aria-label="Categories">
                {[
                  'All Categories',
                  'Agentic Systems',
                  'LLMs & Foundations',
                  'Computer Vision & Multimodal',
                  'Efficient Inference & Hardware',
                  'Robotics & Embodied AI',
                  'Developer Tools & Infra'
                ].map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === c}
                    onClick={() => {
                      setLoading(true);
                      setSelectedCategory(c);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === c
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Error State with Retry Button */}
              {error && (
                <div role="alert" className="p-4 rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100 text-sm space-y-2">
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={loadDiscoveries}
                    className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 text-white hover:bg-red-900"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Loading Skeleton Cards */}
              {loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading discoveries">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 animate-pulse space-y-4 h-48"
                    >
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                        <div className="h-4 w-12 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                      </div>
                      <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                      <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                      <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                    </div>
                  ))}
                </div>
              )}

              {/* Empty state */}
              {!loading && !error && discoveries.length === 0 && (
                <div className="text-center py-16 p-6 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
                  <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">No records found</p>
                  <p className="text-sm mt-2">Try broadening your search or run the pipeline to collect new discoveries.</p>
                </div>
              )}

              {/* Cards Grid */}
              {!loading && !error && discoveries.length > 0 && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {discoveries.map((item) => (
                      <DiscoveryCard
                        key={item.id}
                        discovery={item}
                        onSelect={(d) => setSelectedDiscoveryId(d.id)}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav aria-label="Pagination" className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800 text-sm">
                      <span className="text-xs text-zinc-700 dark:text-zinc-300">
                        Page {page} of {totalPages} ({totalDiscoveries} items)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLoading(true);
                            setPage((p) => Math.max(1, p - 1));
                          }}
                          disabled={page === 1}
                          className="px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-900 dark:text-zinc-100 disabled:bg-zinc-100 disabled:text-zinc-600 dark:disabled:bg-zinc-900 dark:disabled:text-zinc-400 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLoading(true);
                            setPage((p) => Math.min(totalPages, p + 1));
                          }}
                          disabled={page === totalPages}
                          className="px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-900 dark:text-zinc-100 disabled:bg-zinc-100 disabled:text-zinc-600 dark:disabled:bg-zinc-900 dark:disabled:text-zinc-400 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          Next
                        </button>
                      </div>
                    </nav>
                  )}
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Discovery Detail Modal */}
      {selectedDiscoveryId && (
        <DiscoveryDetailModal
          discoveryId={selectedDiscoveryId}
          onClose={() => setSelectedDiscoveryId(null)}
          onDiscoveryUpdated={() => {
            loadDiscoveries();
            loadStats();
          }}
        />
      )}

      {/* Run Scan Modal */}
      <ScanModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        onScanStarted={handleScanStarted}
      />

      {/* Custom Target Modal */}
      <CustomTargetModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onSuccess={handleCustomAnalyzed}
      />
    </div>
  );
}
