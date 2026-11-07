'use client';

import React, { useState, useEffect } from 'react';
import {
  Compass,
  Cpu,
  Layers,
  AlertTriangle,
  Boxes,
  ArrowRight,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { ProblemClusterItem } from '../types';
import { fetchProblemExplorer } from '../lib/api';

interface ProblemExplorerViewProps {
  onSelectDiscovery: (discoveryId: number) => void;
}

export const ProblemExplorerView: React.FC<ProblemExplorerViewProps> = ({
  onSelectDiscovery
}) => {
  const [clusters, setClusters] = useState<Record<string, ProblemClusterItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedCluster, setSelectedCluster] = useState<string>('All');

  useEffect(() => {
    loadProblemClusters();
  }, []);

  const loadProblemClusters = async () => {
    setLoading(true);
    try {
      const data = await fetchProblemExplorer();
      setClusters(data.clusters);
    } catch (err) {
      console.error('Failed to load problem explorer', err);
    } finally {
      setLoading(false);
    }
  };

  const domainCategories = Object.keys(clusters);
  const filteredDomains = selectedCluster === 'All'
    ? domainCategories
    : domainCategories.filter((c) => c === selectedCluster);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#8ab4f8]/15 via-[#1e1f20] to-[#1e1f20] border border-[#8ab4f8]/30">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#8ab4f8] mb-2">
          <Compass className="w-4 h-4" />
          PROBLEM-FIRST RESEARCH INTELLIGENCE
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Real-World Problems Being Solved
        </h2>
        <p className="text-xs text-[#9aa0a6] mt-1 max-w-2xl leading-relaxed">
          Explore the exact friction points and engineering bottlenecks that new research papers and open-source models are tackling across different domains.
        </p>
      </div>

      {/* Domain Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCluster('All')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
            selectedCluster === 'All'
              ? 'bg-[#e3e3e3] text-[#131314] font-semibold'
              : 'text-[#c4c7c5] hover:text-white bg-[#1e1f20] border border-[#3c4043]/40'
          }`}
        >
          All Domains ({Object.values(clusters).reduce((acc, curr) => acc + curr.length, 0)})
        </button>
        {domainCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCluster(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCluster === cat
                ? 'bg-[#e3e3e3] text-[#131314] font-semibold'
                : 'text-[#c4c7c5] hover:text-white bg-[#1e1f20] border border-[#3c4043]/40'
            }`}
          >
            {cat} ({clusters[cat].length})
          </button>
        ))}
      </div>

      {/* Clusters List */}
      {loading ? (
        <div className="text-center py-20">
          <p className="text-xs text-[#9aa0a6]">Synthesizing problem clusters...</p>
        </div>
      ) : filteredDomains.length === 0 ? (
        <div className="text-center py-20 p-8 rounded-2xl border border-dashed border-[#3c4043]/50">
          <p className="text-sm text-[#9aa0a6]">No problem analyses recorded yet. Run a live scan to populate.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredDomains.map((domain) => {
            const items = clusters[domain] || [];
            if (items.length === 0) return null;

            return (
              <div key={domain} className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#3c4043]/30 pb-2">
                  <h3 className="text-sm font-bold text-[#e3e3e3] tracking-wide flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8ab4f8]"></span>
                    {domain}
                  </h3>
                  <span className="text-xs text-[#9aa0a6]">{items.length} Discoveries</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 rounded-2xl bg-[#1e1f20] border border-[#3c4043]/50 hover:border-[#8ab4f8]/40 transition-all space-y-3 flex flex-col justify-between"
                    >
                      <div>
                        {/* Title & Source */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#131314] text-[#c4c7c5] border border-[#3c4043]/40">
                            {item.source.toUpperCase()}
                          </span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#9aa0a6] hover:text-[#8ab4f8]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>

                        <h4
                          onClick={() => onSelectDiscovery(item.id)}
                          className="text-sm font-semibold text-white hover:text-[#8ab4f8] cursor-pointer line-clamp-2 transition-colors mb-2.5"
                        >
                          {item.title}
                        </h4>

                        {/* Problem Box */}
                        <div className="p-3.5 rounded-xl bg-[#004a77]/15 border border-[#8ab4f8]/20 text-xs mb-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8ab4f8] mb-1">
                            <Cpu className="w-3.5 h-3.5" /> PROBLEM ADDRESSED
                          </div>
                          <p className="text-[#c2e7ff] leading-relaxed">
                            {item.problem_solved}
                          </p>
                        </div>

                        {/* Tech Stack */}
                        {item.technology_stack && item.technology_stack.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap mb-3">
                            {item.technology_stack.slice(0, 4).map((t, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#131314] text-[#c4c7c5] border border-[#3c4043]/40"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Limitations Sample */}
                        {item.limitations_sample && item.limitations_sample.length > 0 && (
                          <div className="text-xs text-[#9aa0a6] space-y-1 pt-2 border-t border-[#3c4043]/30">
                            <span className="text-[11px] text-[#f28b82] flex items-center gap-1 font-medium">
                              <AlertTriangle className="w-3 h-3" /> Unsolved Challenge:
                            </span>
                            <p className="line-clamp-2 text-[#c4c7c5] italic">
                              "{item.limitations_sample[0]}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Bottom Link */}
                      <div className="pt-3 border-t border-[#3c4043]/30 flex items-center justify-between text-xs">
                        {item.build_ideas_sample && item.build_ideas_sample.length > 0 && (
                          <span className="text-[11px] text-[#fdd663] flex items-center gap-1 font-medium">
                            <Boxes className="w-3 h-3" /> Idea: {item.build_ideas_sample[0]}
                          </span>
                        )}

                        <button
                          onClick={() => onSelectDiscovery(item.id)}
                          className="ml-auto inline-flex items-center gap-1 text-[#8ab4f8] hover:underline text-[11px] font-medium"
                        >
                          <span>Full Research</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
