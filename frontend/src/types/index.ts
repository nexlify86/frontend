export interface DiscoverySummary {
  id: number;
  external_id: string;
  title: string;
  url: string;
  source: 'arxiv' | 'github' | 'hackernews' | 'reddit' | 'huggingface' | 'blogs' | 'custom';
  author: string;
  publication_date: string;
  collected_at: string;
  category: string;
  metrics: Record<string, unknown>;
  status: 'discovered' | 'analyzing' | 'analyzed' | 'failed';
  novelty_score: number;
  is_saved: boolean;
  problem_solved?: string | null;
  simple_explanation?: string | null;
  build_opportunities_count: number;
  opensource_opportunities_count: number;
}

export interface UnderstandingDTO {
  simple_explanation: string;
  technology_stack: string[];
  problem_solved: string;
  target_users: string[];
  practical_applications: string[];
}

export interface CriticalAnalysisDTO {
  limitations: string[];
  weaknesses: string[];
  missing_features: string[];
  unsolved_problems: string[];
  improvement_opportunities: string[];
}

export interface BuildOpportunityDTO {
  id?: number;
  project_name: string;
  tagline: string;
  description: string;
  technical_stack: string[];
  feasibility: 'High' | 'Medium' | 'Research';
  difficulty: 'Beginner-friendly' | 'Intermediate' | 'Advanced';
  architecture_overview: string;
  why_valuable: string;
  source_url?: string;
  source_excerpt?: string;
}

export interface OpenSourceOpportunityDTO {
  id?: number;
  repo_name: string;
  repo_url: string;
  contribution_type: string;
  proposed_feature: string;
  implementation_steps: string[];
  difficulty: 'Good First Issue' | 'Intermediate' | 'Advanced';
  source_url?: string;
  source_excerpt?: string;
}

export interface DiscoveryDetail {
  id: number;
  external_id: string;
  title: string;
  url: string;
  source: string;
  author: string;
  publication_date: string;
  collected_at: string;
  category: string;
  raw_content: string;
  metrics: Record<string, unknown>;
  status: string;
  novelty_score: number;
  is_saved: boolean;
  understanding?: UnderstandingDTO | null;
  critical_analysis?: CriticalAnalysisDTO | null;
  build_opportunities: BuildOpportunityDTO[];
  open_source_opportunities: OpenSourceOpportunityDTO[];
  user_notes?: string | null;
}

export interface DashboardStats {
  total_discoveries: number;
  discoveries_today: number;
  sources_checked_today: number;
  analyzed_count: number;
  build_ideas_count: number;
  opensource_ideas_count: number;
  saved_count: number;
  sources_breakdown: Record<string, number>;
  categories_breakdown: Record<string, number>;
  last_scan?: string | null;
}

export interface BuildOpportunityItem extends BuildOpportunityDTO {
  discovery_id: number;
  discovery_title: string;
  discovery_url: string;
  category: string;
}

export interface OpenSourceOpportunityItem extends OpenSourceOpportunityDTO {
  discovery_id: number;
  discovery_title: string;
  discovery_url: string;
  category: string;
}

export interface ProblemClusterItem {
  id: number;
  title: string;
  url: string;
  source: string;
  problem_solved: string;
  technology_stack: string[];
  limitations_sample: string[];
  build_ideas_sample: string[];
}

