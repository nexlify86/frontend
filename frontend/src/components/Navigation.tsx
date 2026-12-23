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
  const githubCount = stats?.sources_breakdown?.['github'] ?? null;
  const redditCount = stats?.sources_breakdown?.['reddit'] ?? null;
  const papersCount = stats?.sources_breakdown?.['arxiv'] ?? null;
  const xCount = stats?.sources_breakdown?.['twitter'] ?? stats?.sources_breakdown?.['x'] ?? null;

  // Order: Problem Explorer (default), Build Ideas, Open Source, GitHub, Reddit, X, Trending, Research Papers, Library, Overview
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
      count: redditCount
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
      count: null
    },
    {
      id: 'papers',
      label: 'Research Papers',
      icon: FileText,
      count: papersCount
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
        aria-label="Primary Navigation"
        className="hidden md:flex flex-col w-64 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 min-h-screen p-4 justify-between"
      >
        <div className="space-y-6">
          <div className="px-2 pt-2">
            <p className="text-base font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
              AI Knowledge Agent
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Problem-Focused Research
            </p>
          </div>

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
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors text-left ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-semibold border border-blue-200 dark:border-blue-800'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-900 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-700 dark:text-blue-300' : 'text-zinc-600 dark:text-zinc-400'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.count !== null && item.count !== undefined && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded font-mono ${
                        isActive
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                          : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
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

        {/* Theme Switcher */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2 px-1">
          <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Theme</div>
          <ThemeToggle />
        </div>
      </aside>

      {/* Mobile Compact Bar */}
      <div
        role="region"
        aria-label="Mobile Navigation Bar"
        className="md:hidden sticky top-0 z-40 bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800"
      >
        <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-200 dark:border-zinc-800">
          <span className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
            AI Knowledge Agent
          </span>
          <ThemeToggle />
        </div>
        <nav
          aria-label="Mobile Sections"
          className="px-4 py-2 overflow-x-auto scrollbar-none"
        >
          <div className="flex items-center gap-2 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-blue-700 dark:bg-blue-600 text-white font-semibold'
                      : 'text-zinc-800 dark:text-zinc-200 bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.count !== null && item.count !== undefined && (
                    <span
                      className={`text-xs px-1.5 rounded font-mono ${
                        isActive
                          ? 'bg-blue-900 text-white'
                          : 'bg-zinc-300 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </>
  );
};
