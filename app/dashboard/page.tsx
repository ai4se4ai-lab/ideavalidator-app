'use client';

import { useState, useMemo } from 'react';
import { RefreshCw, Filter, Sparkles } from 'lucide-react';
import Header from '@/components/layout/Header';
import StatsCards from '@/components/dashboard/StatsCards';
import ContentGrid from '@/components/dashboard/ContentGrid';
import { useSavedItemsContext } from '@/providers/SavedItemsProvider';
import { ContentItem, DashboardStats } from '@/types';
import { scrapeContent } from '@/lib/api';

type FilterType = 'all' | 'reddit' | 'newsletter';

export default function DashboardPage() {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [error, setError] = useState<string | null>(null);
  
  const { saveItem, isItemSaved, savedCount } = useSavedItemsContext();

  const stats: DashboardStats = useMemo(() => ({
    total: content.length,
    reddit: content.filter(item => item.type === 'reddit').length,
    newsletter: content.filter(item => item.type === 'newsletter').length,
    saved: savedCount,
  }), [content, savedCount]);

  const handleScrape = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await scrapeContent();
      
      if (result.success) {
        const allContent = [
          ...result.data.reddit,
          ...result.data.newsletter,
        ].sort((a, b) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setContent(allContent);
      } else {
        setError(result.error || 'Failed to fetch content');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (item: ContentItem) => {
    try {
      await saveItem(item);
    } catch (err) {
      console.error('Failed to save item:', err);
    }
  };

  const filterButtons: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'reddit', label: 'Reddit' },
    { value: 'newsletter', label: 'Newsletter' },
  ];

  return (
    <div className="min-h-screen">
      <Header 
        title="Dashboard" 
        subtitle="Discover and save engaging content from across the web"
      />
      
      <div className="px-8 pb-8 space-y-6">
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={handleScrape}
              disabled={isLoading}
              className="btn btn-primary gap-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Scraping...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Scrape Now
                </>
              )}
            </button>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--text-muted)]" />
            <div className="flex items-center bg-white rounded-xl p-1 border border-[var(--border-light)]">
              {filterButtons.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition-all
                    ${filter === value
                      ? 'bg-[var(--primary-950)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }
                  `}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="card p-4 border-l-4 border-[var(--status-error)] bg-red-50">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Stats Cards */}
        <StatsCards stats={stats} isLoading={isLoading} />

        {/* Content Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Latest Content
            </h2>
            <span className="text-sm text-[var(--text-muted)]">
              {content.length} items found
            </span>
          </div>
          
          <ContentGrid
            items={content}
            onSave={handleSave}
            isItemSaved={isItemSaved}
            isLoading={isLoading}
            filter={filter}
          />
        </div>
      </div>
    </div>
  );
}

