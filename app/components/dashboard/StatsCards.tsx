'use client';

import { TrendingUp, FileText, Mail, Bookmark, ArrowUpRight } from 'lucide-react';
import { DashboardStats } from '@/types';

interface StatsCardsProps {
  stats: DashboardStats;
  isLoading?: boolean;
}

const statConfig = [
  {
    key: 'total' as keyof DashboardStats,
    label: 'Total Items',
    icon: FileText,
    color: 'bg-[var(--primary-950)]',
    textColor: 'text-white',
    subColor: 'text-white/70',
    trend: 'Scraped content',
    showTrend: true,
  },
  {
    key: 'reddit' as keyof DashboardStats,
    label: 'Reddit Posts',
    icon: TrendingUp,
    color: 'bg-white',
    textColor: 'text-[var(--text-primary)]',
    subColor: 'text-[var(--text-secondary)]',
    trend: 'From subreddits',
    badgeColor: 'bg-[#fff1f0] text-[#ff4500]',
  },
  {
    key: 'newsletter' as keyof DashboardStats,
    label: 'Newsletter',
    icon: Mail,
    color: 'bg-white',
    textColor: 'text-[var(--text-primary)]',
    subColor: 'text-[var(--text-secondary)]',
    trend: 'Highlights',
    badgeColor: 'bg-[#eef2ff] text-[#6366f1]',
  },
  {
    key: 'saved' as keyof DashboardStats,
    label: 'Saved Items',
    icon: Bookmark,
    color: 'bg-white',
    textColor: 'text-[var(--text-primary)]',
    subColor: 'text-[var(--text-secondary)]',
    trend: 'In collection',
    badgeColor: 'bg-[var(--primary-100)] text-[var(--primary-700)]',
  },
];

export default function StatsCards({ stats, isLoading }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
      {statConfig.map((stat) => {
        const Icon = stat.icon;
        const value = stats[stat.key];
        
        return (
          <div
            key={stat.key}
            className={`
              card p-5 ${stat.color} 
              ${stat.key === 'total' ? 'border-none' : 'border border-[var(--border-light)]'}
              relative overflow-hidden group
            `}
          >
            {/* Background pattern for primary card */}
            {stat.key === 'total' && (
              <div className="absolute inset-0 opacity-10">
                <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/20" />
                <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-white/10" />
              </div>
            )}
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className={`text-sm font-medium ${stat.subColor}`}>
                    {stat.label}
                  </p>
                  <p className={`text-4xl font-bold ${stat.textColor} mt-1`}>
                    {isLoading ? (
                      <span className="inline-block w-12 h-10 bg-current opacity-20 rounded animate-pulse-gentle" />
                    ) : (
                      value
                    )}
                  </p>
                </div>
                <button className={`
                  p-2 rounded-xl transition-all
                  ${stat.key === 'total' 
                    ? 'bg-white/20 hover:bg-white/30' 
                    : 'bg-[var(--bg-cream)] hover:bg-[var(--border-light)]'
                  }
                `}>
                  <ArrowUpRight className={`w-4 h-4 ${stat.key === 'total' ? 'text-white' : 'text-[var(--text-secondary)]'}`} />
                </button>
              </div>
              
              <div className="flex items-center gap-2">
                {stat.showTrend ? (
                  <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-white/20">
                    <Icon className="w-3 h-3 text-white" />
                    <span className="text-xs text-white/80">{stat.trend}</span>
                  </div>
                ) : (
                  <span className={`text-xs ${stat.subColor}`}>
                    {stat.trend}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

