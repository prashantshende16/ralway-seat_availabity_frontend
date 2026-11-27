import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StatusBadge } from '../components/StatusBadge';
import { RefreshControl } from '../components/RefreshControl';
import { App } from '../App';

vi.mock('../services/api', async () => {
  const actual = await vi.importActual<typeof import('../services/api')>('../services/api');
  return {
    ...actual,
    railwayApi: {
      ...actual.railwayApi,
      getHealth: vi.fn().mockResolvedValue({
        status: 'ok',
        database: 'ok',
        redis: 'memory-fallback',
        railcore_configured: false,
        mock_fallback_active: true,
      }),
      getFavourites: vi.fn().mockResolvedValue([]),
      getHistory: vi.fn().mockResolvedValue([]),
      getUsage: vi.fn().mockResolvedValue({
        success: true,
        mock_mode_active: true,
        summary: {
          total_requests: 0,
          requests_today: 0,
          requests_this_month: 0,
          successful_requests: 0,
          failed_requests: 0,
          rate_limit_errors: 0,
          cache_hits: 0,
          estimated_credits_used: 0,
        },
        recent_logs: [],
      }),
    },
  };
});

describe('Frontend UI & Components', () => {
  it('renders StatusBadge for AVAILABLE, RAC, WAITLIST, and REGRET', () => {
    const { rerender } = render(<StatusBadge status="AVAILABLE" text="AVAILABLE-12" />);
    expect(screen.getByText('AVAILABLE-12')).toBeInTheDocument();

    rerender(<StatusBadge status="RAC" text="RAC5" />);
    expect(screen.getByText('RAC5')).toBeInTheDocument();

    rerender(<StatusBadge status="WAITLIST" text="GNWL18/WL9" />);
    expect(screen.getByText('GNWL18/WL9')).toBeInTheDocument();

    rerender(<StatusBadge status="REGRET" text="REGRET" />);
    expect(screen.getByText('REGRET')).toBeInTheDocument();
  });

  it('renders RefreshControl countdown and manual refresh button', () => {
    const onRefresh = vi.fn();
    render(
      <RefreshControl
        autoRefreshEnabled={true}
        intervalSeconds={60}
        secondsLeft={42}
        isPaused={false}
        isFetching={false}
        onToggleAutoRefresh={vi.fn()}
        onIntervalChange={vi.fn()}
        onManualRefresh={onRefresh}
      />
    );
    expect(screen.getByText('Next in 42s')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refresh now/i })).toBeInTheDocument();
  });

  it('renders main navigation and dashboard', async () => {
    render(<App />);
    expect(await screen.findByText('Railway Operations Dashboard')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Search Trains' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Availability Calendar' })).toBeInTheDocument();
  });
});
