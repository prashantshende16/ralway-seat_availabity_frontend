import React, { useEffect, useId, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useStationSearch } from '../hooks/useRailwayQueries';
import type { StationItem } from '../types/railway';
import { cn } from '../utils/formatters';

interface StationAutocompleteProps {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (code: string) => void;
  error?: string;
}

export const StationAutocomplete: React.FC<StationAutocompleteProps> = ({
  label,
  value,
  placeholder = 'e.g. PUNE or Pune',
  onChange,
  error,
}) => {
  const inputId = useId();
  const [inputText, setInputText] = useState(value);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputText(value);
  }, [value]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputText.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [inputText]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { data: stations = [], isFetching, isError, error: searchError } = useStationSearch(
    isOpen ? debouncedQuery : ''
  );

  const handleSelect = (station: StationItem) => {
    setInputText(station.code);
    onChange(station.code);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={inputId}
          type="text"
          value={inputText}
          placeholder={placeholder}
          autoComplete="off"
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            const next = e.target.value;
            setInputText(next);
            onChange(next.toUpperCase());
            setIsOpen(true);
          }}
          className={cn(
            'w-full rounded-lg border bg-white py-2.5 pl-9 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2',
            error
              ? 'border-red-400 focus:ring-red-500'
              : 'border-slate-300 focus:border-navy-700 focus:ring-navy-600/20'
          )}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

      {isOpen && debouncedQuery.length >= 2 && (
        <div
          role="listbox"
          className="absolute z-30 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg"
        >
          {isFetching ? (
            <div className="px-3 py-2.5 text-xs text-slate-500">Searching stations...</div>
          ) : isError ? (
            <div className="px-3 py-2.5 text-xs text-red-600">
              {(searchError as Error)?.message || 'Station search failed. Ensure backend is running on port 8000.'}
            </div>
          ) : stations.length === 0 ? (
            <div className="px-3 py-2.5 text-xs text-slate-500">
              No matching stations found. You can still enter a valid 2-5 letter station code.
            </div>
          ) : (
            stations.map((station) => (
              <button
                key={station.code}
                type="button"
                role="option"
                onClick={() => handleSelect(station)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-navy-50 focus:bg-navy-50 focus:outline-none"
              >
                <div>
                  <span className="font-semibold text-navy-800">{station.code}</span>
                  <span className="ml-2 text-slate-700">{station.name}</span>
                </div>
                {station.city && (
                  <span className="text-xs text-slate-400">{station.city}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
