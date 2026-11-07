'use client';

import React, { useState, useEffect, useCallback } from 'react';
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

export default function Home() {
  // Step 1: Default to Problem Explorer
  const [activeSection, setActiveSection] = useState('problems');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [discoveries, setDiscoveries] = useState<DiscoverySummary[]>([]);
  const [totalDiscoveries, setTotalDiscoveries] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pipeline run state
  const [isScanning, setIsScanning] = useState(false);
  const [scanStartTime, setScanStartTime] = useState<string | null>(null);
  const [remainingRunsToday, setRemainingRunsToday] = useState(10);

  // Search and Pagination
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<number | null>(null);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  };

  const loadDiscoveries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let sourceFilter: string | undefined = undefined;
      let savedOnly = false;
      let statusFilter: string | undefined = undefined;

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
      } else if (activeSection === 'trending') {
        // Trending: sort by score/stars
      }

      const res = await fetchDiscoveries({
        source: sourceFilter,
        category: selectedCategory && selectedCategory !== 'All Categories' ? selectedCategory : undefined,
        status: statusFilter,
        search: search || undefined,
        saved_only: savedOnly,
        page,
        limit: 18
      });

      setDiscoveries(res.items);
      setTotalDiscoveries(res.total);
      setTotalPages(res.total_pages);
    } catch (err: any) {
      setError(err?.message || 'Failed to load discoveries. Please check your connection and retry.');
    } finally {
      setLoading(false);
    }
  }, [activeSection, selectedCategory, search, page]);

  useEffect(() => {
    if (['discoveries', 'github', 'reddit', 'x', 'trending', 'papers', 'saved'].includes(activeSection)) {
      loadDiscoveries();
    }
  }, [activeSection, loadDiscoveries]);

  // Polling for scan completion if scanning
  useEffect(() => {
    let interval: any;
    if (isScanning) {
      interval = setInterval(async () => {
        await loadStats();
        if (['discoveries', 'github', 'reddit', 'x', 'trending', 'papers', 'saved'].includes(activeSection)) {
          await loadDiscoveries();
        }
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isScanning, activeSection, loadDiscoveries]);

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
    setRemainingRunsToday((prev) => Math.max(0, prev - 1));
    setTimeout(() => {
      setIsScanning(false);
      setScanStartTime(null);
    }, 20000);
  };

  const handleCustomAnalyzed = (newId: number) => {
    loadStats();
    loadDiscoveries();
    setSelectedDiscoveryId(newId);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* STEP 1: Single Navigation (Labeled Left Sidebar on Desktop, Mobile Bar on Mobile) */}
      <Navigation
        activeSection={activeSection}
        onSelectSection={(section) => {
          setActiveSection(section);
          setPage(1);
        }}
        stats={stats}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* STEP 2: Header with full-width search and one line of real stats */}
        <Header
          searchQuery={search}
          onSearchChange={(q) => {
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
            className="bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-800/60 px-4 sm:px-6 py-2.5 text-xs text-blue-900 dark:text-blue-200 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" aria-hidden="true"></span>
              <span>
                Pipeline running across sources (started at <strong>{scanStartTime}</strong>).
              </span>
            </div>
            <span className="text-zinc-500 dark:text-zinc-400">
              {remainingRunsToday} runs remaining today
            </span>
          </div>
        )}

        {/* Main Body */}
        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Section: Problem Explorer (Default) */}
          {activeSection === 'problems' && (
            <ProblemExplorerView
              onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
              searchFilter={search}
            />
          )}

          {/* Section: Build Ideas */}
          {activeSection === 'build-ideas' && (
            <BuildOpportunitiesView
              onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
              searchFilter={search}
            />
          )}

          {/* Section: Open Source */}
          {activeSection === 'opensource' && (
            <OpenSourceView
              onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
              searchFilter={search}
            />
          )}

          {/* Section: Discovery Feeds (GitHub, Reddit, X, Trending, Research Papers, Library, Overview) */}
          {['discoveries', 'github', 'reddit', 'x', 'trending', 'papers', 'saved'].includes(activeSection) && (
            <div className="space-y-4">
              {/* Category Filter Pills (Calm, 1px border) */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Categories">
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
                      setSelectedCategory(c);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      selectedCategory === c
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Error State with Retry Button */}
              {error && (
                <div role="alert" className="p-4 rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200 text-sm space-y-2">
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={loadDiscoveries}
                    className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 dark:bg-red-700 text-white hover:bg-red-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* STEP 6: Loading with Skeleton Cards (Not Spinners) */}
              {loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading discoveries">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 animate-pulse space-y-3 h-48"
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
                <div className="text-center py-16 p-6 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
                  <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">No records found</p>
                  <p className="text-sm mt-1">Try broadening your search or run a new scan.</p>
                </div>
              )}

              {/* STEP 3: Problem Cards Grid (1 col mobile, 2 tablet, max 3 desktop; equal heights) */}
              {!loading && !error && discoveries.length > 0 && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">
                        Page {page} of {totalPages} ({totalDiscoveries} items)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page === 1}
                          className="px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          disabled={page === totalPages}
                          className="px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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

      {/* Discovery Detail Modal (Step 4) */}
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
