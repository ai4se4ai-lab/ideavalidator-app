'use client';

import { useState } from 'react';
import {
  Trash2,
  ExternalLink,
  Sparkles,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SavedItem } from '@/types';
import HooksGenerator from './HooksGenerator';

interface SavedListProps {
  items: SavedItem[];
  onRemove: (id: string) => void;
  onUpdateHooks: (id: string, hooks: string[]) => void;
}

export default function SavedList({ items, onRemove, onUpdateHooks }: SavedListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (items.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--bg-cream)] mb-4">
          <Sparkles className="w-8 h-8 text-[var(--text-muted)]" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
          No saved items yet
        </h3>
        <p className="text-[var(--text-secondary)] max-w-sm mx-auto">
          Save content from the Dashboard to start generating engaging social media hooks.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const isExpanded = expandedId === item.id;
        const isGenerating = generatingId === item.id;

        return (
          <div key={item.id} className="card overflow-hidden animate-fade-in">
            {/* Main Content */}
            <div className="p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`
                      badge
                      ${item.type === 'reddit' ? 'badge-reddit' : 'badge-newsletter'}
                    `}
                  >
                    {item.type === 'reddit' ? '📱 Reddit' : '📧 Newsletter'}
                  </span>
                  {item.subreddit && (
                    <span className="text-xs text-[var(--text-muted)]">
                      r/{item.subreddit}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-cream)] transition-colors"
                      title="View source"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    onClick={() => onRemove(item.id)}
                    className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-error)] hover:bg-red-50 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                {item.title}
              </h3>

              <p className="text-sm text-[var(--text-secondary)] mb-4 line-clamp-3">
                {item.content}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Saved {formatDate(item.savedAt)}
                  </span>
                  {item.hooks && item.hooks.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--primary-100)] text-[var(--primary-700)] font-medium">
                      {item.hooks.length} hooks generated
                    </span>
                  )}
                </div>

                <button
                  onClick={() => toggleExpand(item.id)}
                  className="flex items-center gap-2 text-sm font-medium text-[var(--primary-700)] hover:text-[var(--primary-900)] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  {isExpanded ? 'Hide Hooks' : 'Generate Hooks'}
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Expanded Hooks Section */}
            {isExpanded && (
              <div className="border-t border-[var(--border-light)] bg-[var(--bg-cream)]/50">
                <HooksGenerator
                  item={item}
                  onHooksGenerated={(hooks) => onUpdateHooks(item.id, hooks)}
                  isGenerating={isGenerating}
                  setIsGenerating={(val) => setGeneratingId(val ? item.id : null)}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

