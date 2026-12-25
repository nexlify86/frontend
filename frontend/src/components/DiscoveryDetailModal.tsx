'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [llmConfigured, setLlmConfigured] = useState<boolean | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const loadDetail = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDiscoveryDetail(id);
      setDetail(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load details. Please retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!discoveryId) return;
    let active = true;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    fetchDiscoveryDetail(discoveryId)
      .then((data) => {
        if (active) {
          setDetail(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load details. Please retry.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
    fetch(`${apiBase}/health`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setLlmConfigured(Boolean(data.llm_gemini_configured || data.llm_openai_configured));
        }
      })
      .catch(() => {
        if (active) setLlmConfigured(null);
      });

    return () => {
      active = false;
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [discoveryId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (detail && closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
  }, [detail]);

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
    : '';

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
    blogs: 'AI Research Blogs',
    twitter: 'X',
    x: 'X'
  };
  const sourceLabel = detail ? (sourceNameMap[detail.source] || detail.source) : '';

  const getScopeBadge = (difficulty: string, feasibility: string): 'weekend' | 'month' | 'research' => {
    const d = (difficulty || '').toLowerCase();
    const f = (feasibility || '').toLowerCase();
    if (d.includes('beginner') || f.includes('high')) return 'weekend';
    if (d.includes('advanced') || f.includes('research')) return 'research';
    return 'month';
  };

  const hasIdeas = Boolean(detail?.build_opportunities && detail.build_opportunities.length > 0);
  const analysisOff = !hasIdeas || (llmConfigured === false && detail?.status !== 'analyzed');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-problem-statement"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="flex items-start justify-between p-4 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
          <div className="space-y-2 pr-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                  isConfirmed
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700'
                }`}
              >
                {statusLabel}
              </span>
              {firstSeen && (
                <span className="text-xs text-zinc-700 dark:text-zinc-300">
                  First seen: {firstSeen}
                </span>
              )}
              {lastSeen && (
                <>
                  <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">•</span>
                  <span className="text-xs text-zinc-700 dark:text-zinc-300">
                    Last seen: {lastSeen}
                  </span>
                </>
              )}
            </div>

            <h1 id="detail-problem-statement" className="text-zinc-950 dark:text-zinc-50 tracking-tight">
              {loading ? 'Loading problem details...' : problemStatement}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {detail && (
              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={detail.is_saved ? 'Remove from library' : 'Save to library'}
                aria-pressed={detail.is_saved}
                className={`p-2 rounded-md border transition-colors ${
                  detail.is_saved
                    ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200'
                    : 'bg-white dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50'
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
              className="p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-base">
          {loading && (
            <div className="space-y-4" aria-busy="true" aria-label="Loading details">
              <div className="h-6 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse"></div>
              <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse"></div>
              <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse"></div>
            </div>
          )}

          {error && (
            <div role="alert" className="p-4 rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100 text-sm space-y-2">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => discoveryId && loadDetail(discoveryId)}
                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-800 text-white hover:bg-red-900"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && detail && (
            <>
              {/* Evidence */}
              <section aria-labelledby="heading-evidence" className="space-y-4">
                <h2 id="heading-evidence" className="text-zinc-950 dark:text-zinc-50">
                  Evidence
                </h2>

                <div className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300 flex-wrap gap-2">
                    <span className="font-semibold text-zinc-950 dark:text-zinc-50">{sourceLabel}</span>
                    <span>Date: {firstSeen}</span>
                    {detail.url && (
                      <a
                        href={detail.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
                      >
                        <span>View source</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>

                  {detail.raw_content ? (
                    <>
                      <blockquote className="border-l-2 border-zinc-400 dark:border-zinc-600 pl-4 py-1 text-sm text-zinc-800 dark:text-zinc-200 italic">
                        &ldquo;{detail.raw_content}&rdquo;
                      </blockquote>
                      <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                        Excerpt found in source.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">
                      No excerpt available in stored record.
                    </p>
                  )}
                </div>
              </section>

              {/* Existing solutions */}
              <section aria-labelledby="heading-existing-solutions" className="space-y-4">
                <h2 id="heading-existing-solutions" className="text-zinc-950 dark:text-zinc-50">
                  Existing solutions
                </h2>

                <div className="space-y-2">
                  <div className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-zinc-950 dark:text-zinc-50">
                        {detail.title}
                      </h3>
                      {detail.url && (
                        <a
                          href={detail.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
                        >
                          <span>Link</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      )}
                    </div>

                    <div className="text-sm text-zinc-800 dark:text-zinc-200 space-y-1">
                      <span className="font-semibold text-zinc-950 dark:text-zinc-50 block text-xs">The gap:</span>
                      {detail.critical_analysis?.limitations && detail.critical_analysis.limitations.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {detail.critical_analysis.limitations.map((lim, idx) => (
                            <li key={idx}>{lim}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-zinc-700 dark:text-zinc-300">
                          {llmConfigured === false ? 'Analysis off: no LLM key configured.' : 'None found.'}
                        </p>
                      )}
                    </div>
                  </div>

                  {detail.open_source_opportunities && detail.open_source_opportunities.length > 0 && (
                    <div className="space-y-2">
                      {detail.open_source_opportunities.map((repo, idx) => (
                        <div key={idx} className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-1">
                            {repo.repo_name && (
                              <span className="font-semibold text-zinc-950 dark:text-zinc-50 block text-sm">{repo.repo_name}</span>
                            )}
                            <span className="text-sm text-zinc-700 dark:text-zinc-300 block">Gap: {repo.proposed_feature}</span>
                          </div>
                          {repo.repo_url && (
                            <a
                              href={repo.repo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 shrink-0 font-medium"
                            >
                              <span>Link</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              <span className="sr-only">(opens in a new tab)</span>
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* Project ideas */}
              <section aria-labelledby="heading-project-ideas" className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 id="heading-project-ideas" className="text-zinc-950 dark:text-zinc-50">
                    Project ideas
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 font-medium">
                    AI-generated
                  </span>
                </div>

                {analysisOff && !hasIdeas ? (
                  <div className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-700 dark:text-zinc-300">
                    Analysis off: no LLM key configured.
                  </div>
                ) : !hasIdeas ? (
                  <div className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-700 dark:text-zinc-300">
                    No project ideas generated for this record.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {detail.build_opportunities.map((idea, idx) => {
                      const scope = getScopeBadge(idea.difficulty, idea.feasibility);
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <h3 className="text-zinc-950 dark:text-zinc-50">
                              {idea.project_name}
                            </h3>
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-2 py-0.5 rounded uppercase font-mono font-semibold tracking-wide bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                                {scope}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                                AI-generated
                              </span>
                            </div>
                          </div>

                          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-normal">
                            {idea.description}
                          </p>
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
