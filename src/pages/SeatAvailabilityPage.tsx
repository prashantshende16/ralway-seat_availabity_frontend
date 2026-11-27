import React, { useEffect, useState } from 'react';
import { CalendarDays, Info, Search, Train as TrainIcon } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RefreshControl } from '../components/RefreshControl';
import { StatusBadge } from '../components/StatusBadge';
import { AlertBanner, Button, Card, Skeleton } from '../components/ui/Primitives';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import {
  useAvailableClasses,
  useFareEstimate,
  useSeatAvailability,
  useSettingsQuery,
} from '../hooks/useRailwayQueries';
import { ApiClientError, railwayApi } from '../services/api';
import type { SupportedQuota } from '../types/railway';
import { formatCurrency, formatTimestamp, todayPlusDays } from '../utils/formatters';
import { QUOTA_LABELS } from '../utils/status';

const QUOTAS: SupportedQuota[] = ['GN', 'TQ', 'SS', 'LD'];
const STORAGE_KEY = 'railpulse_saved_availability_fields';

interface SavedAvailabilityFields {
  trainNumber: string;
  fromStation: string;
  toStation: string;
  journeyDate: string;
  selectedClass: string;
  quota: SupportedQuota;
}

function loadSavedFields(): SavedAvailabilityFields | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedAvailabilityFields) : null;
  } catch {
    return null;
  }
}

