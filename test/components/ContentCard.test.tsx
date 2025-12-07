import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ContentCard from '@/components/dashboard/ContentCard';
import { ContentItem } from '@/types';

describe('ContentCard', () => {
  const mockRedditItem: ContentItem = {
    id: 'reddit-1',
    type: 'reddit',
    title: 'Test Reddit Post Title',
    content: 'This is the content of the Reddit post. It contains some interesting information that users might want to save.',
    source: 'Reddit',
    timestamp: '2024-01-15T10:30:00Z',
    subreddit: 'programming',
    author: 'testuser',
    upvotes: 542,
    url: 'https://reddit.com/r/programming/test',
  };

  const mockNewsletterItem: ContentItem = {
    id: 'newsletter-1',
    type: 'newsletter',
    title: 'Test Newsletter Article',
    content: 'This is newsletter content with valuable insights about the industry.',
    source: 'Tech Weekly',
    timestamp: '2024-01-14T08:00:00Z',
    author: 'Newsletter Author',
  };

  it('should render reddit item correctly', () => {
    const onSave = vi.fn();
    render(<ContentCard item={mockRedditItem} onSave={onSave} isSaved={false} />);

    expect(screen.getByText('Test Reddit Post Title')).toBeInTheDocument();
    expect(screen.getByText(/This is the content of the Reddit post/)).toBeInTheDocument();
    expect(screen.getByText('📱 Reddit')).toBeInTheDocument();
    expect(screen.getByText('r/programming')).toBeInTheDocument();
    expect(screen.getByText('testuser')).toBeInTheDocument();
  });

  it('should render newsletter item correctly', () => {
    const onSave = vi.fn();
    render(<ContentCard item={mockNewsletterItem} onSave={onSave} isSaved={false} />);

    expect(screen.getByText('Test Newsletter Article')).toBeInTheDocument();
    expect(screen.getByText('📧 Newsletter')).toBeInTheDocument();
    expect(screen.getByText('Newsletter Author')).toBeInTheDocument();
  });

  it('should call onSave when save button is clicked', async () => {
    const onSave = vi.fn();
    render(<ContentCard item={mockRedditItem} onSave={onSave} isSaved={false} />);

    const saveButton = screen.getByTitle('Save item');
    fireEvent.click(saveButton);

    expect(onSave).toHaveBeenCalledWith(mockRedditItem);
  });

  it('should show saved state when isSaved is true', () => {
    const onSave = vi.fn();
    render(<ContentCard item={mockRedditItem} onSave={onSave} isSaved={true} />);

    expect(screen.getByTitle('Saved!')).toBeInTheDocument();
  });

  it('should display upvotes for reddit items', () => {
    const onSave = vi.fn();
    render(<ContentCard item={mockRedditItem} onSave={onSave} isSaved={false} />);

    expect(screen.getByText('542')).toBeInTheDocument();
  });

  it('should truncate long content', () => {
    const longContentItem: ContentItem = {
      ...mockRedditItem,
      content: 'A'.repeat(300), // Content longer than 200 chars
    };
    const onSave = vi.fn();
    render(<ContentCard item={longContentItem} onSave={onSave} isSaved={false} />);

    const content = screen.getByText(/^A+\.\.\.$/);
    expect(content).toBeInTheDocument();
  });

  it('should render external link when URL is provided', () => {
    const onSave = vi.fn();
    render(<ContentCard item={mockRedditItem} onSave={onSave} isSaved={false} />);

    const link = screen.getByText('View Source');
    expect(link).toHaveAttribute('href', mockRedditItem.url);
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('should format date correctly', () => {
    const onSave = vi.fn();
    render(<ContentCard item={mockRedditItem} onSave={onSave} isSaved={false} />);

    // The date should be formatted as "Jan 15" or similar
    expect(screen.getByText(/Jan 15/)).toBeInTheDocument();
  });
});

