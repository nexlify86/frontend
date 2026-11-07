'use client';

import React from 'react';
import {
  Compass,
  Boxes,
  GitPullRequest,
  FolderGit2,
  MessageSquare,
  TrendingUp,
  FileText,
  Bookmark,
  LayoutGrid
} from 'lucide-react';
import { DashboardStats } from '../types';
import { ThemeToggle } from './ThemeToggle';

// Clean SVG icon for X (formerly Twitter)
const XIcon: React.FC<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }> = ({
  className,
  'aria-hidden': ariaHidden
}) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden={ariaHidden}
  >
    <path d="M4 4l16 16M4 20L20 4" />
  </svg>
);

export interface NavItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  count?: number | null;
}

interface NavigationProps {
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  stats?: DashboardStats | null;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeSection,
  onSelectSection,
  stats
}) => {
  // Real stored counts strictly matching backend stored rows
  const githubCount = stats?.sources_breakdown?.['github'] ?? null;
  const redditCount = (stats?.sources_breakdown?.['reddit'] ?? 0) + (stats?.sources_breakdown?.['blogs'] ?? 0);
  const papersCount = (stats?.sources_breakdown?.['arxiv'] ?? 0) + (stats?.sources_breakdown?.['huggingface'] ?? 0);
  const xCount = stats?.sources_breakdown?.['x'] ?? stats?.sources_breakdown?.['twitter'] ?? null;

  // Exact required order: Problem Explorer (default), Build Ideas, Open Source, GitHub, Reddit, X, Trending, Research Papers, Library, Overview.
  const navItems: NavItemConfig[] = [
    {
      id: 'problems',
      label: 'Problem Explorer',
      icon: Compass,
      count: stats?.analyzed_count ?? null
    },
    {
      id: 'build-ideas',
      label: 'Build Ideas',
      icon: Boxes,
      count: stats?.build_ideas_count ?? null
    },
    {
      id: 'opensource',
      label: 'Open Source',
      icon: GitPullRequest,
      count: stats?.opensource_ideas_count ?? null
    },
    {
      id: 'github',
      label: 'GitHub',
      icon: FolderGit2,
      count: githubCount
    },
    {
      id: 'reddit',
      label: 'Reddit',
      icon: MessageSquare,
      count: redditCount > 0 ? redditCount : null
    },
    {
      id: 'x',
      label: 'X',
      icon: XIcon,
      count: xCount
    },
    {
      id: 'trending',
      label: 'Trending',
      icon: TrendingUp,
      count: null // Only show count where it is a real stored count
    },
    {
      id: 'papers',
      label: 'Research Papers',
      icon: FileText,
      count: papersCount > 0 ? papersCount : null
    },
    {
      id: 'saved',
      label: 'Library',
      icon: Bookmark,
      count: stats?.saved_count ?? null
    },
    {
      id: 'discoveries',
      label: 'Overview',
      icon: LayoutGrid,
      count: stats?.total_discoveries ?? null
    }
  ];

  return (
    <>
      {/* Desktop Labeled Left Sidebar */}
      <aside
        aria-label="Main Navigation"
        className="hidden md:flex flex-col w-64 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 min-h-screen p-4 justify-between"
      >
        <div className="space-y-6">
          {/* Header Brand */}
          <div className="px-2 pt-1">
            <h1 className="text-base font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
              AI Knowledge Agent
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              Problem-Focused Research
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1" aria-label="Sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold border-l-2 border-blue-600 dark:border-blue-400'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.count !== null && item.count !== undefined && item.count > 0 && (
                    <span
                      aria-label={`${item.count} items`}
                      className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                        isActive
                          ? 'bg-blue-200/80 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200'
                          : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer with Theme Selector */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2 px-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Theme</div>
          <ThemeToggle />
        </div>
      </aside>

      {/* Mobile Compact Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden sticky top-0 z-40 bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-3 py-2 overflow-x-auto scrollbar-none"
      >
        <div className="flex items-center gap-1.5 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 bg-zinc-200/70 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{item.label}</span>
                {item.count !== null && item.count !== undefined && item.count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? 'bg-blue-800 text-white' : 'bg-zinc-300 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
