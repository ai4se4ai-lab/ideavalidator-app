import { ContentItem, SavedItem, StorageProvider } from '@/types';

const STORAGE_KEY = 'ideavalidator_saved_items';

/**
 * Local Storage implementation of StorageProvider
 * Can be swapped with Supabase implementation later
 */
class LocalStorageProvider implements StorageProvider {
  private getItems(): SavedItem[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private setItems(items: SavedItem[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  async saveItem(item: ContentItem): Promise<SavedItem> {
    const items = this.getItems();
    
    // Check if item already exists
    const existingIndex = items.findIndex(i => i.id === item.id);
    
    const savedItem: SavedItem = {
      ...item,
      savedAt: new Date().toISOString(),
      hooks: [],
    };

    if (existingIndex >= 0) {
      // Update existing item but preserve hooks
      savedItem.hooks = items[existingIndex].hooks;
      items[existingIndex] = savedItem;
    } else {
      items.unshift(savedItem);
    }

    this.setItems(items);
    return savedItem;
  }

  async getSavedItems(): Promise<SavedItem[]> {
    return this.getItems();
  }

  async removeItem(id: string): Promise<void> {
    const items = this.getItems();
    const filtered = items.filter(item => item.id !== id);
    this.setItems(filtered);
  }

  async updateItemHooks(id: string, hooks: string[]): Promise<SavedItem | null> {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) return null;
    
    items[index].hooks = hooks;
    this.setItems(items);
    return items[index];
  }

  async clearAll(): Promise<void> {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  }
}

// Export singleton instance
export const storage = new LocalStorageProvider();

// Export helper functions for easier usage
export const saveItem = (item: ContentItem) => storage.saveItem(item);
export const getSavedItems = () => storage.getSavedItems();
export const removeItem = (id: string) => storage.removeItem(id);
export const updateItemHooks = (id: string, hooks: string[]) => storage.updateItemHooks(id, hooks);
export const clearAllItems = () => storage.clearAll();

