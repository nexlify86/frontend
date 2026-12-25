'use client';

import React, { useEffect, useRef } from 'react';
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
  id?: string;
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  stats?: DashboardStats | null;
  isDesktop: boolean;
  isDesktopOpen: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
}

export const Navigation: React.FC<NavigationProps> = ({
  id = 'primary-navigation',
  activeSection,
  onSelectSection,
  stats,
  isDesktop,
  isDesktopOpen,
  isMobileOpen,
  onCloseMobile,
  menuButtonRef
}) => {
  const firstMobileLinkRef = useRef<HTMLButtonElement>(null);
  const wasMobileOpenRef = useRef(false);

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

  // Focus first nav link when mobile overlay opens, return focus to menu button on close
  useEffect(() => {
    if (isMobileOpen) {
      wasMobileOpenRef.current = true;
      requestAnimationFrame(() => {
        firstMobileLinkRef.current?.focus();
      });
    } else if (wasMobileOpenRef.current) {
      wasMobileOpenRef.current = false;
      requestAnimationFrame(() => {
        menuButtonRef.current?.focus();
      });
    }
  }, [isMobileOpen, menuButtonRef]);

  // Close mobile overlay on Escape
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const renderNavList = (isMobile: boolean) => (
    <div className="flex flex-col justify-between h-full">
      <nav className="space-y-1" aria-label="Sections">
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              ref={isMobile && idx === 0 ? firstMobileLinkRef : undefined}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                if (isMobile) {
                  onCloseMobile();
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors text-left ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-semibold border border-blue-200 dark:border-blue-800'
                  : 'text-[var(--foreground)] hover:bg-zinc-200/70 dark:hover:bg-zinc-800 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-700 dark:text-blue-300' : 'text-[var(--muted)]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.count !== null && item.count !== undefined && (
                <span
                  className={`text-xs px-2 py-0.5 rounded font-mono ${
                    isActive
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                      : 'bg-zinc-200 dark:bg-zinc-800 text-[var(--foreground)]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="pt-4 mt-4 border-t border-[var(--border)] space-y-2 px-1">
        <div className="text-xs font-medium text-[var(--muted)]">Theme</div>
        <ThemeToggle />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Labeled Left Sidebar (visible by default, collapsible via menu button) */}
      {isDesktop && isDesktopOpen && (
        <aside
          id={id}
          aria-label="Primary Navigation"
          className="hidden md:flex flex-col w-64 shrink-0 border-r border-[var(--border)] bg-[var(--card)] min-h-[calc(100vh-56px)] p-4"
        >
          {renderNavList(false)}
        </aside>
      )}

      {/* Mobile Overlay Navigation (hidden by default under 768px) */}
      {!isDesktop && isMobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-14 bottom-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          {/* Outside click backdrop */}
          <div
            className="fixed inset-x-0 top-14 bottom-0 bg-black/60"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          {/* Overlay Drawer */}
          <aside
            id={id}
            aria-label="Primary Navigation"
            className="relative z-10 w-72 max-w-[85vw] h-full bg-[var(--background)] text-[var(--foreground)] border-r border-[var(--border)] p-4 overflow-y-auto"
          >
            {renderNavList(true)}
          </aside>
        </div>
      )}
    </>
  );
};
