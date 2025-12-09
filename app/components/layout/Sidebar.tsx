'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Bookmark,
  Sparkles,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';

const menuItems = [
  {
    label: 'MENU',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Saved Items', href: '/saved', icon: Bookmark, badge: true },
    ],
  },
  {
    label: 'GENERAL',
    items: [
      { name: 'Settings', href: '/settings', icon: Settings },
      { name: 'Help', href: '/help', icon: HelpCircle },
    ],
  },
];

interface SidebarProps {
  savedCount?: number;
}

export default function Sidebar({ savedCount = 0 }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();

  // Ensure component is mounted before rendering dynamic content
  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <aside
      className={`
        fixed left-0 top-0 h-screen bg-white border-r border-[var(--border-light)]
        flex flex-col transition-all duration-300 z-40
        ${collapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-[var(--border-light)]">
        <div className="w-10 h-10 rounded-xl bg-[var(--primary-950)] flex items-center justify-center flex-shrink-0">
          <Zap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-xl text-[var(--text-primary)] tracking-tight">
            IdeaValidator
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6">
        {menuItems.map((section) => (
          <div key={section.label} className="mb-6">
            {!collapsed && (
              <h3 className="px-6 mb-3 text-xs font-semibold text-[var(--text-muted)] tracking-wider">
                {section.label}
              </h3>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.href || 
                  (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`
                        flex items-center gap-3 mx-3 px-3 py-3 rounded-xl
                        transition-all duration-200 group relative
                        ${isActive 
                          ? 'bg-[var(--primary-950)] text-white shadow-md' 
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-cream)] hover:text-[var(--text-primary)]'
                        }
                        ${collapsed ? 'justify-center' : ''}
                      `}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : ''}`} />
                      {!collapsed && (
                        <>
                          <span className="font-medium">{item.name}</span>
                          {item.badge && isMounted && savedCount > 0 && (
                            <span className={`
                              ml-auto px-2 py-0.5 rounded-full text-xs font-semibold
                              ${isActive 
                                ? 'bg-white/20 text-white' 
                                : 'bg-[var(--primary-100)] text-[var(--primary-700)]'
                              }
                            `}>
                              {savedCount}
                            </span>
                          )}
                        </>
                      )}
                      {collapsed && item.badge && isMounted && savedCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[var(--primary-500)] text-white text-xs flex items-center justify-center">
                          {savedCount > 9 ? '9+' : savedCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Promo Card */}
      {!collapsed && (
        <div className="mx-4 mb-4 p-4 rounded-2xl bg-gradient-to-br from-[var(--primary-950)] to-[var(--primary-800)] text-white">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5" />
            <span className="font-semibold">Pro Tips</span>
          </div>
          <p className="text-sm text-white/80 mb-3">
            Save content and generate engaging social media hooks!
          </p>
          <Link
            href="/saved"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[var(--primary-950)] rounded-xl text-sm font-semibold hover:bg-white/90 transition-colors"
          >
            View Saved
          </Link>
        </div>
      )}

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-[var(--border-light)] shadow-md flex items-center justify-center hover:bg-[var(--bg-cream)] transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4 text-[var(--text-secondary)]" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-[var(--text-secondary)]" />
        )}
      </button>
    </aside>
  );
}

