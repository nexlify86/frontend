'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Link as LinkIcon } from 'lucide-react';
import { analyzeCustomUrl } from '../lib/api';

interface CustomTargetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newId: number) => void;
}

export const CustomTargetModal: React.FC<CustomTargetModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await analyzeCustomUrl(url.trim(), title.trim() || undefined);
      setUrl('');
      setTitle('');
      onSuccess(res.id);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to analyze custom URL. Please verify the URL and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-target-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 overflow-y-auto"
    >
      <div className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-lg p-6 space-y-4 text-left">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <h2 id="custom-target-title" className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            Add Target URL for Problem Analysis
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-normal">
          Submit any arXiv preprint, GitHub repository, or AI article URL. The research pipeline will extract its core problem statement, critical limitations, and potential solutions.
        </p>

        {error && (
          <div role="alert" className="p-3 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="target-url-input" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Target URL *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                <LinkIcon className="w-4 h-4" aria-hidden="true" />
              </div>
              <input
                id="target-url-input"
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/... or https://arxiv.org/abs/..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="target-title-input" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Title or Reference Name (Optional)
            </label>
            <input
              id="target-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. FlashAttention-3 Kernel Architecture"
              className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 text-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="px-4 py-1.5 rounded-md font-semibold text-white bg-blue-700 dark:bg-blue-600 hover:bg-blue-800 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {loading ? 'Evaluating...' : 'Add & Evaluate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
