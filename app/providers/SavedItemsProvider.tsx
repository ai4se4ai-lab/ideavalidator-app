'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useSavedItems } from '@/hooks/useLocalStorage';
import { ContentItem, SavedItem } from '@/types';

interface SavedItemsContextType {
  savedItems: SavedItem[];
  isLoading: boolean;
  saveItem: (item: ContentItem) => Promise<SavedItem>;
  removeItem: (id: string) => Promise<void>;
  updateHooks: (id: string, hooks: string[]) => Promise<SavedItem | null>;
  isItemSaved: (id: string) => boolean;
  savedCount: number;
}

const SavedItemsContext = createContext<SavedItemsContextType | null>(null);

export function SavedItemsProvider({ children }: { children: ReactNode }) {
  const savedItemsData = useSavedItems();

  return (
    <SavedItemsContext.Provider value={savedItemsData}>
      {children}
    </SavedItemsContext.Provider>
  );
}

export function useSavedItemsContext() {
  const context = useContext(SavedItemsContext);
  if (!context) {
    throw new Error('useSavedItemsContext must be used within a SavedItemsProvider');
  }
  return context;
}

