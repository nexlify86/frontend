'use client';

import React, { useState } from 'react';
import { X, Plus, RefreshCw, Link as LinkIcon, Sparkles } from 'lucide-react';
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
      setError(err.message || 'Failed to analyze custom URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="w-full max-w-lg bg-[#1e1f20] border border-[#3c4043]/60 rounded-3xl shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#3c4043]/40 pb-3">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Plus className="w-4 h-4 text-[#8ab4f8]" />
            <span>Research Custom Innovation Target</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#9aa0a6] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#9aa0a6] leading-relaxed">
          Submit any arXiv preprint, GitHub repository, or AI technical release. The 5-agent pipeline will extract its core mechanics, analyze limitations, and synthesize build blueprints and PR opportunities.
        </p>

        {error && (
          <div className="p-3 rounded-xl bg-[#f28b82]/15 border border-[#f28b82]/30 text-[#f28b82] text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#c4c7c5] mb-1.5">
              Target URL *
            </label>
            <div className="relative">
              <LinkIcon className="absolute left-3.5 top-2.5 w-4 h-4 text-[#9aa0a6]" />
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/... or https://arxiv.org/abs/..."
                className="w-full bg-[#131314] border border-[#3c4043]/60 rounded-full pl-10 pr-4 py-2 text-xs text-[#e3e3e3] placeholder-[#9aa0a6] focus:outline-none focus:border-[#8ab4f8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#c4c7c5] mb-1.5">
              Title / Name (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. FlashAttention-3 Kernel Architecture"
              className="w-full bg-[#131314] border border-[#3c4043]/60 rounded-full px-4 py-2 text-xs text-[#e3e3e3] placeholder-[#9aa0a6] focus:outline-none focus:border-[#8ab4f8]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-medium text-[#c4c7c5] hover:text-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold text-[#001d35] bg-[#8ab4f8] hover:bg-[#a8c7fa] disabled:opacity-50 transition-colors shadow-sm"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Execute Analysis</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
