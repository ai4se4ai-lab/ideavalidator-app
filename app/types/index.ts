// Content types for the dashboard
export interface ContentItem {
  id: string;
  type: 'reddit' | 'newsletter';
  title: string;
  content: string;
  source: string;
  url?: string;
  timestamp: string;
  author?: string;
  subreddit?: string;
  upvotes?: number;
}

export interface SavedItem extends ContentItem {
  savedAt: string;
  hooks?: string[];
}

// N8N webhook response types
export interface N8NResponse {
  success: boolean;
  data: {
    reddit: ContentItem[];
    newsletter: ContentItem[];
  };
  error?: string;
}

// Stats for the dashboard
export interface DashboardStats {
  total: number;
  reddit: number;
  newsletter: number;
  saved: number;
}

// Storage interface (ready for Supabase swap)
export interface StorageProvider {
  saveItem: (item: ContentItem) => Promise<SavedItem>;
  getSavedItems: () => Promise<SavedItem[]>;
  removeItem: (id: string) => Promise<void>;
  updateItemHooks: (id: string, hooks: string[]) => Promise<SavedItem | null>;
  clearAll: () => Promise<void>;
}

