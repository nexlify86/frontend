'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, CheckSquare, Square } from 'lucide-react';
import { triggerScan } from '../lib/api';

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanStarted: () => void;
}

export const ScanModal: React.FC<ScanModalProps> = ({
  isOpen,
  onClose,
  onScanStarted
}) => {
  const [sources, setSources] = useState<{ id: string; label: string; desc: string; selected: boolean }[]>([
    { id: 'arxiv', label: 'arXiv', desc: 'Recent AI, Machine Learning, and NLP preprints', selected: true },
    { id: 'huggingface', label: 'Hugging Face Papers', desc: 'Daily community research papers & models', selected: true },
    { id: 'github', label: 'GitHub Trending', desc: 'Active AI, LLM, and agent repositories', selected: true },
    { id: 'hackernews', label: 'Hacker News', desc: 'Technical discussions & engineering launches', selected: true },
    { id: 'reddit', label: 'Reddit & Research Blogs', desc: 'r/LocalLLaMA, r/MachineLearning, and AI research blogs', selected: true }
  ]);
  const [maxItems] = useState(25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      setTimeout(() => closeBtnRef.current?.focus(), 50);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSource = (id: string) => {
    setSources(sources.map((s) => (s.id === id ? { ...s, selected: !s.selected } : s)));
  };

  const handleStartScan = async () => {
    const selectedSources = sources.filter((s) => s.selected).map((s) => s.id);
    if (selectedSources.length === 0) return;

    setLoading(true);
    setError(null);
    try {
      await triggerScan(selectedSources, maxItems);
      onScanStarted();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Scan trigger failed. Please check your network and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 overflow-y-auto"
    >
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg p-6 space-y-4 text-left">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <h2 id="scan-modal-title" className="text-zinc-950 dark:text-zinc-50">
            Run Research Pipeline
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-normal">
          Select sources to scan. Discoveries will be collected, deduplicated, and evaluated for problem statements and opportunities.
        </p>

        {error && (
          <div role="alert" className="p-4 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-950 dark:text-red-100 text-xs">
            {error}
          </div>
        )}

        <div className="space-y-2">
          {sources.map((s) => (
            <div
              key={s.id}
              role="checkbox"
              aria-checked={s.selected}
              tabIndex={0}
              onClick={() => toggleSource(s.id)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  toggleSource(s.id);
                }
              }}
              className={`p-4 rounded-md border cursor-pointer transition-colors flex items-start gap-2 ${
                s.selected
                  ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800'
                  : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <div className="mt-0.5 text-blue-700 dark:text-blue-400">
                {s.selected ? <CheckSquare className="w-4 h-4" aria-hidden="true" /> : <Square className="w-4 h-4 text-zinc-600 dark:text-zinc-400" aria-hidden="true" />}
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">{s.label}</div>
                <div className="text-xs text-zinc-700 dark:text-zinc-300">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 flex items-center justify-between text-xs">
          <span className="text-zinc-700 dark:text-zinc-300">
            {sources.filter((s) => s.selected).length} sources selected
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleStartScan}
              disabled={loading || sources.filter((s) => s.selected).length === 0}
              className="px-4 py-2 rounded-md text-xs font-semibold text-white bg-blue-700 dark:bg-blue-600 hover:bg-blue-800 disabled:bg-zinc-200 disabled:text-zinc-600 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-400"
            >
              {loading ? 'Starting...' : 'Start Scan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
