'use client';

import { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  MessageSquare,
  ArrowUp,
  Clock,
} from 'lucide-react';
import { ContentItem } from '@/types';

interface ContentCardProps {
  item: ContentItem;
  onSave: (item: ContentItem) => void;
  isSaved: boolean;
}

export default function ContentCard({ item, onSave, isSaved }: ContentCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(item);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    // Use fixed format to avoid hydration mismatches
    // Month names in English to avoid locale differences
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${month} ${day}, ${displayHours}:${displayMinutes} ${ampm}`;
  };

  const truncateContent = (content: string, maxLength: number = 200) => {
    if (content.length <= maxLength) return content;
    return content.slice(0, maxLength).trim() + '...';
  };

  return (
    <article
      className="card p-5 transition-all duration-300 hover:shadow-lg animate-fade-in"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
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
        
        <button
          onClick={handleSave}
          disabled={saving}
          className={`
            p-2 rounded-xl transition-all duration-200
            ${isSaved 
              ? 'bg-[var(--primary-100)] text-[var(--primary-700)]' 
              : 'bg-[var(--bg-cream)] text-[var(--text-muted)] hover:bg-[var(--primary-100)] hover:text-[var(--primary-700)]'
            }
            ${saving ? 'animate-pulse-gentle' : ''}
          `}
          title={isSaved ? 'Saved!' : 'Save item'}
        >
          {isSaved ? (
            <BookmarkCheck className="w-4 h-4" />
          ) : (
            <Bookmark className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2 leading-snug">
        {item.title}
      </h3>

      {/* Content Preview */}
      <p className="text-sm text-[var(--text-secondary)] mb-4 leading-relaxed">
        {truncateContent(item.content)}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-[var(--border-light)]">
        <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDate(item.timestamp)}
          </span>
          
          {item.type === 'reddit' && item.upvotes !== undefined && (
            <span className="flex items-center gap-1 text-[var(--badge-reddit)]">
              <ArrowUp className="w-3 h-3" />
              {item.upvotes.toLocaleString()}
            </span>
          )}

          {item.author && (
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              {item.author}
            </span>
          )}
        </div>

        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              flex items-center gap-1 text-xs font-medium
              text-[var(--text-secondary)] hover:text-[var(--primary-700)]
              transition-all duration-200
              ${isHovered ? 'opacity-100' : 'opacity-0'}
            `}
          >
            View Source
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </article>
  );
}

