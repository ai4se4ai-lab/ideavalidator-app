'use client';

import { useState } from 'react';
import { Search, Bell, User, Command } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header className="flex items-center justify-between py-6 px-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[var(--text-secondary)] mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div
          className={`
            flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white border
            transition-all duration-200
            ${searchFocused 
              ? 'border-[var(--primary-500)] shadow-md ring-4 ring-[var(--primary-100)]' 
              : 'border-[var(--border-light)]'
            }
          `}
        >
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search content..."
            className="bg-transparent border-none outline-none text-sm w-48 placeholder:text-[var(--text-muted)]"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--bg-cream)] text-[var(--text-muted)]">
            <Command className="w-3 h-3" />
            <span className="text-xs">F</span>
          </div>
        </div>

        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl bg-white border border-[var(--border-light)] hover:bg-[var(--bg-cream)] transition-colors">
          <Bell className="w-5 h-5 text-[var(--text-secondary)]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--status-error)]" />
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-4 border-l border-[var(--border-light)]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary-400)] to-[var(--primary-600)] flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Guest User
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              guest@example.com
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

