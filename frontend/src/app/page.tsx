'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Boxes,
  GitPullRequest,
  Bookmark,
  RefreshCw,
  Cpu,
  Layers,
  ArrowUpDown,
  Compass,
  FileText,
  FolderGit2
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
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
  const [activeTab, setActiveTab] = useState('discoveries');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [discoveries, setDiscoveries] = useState<DiscoverySummary[]>([]);
  const [totalDiscoveries, setTotalDiscoveries] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [selectedSource, setSelectedSource] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<number | null>(null);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const categories = [
    'All Categories',
    'Agentic Systems',
    'LLMs & Foundations',
    'Computer Vision & Multimodal',
    'Efficient Inference & Hardware',
    'Robotics & Embodied AI',
    'Developer Tools & Infra'
  ];

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (['discoveries', 'projects-github', 'papers', 'saved'].includes(activeTab)) {
      loadDiscoveries();
    }
  }, [activeTab, selectedCategory, selectedSource, search, page]);

  useEffect(() => {
    let interval: any;
    if (isScanning) {
      interval = setInterval(async () => {
        await loadStats();
        await loadDiscoveries();
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isScanning]);

  const loadStats = async () => {
    try {
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  };

  const loadDiscoveries = async () => {
    setLoading(true);
    try {
      let sourceFilter = selectedSource;
      let savedOnly = false;

      if (activeTab === 'projects-github') {
        sourceFilter = 'github';
      } else if (activeTab === 'papers') {
        sourceFilter = 'arxiv';
      } else if (activeTab === 'saved') {
        savedOnly = true;
      }

      const res = await fetchDiscoveries({
        source: sourceFilter || undefined,
        category: selectedCategory && selectedCategory !== 'All Categories' ? selectedCategory : undefined,
        search: search || undefined,
        saved_only: savedOnly,
        page,
        limit: 18
      });

      setDiscoveries(res.items);
      setTotalDiscoveries(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Failed to load discoveries', err);
    } finally {
      setLoading(false);
    }
  };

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
    setTimeout(() => setIsScanning(false), 20000);
  };

  const handleCustomAnalyzed = (newId: number) => {
    loadStats();
    loadDiscoveries();
    setSelectedDiscoveryId(newId);
  };

  return (
    <div className="min-h-screen bg-[#131314] text-[#e3e3e3] flex flex-col font-sans">
      {/* Google AI Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setPage(1);
        }}
        stats={stats}
        onOpenScanModal={() => setIsScanModalOpen(true)}
        onOpenCustomModal={() => setIsCustomModalOpen(true)}
        isScanning={isScanning}
        searchQuery={search}
        setSearchQuery={(q) => {
          setSearch(q);
          setPage(1);
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Google Material Metric KPI Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/40 flex flex-col justify-between hover:bg-[#282a2c] transition-colors">
            <span className="text-[12px] text-[#9aa0a6] font-medium">Total Ingested</span>
            <div className="text-2xl font-bold tracking-tight text-white mt-1">
              {stats?.total_discoveries || 0}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/40 flex flex-col justify-between hover:bg-[#282a2c] transition-colors">
            <span className="text-[12px] text-[#9aa0a6] font-medium">Discovered Today</span>
            <div className="text-2xl font-bold tracking-tight text-[#81c995] mt-1">
              {stats?.discoveries_today || 0}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/40 flex flex-col justify-between hover:bg-[#282a2c] transition-colors">
            <span className="text-[12px] text-[#9aa0a6] font-medium">5-Agent Analyzed</span>
            <div className="text-2xl font-bold tracking-tight text-[#8ab4f8] mt-1">
              {stats?.analyzed_count || 0}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/40 flex flex-col justify-between hover:bg-[#282a2c] transition-colors">
            <span className="text-[12px] text-[#9aa0a6] font-medium">Build Blueprints</span>
            <div className="text-2xl font-bold tracking-tight text-[#fdd663] mt-1">
              {stats?.build_ideas_count || 0}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/40 flex flex-col justify-between hover:bg-[#282a2c] transition-colors">
            <span className="text-[12px] text-[#9aa0a6] font-medium">PR Opportunities</span>
            <div className="text-2xl font-bold tracking-tight text-[#c58af9] mt-1">
              {stats?.opensource_ideas_count || 0}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/40 flex flex-col justify-between hover:bg-[#282a2c] transition-colors">
            <span className="text-[12px] text-[#9aa0a6] font-medium">Saved Library</span>
            <div className="text-2xl font-bold tracking-tight text-[#f28b82] mt-1">
              {stats?.saved_count || 0}
            </div>
          </div>
        </div>

        {/* TAB VIEWS */}
        {activeTab === 'build-ideas' && (
          <BuildOpportunitiesView
            onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
          />
        )}

        {activeTab === 'opensource' && (
          <OpenSourceView
            onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
          />
        )}

        {activeTab === 'problems' && (
          <ProblemExplorerView
            onSelectDiscovery={(id) => setSelectedDiscoveryId(id)}
          />
        )}

        {/* DISCOVERIES GRID */}
        {['discoveries', 'projects-github', 'papers', 'saved'].includes(activeTab) && (
          <div className="space-y-5">
            {/* Filter Pill Row */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setSelectedCategory(c);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === c
                        ? 'bg-[#e3e3e3] text-[#131314] font-semibold'
                        : 'bg-[#1e1f20] text-[#c4c7c5] hover:bg-[#282a2c] border border-[#3c4043]/40'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Source Filter */}
              {activeTab === 'discoveries' && (
                <div className="flex items-center gap-2">
                  <select
                    value={selectedSource}
                    onChange={(e) => {
                      setSelectedSource(e.target.value);
                      setPage(1);
                    }}
                    className="bg-[#1e1f20] border border-[#3c4043]/60 rounded-full px-3.5 py-1.5 text-xs text-[#c4c7c5] focus:outline-none focus:border-[#8ab4f8]"
                  >
                    <option value="">All Sources</option>
                    <option value="arxiv">arXiv</option>
                    <option value="huggingface">Hugging Face</option>
                    <option value="github">GitHub</option>
                    <option value="hackernews">Hacker News</option>
                    <option value="reddit">Reddit & Blogs</option>
                  </select>
                </div>
              )}
            </div>

            {/* Discoveries Grid */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <RefreshCw className="w-8 h-8 text-[#8ab4f8] animate-spin" />
                <p className="text-xs text-[#9aa0a6]">Fetching intelligence from Google AI pipeline...</p>
              </div>
            ) : discoveries.length === 0 ? (
              <div className="text-center py-20 p-8 rounded-2xl border border-dashed border-[#3c4043]/50 bg-[#1e1f20]/50">
                <p className="text-sm text-[#e3e3e3] font-medium">No discoveries found.</p>
                <p className="text-xs text-[#9aa0a6] mt-1">
                  Click "Live Scan" above or add a target URL to trigger the autonomous agents.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                  <div className="flex items-center justify-between pt-4 border-t border-[#3c4043]/30">
                    <span className="text-xs text-[#9aa0a6]">
                      Page {page} of {totalPages} ({totalDiscoveries} discoveries)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-4 py-1.5 rounded-full bg-[#1e1f20] hover:bg-[#282a2c] disabled:opacity-40 text-xs font-medium text-[#e3e3e3] border border-[#3c4043]/40"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="px-4 py-1.5 rounded-full bg-[#1e1f20] hover:bg-[#282a2c] disabled:opacity-40 text-xs font-medium text-[#e3e3e3] border border-[#3c4043]/40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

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
