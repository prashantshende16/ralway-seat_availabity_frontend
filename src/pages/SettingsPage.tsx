import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AlertBanner, Button, Card, Skeleton } from '../components/ui/Primitives';
import { useSettingsQuery, useUpdateSettings, useUsageQuery } from '../hooks/useRailwayQueries';
import { formatTimestamp } from '../utils/formatters';

export const SettingsPage: React.FC = () => {
  const { data: prefs, isLoading: prefsLoading } = useSettingsQuery();
  const updateSettings = useUpdateSettings();
  const { data: usage, isLoading: usageLoading } = useUsageQuery();

  const [defaultQuota, setDefaultQuota] = useState('GN');
  const [defaultClass, setDefaultClass] = useState('3A');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [intervalSec, setIntervalSec] = useState(60);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (prefs) {
      setDefaultQuota(prefs.default_quota);
      setDefaultClass(prefs.default_class);
      setAutoRefresh(prefs.auto_refresh_enabled);
      setIntervalSec(prefs.auto_refresh_interval_seconds);
    }
  }, [prefs]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings.mutate(
      {
        default_quota: defaultQuota,
        default_class: defaultClass,
        auto_refresh_enabled: autoRefresh,
        auto_refresh_interval_seconds: intervalSec,
      },
      {
        onSuccess: () => {
          setSavedNotice(true);
          window.setTimeout(() => setSavedNotice(false), 3000);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings & API Usage Management</h2>
        <p className="text-sm text-slate-600">
          Configure default refresh behavior and monitor RailCore API request quotas.
        </p>
      </div>

      <Card className="p-5">
        <h3 className="text-base font-semibold text-slate-900 mb-4">User Preferences</h3>
        {prefsLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Default Quota
                </label>
                <select
                  value={defaultQuota}
                  onChange={(e) => setDefaultQuota(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="GN">General (GN)</option>
                  <option value="TQ">Tatkal (TQ)</option>
                  <option value="SS">Lower Berth / Sr. Citizen (SS)</option>
                  <option value="LD">Ladies (LD)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Default Class
                </label>
                <select
                  value={defaultClass}
                  onChange={(e) => setDefaultClass(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {['1A', '2A', '3A', '3E', 'SL', 'CC', 'EC', '2S'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Auto-Refresh Interval (sec)
                </label>
                <input
                  type="number"
                  min={15}
                  max={600}
                  value={intervalSec}
                  onChange={(e) => setIntervalSec(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-navy-800"
                  />
                  Enable Auto-Refresh by Default
                </label>
              </div>
            </div>

            {savedNotice && (
              <AlertBanner variant="success">Preferences saved successfully.</AlertBanner>
            )}

            <Button type="submit" disabled={updateSettings.isPending}>
              <Save className="h-4 w-4" />
              {updateSettings.isPending ? 'Saving...' : 'Save Preferences'}
            </Button>
          </form>
        )}
      </Card>

      {/* API Usage Dashboard */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">RailCore API Usage & Cost</h3>
          {usage?.mock_mode_active && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              Mock Mode Active
            </span>
          )}
        </div>

        {usageLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : usage ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {[
                { label: 'Total', value: usage.summary.total_requests },
                { label: 'Today', value: usage.summary.requests_today },
                { label: 'This Month', value: usage.summary.requests_this_month },
                { label: 'Successful', value: usage.summary.successful_requests },
                { label: 'Failed', value: usage.summary.failed_requests },
                { label: '429 Rate Limits', value: usage.summary.rate_limit_errors },
                { label: 'Cache Hits', value: usage.summary.cache_hits },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="py-2 pr-3">Endpoint</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Cache</th>
                    <th className="py-2 pr-3">Cost</th>
                    <th className="py-2 pr-3">Latency</th>
                    <th className="py-2">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usage.recent_logs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2 pr-3 font-mono text-slate-800">
                        {log.method} {log.endpoint}
                      </td>
                      <td className="py-2 pr-3">
                        <span
                          className={`rounded px-1.5 py-0.5 font-semibold ${
                            log.success
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {log.status_code} {log.error_code ? `(${log.error_code})` : ''}
                        </span>
                      </td>
                      <td className="py-2 pr-3">{log.cache_hit ? 'HIT' : 'MISS'}</td>
                      <td className="py-2 pr-3">{log.credits_cost}</td>
                      <td className="py-2 pr-3">{log.latency_ms}ms</td>
                      <td className="py-2 text-slate-500">{formatTimestamp(log.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </Card>
    </div>
  );
};
