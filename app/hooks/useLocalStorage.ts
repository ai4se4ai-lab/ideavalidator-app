'use client';

import { useState, useEffect, useCallback } from 'react';
import { SavedItem, ContentItem } from '@/types';
import { storage } from '@/lib/storage';

export function useSavedItems() {
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved items on mount
  useEffect(() => {
    const loadItems = async () => {
      try {
        const items = await storage.getSavedItems();
        setSavedItems(items);
      } catch (error) {
        console.error('Failed to load saved items:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadItems();
  }, []);

  const saveItem = useCallback(async (item: ContentItem) => {
    try {
      const saved = await storage.saveItem(item);
      setSavedItems(prev => {
        const existing = prev.findIndex(i => i.id === item.id);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = saved;
          return updated;
        }
        return [saved, ...prev];
      });
      return saved;
    } catch (error) {
      console.error('Failed to save item:', error);
      throw error;
    }
  }, []);

  const removeItem = useCallback(async (id: string) => {
    try {
      await storage.removeItem(id);
      setSavedItems(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Failed to remove item:', error);
      throw error;
    }
  }, []);

  const updateHooks = useCallback(async (id: string, hooks: string[]) => {
    try {
      const updated = await storage.updateItemHooks(id, hooks);
      if (updated) {
        setSavedItems(prev => prev.map(item => 
          item.id === id ? updated : item
        ));
      }
      return updated;
    } catch (error) {
      console.error('Failed to update hooks:', error);
      throw error;
    }
  }, []);

  const isItemSaved = useCallback((id: string) => {
    return savedItems.some(item => item.id === id);
  }, [savedItems]);

  return {
    savedItems,
    isLoading,
    saveItem,
    removeItem,
    updateHooks,
    isItemSaved,
    savedCount: savedItems.length,
  };
}

