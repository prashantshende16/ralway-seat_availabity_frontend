import React, { useState } from 'react';
import { CalendarDays, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { AlertBanner, Button, Card, Skeleton } from '../components/ui/Primitives';
import { useAvailabilityCalendar } from '../hooks/useRailwayQueries';
import type { SupportedQuota } from '../types/railway';
import { formatCurrency, formatDateLabel, todayPlusDays } from '../utils/formatters';

const STORAGE_KEY = 'railpulse_saved_calendar_fields';

interface SavedCalendarFields {
  trainNumber: string;
  fromStation: string;
  toStation: string;
  startDate: string;
  travelClass: string;
  quota: SupportedQuota;
  daysCount: number;
}

function loadSavedFields(): SavedCalendarFields | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedCalendarFields;
  } catch {
    return null;
  }
}

export const AvailabilityCalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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
  const [startDate, setStartDate] = useState(
    searchParams.get('date') || saved?.startDate || todayPlusDays(2)
  );
  const [travelClass, setTravelClass] = useState(
    searchParams.get('class') || saved?.travelClass || '3A'
  );
  const [quota, setQuota] = useState<SupportedQuota>(
    (searchParams.get('quota') as SupportedQuota) || saved?.quota || 'GN'
  );
  const [daysCount, setDaysCount] = useState<number>(saved?.daysCount || 7);
  const [saveFields, setSaveFields] = useState<boolean>(Boolean(saved));

  // Only fetch when explicitly submitted or navigated with URL params (prevents wasting API tokens on typing/load)
  const [submittedQuery, setSubmittedQuery] = useState<SavedCalendarFields | null>(
    hasUrlParams
      ? {
          trainNumber: searchParams.get('train') || '',
          fromStation: searchParams.get('from') || '',
          toStation: searchParams.get('to') || '',
          startDate: searchParams.get('date') || todayPlusDays(2),
          travelClass: searchParams.get('class') || '3A',
          quota: (searchParams.get('quota') as SupportedQuota) || 'GN',
          daysCount: 7,
        }
      : null
  );

  const markModified = () => {
    if (saveFields) {
      setSaveFields(false);
    }
  };

  const handleToggleSave = (checked: boolean) => {
    setSaveFields(checked);
    if (checked) {
      const payload: SavedCalendarFields = {
        trainNumber: trainNumber.trim(),
        fromStation: fromStation.trim().toUpperCase(),
        toStation: toStation.trim().toUpperCase(),
        startDate,
        travelClass,
        quota,
        daysCount,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: SavedCalendarFields = {
      trainNumber: trainNumber.trim(),
      fromStation: fromStation.trim().toUpperCase(),
      toStation: toStation.trim().toUpperCase(),
      startDate,
      travelClass,
      quota,
      daysCount,
    };
    if (!payload.trainNumber || !payload.fromStation || !payload.toStation || !payload.startDate) {
      return;
    }
    if (saveFields) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
    setSubmittedQuery(payload);
  };

  const { data, isFetching, error } = useAvailabilityCalendar({
    train_number: submittedQuery?.trainNumber || '',
    from: submittedQuery?.fromStation || '',
    to: submittedQuery?.toStation || '',
    date: submittedQuery?.startDate || '',
    class: submittedQuery?.travelClass || '3A',
    quota: submittedQuery?.quota || 'GN',
    days: submittedQuery?.daysCount || 7,
    enabled: Boolean(
      submittedQuery?.trainNumber &&
        submittedQuery?.fromStation &&
        submittedQuery?.toStation &&
        submittedQuery?.startDate &&
        submittedQuery?.travelClass
    ),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Multiple Date Availability Comparison</h2>
        <p className="text-sm text-slate-600">
          Compare seat availability across consecutive journey dates. Click any date to inspect full details.
        </p>
      </div>

      <Card className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Train</label>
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
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">From</label>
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
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">To</label>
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
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                min={todayPlusDays(0)}
                max={todayPlusDays(120)}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Class</label>
              <select
                value={travelClass}
                onChange={(e) => {
                  setTravelClass(e.target.value);
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
              >
                {['1A', '2A', '3A', '3E', 'SL', 'CC', 'EC', '2S'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Quota</label>
              <select
                value={quota}
                onChange={(e) => {
                  setQuota(e.target.value as SupportedQuota);
                  markModified();
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
              >
                <option value="GN">GN</option>
                <option value="TQ">TQ</option>
                <option value="SS">SS</option>
                <option value="LD">LD</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                <CalendarDays className="h-3.5 w-3.5" />
                Range:
              </span>
              {[
                { label: 'Single Date', days: 1 },
                { label: 'Next 3 Days', days: 3 },
                { label: 'Next 7 Days', days: 7 },
                { label: 'Next 14 Days', days: 14 },
              ].map((preset) => (
                <button
                  key={preset.days}
                  type="button"
                  onClick={() => {
                    setDaysCount(preset.days);
                    markModified();
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    daysCount === preset.days
                      ? 'bg-navy-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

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
                  !startDate
                }
              >
                <Search className="h-4 w-4" />
                {isFetching ? 'Checking...' : 'Compare Dates'}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {error ? (
        <AlertBanner variant="error" title="Calendar Error">
          {(error as Error).message}
        </AlertBanner>
      ) : isFetching ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : !submittedQuery ? (
        <Card className="p-8 text-center">
          <p className="text-base font-semibold text-slate-800">
            Enter train details and click Compare Dates
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Requests are only sent when you click Compare Dates so your RailCore API credits are never wasted while typing.
          </p>
        </Card>
      ) : data ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Journey Date</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Availability Status</th>
                  <th className="px-4 py-3">Fare</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.days.map((day) => {
                  const cls = day.classes[0];
                  return (
                    <tr
                      key={day.date}
                      onClick={() =>
                        navigate(
                          `/availability?train=${data.train_number}&from=${data.from_station_code}&to=${data.to_station_code}&date=${day.date}&class=${cls?.class_code || travelClass}&quota=${data.quota}`
                        )
                      }
                      className="cursor-pointer hover:bg-navy-50/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        <div>{formatDateLabel(day.date)}</div>
                        <div className="text-xs text-slate-400">{day.date}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-navy-800">
                        {cls?.class_code || travelClass}
                      </td>
                      <td className="px-4 py-3">
                        {cls ? (
                          <StatusBadge status={cls.status} text={cls.availability_text} compact />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {formatCurrency(cls?.fare)}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-navy-700">
                        Inspect →
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
};
