import {
  DiscoverySummary,
  DiscoveryDetail,
  DashboardStats,
  BuildOpportunityItem,
  OpenSourceOpportunityItem,
  ProblemClusterItem
} from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export async function fetchStats(): Promise<DashboardStats> {
  const params = new URLSearchParams();
  if (typeof window !== 'undefined') {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) params.set('tz', tz);
      params.set('tz_offset', String(new Date().getTimezoneOffset()));
    } catch {
      // Fallback to server UTC if Intl unavailable
    }
  }
  const qs = params.toString();
  const res = await fetch(`${API_BASE}/stats${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch dashboard stats');
  return res.json();
}

export async function fetchDiscoveries(params: {
  source?: string;
  category?: string;
  status?: string;
  search?: string;
  saved_only?: boolean;
  page?: number;
  limit?: number;
}): Promise<{ items: DiscoverySummary[]; total: number; page: number; total_pages: number }> {
  const query = new URLSearchParams();
  if (params.source) query.set('source', params.source);
  if (params.category) query.set('category', params.category);
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  if (params.saved_only) query.set('saved_only', 'true');
  if (params.page) query.set('page', params.page.toString());
  if (params.limit) query.set('limit', params.limit.toString());

  const res = await fetch(`${API_BASE}/discoveries?${query.toString()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch discoveries');
  return res.json();
}

export async function fetchDiscoveryDetail(id: number): Promise<DiscoveryDetail> {
  const res = await fetch(`${API_BASE}/discoveries/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch discovery ${id}`);
  return res.json();
}

export async function triggerScan(sources?: string[], maxItems?: number): Promise<{ message: string; status: string }> {
  const res = await fetch(`${API_BASE}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sources: sources || null,
      max_items: maxItems || 25,
      analyze_immediately: true
    })
  });
  if (!res.ok) throw new Error('Failed to trigger scan');
  return res.json();
}

export async function analyzeDiscovery(id: number): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/discoveries/${id}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!res.ok) throw new Error(`Failed to analyze discovery ${id}`);
  return res.json();
}

export async function analyzeCustomUrl(url: string, title?: string): Promise<{ message: string; id: number }> {
  const res = await fetch(`${API_BASE}/analyze-custom`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, title })
  });
  if (!res.ok) throw new Error('Failed to analyze custom URL');
  return res.json();
}

export async function toggleSaveDiscovery(id: number, notes?: string): Promise<{ is_saved: boolean }> {
  const res = await fetch(`${API_BASE}/discoveries/${id}/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notes: notes || '' })
  });
  if (!res.ok) throw new Error(`Failed to save discovery ${id}`);
  return res.json();
}

export async function fetchBuildOpportunities(filters?: {
  feasibility?: string;
  difficulty?: string;
  search?: string;
}): Promise<{ items: BuildOpportunityItem[]; total: number }> {
  const query = new URLSearchParams();
  if (filters?.feasibility) query.set('feasibility', filters.feasibility);
  if (filters?.difficulty) query.set('difficulty', filters.difficulty);
  if (filters?.search) query.set('search', filters.search);

  const res = await fetch(`${API_BASE}/projects?${query.toString()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch build opportunities');
  return res.json();
}

export async function fetchOpenSourceOpportunities(filters?: {
  difficulty?: string;
  contribution_type?: string;
  search?: string;
}): Promise<{ items: OpenSourceOpportunityItem[]; total: number }> {
  const query = new URLSearchParams();
  if (filters?.difficulty) query.set('difficulty', filters.difficulty);
  if (filters?.contribution_type) query.set('contribution_type', filters.contribution_type);
  if (filters?.search) query.set('search', filters.search);

  const res = await fetch(`${API_BASE}/opensource?${query.toString()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch open source opportunities');
  return res.json();
}

export async function fetchProblemExplorer(): Promise<{ clusters: Record<string, ProblemClusterItem[]> }> {
  const res = await fetch(`${API_BASE}/problems`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch problem clusters');
  return res.json();
}

