import React from 'react';
import { ArrowRight, CalendarDays, Clock, Heart, Train as TrainIcon } from 'lucide-react';
import type { TrainSummary } from '../types/railway';
import { Button, Card } from './ui/Primitives';

interface TrainCardProps {
  train: TrainSummary;
  journeyDate: string;
  isFavourite?: boolean;
  onCheckAvailability: (train: TrainSummary, preferredClass?: string) => void;
  onCompareDates: (train: TrainSummary) => void;
  onToggleFavourite: (train: TrainSummary) => void;
}

export const TrainCard: React.FC<TrainCardProps> = ({
  train,
  isFavourite,
  onCheckAvailability,
  onCompareDates,
  onToggleFavourite,
}) => {
  return (
    <Card className="p-4 sm:p-5 transition-shadow hover:shadow-md">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-navy-800 px-2.5 py-1 text-xs font-bold text-white">
              <TrainIcon className="h-3.5 w-3.5" />
              {train.train_number}
            </span>
            <h3 className="text-base sm:text-lg font-semibold text-slate-900">
              {train.train_name}
            </h3>
            {train.train_type && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {train.train_type}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-700">
            <div>
              <span className="text-lg font-bold text-slate-900">{train.departure_time}</span>
              <span className="ml-1.5 font-medium text-navy-700">{train.from_station_code}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="h-px w-6 bg-slate-300" />
              <Clock className="h-3.5 w-3.5" />
              <span>{train.duration}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
            <div>
              <span className="text-lg font-bold text-slate-900">{train.arrival_time}</span>
              <span className="ml-1.5 font-medium text-navy-700">{train.to_station_code}</span>
            </div>
          </div>

          {train.running_days.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
              <span className="mr-1 font-medium text-slate-600">Runs:</span>
              {train.running_days.map((day) => (
                <span
                  key={day}
                  className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700"
                >
                  {day}
                </span>
              ))}
            </div>
          )}

          {train.classes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {train.classes.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => onCheckAvailability(train, cls)}
                  className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-navy-600 hover:bg-navy-50 hover:text-navy-800 transition-colors"
                >
                  {cls}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
          <Button onClick={() => onCheckAvailability(train)} size="md">
            Check Availability
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCompareDates(train)}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Compare Dates
            </Button>
            <Button
              variant={isFavourite ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onToggleFavourite(train)}
              title={isFavourite ? 'Saved in Favourites' : 'Save to Favourites'}
            >
              <Heart
                className={`h-4 w-4 ${
                  isFavourite ? 'fill-red-500 text-red-500' : 'text-slate-500'
                }`}
              />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
