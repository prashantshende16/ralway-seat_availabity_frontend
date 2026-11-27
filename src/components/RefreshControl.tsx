import React from 'react';
import { PauseCircle, RefreshCw } from 'lucide-react';
import type { DataSourceMeta } from '../types/railway';
import { formatTimestamp } from '../utils/formatters';
import { Button } from './ui/Primitives';

interface RefreshControlProps {
  autoRefreshEnabled: boolean;
  intervalSeconds: number;
  secondsLeft: number;
  isPaused: boolean;
  isFetching: boolean;
  meta?: DataSourceMeta;
  onToggleAutoRefresh: (enabled: boolean) => void;
  onIntervalChange: (seconds: number) => void;
  onManualRefresh: () => void;
}

export const RefreshControl: React.FC<RefreshControlProps> = ({
  autoRefreshEnabled,
  intervalSeconds,
  secondsLeft,
  isPaused,
  isFetching,
  meta,
  onToggleAutoRefresh,
  onIntervalChange,
  onManualRefresh,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
        <span>
          <strong className="text-slate-800">Upstream updated:</strong>{' '}
          {formatTimestamp(meta?.last_updated_at || meta?.retrieved_at)}
        </span>
        {meta?.cached && (
          <span className="rounded-full bg-blue-100 px-2 py-0.5 font-medium text-blue-800">
            Cached Response
          </span>
        )}
        {meta?.is_mock && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
            Mock Dev Data
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={autoRefreshEnabled}
            onChange={(e) => onToggleAutoRefresh(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-navy-800 focus:ring-navy-600"
          />
          Auto-refresh
        </label>

        {autoRefreshEnabled && (
          <>
            <select
              value={intervalSeconds}
              onChange={(e) => onIntervalChange(Number(e.target.value))}
              aria-label="Auto-refresh interval"
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
            >
              <option value={30}>30s</option>
              <option value={60}>60s (Default)</option>
              <option value={120}>2m</option>
              <option value={300}>5m</option>
            </select>
            <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-mono text-slate-700 border border-slate-200">
              {isPaused ? (
                <>
                  <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                  Paused (tab inactive)
                </>
              ) : (
                `Next in ${secondsLeft}s`
              )}
            </span>
          </>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={onManualRefresh}
          disabled={isFetching}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          {isFetching ? 'Refreshing...' : 'Refresh Now'}
        </Button>
      </div>
    </div>
  );
};
