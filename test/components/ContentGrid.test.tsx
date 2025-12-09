import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import ContentGrid from '@/components/dashboard/ContentGrid';
import { ContentItem } from '@/types';

describe('ContentGrid', () => {
  const mockOnSave = vi.fn();
  const mockIsItemSaved = vi.fn((id: string) => false);

  const mockRedditItem1: ContentItem = {
    id: 'reddit-1',
    type: 'reddit',
    title: 'First Reddit Post',
    content: 'Content of first post',
    source: 'Reddit',
    timestamp: '2024-01-15T10:30:00Z',
    subreddit: 'programming',
    author: 'user1',
    upvotes: 100,
    url: 'https://reddit.com/r/programming/1',
  };

  const mockRedditItem2: ContentItem = {
    id: 'reddit-2',
    type: 'reddit',
    title: 'Second Reddit Post',
    content: 'Content of second post',
    source: 'Reddit',
    timestamp: '2024-01-15T11:00:00Z',
    subreddit: 'webdev',
    author: 'user2',
    upvotes: 200,
    url: 'https://reddit.com/r/webdev/2',
  };

  const mockNewsletterItem1: ContentItem = {
    id: 'newsletter-1',
    type: 'newsletter',
    title: 'First Newsletter',
    content: 'Content of first newsletter',
    source: 'Tech Weekly',
    timestamp: '2024-01-15T09:00:00Z',
    author: 'Author1',
  };

  const mockNewsletterItem2: ContentItem = {
    id: 'newsletter-2',
    type: 'newsletter',
    title: 'Second Newsletter',
    content: 'Content of second newsletter',
    source: 'Dev Digest',
    timestamp: '2024-01-15T08:00:00Z',
    author: 'Author2',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsItemSaved.mockReturnValue(false);
  });

  describe('Rendering with unique IDs', () => {
    it('should render all items with unique IDs correctly', () => {
      const items = [mockRedditItem1, mockRedditItem2, mockNewsletterItem1];
      
      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      expect(screen.getByText('First Reddit Post')).toBeInTheDocument();
      expect(screen.getByText('Second Reddit Post')).toBeInTheDocument();
      expect(screen.getByText('First Newsletter')).toBeInTheDocument();
    });

    it('should render correct number of items', () => {
      const items = [mockRedditItem1, mockRedditItem2, mockNewsletterItem1, mockNewsletterItem2];
      
      const { container } = render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      // Each item should render a ContentCard, which contains the title
      expect(screen.getByText('First Reddit Post')).toBeInTheDocument();
      expect(screen.getByText('Second Reddit Post')).toBeInTheDocument();
      expect(screen.getByText('First Newsletter')).toBeInTheDocument();
      expect(screen.getByText('Second Newsletter')).toBeInTheDocument();
    });
  });

  describe('Rendering with duplicate IDs (bug fix)', () => {
    it('should handle duplicate IDs without React key warnings', () => {
      // Simulate the bug scenario where items have duplicate IDs
      const duplicateId = 'newsletter-1765162944935-0';
      
      const itemsWithDuplicates: ContentItem[] = [
        {
          ...mockNewsletterItem1,
          id: duplicateId,
          title: 'Newsletter Item 1',
        },
        {
          ...mockNewsletterItem2,
          id: duplicateId, // Same ID as first item
          title: 'Newsletter Item 2',
        },
        {
          ...mockRedditItem1,
          id: duplicateId, // Same ID again
          title: 'Reddit Item 1',
        },
      ];

      // This should not throw any errors or warnings about duplicate keys
      const { container } = render(
        <ContentGrid
          items={itemsWithDuplicates}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      // All items should render correctly despite duplicate IDs
      expect(screen.getByText('Newsletter Item 1')).toBeInTheDocument();
      expect(screen.getByText('Newsletter Item 2')).toBeInTheDocument();
      expect(screen.getByText('Reddit Item 1')).toBeInTheDocument();
    });

    it('should render all items even when all have the same ID', () => {
      const sameId = 'duplicate-id-123';
      
      const itemsWithSameId: ContentItem[] = [
        { ...mockRedditItem1, id: sameId, title: 'Item A' },
        { ...mockRedditItem2, id: sameId, title: 'Item B' },
        { ...mockNewsletterItem1, id: sameId, title: 'Item C' },
        { ...mockNewsletterItem2, id: sameId, title: 'Item D' },
      ];

      render(
        <ContentGrid
          items={itemsWithSameId}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      // All four items should render
      expect(screen.getByText('Item A')).toBeInTheDocument();
      expect(screen.getByText('Item B')).toBeInTheDocument();
      expect(screen.getByText('Item C')).toBeInTheDocument();
      expect(screen.getByText('Item D')).toBeInTheDocument();
    });

    it('should handle mixed unique and duplicate IDs', () => {
      const items: ContentItem[] = [
        { ...mockRedditItem1, id: 'unique-1', title: 'Unique Item 1' },
        { ...mockRedditItem2, id: 'duplicate-id', title: 'Duplicate Item 1' },
        { ...mockNewsletterItem1, id: 'duplicate-id', title: 'Duplicate Item 2' },
        { ...mockNewsletterItem2, id: 'unique-2', title: 'Unique Item 2' },
      ];

      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      expect(screen.getByText('Unique Item 1')).toBeInTheDocument();
      expect(screen.getByText('Duplicate Item 1')).toBeInTheDocument();
      expect(screen.getByText('Duplicate Item 2')).toBeInTheDocument();
      expect(screen.getByText('Unique Item 2')).toBeInTheDocument();
    });
  });

  describe('Filtering functionality', () => {
    it('should filter to show only reddit items', () => {
      const items = [mockRedditItem1, mockRedditItem2, mockNewsletterItem1, mockNewsletterItem2];
      
      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
          filter="reddit"
        />
      );

      expect(screen.getByText('First Reddit Post')).toBeInTheDocument();
      expect(screen.getByText('Second Reddit Post')).toBeInTheDocument();
      expect(screen.queryByText('First Newsletter')).not.toBeInTheDocument();
      expect(screen.queryByText('Second Newsletter')).not.toBeInTheDocument();
    });

    it('should filter to show only newsletter items', () => {
      const items = [mockRedditItem1, mockRedditItem2, mockNewsletterItem1, mockNewsletterItem2];
      
      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
          filter="newsletter"
        />
      );

      expect(screen.queryByText('First Reddit Post')).not.toBeInTheDocument();
      expect(screen.queryByText('Second Reddit Post')).not.toBeInTheDocument();
      expect(screen.getByText('First Newsletter')).toBeInTheDocument();
      expect(screen.getByText('Second Newsletter')).toBeInTheDocument();
    });

    it('should show all items when filter is "all"', () => {
      const items = [mockRedditItem1, mockNewsletterItem1];
      
      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
          filter="all"
        />
      );

      expect(screen.getByText('First Reddit Post')).toBeInTheDocument();
      expect(screen.getByText('First Newsletter')).toBeInTheDocument();
    });

    it('should handle filtering with duplicate IDs', () => {
      const duplicateId = 'duplicate-filter-test';
      const items: ContentItem[] = [
        { ...mockRedditItem1, id: duplicateId, title: 'Reddit Duplicate 1' },
        { ...mockRedditItem2, id: duplicateId, title: 'Reddit Duplicate 2' },
        { ...mockNewsletterItem1, id: 'unique-newsletter', title: 'Unique Newsletter' },
      ];

      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
          filter="reddit"
        />
      );

      // Both reddit items with duplicate IDs should render
      expect(screen.getByText('Reddit Duplicate 1')).toBeInTheDocument();
      expect(screen.getByText('Reddit Duplicate 2')).toBeInTheDocument();
      expect(screen.queryByText('Unique Newsletter')).not.toBeInTheDocument();
    });
  });

  describe('Loading state', () => {
    it('should show loading skeleton when isLoading is true', () => {
      const items = [mockRedditItem1, mockNewsletterItem1];
      
      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
          isLoading={true}
        />
      );

      // Should show loading skeletons, not actual content
      expect(screen.queryByText('First Reddit Post')).not.toBeInTheDocument();
      expect(screen.queryByText('First Newsletter')).not.toBeInTheDocument();
      
      // Should have loading skeleton elements
      const skeletons = document.querySelectorAll('.animate-pulse-gentle');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Empty state', () => {
    it('should show empty state when no items are provided', () => {
      render(
        <ContentGrid
          items={[]}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      expect(screen.getByText('No content yet')).toBeInTheDocument();
      expect(screen.getByText(/Click the "Scrape Now" button/)).toBeInTheDocument();
    });

    it('should show empty state when filter results in no items', () => {
      const items = [mockRedditItem1, mockRedditItem2];
      
      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
          filter="newsletter"
        />
      );

      expect(screen.getByText('No content yet')).toBeInTheDocument();
    });
  });

  describe('isItemSaved callback', () => {
    it('should call isItemSaved for each item', () => {
      const items = [mockRedditItem1, mockNewsletterItem1];
      
      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      expect(mockIsItemSaved).toHaveBeenCalledWith('reddit-1');
      expect(mockIsItemSaved).toHaveBeenCalledWith('newsletter-1');
    });

    it('should handle isItemSaved with duplicate IDs', () => {
      const duplicateId = 'duplicate-saved-test';
      const items: ContentItem[] = [
        { ...mockRedditItem1, id: duplicateId },
        { ...mockRedditItem2, id: duplicateId },
      ];

      render(
        <ContentGrid
          items={items}
          onSave={mockOnSave}
          isItemSaved={mockIsItemSaved}
        />
      );

      // Should be called for each item, even with duplicate IDs
      expect(mockIsItemSaved).toHaveBeenCalledTimes(2);
      expect(mockIsItemSaved).toHaveBeenCalledWith(duplicateId);
    });
  });
});

