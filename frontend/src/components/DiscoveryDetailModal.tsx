'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  Bookmark,
  Sparkles,
  Cpu,
  Layers,
  AlertTriangle,
  Lightbulb,
  Boxes,
  GitPullRequest,
  CheckCircle2,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { DiscoveryDetail } from '../types';
import { fetchDiscoveryDetail, analyzeDiscovery, toggleSaveDiscovery } from '../lib/api';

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
  const [analyzing, setAnalyzing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'synthesis' | 'build' | 'opensource'>('synthesis');

  useEffect(() => {
    if (discoveryId) {
      loadDetail(discoveryId);
    }
  }, [discoveryId]);

  const loadDetail = async (id: number) => {
    setLoading(true);
    try {
      const data = await fetchDiscoveryDetail(id);
      setDetail(data);
    } catch (err) {
      console.error('Failed to load detail', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReanalyze = async () => {
    if (!detail) return;
    setAnalyzing(true);
    try {
      await analyzeDiscovery(detail.id);
      await loadDetail(detail.id);
      onDiscoveryUpdated();
    } catch (err) {
      console.error('Analysis failed', err);
    } finally {
      setAnalyzing(false);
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

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!discoveryId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-[#1e1f20] border border-[#3c4043]/60 rounded-3xl shadow-2xl my-8 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Google Dialog Header */}
        <div className="flex items-start justify-between p-6 border-b border-[#3c4043]/40 bg-[#131314]">
          <div className="space-y-2 pr-6">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium px-3 py-0.5 rounded-full bg-[#282a2c] text-[#e3e3e3] border border-[#3c4043]/50">
                {detail?.source.toUpperCase()}
              </span>
              <span className="text-xs font-medium px-3 py-0.5 rounded-full bg-[#131314] text-[#c4c7c5] border border-[#3c4043]/40">
                {detail?.category}
              </span>
              <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-[#004a77]/30 text-[#8ab4f8] border border-[#8ab4f8]/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Novelty {detail?.novelty_score.toFixed(1)} / 10
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug">
              {detail?.title}
            </h2>

            <div className="flex items-center gap-3 text-xs text-[#9aa0a6] flex-wrap">
              <span>{detail?.author}</span>
              <span>•</span>
              <span>{detail ? new Date(detail.publication_date).toLocaleDateString() : ''}</span>
              {detail?.url && (
                <a
                  href={detail.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#8ab4f8] hover:underline inline-flex items-center gap-1 transition-colors"
                >
                  <span>Verified Source</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleToggleSave}
              className={`p-2 rounded-full border transition-colors ${
                detail?.is_saved
                  ? 'bg-[#fdd663]/20 border-[#fdd663]/40 text-[#fdd663]'
                  : 'bg-[#282a2c] border-[#3c4043]/50 text-[#9aa0a6] hover:text-white'
              }`}
              title="Save to library"
            >
              <Bookmark className={`w-4 h-4 ${detail?.is_saved ? 'fill-[#fdd663]' : ''}`} />
            </button>
            <button
              onClick={handleReanalyze}
              disabled={analyzing}
              className="p-2 rounded-full bg-[#282a2c] hover:bg-[#3c4043] border border-[#3c4043]/50 text-[#c4c7c5] hover:text-white transition-colors"
              title="Re-run 5-Agent Pipeline"
            >
              <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin text-[#8ab4f8]' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-[#282a2c] hover:bg-[#3c4043] border border-[#3c4043]/50 text-[#9aa0a6] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Google Material Tabs */}
        <div className="flex items-center gap-2 px-6 py-2.5 border-b border-[#3c4043]/30 bg-[#131314]">
          <button
            onClick={() => setActiveTab('synthesis')}
            className={`py-1.5 px-4 rounded-full text-xs font-medium transition-all flex items-center gap-2 ${
              activeTab === 'synthesis'
                ? 'bg-[#004a77] text-[#c2e7ff] font-semibold border border-[#7fcfff]/30'
                : 'text-[#c4c7c5] hover:bg-[#1e1f20]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Agent 2 & 3: Understanding & Critical Analysis
          </button>
          <button
            onClick={() => setActiveTab('build')}
            className={`py-1.5 px-4 rounded-full text-xs font-medium transition-all flex items-center gap-2 ${
              activeTab === 'build'
                ? 'bg-[#004a77] text-[#c2e7ff] font-semibold border border-[#7fcfff]/30'
                : 'text-[#c4c7c5] hover:bg-[#1e1f20]'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            Agent 4: Build Blueprints ({detail?.build_opportunities?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('opensource')}
            className={`py-1.5 px-4 rounded-full text-xs font-medium transition-all flex items-center gap-2 ${
              activeTab === 'opensource'
                ? 'bg-[#004a77] text-[#c2e7ff] font-semibold border border-[#7fcfff]/30'
                : 'text-[#c4c7c5] hover:bg-[#1e1f20]'
            }`}
          >
            <GitPullRequest className="w-3.5 h-3.5" />
            Agent 5: Open Source Opportunities ({detail?.open_source_opportunities?.length || 0})
          </button>
        </div>

        {/* Dialog Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <RefreshCw className="w-8 h-8 text-[#8ab4f8] animate-spin" />
              <p className="text-xs text-[#9aa0a6]">Generating Google AI multi-agent synthesis...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: SYNTHESIS */}
              {activeTab === 'synthesis' && (
                <div className="space-y-6">
                  {/* Problem Solved */}
                  <div className="p-5 rounded-2xl bg-[#004a77]/15 border border-[#8ab4f8]/30">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#8ab4f8] mb-2">
                      <Cpu className="w-4 h-4" />
                      PROBLEM SOLVED (AGENT 2)
                    </div>
                    <p className="text-[#c2e7ff] text-sm leading-relaxed">
                      {detail?.understanding?.problem_solved || 'Addresses key computational and algorithmic workflow challenges.'}
                    </p>
                  </div>

                  {/* Core Mechanism */}
                  <div className="p-5 rounded-2xl bg-[#131314] border border-[#3c4043]/40">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#81c995] mb-2">
                      <Sparkles className="w-4 h-4" />
                      HOW IT WORKS & CORE MECHANISMS
                    </div>
                    <p className="text-[#e3e3e3] text-sm leading-relaxed">
                      {detail?.understanding?.simple_explanation || detail?.raw_content}
                    </p>
                  </div>

                  {/* Tech Stack & Target Users */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-[#131314] border border-[#3c4043]/40">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#9aa0a6] mb-3">
                        <Layers className="w-4 h-4" />
                        UNDERLYING TECHNOLOGIES & METHODS
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {detail?.understanding?.technology_stack.map((t, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-mono px-3 py-1 rounded-full bg-[#1e1f20] text-[#e3e3e3] border border-[#3c4043]/50"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#131314] border border-[#3c4043]/40">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#9aa0a6] mb-3">
                        <CheckCircle2 className="w-4 h-4" />
                        TARGET USERS & AUDIENCE
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {detail?.understanding?.target_users.map((u, idx) => (
                          <span
                            key={idx}
                            className="text-xs px-3 py-1 rounded-full bg-[#1e1f20] text-[#c4c7c5] border border-[#3c4043]/50"
                          >
                            {u}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Critical Analysis: Limitations */}
                  <div className="p-5 rounded-2xl bg-[#f28b82]/10 border border-[#f28b82]/20 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#f28b82]">
                      <AlertTriangle className="w-4 h-4" />
                      CRITICAL ANALYSIS & BOTTLENECKS (AGENT 3)
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-xs font-medium text-[#e3e3e3] mb-2 font-mono">Known Limitations</h4>
                        <ul className="space-y-1.5 text-xs text-[#c4c7c5] list-disc list-inside">
                          {detail?.critical_analysis?.limitations.map((l, idx) => (
                            <li key={idx} className="leading-relaxed">{l}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-medium text-[#e3e3e3] mb-2 font-mono">Missing Features & Open Gaps</h4>
                        <ul className="space-y-1.5 text-xs text-[#c4c7c5] list-disc list-inside">
                          {detail?.critical_analysis?.missing_features.map((m, idx) => (
                            <li key={idx} className="leading-relaxed">{m}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Improvement Vectors */}
                  <div className="p-5 rounded-2xl bg-[#fdd663]/10 border border-[#fdd663]/20">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#fdd663] mb-2">
                      <Lightbulb className="w-4 h-4" />
                      POTENTIAL IMPROVEMENT VECTORS (AGENT 3)
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#e3e3e3] list-disc list-inside">
                      {detail?.critical_analysis?.improvement_opportunities.map((o, idx) => (
                        <li key={idx} className="leading-relaxed">{o}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* TAB 2: AGENT 4 BUILD BLUEPRINTS */}
              {activeTab === 'build' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#fdd663]/10 border border-[#fdd663]/20 text-xs text-[#fdd663]">
                    <span className="font-semibold">Agent 4 Strategic Output: </span>
                    Practical, technically grounded blueprints engineered from this breakthrough. Not generic AI ideas.
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {detail?.build_opportunities.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-[#131314] border border-[#3c4043]/50 hover:border-[#fdd663]/40 transition-all space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-bold text-white tracking-tight">
                                {item.project_name}
                              </h3>
                              <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#fdd663]/20 text-[#fdd663] border border-[#fdd663]/30">
                                {item.feasibility} Feasibility
                              </span>
                              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#1e1f20] text-[#c4c7c5] border border-[#3c4043]/50">
                                {item.difficulty}
                              </span>
                            </div>
                            <p className="text-xs text-[#fdd663]/90 font-medium mt-1">
                              {item.tagline}
                            </p>
                          </div>

                          <button
                            onClick={() => copyToClipboard(
                              `${item.project_name}\n${item.tagline}\n\nDescription: ${item.description}\nArchitecture: ${item.architecture_overview}\nTech Stack: ${item.technical_stack.join(', ')}`,
                              `build-${idx}`
                            )}
                            className="p-2 rounded-full bg-[#1e1f20] hover:bg-[#282a2c] text-[#9aa0a6] hover:text-white transition-colors"
                            title="Copy project blueprint"
                          >
                            {copiedId === `build-${idx}` ? (
                              <Check className="w-3.5 h-3.5 text-[#81c995]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        <p className="text-xs text-[#c4c7c5] leading-relaxed">
                          {item.description}
                        </p>

                        {item.architecture_overview && (
                          <div className="p-3 rounded-xl bg-[#1e1f20] border border-[#3c4043]/40 font-mono text-xs text-[#8ab4f8]">
                            <span className="text-[#9aa0a6] text-[10px] block mb-1">Architecture Sketch:</span>
                            {item.architecture_overview}
                          </div>
                        )}

                        {item.why_valuable && (
                          <div className="text-xs text-[#9aa0a6]">
                            <span className="font-semibold text-[#e3e3e3]">Why Valuable: </span>
                            {item.why_valuable}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-[#3c4043]/30">
                          <span className="text-[11px] text-[#9aa0a6] mr-1">Recommended Stack:</span>
                          {item.technical_stack.map((t, sIdx) => (
                            <span
                              key={sIdx}
                              className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#1e1f20] text-[#c4c7c5] border border-[#3c4043]/40"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: AGENT 5 OPEN SOURCE */}
              {activeTab === 'opensource' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#004a77]/15 border border-[#8ab4f8]/30 text-xs text-[#c2e7ff]">
                    <span className="font-semibold">Agent 5 Contribution Blueprints: </span>
                    Actionable Pull Request and feature opportunities ready for open-source development.
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {detail?.open_source_opportunities.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-[#131314] border border-[#3c4043]/50 hover:border-[#8ab4f8]/40 transition-all space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-semibold text-[#8ab4f8] bg-[#004a77]/30 px-3 py-0.5 rounded-full border border-[#8ab4f8]/30">
                                {item.contribution_type}
                              </span>
                              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#1e1f20] text-[#c4c7c5] border border-[#3c4043]/50">
                                {item.difficulty}
                              </span>
                            </div>
                            <h4 className="text-sm font-semibold text-white mt-1.5">
                              {item.proposed_feature}
                            </h4>
                          </div>

                          {item.repo_url && (
                            <a
                              href={item.repo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-full bg-[#1e1f20] hover:bg-[#282a2c] text-[#e3e3e3] hover:text-white transition-colors inline-flex items-center gap-1 text-xs border border-[#3c4043]/40"
                            >
                              <span>View Repo</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        {item.implementation_steps && item.implementation_steps.length > 0 && (
                          <div className="space-y-1.5 pt-2">
                            <span className="text-[11px] text-[#9aa0a6] block mb-1">Implementation Checklist:</span>
                            <div className="space-y-1">
                              {item.implementation_steps.map((step, sIdx) => (
                                <div key={sIdx} className="flex items-start gap-2 text-xs text-[#c4c7c5]">
                                  <span className="text-[#8ab4f8] font-mono mt-0.5">[{sIdx + 1}]</span>
                                  <span>{step}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
