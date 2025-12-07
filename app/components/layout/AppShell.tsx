'use client';

import { ReactNode, useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { useSavedItemsContext } from '@/providers/SavedItemsProvider';

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const { savedCount } = useSavedItemsContext();
  const [sidebarWidth, setSidebarWidth] = useState(256); // 64 = w-64

  // Listen for sidebar collapse state (simplified - just use CSS)
  useEffect(() => {
    const checkSidebar = () => {
      const sidebar = document.querySelector('aside');
      if (sidebar) {
        setSidebarWidth(sidebar.offsetWidth);
      }
    };
    
    checkSidebar();
    window.addEventListener('resize', checkSidebar);
    
    // Check periodically for sidebar state changes
    const interval = setInterval(checkSidebar, 300);
    
    return () => {
      window.removeEventListener('resize', checkSidebar);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-cream)]">
      <Sidebar savedCount={savedCount} />
      <main
        className="transition-all duration-300"
        style={{ marginLeft: sidebarWidth }}
      >
        {children}
      </main>
    </div>
  );
}

