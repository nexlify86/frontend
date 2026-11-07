'use client';

import React from 'react';
import {
  Sparkles,
  Search,
  Plus,
  Bookmark,
  FileText,
  Boxes,
  Compass,
  GitPullRequest,
  RefreshCw,
  FolderGit2,
  SlidersHorizontal
} from 'lucide-react';
import { DashboardStats } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  stats?: DashboardStats | null;
  onOpenScanModal: () => void;
  onOpenCustomModal: () => void;
  isScanning: boolean;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  stats,
  onOpenScanModal,
  onOpenCustomModal,
  isScanning,
  searchQuery = '',
  setSearchQuery
}) => {
  const navItems = [
    { id: 'discoveries', label: 'Overview', icon: Sparkles, badge: stats?.total_discoveries },
    { id: 'projects-github', label: 'GitHub Trending', icon: FolderGit2, badge: stats?.sources_breakdown?.['github'] },
    { id: 'papers', label: 'Research Papers', icon: FileText, badge: (stats?.sources_breakdown?.['arxiv'] || 0) + (stats?.sources_breakdown?.['huggingface'] || 0) },
    { id: 'problems', label: 'Problem Explorer', icon: Compass },
    { id: 'build-ideas', label: 'Build Blueprints', icon: Boxes, badge: stats?.build_ideas_count, isAccent: true },
    { id: 'opensource', label: 'Open Source', icon: GitPullRequest, badge: stats?.opensource_ideas_count },
    { id: 'saved', label: 'Library', icon: Bookmark, badge: stats?.saved_count }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#131314]/95 backdrop-blur-md border-b border-[#3c4043]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Google App Header */}
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Google AI Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('discoveries')}>
              {/* Google 4-Color Gemini Sparkle */}
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#1a73e8] via-[#8ab4f8] to-[#c2e7ff] flex items-center justify-center p-0.5 shadow-sm">
                <div className="w-full h-full rounded-full bg-[#1e1f20] flex items-center justify-center">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                      fill="url(#gemini-grad)"
                    />
                    <defs>
                      <linearGradient id="gemini-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#4285F4" />
                        <stop offset="0.33" stopColor="#9B72CB" />
                        <stop offset="0.66" stopColor="#D96570" />
                        <stop offset="1" stopColor="#F4B400" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[17px] font-medium tracking-tight text-white flex items-center gap-1.5">
                    <span className="font-semibold text-[#8ab4f8]">Google</span>
                    <span className="text-zinc-200">AI Knowledge Agent</span>
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#282a2c] text-[#8ab4f8] border border-[#3c4043]/50">
                    Research
                  </span>
                </div>
                <p className="text-[11px] text-[#9aa0a6] hidden sm:block">
                  Autonomous Multi-Agent Innovation Intelligence
                </p>
              </div>
            </div>
          </div>

          {/* Google Search Bar (Centered Pill) */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#9aa0a6]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                placeholder="Search AI innovations, papers, problems, or tech stacks..."
                className="w-full bg-[#1e1f20] hover:bg-[#282a2c] focus:bg-[#282a2c] border border-[#3c4043]/60 focus:border-[#8ab4f8] rounded-full pl-10 pr-10 py-2 text-xs text-[#e3e3e3] placeholder-[#9aa0a6] focus:outline-none transition-colors shadow-inner"
              />
              <span className="absolute right-3.5 top-2.5 text-[10px] font-mono text-[#9aa0a6] bg-[#282a2c] px-1.5 py-0.5 rounded border border-[#3c4043]/40">
                ⌘K
              </span>
            </div>
          </div>

          {/* Right Google Material Actions */}
          <div className="flex items-center gap-2.5">
            {/* Status indicator chip */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1e1f20] border border-[#3c4043]/40 text-xs">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isScanning ? 'bg-[#fbbc04]' : 'bg-[#81c995]'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isScanning ? 'bg-[#fbbc04]' : 'bg-[#34a853]'}`}></span>
              </span>
              <span className="text-[11px] font-medium text-[#9aa0a6]">
                {isScanning ? 'Multi-Agent Scanning...' : '5 Agents Active'}
              </span>
            </div>

            {/* Custom URL Analysis Button */}
            <button
              onClick={onOpenCustomModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-[#c2e7ff] bg-[#1e1f20] hover:bg-[#282a2c] border border-[#3c4043] transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#8ab4f8]" />
              <span className="hidden sm:inline">Add Target</span>
            </button>

            {/* Run Live Scan Button (Google Blue Material Pill) */}
            <button
              onClick={onOpenScanModal}
              disabled={isScanning}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium text-[#001d35] bg-[#8ab4f8] hover:bg-[#a8c7fa] active:bg-[#c2e7ff] disabled:opacity-50 transition-colors shadow-sm font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning...' : 'Live Scan'}</span>
            </button>
          </div>
        </div>

        {/* Google Material 3 Segmented Pill Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 scrollbar-none border-t border-[#3c4043]/30">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#004a77] text-[#c2e7ff] border border-[#7fcfff]/30 shadow-sm'
                    : 'text-[#c4c7c5] hover:text-white hover:bg-[#1e1f20] border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#8ab4f8]' : 'text-[#9aa0a6]'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                      isActive
                        ? 'bg-[#002d4b] text-[#c2e7ff]'
                        : 'bg-[#282a2c] text-[#9aa0a6]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
