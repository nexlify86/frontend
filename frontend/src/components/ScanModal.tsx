'use client';

import React, { useState } from 'react';
import { X, RefreshCw, Radio, CheckSquare, Square, Sparkles } from 'lucide-react';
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
    { id: 'arxiv', label: 'arXiv', desc: 'Latest AI, Machine Learning, and NLP preprints', selected: true },
    { id: 'huggingface', label: 'Hugging Face Papers', desc: 'Top daily trending community papers & models', selected: true },
    { id: 'github', label: 'GitHub Trending', desc: 'Active & trending AI, LLM, and agent repositories', selected: true },
    { id: 'hackernews', label: 'Hacker News', desc: 'High-signal technical discussions & launches', selected: true },
    { id: 'reddit', label: 'Reddit & Research Blogs', desc: 'r/LocalLLaMA, r/MachineLearning, and AI research blogs', selected: true }
  ]);
  const [maxItems, setMaxItems] = useState(25);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const toggleSource = (id: string) => {
    setSources(sources.map((s) => (s.id === id ? { ...s, selected: !s.selected } : s)));
  };

  const handleStartScan = async () => {
    const selectedSources = sources.filter((s) => s.selected).map((s) => s.id);
    if (selectedSources.length === 0) return;

    setLoading(true);
    try {
      await triggerScan(selectedSources, maxItems);
      onScanStarted();
      onClose();
    } catch (err) {
      console.error('Scan trigger failed', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#1e1f20] border border-[#3c4043]/60 rounded-3xl shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#3c4043]/40 pb-3">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Radio className="w-4 h-4 text-[#8ab4f8]" />
            <span>Launch Google Multi-Agent Sweep</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#9aa0a6] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#9aa0a6] leading-relaxed">
          Select internet intelligence sources to query. Discoveries will be ingested, deduplicated, and passed through all 5 specialized agents.
        </p>

        {/* Sources Selection */}
        <div className="space-y-2">
          {sources.map((s) => (
            <div
              key={s.id}
              onClick={() => toggleSource(s.id)}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-colors flex items-start gap-3 ${
                s.selected
                  ? 'bg-[#004a77]/20 border-[#8ab4f8]/40'
                  : 'bg-[#131314]/50 border-[#3c4043]/30 opacity-60'
              }`}
            >
              <div className="mt-0.5 text-[#8ab4f8]">
                {s.selected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-[#9aa0a6]" />}
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-white">{s.label}</div>
                <div className="text-[11px] text-[#9aa0a6] leading-normal">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 flex items-center justify-between">
          <div className="text-xs text-[#9aa0a6]">
            <span className="font-semibold text-white">{sources.filter((s) => s.selected).length}</span> sources selected
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-medium text-[#c4c7c5] hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleStartScan}
              disabled={loading || sources.filter((s) => s.selected).length === 0}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold text-[#001d35] bg-[#8ab4f8] hover:bg-[#a8c7fa] disabled:opacity-50 transition-colors shadow-sm"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Sweeping...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Start Sweep</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