export const SeatAvailabilityPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: userPrefs } = useSettingsQuery();

  const hasUrlParams = Boolean(
    searchParams.get('train') && searchParams.get('from') && searchParams.get('to')
  );
  const saved = !hasUrlParams ? loadSavedFields() : null;

  const [trainNumber, setTrainNumber] = useState(
    searchParams.get('train') || saved?.trainNumber || ''
  );
  const [fromStation, setFromStation] = useState(
    searchParams.get('from') || saved?.fromStation || ''
  );
  const [toStation, setToStation] = useState(
    searchParams.get('to') || saved?.toStation || ''
  );
  const [journeyDate, setJourneyDate] = useState(
    searchParams.get('date') || saved?.journeyDate || todayPlusDays(5)
  );
  const [selectedClass, setSelectedClass] = useState(
    searchParams.get('class') || saved?.selectedClass || '3A'
  );
  const [quota, setQuota] = useState<SupportedQuota>(
    (searchParams.get('quota') as SupportedQuota) || saved?.quota || 'GN'
  );
  const [saveFields, setSaveFields] = useState<boolean>(Boolean(saved));

  const [submittedQuery, setSubmittedQuery] = useState<SavedAvailabilityFields | null>(
    hasUrlParams
      ? {
          trainNumber: searchParams.get('train') || '',
          fromStation: searchParams.get('from') || '',
          toStation: searchParams.get('to') || '',
          journeyDate: searchParams.get('date') || todayPlusDays(5),
          selectedClass: searchParams.get('class') || '3A',
          quota: (searchParams.get('quota') as SupportedQuota) || 'GN',
        }
      : null
  );

  const markModified = () => {
    if (saveFields) setSaveFields(false);
  };

  const handleToggleSave = (checked: boolean) => {
    setSaveFields(checked);
    if (checked) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          trainNumber: trainNumber.trim(),
          fromStation: fromStation.trim().toUpperCase(),
          toStation: toStation.trim().toUpperCase(),
          journeyDate,
          selectedClass,
          quota,
        })
      );
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: SavedAvailabilityFields = {
      trainNumber: trainNumber.trim(),
      fromStation: fromStation.trim().toUpperCase(),
      toStation: toStation.trim().toUpperCase(),
      journeyDate,
      selectedClass,
      quota,
    };
    if (!payload.trainNumber || !payload.fromStation || !payload.toStation || !payload.journeyDate) {
      return;
    }
    if (saveFields) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
    setSubmittedQuery(payload);
    setSearchParams({
      train: payload.trainNumber,
      from: payload.fromStation,
      to: payload.toStation,
      date: payload.journeyDate,
      class: payload.selectedClass,
      quota: payload.quota,
    });
  };

  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false);
  const [intervalSeconds, setIntervalSeconds] = useState(60);
  const [manualRefreshing, setManualRefreshing] = useState(false);

  useEffect(() => {
    if (userPrefs) {
      setAutoRefreshEnabled(userPrefs.auto_refresh_enabled);
      setIntervalSeconds(userPrefs.auto_refresh_interval_seconds || 60);
    }
  }, [userPrefs]);

  const { data: supportedClasses } = useAvailableClasses({
    train_number: submittedQuery?.trainNumber || '',
    from: submittedQuery?.fromStation || '',
    to: submittedQuery?.toStation || '',
    date: submittedQuery?.journeyDate || '',
    enabled: Boolean(
      submittedQuery?.trainNumber && submittedQuery?.fromStation && submittedQuery?.toStation
    ),
  });

  const classesToDisplay =
    supportedClasses && supportedClasses.length > 0
      ? supportedClasses
      : [selectedClass];

  useEffect(() => {
    if (supportedClasses && supportedClasses.length > 0 && !supportedClasses.includes(selectedClass)) {
      setSelectedClass(supportedClasses[0]);
      setSubmittedQuery((prev) => (prev ? { ...prev, selectedClass: supportedClasses[0] } : prev));
    }
  }, [supportedClasses, selectedClass]);

  const {
    data: availability,
    isFetching,
    error,
    refetch,
  } = useSeatAvailability({
    train_number: submittedQuery?.trainNumber || '',
    from: submittedQuery?.fromStation || '',
    to: submittedQuery?.toStation || '',
    date: submittedQuery?.journeyDate || '',
    class: submittedQuery?.selectedClass || selectedClass,
    quota: submittedQuery?.quota || quota,
    enabled: Boolean(
      submittedQuery?.trainNumber &&
        submittedQuery?.fromStation &&
        submittedQuery?.toStation &&
        submittedQuery?.journeyDate &&
        submittedQuery?.selectedClass
    ),
  });

  const { data: fareEstimate } = useFareEstimate({
    train_number: submittedQuery?.trainNumber || '',
    from: submittedQuery?.fromStation || '',
    to: submittedQuery?.toStation || '',
    quota: submittedQuery?.quota || quota,
    enabled: Boolean(
      submittedQuery?.trainNumber && submittedQuery?.fromStation && submittedQuery?.toStation
    ),
  });

  const rateLimitRetryAfter =
    error instanceof ApiClientError && error.status === 429 ? error.retryAfter : null;

  const handleManualRefresh = async () => {
    setManualRefreshing(true);
    try {
      await railwayApi.getSeatAvailability({
        train_number: trainNumber,
        from: fromStation,
        to: toStation,
        date: journeyDate,
        class: selectedClass,
        quota,
        refresh: true,
      });
      await refetch();
    } finally {
      setManualRefreshing(false);
    }
  };

  const { secondsLeft, isPaused } = useAutoRefresh({
    enabled: autoRefreshEnabled && !(error instanceof ApiClientError && !error.retryable),
    intervalSeconds,
    isFetching: isFetching || manualRefreshing,
    rateLimitRetryAfter,
    onRefresh: () => {
      void refetch();
    },
  });

  const updateUrl = (next: Record<string, string>) => {
    setSearchParams({
      train: trainNumber,
      from: fromStation,
      to: toStation,
      date: journeyDate,
      class: selectedClass,
      quota,
      ...next,
    });
  };

  const currentItem = availability?.classes[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Live Seat Availability</h2>
          <p className="text-sm text-slate-600">
            Real-time RailCore availability status, confirmation probability, and fare breakdown.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() =>
            navigate(
              `/calendar?train=${trainNumber}&from=${fromStation}&to=${toStation}&date=${journeyDate}&class=${selectedClass}&quota=${quota}`
            )
          }
        >
          <CalendarDays className="h-4 w-4" />
          Compare Multiple Dates
        </Button>
      </div>

      {/* Query Selector Bar */}
      <Card className="p-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Train Number
              </label>
              <input
                type="text"
                placeholder="e.g. 12216"
                value={trainNumber}
                onChange={(e) => {
                  setTrainNumber(e.target.value);
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                From
              </label>
              <input
                type="text"
                placeholder="e.g. BDTS"
                value={fromStation}
                onChange={(e) => {
                  setFromStation(e.target.value.toUpperCase());
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                To
              </label>
              <input
                type="text"
                placeholder="e.g. JP"
                value={toStation}
                onChange={(e) => {
                  setToStation(e.target.value.toUpperCase());
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Journey Date
              </label>
              <input
                type="date"
                value={journeyDate}
                min={todayPlusDays(0)}
                max={todayPlusDays(120)}
                onChange={(e) => {
                  setJourneyDate(e.target.value);
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Quota
              </label>
              <select
                value={quota}
                onChange={(e) => {
                  const q = e.target.value as SupportedQuota;
                  setQuota(q);
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
              >
                {QUOTAS.map((q) => (
                  <option key={q} value={q}>
                    {QUOTA_LABELS[q]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Info className="h-3.5 w-3.5" />
              Supported quotas: GN, TQ, SS, LD (PT not supported).
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={saveFields}
                  onChange={(e) => handleToggleSave(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-navy-800 focus:ring-navy-600"
                />
                Save fields for next search
              </label>
              <Button
                type="submit"
                size="md"
                disabled={
                  isFetching ||
                  !trainNumber.trim() ||
                  !fromStation.trim() ||
                  !toStation.trim() ||
                  !journeyDate
                }
              >
                <Search className="h-4 w-4" />
                {isFetching ? 'Checking...' : 'Check Availability'}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Supported Classes Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase text-slate-500 mr-1">
          Supported Classes:
        </span>
        {classesToDisplay.map((cls) => (
          <button
            key={cls}
            type="button"
            onClick={() => {
              setSelectedClass(cls);
              markModified();
              setSubmittedQuery((prev) => (prev ? { ...prev, selectedClass: cls } : prev));
              updateUrl({ class: cls });
            }}
            className={`rounded-lg border px-4 py-2 text-sm font-bold transition-colors ${
              selectedClass === cls
                ? 'border-navy-800 bg-navy-800 text-white shadow-sm'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {cls}
          </button>
        ))}
      </div>

      <RefreshControl
        autoRefreshEnabled={autoRefreshEnabled}
        intervalSeconds={intervalSeconds}
        secondsLeft={secondsLeft}
        isPaused={isPaused}
        isFetching={isFetching || manualRefreshing}
        meta={availability?.meta}
        onToggleAutoRefresh={setAutoRefreshEnabled}
        onIntervalChange={setIntervalSeconds}
        onManualRefresh={handleManualRefresh}
      />

      {error ? (
        <AlertBanner variant="error" title="Availability Error">
          {(error as Error).message}
        </AlertBanner>
      ) : isFetching && !availability ? (
        <Skeleton className="h-48 w-full" />
      ) : currentItem ? (
        <Card className="p-5 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-navy-800 px-2.5 py-0.5 text-xs font-bold text-white">
                  <TrainIcon className="h-3.5 w-3.5" />
                  {availability?.train_number}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {availability?.train_name || `Train ${availability?.train_number}`}
                </h3>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {availability?.from_station_code} → {availability?.to_station_code} ·{' '}
                <strong>{availability?.journey_date}</strong> · Class{' '}
                <strong>{currentItem.class_code}</strong> · Quota{' '}
                <strong>{availability?.quota}</strong>
              </p>
            </div>
            <StatusBadge status={currentItem.status} text={currentItem.availability_text} />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Original Status Text</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {currentItem.availability_text}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Seat / Pool Count</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {currentItem.status === 'AVAILABLE' && currentItem.available_count !== null
                  ? `${currentItem.available_count} Available`
                  : currentItem.status === 'RAC' && currentItem.rac_count !== null
                  ? `RAC ${currentItem.rac_count}`
                  : currentItem.status === 'WAITLIST' && currentItem.waitlist_count !== null
                  ? `WL ${currentItem.waitlist_count}`
                  : '—'}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Ticket Fare</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {formatCurrency(currentItem.total_fare ?? currentItem.fare)}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Confirmation Chance</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {currentItem.confirmation_probability?.percentage !== undefined &&
                currentItem.confirmation_probability?.percentage !== null
                  ? `${currentItem.confirmation_probability.percentage}% (${
                      currentItem.confirmation_probability.label || ''
                    })`
                  : currentItem.confirmation_probability?.text || '—'}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Last provider update:{' '}
            {formatTimestamp(currentItem.last_updated_at || availability?.meta.last_updated_at)}
          </p>
        </Card>
      ) : null}

      {/* Fare Breakdown Table */}
      {fareEstimate && fareEstimate.fares.length > 0 && (
        <Card className="p-5">
          <h3 className="text-base font-semibold text-slate-900 mb-3">
            Class-wise Fare Estimate ({fareEstimate.quota} Quota)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Class</th>
                  <th className="py-2 pr-4">Base Fare</th>
                  <th className="py-2 pr-4">Reservation</th>
                  <th className="py-2 pr-4">Superfast</th>
                  <th className="py-2 pr-4">GST</th>
                  <th className="py-2">Total Fare</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fareEstimate.fares.map((f) => (
                  <tr key={f.class_code} className={f.class_code === selectedClass ? 'bg-navy-50/50 font-semibold' : ''}>
                    <td className="py-2.5 pr-4">{f.class_code}</td>
                    <td className="py-2.5 pr-4">{formatCurrency(f.base_fare)}</td>
                    <td className="py-2.5 pr-4">{formatCurrency(f.reservation_charge)}</td>
                    <td className="py-2.5 pr-4">{formatCurrency(f.superfast_charge)}</td>
                    <td className="py-2.5 pr-4">{formatCurrency(f.gst)}</td>
                    <td className="py-2.5 font-bold text-navy-900">{formatCurrency(f.total_fare)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
