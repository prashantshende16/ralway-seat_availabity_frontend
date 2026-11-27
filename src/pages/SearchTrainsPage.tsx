import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Filter, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StationAutocomplete } from '../components/StationAutocomplete';
import { TrainCard } from '../components/TrainCard';
import { AlertBanner, Button, Card, Skeleton } from '../components/ui/Primitives';
import { useAddFavourite, useFavourites, useTrainSearch } from '../hooks/useRailwayQueries';
import type { TrainSummary } from '../types/railway';
import { todayPlusDays } from '../utils/formatters';

export const SearchTrainsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [fromStation, setFromStation] = useState(searchParams.get('from') || 'PUNE');
  const [toStation, setToStation] = useState(searchParams.get('to') || 'CSMT');
  const [journeyDate, setJourneyDate] = useState(searchParams.get('date') || todayPlusDays(3));
  const [departureFrom, setDepartureFrom] = useState(searchParams.get('dep_from') || '');
  const [departureTo, setDepartureTo] = useState(searchParams.get('dep_to') || '');
  const [arrivalFrom, setArrivalFrom] = useState(searchParams.get('arr_from') || '');
  const [arrivalTo, setArrivalTo] = useState(searchParams.get('arr_to') || '');
  const [sortBy, setSortBy] = useState<'departure' | 'arrival' | 'duration'>('departure');
  const [classCategory, setClassCategory] = useState<'ALL' | 'AC' | 'SLEEPER' | 'CHAIR'>('ALL');
  const [timeSlot, setTimeSlot] = useState<'ALL' | 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT'>('ALL');
  const [submitted, setSubmitted] = useState(Boolean(searchParams.get('from') && searchParams.get('to')));
  const [validationError, setValidationError] = useState<string | null>(null);

  const [activeQuery, setActiveQuery] = useState({
    from: searchParams.get('from') || 'PUNE',
    to: searchParams.get('to') || 'CSMT',
    date: searchParams.get('date') || todayPlusDays(3),
    departure_from: searchParams.get('dep_from') || undefined,
    departure_to: searchParams.get('dep_to') || undefined,
    arrival_from: searchParams.get('arr_from') || undefined,
    arrival_to: searchParams.get('arr_to') || undefined,
  });

  const { data, isFetching, error } = useTrainSearch({
    ...activeQuery,
    sort_by: sortBy,
    sort_order: 'asc',
    enabled: submitted,
  });

  const { data: favourites = [] } = useFavourites();
  const addFavourite = useAddFavourite();

  const handleSwap = () => {
    setFromStation(toStation);
    setToStation(fromStation);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const f = fromStation.trim().toUpperCase();
    const t = toStation.trim().toUpperCase();
    if (!f || !t) {
      setValidationError('Please enter both origin and destination station codes.');
      return;
    }
    if (f === t) {
      setValidationError('Origin and destination stations cannot be the same.');
      return;
    }
    if (!journeyDate) {
      setValidationError('Please select a journey date.');
      return;
    }
    setValidationError(null);
    setActiveQuery({
      from: f,
      to: t,
      date: journeyDate,
      departure_from: departureFrom || undefined,
      departure_to: departureTo || undefined,
      arrival_from: arrivalFrom || undefined,
      arrival_to: arrivalTo || undefined,
    });
    setSearchParams({
      from: f,
      to: t,
      date: journeyDate,
      ...(departureFrom ? { dep_from: departureFrom } : {}),
      ...(departureTo ? { dep_to: departureTo } : {}),
    });
    setSubmitted(true);
  };

  const filteredTrains = useMemo(() => {
    const list = data?.trains ?? [];
    return list.filter((tr) => {
      if (classCategory === 'AC' && !tr.classes.some((c) => ['1A', '2A', '3A', '3E', 'EC', 'CC'].includes(c))) {
        return false;
      }
      if (classCategory === 'SLEEPER' && !tr.classes.includes('SL')) {
        return false;
      }
      if (classCategory === 'CHAIR' && !tr.classes.some((c) => ['CC', 'EC', '2S'].includes(c))) {
        return false;
      }
      if (timeSlot !== 'ALL') {
        const hour = Number(tr.departure_time.split(':')[0]);
        if (timeSlot === 'MORNING' && !(hour >= 5 && hour < 12)) return false;
        if (timeSlot === 'AFTERNOON' && !(hour >= 12 && hour < 17)) return false;
        if (timeSlot === 'EVENING' && !(hour >= 17 && hour < 21)) return false;
        if (timeSlot === 'NIGHT' && !(hour >= 21 || hour < 5)) return false;
      }
      return true;
    });
  }, [data?.trains, classCategory, timeSlot]);

  const favouriteSet = useMemo(
    () => new Set(favourites.map((f) => `${f.train_number}:${f.from_station}:${f.to_station}`)),
    [favourites]
  );

  const handleCheckAvailability = (train: TrainSummary, preferredClass?: string) => {
    const cls = preferredClass || train.classes[0] || '3A';
    navigate(
      `/availability?train=${train.train_number}&name=${encodeURIComponent(train.train_name)}&from=${train.from_station_code}&to=${train.to_station_code}&date=${activeQuery.date}&class=${cls}&quota=GN&classes=${encodeURIComponent(train.classes.join(','))}`
    );
  };

  const handleCompareDates = (train: TrainSummary) => {
    const cls = train.classes[0] || '3A';
    navigate(
      `/calendar?train=${train.train_number}&from=${train.from_station_code}&to=${train.to_station_code}&date=${activeQuery.date}&class=${cls}&quota=GN`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Search Indian Railway Trains</h2>
        <p className="text-sm text-slate-600">
          Filter trains by exact departure and arrival time windows using live RailCore schedule data.
        </p>
      </div>

      <Card className="p-5">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <StationAutocomplete
                label="From Station"
                value={fromStation}
                onChange={setFromStation}
              />
            </div>

            <div className="flex justify-center md:col-span-1">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleSwap}
                aria-label="Swap origin and destination stations"
                className="w-full md:w-auto"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="md:col-span-4">
              <StationAutocomplete
                label="To Station"
                value={toStation}
                onChange={setToStation}
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                Journey Date
              </label>
              <input
                type="date"
                value={journeyDate}
                min={todayPlusDays(0)}
                max={todayPlusDays(120)}
                onChange={(e) => setJourneyDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Departure From
              </label>
              <input
                type="time"
                value={departureFrom}
                onChange={(e) => setDepartureFrom(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Departure To
              </label>
              <input
                type="time"
                value={departureTo}
                onChange={(e) => setDepartureTo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Arrival From
              </label>
              <input
                type="time"
                value={arrivalFrom}
                onChange={(e) => setArrivalFrom(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Arrival To
              </label>
              <input
                type="time"
                value={arrivalTo}
                onChange={(e) => setArrivalTo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {validationError && <AlertBanner variant="error">{validationError}</AlertBanner>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500">
              Try sample routes: <strong>PUNE → CSMT</strong>, <strong>BSL → ADI</strong>, or{' '}
              <strong>MMCT → NDLS</strong>
            </p>
            <Button type="submit" size="lg" disabled={isFetching}>
              <Search className="h-4 w-4" />
              {isFetching ? 'Searching Trains...' : 'Search Trains'}
            </Button>
          </div>
        </form>
      </Card>

      {submitted && (
        <div className="space-y-4">
          {/* Quick Filters & Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                <Filter className="h-3.5 w-3.5" />
                Filters:
              </span>
              {(['ALL', 'AC', 'SLEEPER', 'CHAIR'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setClassCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    classCategory === cat
                      ? 'bg-navy-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat === 'ALL' ? 'All Classes' : cat}
                </button>
              ))}
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as typeof timeSlot)}
                aria-label="Filter by time of day"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                <option value="ALL">Any Time</option>
                <option value="MORNING">Morning (05:00 - 12:00)</option>
                <option value="AFTERNOON">Afternoon (12:00 - 17:00)</option>
                <option value="EVENING">Evening (17:00 - 21:00)</option>
                <option value="NIGHT">Night (21:00 - 05:00)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-600">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                <option value="departure">Departure Time</option>
                <option value="arrival">Arrival Time</option>
                <option value="duration">Journey Duration</option>
              </select>
            </div>
          </div>

          {error && (
            <AlertBanner variant="error" title="Could not load trains">
              {(error as Error).message}
            </AlertBanner>
          )}

          {isFetching ? (
            <div className="space-y-3">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : filteredTrains.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-base font-semibold text-slate-800">
                No matching trains found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try widening your departure/arrival time window or changing the class filter.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-500">
                Showing {filteredTrains.length} matching train(s) for {data?.from_station} →{' '}
                {data?.to_station} on {data?.journey_date}
              </p>
              {filteredTrains.map((train) => (
                <TrainCard
                  key={train.train_number}
                  train={train}
                  journeyDate={activeQuery.date}
                  isFavourite={favouriteSet.has(
                    `${train.train_number}:${train.from_station_code}:${train.to_station_code}`
                  )}
                  onCheckAvailability={handleCheckAvailability}
                  onCompareDates={handleCompareDates}
                  onToggleFavourite={(tr) =>
                    addFavourite.mutate({
                      train_number: tr.train_number,
                      train_name: tr.train_name,
                      from_station: tr.from_station_code,
                      to_station: tr.to_station_code,
                      preferred_class: tr.classes[0] || '3A',
                      preferred_quota: 'GN',
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
