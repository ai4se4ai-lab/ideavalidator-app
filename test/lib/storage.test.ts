import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveItem, getSavedItems, removeItem, updateItemHooks, clearAllItems } from '@/lib/storage';
import { ContentItem, SavedItem } from '@/types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    length: 0,
    key: vi.fn(),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('Storage Utilities', () => {
  const mockContentItem: ContentItem = {
    id: 'test-1',
    type: 'reddit',
    title: 'Test Title',
    content: 'Test content here',
    source: 'Reddit',
    timestamp: '2024-01-01T00:00:00Z',
    subreddit: 'test',
    author: 'testuser',
    upvotes: 100,
  };

  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  describe('saveItem', () => {
    it('should save a new item to storage', async () => {
      const saved = await saveItem(mockContentItem);

      expect(saved).toMatchObject({
        ...mockContentItem,
        hooks: [],
      });
      expect(saved.savedAt).toBeDefined();
      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it('should preserve hooks when updating existing item', async () => {
      // First save
      const saved1 = await saveItem(mockContentItem);
      
      // Update hooks
      await updateItemHooks(mockContentItem.id, ['Hook 1', 'Hook 2']);
      
      // Save again with same ID
      const saved2 = await saveItem(mockContentItem);
      
      expect(saved2.hooks).toEqual(['Hook 1', 'Hook 2']);
    });

    it('should add new items at the beginning of the list', async () => {
      const item1: ContentItem = { ...mockContentItem, id: 'test-1' };
      const item2: ContentItem = { ...mockContentItem, id: 'test-2' };

      await saveItem(item1);
      await saveItem(item2);

      const items = await getSavedItems();
      expect(items[0].id).toBe('test-2');
      expect(items[1].id).toBe('test-1');
    });
  });

  describe('getSavedItems', () => {
    it('should return empty array when no items saved', async () => {
      const items = await getSavedItems();
      expect(items).toEqual([]);
    });

    it('should return all saved items', async () => {
      await saveItem(mockContentItem);
      const items = await getSavedItems();
      
      expect(items.length).toBe(1);
      expect(items[0].id).toBe(mockContentItem.id);
    });
  });

  describe('removeItem', () => {
    it('should remove an item by id', async () => {
      await saveItem(mockContentItem);
      await removeItem(mockContentItem.id);
      
      const items = await getSavedItems();
      expect(items.length).toBe(0);
    });

    it('should not throw when removing non-existent item', async () => {
      await expect(removeItem('non-existent-id')).resolves.not.toThrow();
    });
  });

  describe('updateItemHooks', () => {
    it('should update hooks for an existing item', async () => {
      await saveItem(mockContentItem);
      
      const hooks = ['Hook 1', 'Hook 2', 'Hook 3'];
      const updated = await updateItemHooks(mockContentItem.id, hooks);
      
      expect(updated?.hooks).toEqual(hooks);
    });

    it('should return null for non-existent item', async () => {
      const result = await updateItemHooks('non-existent-id', ['Hook']);
      expect(result).toBeNull();
    });
  });

  describe('clearAllItems', () => {
    it('should remove all saved items', async () => {
      await saveItem(mockContentItem);
      await saveItem({ ...mockContentItem, id: 'test-2' });
      
      await clearAllItems();
      
      const items = await getSavedItems();
      expect(items.length).toBe(0);
    });
  });
});

