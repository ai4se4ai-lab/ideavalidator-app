import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatsCards from '@/components/dashboard/StatsCards';
import { DashboardStats } from '@/types';

describe('StatsCards', () => {
  const mockStats: DashboardStats = {
    total: 24,
    reddit: 16,
    newsletter: 8,
    saved: 5,
  };

  it('should render all stat cards', () => {
    render(<StatsCards stats={mockStats} />);

    expect(screen.getByText('Total Items')).toBeInTheDocument();
    expect(screen.getByText('Reddit Posts')).toBeInTheDocument();
    expect(screen.getByText('Newsletter')).toBeInTheDocument();
    expect(screen.getByText('Saved Items')).toBeInTheDocument();
  });

  it('should display correct stat values', () => {
    render(<StatsCards stats={mockStats} />);

    expect(screen.getByText('24')).toBeInTheDocument();
    expect(screen.getByText('16')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('should show loading state when isLoading is true', () => {
    render(<StatsCards stats={mockStats} isLoading={true} />);

    // When loading, the numbers should not be displayed
    expect(screen.queryByText('24')).not.toBeInTheDocument();
    expect(screen.queryByText('16')).not.toBeInTheDocument();
  });

  it('should display zero values correctly', () => {
    const zeroStats: DashboardStats = {
      total: 0,
      reddit: 0,
      newsletter: 0,
      saved: 0,
    };

    render(<StatsCards stats={zeroStats} />);

    const zeros = screen.getAllByText('0');
    expect(zeros).toHaveLength(4);
  });

  it('should render description text for each card', () => {
    render(<StatsCards stats={mockStats} />);

    expect(screen.getByText('Scraped content')).toBeInTheDocument();
    expect(screen.getByText('From subreddits')).toBeInTheDocument();
    expect(screen.getByText('Highlights')).toBeInTheDocument();
    expect(screen.getByText('In collection')).toBeInTheDocument();
  });
});

