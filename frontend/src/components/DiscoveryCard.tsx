'use client';

import React from 'react';
import {
  ExternalLink,
  Bookmark,
  Sparkles,
  Boxes,
  GitPullRequest,
  Star,
  MessageSquare,
  ArrowRight,
  GitFork,
  Cpu
} from 'lucide-react';
import { DiscoverySummary } from '../types';

interface DiscoveryCardProps {
  discovery: DiscoverySummary;
  onSelect: (discovery: DiscoverySummary) => void;
  onToggleSave: (id: number) => void;
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({
  discovery,
  onSelect,
  onToggleSave
}) => {
  const getSourceBadge = (source: string) => {
    switch (source) {
      case 'arxiv':
        return { label: 'arXiv', bg: 'bg-[#f28b82]/15 text-[#f28b82] border-[#f28b82]/30' };
      case 'github':
        return { label: 'GitHub', bg: 'bg-[#9aa0a6]/15 text-[#e3e3e3] border-[#9aa0a6]/30' };
      case 'hackernews':
        return { label: 'Hacker News', bg: 'bg-[#fcad70]/15 text-[#fcad70] border-[#fcad70]/30' };
      case 'reddit':
        return { label: 'Reddit', bg: 'bg-[#fdd663]/15 text-[#fdd663] border-[#fdd663]/30' };
      case 'huggingface':
        return { label: 'Hugging Face', bg: 'bg-[#81c995]/15 text-[#81c995] border-[#81c995]/30' };
      default:
        return { label: source.toUpperCase(), bg: 'bg-[#8ab4f8]/15 text-[#8ab4f8] border-[#8ab4f8]/30' };
    }
  };

  const badge = getSourceBadge(discovery.source);

  const pubDate = new Date(discovery.publication_date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div
      onClick={() => onSelect(discovery)}
      className="group relative flex flex-col justify-between rounded-2xl border border-[#3c4043]/50 bg-[#1e1f20] hover:bg-[#282a2c] hover:border-[#8ab4f8]/50 transition-all p-5 shadow-sm cursor-pointer"
    >
      <div>
        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${badge.bg}`}>
              {badge.label}
            </span>
            <span className="text-[11px] text-[#c4c7c5] font-medium px-2.5 py-0.5 rounded-full bg-[#131314] border border-[#3c4043]/40">
              {discovery.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-[#8ab4f8] bg-[#004a77]/30 px-2.5 py-0.5 rounded-full border border-[#8ab4f8]/30 flex items-center gap-1 font-mono">
              <Sparkles className="w-3 h-3 text-[#8ab4f8]" />
              {discovery.novelty_score.toFixed(1)}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(discovery.id);
              }}
              title={discovery.is_saved ? 'Remove from library' : 'Save to library'}
              className={`p-1.5 rounded-full hover:bg-[#3c4043]/60 transition-colors ${
                discovery.is_saved ? 'text-[#fdd663]' : 'text-[#9aa0a6] hover:text-[#e3e3e3]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${discovery.is_saved ? 'fill-[#fdd663]' : ''}`} />
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="mb-2.5">
          <h3 className="text-[15px] font-semibold text-[#f1f3f4] group-hover:text-[#8ab4f8] transition-colors leading-snug line-clamp-2">
            {discovery.title}
          </h3>
          <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#9aa0a6]">
            <span className="truncate max-w-[150px]">{discovery.author}</span>
            <span>•</span>
            <span>{pubDate}</span>
            <a
              href={discovery.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[#9aa0a6] hover:text-[#8ab4f8] inline-flex items-center gap-0.5 ml-1 transition-colors"
              title="Verified Source"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Problem Solved (Google Gemini Insight Style) */}
        {discovery.problem_solved && (
          <div className="my-3 p-3 rounded-xl bg-[#004a77]/15 border border-[#8ab4f8]/20 text-xs">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8ab4f8] mb-1">
              <Cpu className="w-3.5 h-3.5 text-[#8ab4f8]" /> Problem Solved
            </div>
            <p className="text-[#c2e7ff] text-xs line-clamp-2 leading-relaxed">
              {discovery.problem_solved}
            </p>
          </div>
        )}

        {!discovery.problem_solved && discovery.simple_explanation && (
          <p className="text-xs text-[#c4c7c5] line-clamp-3 mb-3 leading-relaxed">
            {discovery.simple_explanation}
          </p>
        )}
      </div>

      {/* Bottom Metrics and Opportunities */}
      <div className="pt-3 border-t border-[#3c4043]/40 mt-2">
        <div className="flex items-center justify-between text-xs">
          {/* Metrics */}
          <div className="flex items-center gap-3 text-[#9aa0a6] text-[11px] font-mono">
            {discovery.metrics?.stars !== undefined && (
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#fdd663]" />
                {discovery.metrics.stars.toLocaleString()}
              </span>
            )}
            {discovery.metrics?.forks !== undefined && (
              <span className="flex items-center gap-1">
                <GitFork className="w-3.5 h-3.5 text-[#9aa0a6]" />
                {discovery.metrics.forks.toLocaleString()}
              </span>
            )}
            {discovery.metrics?.comments !== undefined && (
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-[#9aa0a6]" />
                {discovery.metrics.comments}
              </span>
            )}
            {discovery.metrics?.points !== undefined && (
              <span className="flex items-center gap-1 text-[#fcad70]">
                ▲ {discovery.metrics.points}
              </span>
            )}
          </div>

          {/* Inspect link */}
          <div className="inline-flex items-center gap-1 text-xs font-medium text-[#8ab4f8] group-hover:translate-x-0.5 transition-transform">
            <span>Inspect</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Generated Opportunities */}
        {(discovery.build_opportunities_count > 0 || discovery.opensource_opportunities_count > 0) && (
          <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-[#3c4043]/20">
            {discovery.build_opportunities_count > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#fdd663] bg-[#fdd663]/10 px-2.5 py-0.5 rounded-full border border-[#fdd663]/20 font-medium">
                <Boxes className="w-3 h-3" />
                {discovery.build_opportunities_count} Blueprints
              </span>
            )}
            {discovery.opensource_opportunities_count > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#81c995] bg-[#81c995]/10 px-2.5 py-0.5 rounded-full border border-[#81c995]/20 font-medium">
                <GitPullRequest className="w-3 h-3" />
                {discovery.opensource_opportunities_count} PR Ideas
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
