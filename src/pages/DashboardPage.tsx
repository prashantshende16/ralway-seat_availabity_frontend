import React from 'react';
import { Activity, ArrowRight, CalendarDays, Heart, Search, Server } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Skeleton } from '../components/ui/Primitives';
import { useFavourites, useHealthQuery, useHistory, useUsageQuery } from '../hooks/useRailwayQueries';
import { formatTimestamp, todayPlusDays } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: health } = useHealthQuery();
  const { data: favourites, isLoading: favLoading } = useFavourites();
  const { data: history, isLoading: histLoading } = useHistory();
  const { data: usage, isLoading: usageLoading } = useUsageQuery();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Railway Operations Dashboard</h2>
          <p className="text-sm text-slate-600">
            Search Indian Railway trains, inspect live seat availability, and track RailCore API usage.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate('/search')}>
            <Search className="h-4 w-4" />
            Search Trains
          </Button>
          <Button variant="outline" onClick={() => navigate('/calendar')}>
            <CalendarDays className="h-4 w-4" />
            Compare Dates
          </Button>
        </div>
      </div>

      {/* Status & Usage KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Provider Status</span>
            <Server className="h-4 w-4 text-navy-700" />
          </div>
          <p className="mt-2 text-lg font-bold text-slate-900">
            {health?.railcore_configured ? 'RailCore Live' : 'Mock Dev Provider'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            DB: {health?.database || 'checking'} · Cache: {health?.redis || 'checking'}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Requests Today</span>
            <Activity className="h-4 w-4 text-blue-600" />
          </div>
          {usageLoading ? (
            <Skeleton className="mt-2 h-7 w-16" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {usage?.summary.requests_today ?? 0}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            Cache hits: {usage?.summary.cache_hits ?? 0}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Monthly Credits Used</span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          {usageLoading ? (
            <Skeleton className="mt-2 h-7 w-16" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {usage?.summary.estimated_credits_used ?? 0}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            Remaining: {usage?.summary.latest_credits_remaining ?? '—'}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Saved Favourites</span>
            <Heart className="h-4 w-4 text-red-500" />
          </div>
          {favLoading ? (
            <Skeleton className="mt-2 h-7 w-16" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {favourites?.length ?? 0}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">Quick availability access</p>
        </Card>
      </div>

      {/* Two-Column Quick Access */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900">Favourite Trains</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/favourites')}>
              View All
            </Button>
          </div>
          {favLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : !favourites || favourites.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No favourite trains saved yet. Search for a train and click the heart icon to pin it here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {favourites.slice(0, 4).map((fav) => (
                <div
                  key={fav.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {fav.train_number} · {fav.train_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {fav.from_station} → {fav.to_station} ({fav.preferred_class || '3A'} ·{' '}
                      {fav.preferred_quota})
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigate(
                        `/availability?train=${fav.train_number}&from=${fav.from_station}&to=${fav.to_station}&date=${todayPlusDays(3)}&class=${fav.preferred_class || '3A'}&quota=${fav.preferred_quota}`
                      )
                    }
                  >
                    Check
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900">Recent Searches</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>
              View All
            </Button>
          </div>
          {histLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : !history || history.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No recent searches yet. Try searching Pune (PUNE) to Mumbai CSMT (CSMT).
            </p>
          ) : (
            <div className="space-y-2.5">
              {history.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.from_station} → {item.to_station}
                    </p>
                    <p className="text-xs text-slate-500">
                      Date: {item.journey_date} · {item.results_count} trains ·{' '}
                      {formatTimestamp(item.searched_at)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigate(
                        `/search?from=${item.from_station}&to=${item.to_station}&date=${item.journey_date}`
                      )
                    }
                  >
                    Re-run
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
