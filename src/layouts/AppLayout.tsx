import React, { useState } from 'react';
import {
  CalendarDays,
  Clock,
  Heart,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  TicketCheck,
  Train,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useHealthQuery, useUsageQuery } from '../hooks/useRailwayQueries';
import { cn } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/search', label: 'Search Trains', icon: Search },
  { to: '/availability', label: 'Seat Availability', icon: TicketCheck },
  { to: '/calendar', label: 'Availability Calendar', icon: CalendarDays },
  { to: '/favourites', label: 'Favourite Trains', icon: Heart },
  { to: '/history', label: 'Search History', icon: Clock },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: health } = useHealthQuery();
  const { data: usage } = useUsageQuery();
  const { data: liveCredits } = useQuery<number | null>({
    queryKey: ['credits_remaining'],
    queryFn: () => null,
    enabled: false,
  });

  const creditsRemaining =
    liveCredits ?? usage?.summary.latest_credits_remaining ?? null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between bg-navy-900 px-4 py-3 text-white shadow">
        <div className="flex items-center gap-2 font-bold text-base">
          <Train className="h-5 w-5 text-blue-300" />
          <span>RailPulse India</span>
          {creditsRemaining !== null && (
            <span className="ml-1 rounded-full bg-navy-800 px-2 py-0.5 text-[11px] font-semibold text-blue-100 border border-blue-700/40">
              Credits: {creditsRemaining}
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-1.5 hover:bg-navy-800"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-navy-900 text-slate-100 flex flex-col transition-transform lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="hidden lg:block px-5 py-5 border-b border-navy-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Train className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">RailPulse India</h1>
              <p className="text-[11px] text-blue-200">Powered by RailCore API</p>
            </div>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-navy-800 px-2.5 py-1 text-[11px] font-medium text-blue-100 border border-blue-700/40">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>
              Credits Remaining:{' '}
              <strong className="text-white">
                {creditsRemaining !== null ? creditsRemaining : '—'}
              </strong>
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-navy-800 p-4 text-xs text-slate-300 space-y-1">
          <p className="font-semibold text-white">Information Only</p>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Displays railway availability & fare data via RailCore. Not affiliated with IRCTC or Indian Railways.
          </p>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {health?.mock_fallback_active && (
          <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900">
            <strong>Development Mock Mode:</strong> <code>RAILCORE_KEY</code> is not configured in{' '}
            <code>backend/.env</code>. Displaying deterministic mock responses for development/testing only.
          </div>
        )}
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
};
