'use client';

import React, { useState, useEffect } from 'react';
import {
  GitPullRequest,
  ExternalLink,
  Search,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  GitBranch
} from 'lucide-react';
import { OpenSourceOpportunityItem } from '../types';
import { fetchOpenSourceOpportunities } from '../lib/api';

interface OpenSourceViewProps {
  onSelectDiscovery: (discoveryId: number) => void;
}

export const OpenSourceView: React.FC<OpenSourceViewProps> = ({
  onSelectDiscovery
}) => {
  const [items, setItems] = useState<OpenSourceOpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<string>('');
  const [contributionType, setContributionType] = useState<string>('');

  useEffect(() => {
    loadOpportunities();
  }, [difficulty, contributionType, search]);

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const data = await fetchOpenSourceOpportunities({
        difficulty: difficulty || undefined,
        contribution_type: contributionType || undefined,
        search: search || undefined
      });
      setItems(data.items);
    } catch (err) {
      console.error('Failed to load open source opportunities', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#81c995]/15 via-[#1e1f20] to-[#1e1f20] border border-[#81c995]/30">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#81c995] mb-2">
          <GitPullRequest className="w-4 h-4" />
          AGENT 5 OPEN SOURCE OPPORTUNITIES
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          High-Impact Open Source Contribution Opportunities
        </h2>
        <p className="text-xs text-[#9aa0a6] mt-1 max-w-2xl leading-relaxed">
          Concrete Pull Requests, missing feature additions, performance optimizations, and benchmarks identified by Agent 5 across emerging AI repositories.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#9aa0a6]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search open source PR opportunities by repository or feature..."
            className="w-full bg-[#1e1f20] border border-[#3c4043]/60 rounded-full pl-10 pr-4 py-2 text-xs text-[#e3e3e3] placeholder-[#9aa0a6] focus:outline-none focus:border-[#81c995]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="bg-[#1e1f20] border border-[#3c4043]/60 rounded-full px-4 py-2 text-xs text-[#c4c7c5] focus:outline-none focus:border-[#81c995]"
          >
            <option value="">All Difficulties</option>
            <option value="Good First Issue">Good First Issue</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={contributionType}
            onChange={(e) => setContributionType(e.target.value)}
            className="bg-[#1e1f20] border border-[#3c4043]/60 rounded-full px-4 py-2 text-xs text-[#c4c7c5] focus:outline-none focus:border-[#81c995]"
          >
            <option value="">All Contribution Types</option>
            <option value="Performance Optimization">Performance Optimization</option>
            <option value="Feature Addition">Feature Addition</option>
            <option value="Developer Experience & CLI">Developer Experience & CLI</option>
            <option value="Testing & Benchmarks">Testing & Benchmarks</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-20">
          <p className="text-xs text-[#9aa0a6]">Loading contribution opportunities...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 p-8 rounded-2xl border border-dashed border-[#3c4043]/50">
          <p className="text-sm text-[#9aa0a6]">No contribution opportunities found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between p-5 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/50 hover:border-[#81c995]/50 transition-all shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-semibold text-[#81c995] bg-[#81c995]/15 px-3 py-0.5 rounded-full border border-[#81c995]/30">
                      {item.contribution_type}
                    </span>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#131314] text-[#c4c7c5] border border-[#3c4043]/50">
                      {item.difficulty}
                    </span>
                    <span className="text-[10px] text-[#9aa0a6] px-2.5 py-0.5 rounded-full bg-[#282a2c]">
                      {item.category}
                    </span>
                  </div>

                  {item.repo_url && (
                    <a
                      href={item.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-full hover:bg-[#282a2c] text-[#9aa0a6] hover:text-white transition-colors"
                      title="Open repository on GitHub"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white tracking-tight leading-snug mb-2">
                  {item.proposed_feature}
                </h3>

                <div className="text-xs text-[#9aa0a6] mb-3 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#81c995]" />
                  <span className="truncate">Target: {item.repo_name}</span>
                </div>

                {item.implementation_steps && item.implementation_steps.length > 0 && (
                  <div className="space-y-1.5 p-3.5 rounded-xl bg-[#131314] border border-[#3c4043]/40 mb-3">
                    <span className="text-[11px] text-[#9aa0a6] block mb-1">
                      Implementation Roadmap:
                    </span>
                    <div className="space-y-1">
                      {item.implementation_steps.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-2 text-xs text-[#c4c7c5] leading-relaxed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#81c995] mt-0.5 flex-shrink-0" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Discovery Link */}
              <div className="pt-3 border-t border-[#3c4043]/30 mt-3 flex items-center justify-between text-xs">
                <button
                  onClick={() => onSelectDiscovery(item.discovery_id)}
                  className="inline-flex items-center gap-1.5 text-[#9aa0a6] hover:text-[#8ab4f8] text-[11px] transition-colors truncate max-w-[80%]"
                >
                  <Sparkles className="w-3 h-3 text-[#8ab4f8] flex-shrink-0" />
                  <span className="truncate">Source: {item.discovery_title}</span>
                </button>

                <button
                  onClick={() => onSelectDiscovery(item.discovery_id)}
                  className="text-[#8ab4f8] hover:underline inline-flex items-center gap-1 text-[11px] font-medium"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
