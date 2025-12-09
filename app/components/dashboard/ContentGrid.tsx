'use client';

import { ContentItem } from '@/types';
import ContentCard from './ContentCard';
import { FileX } from 'lucide-react';

interface ContentGridProps {
  items: ContentItem[];
  onSave: (item: ContentItem) => void;
  isItemSaved: (id: string) => boolean;
  isLoading?: boolean;
  filter?: 'all' | 'reddit' | 'newsletter';
}

export default function ContentGrid({
  items,
  onSave,
  isItemSaved,
  isLoading,
  filter = 'all',
}: ContentGridProps) {
  const filteredItems = filter === 'all' 
    ? items 
    : items.filter(item => item.type === filter);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-20 h-6 bg-[var(--border-light)] rounded-full animate-pulse-gentle" />
            </div>
            <div className="w-full h-6 bg-[var(--border-light)] rounded mb-2 animate-pulse-gentle" />
            <div className="w-3/4 h-6 bg-[var(--border-light)] rounded mb-4 animate-pulse-gentle" />
            <div className="space-y-2">
              <div className="w-full h-4 bg-[var(--border-light)] rounded animate-pulse-gentle" />
              <div className="w-5/6 h-4 bg-[var(--border-light)] rounded animate-pulse-gentle" />
              <div className="w-4/6 h-4 bg-[var(--border-light)] rounded animate-pulse-gentle" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (filteredItems.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--bg-cream)] mb-4">
          <FileX className="w-8 h-8 text-[var(--text-muted)]" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
          No content yet
        </h3>
        <p className="text-[var(--text-secondary)] max-w-sm mx-auto">
          Click the &quot;Scrape Now&quot; button to fetch fresh content from Reddit and newsletters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 stagger-children">
      {filteredItems.map((item, index) => (
        <ContentCard
          key={`${item.id}-${index}`}
          item={item}
          onSave={onSave}
          isSaved={isItemSaved(item.id)}
        />
      ))}
    </div>
  );
}

