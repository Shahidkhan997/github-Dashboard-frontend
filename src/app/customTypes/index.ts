export type ColumnType = 'text' | 'number' | 'date';

export interface ColumnDefinition {
  field: string;
  headerName: string;
  type: ColumnType;
}

export type CollectionName =
  | 'organizations'
  | 'repositories'
  | 'commits'
  | 'pullrequests'
  | 'issues'
  | 'users';

export interface Collection {
  name: CollectionName;
  label: string;
  columns: ColumnDefinition[];
}

export type Summary = Record<CollectionName, number>;

export interface Session {
  user: {
    login: string;
    name?: string | null;
    email?: string | null;
    avatar_url?: string;
    company?: string | null;
    location?: string | null;
  };
  isDemo: boolean;
  connectedAt: string;
  lastSyncAt: string | null;
}

export interface SignInOptions {
  github: boolean;
  demo: boolean;
}

export interface Repository {
  id: number;
  full_name: string;
  description?: string | null;
  language?: string | null;
  html_url?: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
}

export type Row = Record<string, unknown>;

export interface PageRequest {
  page: number;
  limit: number;
  search?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, unknown>;
  repositoryId?: number;
}

export interface Page {
  data: Row[];
  total: number;
  page: number;
  limit: number;
}

export interface SyncResult {
  counts: Summary;
  errors: string[];
  syncedAt: string;
}
