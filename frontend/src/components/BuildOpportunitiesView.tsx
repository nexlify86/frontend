'use client';

import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  Search,
  ArrowRight
} from 'lucide-react';
import { BuildOpportunityItem } from '../types';
import { fetchBuildOpportunities } from '../lib/api';

interface BuildOpportunitiesViewProps {
  onSelectDiscovery: (discoveryId: number) => void;
}

export const BuildOpportunitiesView: React.FC<BuildOpportunitiesViewProps> = ({
  onSelectDiscovery
}) => {
  const [items, setItems] = useState<BuildOpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [feasibility, setFeasibility] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadOpportunities();
  }, [feasibility, difficulty, search]);

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const data = await fetchBuildOpportunities({
        feasibility: feasibility || undefined,
        difficulty: difficulty || undefined,
        search: search || undefined
      });
      setItems(data.items);
    } catch (err) {
      console.error('Failed to load build opportunities', err);
    } finally {
      setLoading(false);
    }
  };

  const copyBlueprint = (item: BuildOpportunityItem, idx: number) => {
    const text = `# ${item.project_name}\n${item.tagline}\n\nInspired by: ${item.discovery_title} (${item.discovery_url})\nCategory: ${item.category}\nFeasibility: ${item.feasibility} | Difficulty: ${item.difficulty}\n\n## Description\n${item.description}\n\n## Technical Architecture\n${item.architecture_overview}\n\n## Tech Stack\n${item.technical_stack.join(', ')}\n\n## Value Proposition\n${item.why_valuable}`;
    navigator.clipboard.writeText(text);
    setCopiedId(`build-${idx}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner Google Gemini Style */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#fdd663]/15 via-[#1e1f20] to-[#1e1f20] border border-[#fdd663]/30">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#fdd663] mb-2">
          <Boxes className="w-4 h-4" />
          AGENT 4 BLUEPRINT REPOSITORY
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Actionable Project Blueprints
        </h2>
        <p className="text-xs text-[#9aa0a6] mt-1 max-w-2xl leading-relaxed">
          Autonomous project ideas synthesized directly from recent AI discoveries. Each blueprint includes technical architecture, feasibility ratings, and recommended modern stacks.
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
            placeholder="Search build blueprints by project name, tech stack, or keyword..."
            className="w-full bg-[#1e1f20] border border-[#3c4043]/60 rounded-full pl-10 pr-4 py-2 text-xs text-[#e3e3e3] placeholder-[#9aa0a6] focus:outline-none focus:border-[#fdd663]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={feasibility}
            onChange={(e) => setFeasibility(e.target.value)}
            className="bg-[#1e1f20] border border-[#3c4043]/60 rounded-full px-4 py-2 text-xs text-[#c4c7c5] focus:outline-none focus:border-[#fdd663]"
          >
            <option value="">All Feasibilities</option>
            <option value="High">High Feasibility</option>
            <option value="Medium">Medium Feasibility</option>
            <option value="Research">Research Grade</option>
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="bg-[#1e1f20] border border-[#3c4043]/60 rounded-full px-4 py-2 text-xs text-[#c4c7c5] focus:outline-none focus:border-[#fdd663]"
          >
            <option value="">All Difficulties</option>
            <option value="Beginner-friendly">Beginner-friendly</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {/* Blueprints Grid */}
      {loading ? (
        <div className="text-center py-20">
          <p className="text-xs text-[#9aa0a6]">Loading project blueprints...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 p-8 rounded-2xl border border-dashed border-[#3c4043]/50">
          <p className="text-sm text-[#9aa0a6]">No project blueprints found matching your filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between p-5 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/50 hover:border-[#fdd663]/50 transition-all shadow-sm"
            >
              <div>
                {/* Meta Header */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#fdd663]/15 text-[#fdd663] border border-[#fdd663]/30">
                      {item.feasibility} Feasibility
                    </span>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#131314] text-[#c4c7c5] border border-[#3c4043]/50">
                      {item.difficulty}
                    </span>
                    <span className="text-[10px] text-[#9aa0a6] px-2.5 py-0.5 rounded-full bg-[#282a2c]">
                      {item.category}
                    </span>
                  </div>

                  <button
                    onClick={() => copyBlueprint(item, idx)}
                    className="p-1.5 rounded-full hover:bg-[#282a2c] text-[#9aa0a6] hover:text-white transition-colors"
                    title="Copy full markdown blueprint"
                  >
                    {copiedId === `build-${idx}` ? (
                      <Check className="w-3.5 h-3.5 text-[#81c995]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Title & Tagline */}
                <h3 className="text-base font-bold text-white tracking-tight">
                  {item.project_name}
                </h3>
                <p className="text-xs font-medium text-[#fdd663]/90 mt-0.5 mb-2.5">
                  {item.tagline}
                </p>

                {/* Description */}
                <p className="text-xs text-[#c4c7c5] leading-relaxed mb-3">
                  {item.description}
                </p>

                {/* Architecture Sketch */}
                {item.architecture_overview && (
                  <div className="p-3 rounded-xl bg-[#131314] border border-[#3c4043]/40 font-mono text-xs text-[#8ab4f8] mb-3">
                    <span className="text-[#9aa0a6] text-[10px] block mb-0.5">Architecture Overview:</span>
                    {item.architecture_overview}
                  </div>
                )}

                {/* Why valuable */}
                {item.why_valuable && (
                  <p className="text-xs text-[#9aa0a6] mb-3">
                    <span className="font-semibold text-[#e3e3e3]">Why Valuable: </span>
                    {item.why_valuable}
                  </p>
                )}

                {/* Recommended Stack */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {item.technical_stack.map((t, sIdx) => (
                    <span
                      key={sIdx}
                      className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#131314] text-[#c4c7c5] border border-[#3c4043]/40"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Parent Link */}
              <div className="pt-3 border-t border-[#3c4043]/30 mt-4 flex items-center justify-between text-xs">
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
