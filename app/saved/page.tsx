'use client';

import { useMemo, useState } from 'react';
import { Filter, Trash2, Download } from 'lucide-react';
import Header from '@/components/layout/Header';
import SavedList from '@/components/saved/SavedList';
import { useSavedItemsContext } from '@/providers/SavedItemsProvider';

type FilterType = 'all' | 'reddit' | 'newsletter' | 'with-hooks';

export default function SavedPage() {
  const { savedItems, removeItem, updateHooks, isLoading } = useSavedItemsContext();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredItems = useMemo(() => {
    switch (filter) {
      case 'reddit':
        return savedItems.filter(item => item.type === 'reddit');
      case 'newsletter':
        return savedItems.filter(item => item.type === 'newsletter');
      case 'with-hooks':
        return savedItems.filter(item => item.hooks && item.hooks.length > 0);
      default:
        return savedItems;
    }
  }, [savedItems, filter]);

  const filterButtons: { value: FilterType; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: savedItems.length },
    { value: 'reddit', label: 'Reddit', count: savedItems.filter(i => i.type === 'reddit').length },
    { value: 'newsletter', label: 'Newsletter', count: savedItems.filter(i => i.type === 'newsletter').length },
    { value: 'with-hooks', label: 'With Hooks', count: savedItems.filter(i => i.hooks && i.hooks.length > 0).length },
  ];

  const handleRemove = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this item?')) {
      await removeItem(id);
    }
  };

  const handleUpdateHooks = async (id: string, hooks: string[]) => {
    await updateHooks(id, hooks);
  };

  const exportHooks = () => {
    const itemsWithHooks = savedItems.filter(item => item.hooks && item.hooks.length > 0);
    
    if (itemsWithHooks.length === 0) {
      alert('No hooks to export. Generate some hooks first!');
      return;
    }

    const exportData = itemsWithHooks.map(item => ({
      title: item.title,
      source: item.source,
      type: item.type,
      hooks: item.hooks,
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hooks-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const hooksCount = savedItems.reduce((sum, item) => sum + (item.hooks?.length || 0), 0);

  return (
    <div className="min-h-screen">
      <Header
        title="Saved Items"
        subtitle={`${savedItems.length} items saved • ${hooksCount} hooks generated`}
      />

      <div className="px-8 pb-8 space-y-6">
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--text-muted)]" />
            <div className="flex items-center bg-white rounded-xl p-1 border border-[var(--border-light)]">
              {filterButtons.map(({ value, label, count }) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2
                    ${filter === value
                      ? 'bg-[var(--primary-950)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }
                  `}
                >
                  {label}
                  {count > 0 && (
                    <span className={`
                      px-1.5 py-0.5 rounded-full text-xs
                      ${filter === value 
                        ? 'bg-white/20' 
                        : 'bg-[var(--bg-cream)]'
                      }
                    `}>
                      {count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={exportHooks}
              disabled={hooksCount === 0}
              className="btn btn-secondary"
            >
              <Download className="w-4 h-4" />
              Export Hooks
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-20 h-6 bg-[var(--border-light)] rounded-full animate-pulse-gentle" />
                </div>
                <div className="w-full h-6 bg-[var(--border-light)] rounded mb-2 animate-pulse-gentle" />
                <div className="w-3/4 h-6 bg-[var(--border-light)] rounded mb-4 animate-pulse-gentle" />
                <div className="space-y-2">
                  <div className="w-full h-4 bg-[var(--border-light)] rounded animate-pulse-gentle" />
                  <div className="w-5/6 h-4 bg-[var(--border-light)] rounded animate-pulse-gentle" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <SavedList
            items={filteredItems}
            onRemove={handleRemove}
            onUpdateHooks={handleUpdateHooks}
          />
        )}
      </div>
    </div>
  );
}

