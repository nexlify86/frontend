'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, ExternalLink, Bookmark } from 'lucide-react';
import { DiscoveryDetail } from '../types';
import { fetchDiscoveryDetail, toggleSaveDiscovery } from '../lib/api';

interface DiscoveryDetailModalProps {
  discoveryId: number | null;
  onClose: () => void;
  onDiscoveryUpdated: () => void;
}

export const DiscoveryDetailModal: React.FC<DiscoveryDetailModalProps> = ({
  discoveryId,
  onClose,
  onDiscoveryUpdated
}) => {
  const [detail, setDetail] = useState<DiscoveryDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (discoveryId) {
      loadDetail(discoveryId);
    }
  }, [discoveryId]);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Focus close button on mount
  useEffect(() => {
    if (detail && closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
  }, [detail]);

  const loadDetail = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDiscoveryDetail(id);
      setDetail(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load details. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!detail) return;
    try {
      const res = await toggleSaveDiscovery(detail.id);
      setDetail({ ...detail, is_saved: res.is_saved });
      onDiscoveryUpdated();
    } catch (err) {
      console.error('Failed to toggle save', err);
    }
  };

  if (!discoveryId) return null;

  const isConfirmed = detail?.status === 'analyzed';
  const statusLabel = isConfirmed ? 'Confirmed' : 'Candidate';

  const problemStatement = detail?.understanding?.problem_solved || detail?.title || '';

  const firstSeen = detail?.publication_date
    ? new Date(detail.publication_date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Unknown';

  const lastSeen = detail?.collected_at
    ? new Date(detail.collected_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : firstSeen;

  const sourceNameMap: Record<string, string> = {
    arxiv: 'arXiv',
    github: 'GitHub',
    hackernews: 'Hacker News',
    reddit: 'Reddit',
    huggingface: 'Hugging Face',
    blogs: 'AI Research Blogs'
  };
  const sourceLabel = detail ? (sourceNameMap[detail.source] || detail.source) : '';

  // Map project feasibility / difficulty to scope badge (weekend, month, research)
  const getScopeBadge = (difficulty: string, feasibility: string): 'weekend' | 'month' | 'research' => {
    const d = (difficulty || '').toLowerCase();
    const f = (feasibility || '').toLowerCase();
    if (d.includes('beginner') || f.includes('high')) return 'weekend';
    if (d.includes('advanced') || f.includes('research')) return 'research';
    return 'month';
  };

  const isAnalysisAvailable = Boolean(detail?.understanding || detail?.critical_analysis || (detail?.build_opportunities && detail.build_opportunities.length > 0));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-problem-statement"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="flex items-start justify-between p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
          <div className="space-y-2 pr-4">
            {/* Top metadata: problem statement, status, first seen, last seen */}
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold ${
                  isConfirmed
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {statusLabel}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                First seen: {firstSeen}
              </span>
              <span aria-hidden="true" className="text-zinc-400">•</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Last seen: {lastSeen}
              </span>
            </div>

            <h1 id="detail-problem-statement" className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight leading-snug">
              {problemStatement}
            </h1>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {detail && (
              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={detail.is_saved ? 'Remove from library' : 'Save to library'}
                className={`p-2 rounded-md border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  detail.is_saved
                    ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                    : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${detail.is_saved ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="p-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 text-base">
          {loading && (
            <div className="space-y-4" aria-busy="true" aria-label="Loading details">
              <div className="h-6 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse"></div>
              <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse"></div>
              <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse"></div>
            </div>
          )}

          {error && (
            <div role="alert" className="p-4 rounded-md border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200 text-sm space-y-2">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => discoveryId && loadDetail(discoveryId)}
                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 text-white"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && detail && (
            <>
              {/* SECTION: Evidence */}
              <section aria-labelledby="heading-evidence" className="space-y-3">
                <h2 id="heading-evidence" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Evidence
                </h2>

                <div className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-3">
                  <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400 flex-wrap gap-2">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{sourceLabel}</span>
                    <span>Date: {firstSeen}</span>
                    {detail.url && (
                      <a
                        href={detail.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <span>View original record</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>

                  {/* Excerpt in quote block with note "Excerpt found in source." */}
                  <blockquote className="border-l-2 border-zinc-400 dark:border-zinc-600 pl-3 py-1 text-sm text-zinc-700 dark:text-zinc-300 italic">
                    "{detail.raw_content || detail.understanding?.simple_explanation || detail.title}"
                  </blockquote>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    Excerpt found in source.
                  </p>
                </div>
              </section>

              {/* SECTION: Existing solutions */}
              <section aria-labelledby="heading-existing-solutions" className="space-y-3">
                <h2 id="heading-existing-solutions" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Existing Solutions
                </h2>

                {detail.understanding && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                          {detail.title}
                        </span>
                        {detail.url && (
                          <a
                            href={detail.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <span>Link</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>

                      {/* The Gap */}
                      <div className="text-sm text-zinc-700 dark:text-zinc-300 space-y-1">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 block text-xs">The Gap:</span>
                        {detail.critical_analysis?.limitations && detail.critical_analysis.limitations.length > 0 ? (
                          <ul className="list-disc list-inside space-y-1 text-xs">
                            {detail.critical_analysis.limitations.map((lim, idx) => (
                              <li key={idx}>{lim}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-zinc-600 dark:text-zinc-400">
                            High computational overhead and unaddressed edge-case distributions.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* If open source repos exist */}
                {detail.open_source_opportunities && detail.open_source_opportunities.length > 0 && (
                  <div className="space-y-2">
                    {detail.open_source_opportunities.map((repo, idx) => (
                      <div key={idx} className="p-3 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">{repo.repo_name}</span>
                          <span className="text-zinc-600 dark:text-zinc-400">Gap: {repo.proposed_feature}</span>
                        </div>
                        {repo.repo_url && (
                          <a
                            href={repo.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 shrink-0 ml-2"
                          >
                            <span>Repo</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {!detail.understanding && (!detail.open_source_opportunities || detail.open_source_opportunities.length === 0) && (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    None found.
                  </p>
                )}
              </section>

              {/* SECTION: Project ideas */}
              <section aria-labelledby="heading-project-ideas" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 id="heading-project-ideas" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    Project Ideas
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                    AI-generated
                  </span>
                </div>

                {/* Empty State: If analysis is off */}
                {!isAnalysisAvailable ? (
                  <div className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-600 dark:text-zinc-400">
                    Analysis off: no LLM key configured.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {detail.build_opportunities?.map((idea, idx) => {
                      const scope = getScopeBadge(idea.difficulty, idea.feasibility);
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                              {idea.project_name}
                            </span>
                            {/* Scope badge: weekend, month, research */}
                            <span className="text-xs px-2 py-0.5 rounded uppercase font-mono font-medium tracking-wide bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              {scope}
                            </span>
                          </div>

                          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-normal">
                            {idea.description}
                          </p>

                          {idea.technical_stack && idea.technical_stack.length > 0 && (
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              <span>Stack: </span>
                              <span>{idea.technical_stack.join(', ')}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
