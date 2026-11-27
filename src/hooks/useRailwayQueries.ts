import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiClientError, railwayApi } from '../services/api';

export function useHealthQuery() {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => railwayApi.getHealth(),
    staleTime: 60_000,
    retry: false,
  });
}

export function useStationSearch(query: string) {
  return useQuery({
    queryKey: ['stations', 'search', query],
    queryFn: () => railwayApi.searchStations(query),
    enabled: query.trim().length >= 2,
    staleTime: 5 * 60_000,
  });
}

export function useTrainSearch(params: {
  from: string;
  to: string;
  date: string;
  quota?: string;
  departure_from?: string;
  departure_to?: string;
  arrival_from?: string;
  arrival_to?: string;
  sort_by?: string;
  sort_order?: string;
  enabled: boolean;
}) {
  const { enabled, ...queryParams } = params;
  return useQuery({
    queryKey: ['trains', 'search', queryParams],
    queryFn: () => railwayApi.searchTrains(queryParams),
    enabled: enabled && Boolean(queryParams.from && queryParams.to && queryParams.date),
    staleTime: 60_000,
    retry: (failureCount, err) => {
      if (err instanceof ApiClientError && !err.retryable) return false;
      return failureCount < 1;
    },
  });
}

export function useSeatAvailability(params: {
  train_number: string;
  from: string;
  to: string;
  date: string;
  class: string;
  quota: string;
  enabled: boolean;
}) {
  const { enabled, ...queryParams } = params;
  return useQuery({
    queryKey: ['availability', 'seats', queryParams],
    queryFn: () => railwayApi.getSeatAvailability(queryParams),
    enabled:
      enabled &&
      Boolean(
        queryParams.train_number &&
          queryParams.from &&
          queryParams.to &&
          queryParams.date &&
          queryParams.class
      ),
    staleTime: 30_000,
    retry: (failureCount, err) => {
      if (err instanceof ApiClientError && !err.retryable) return false;
      return failureCount < 1;
    },
  });
}

export function useAvailableClasses(params: {
  train_number: string;
  from: string;
  to: string;
  date?: string;
  enabled: boolean;
}) {
  const { enabled, ...queryParams } = params;
  return useQuery({
    queryKey: ['availability', 'classes', queryParams],
    queryFn: () => railwayApi.getAvailableClasses(queryParams),
    enabled: enabled && Boolean(queryParams.train_number && queryParams.from && queryParams.to),
    staleTime: 10 * 60_000,
  });
}

export function useAvailabilityCalendar(params: {
  train_number: string;
  from: string;
  to: string;
  date: string;
  class: string;
  quota: string;
  days: number;
  enabled: boolean;
}) {
  const { enabled, ...queryParams } = params;
  return useQuery({
    queryKey: ['availability', 'calendar', queryParams],
    queryFn: () => railwayApi.getAvailabilityCalendar(queryParams),
    enabled:
      enabled &&
      Boolean(
        queryParams.train_number &&
          queryParams.from &&
          queryParams.to &&
          queryParams.date &&
          queryParams.class
      ),
    staleTime: 60_000,
    retry: (failureCount, err) => {
      if (err instanceof ApiClientError && !err.retryable) return false;
      return failureCount < 1;
    },
  });
}

export function useFareEstimate(params: {
  train_number: string;
  from: string;
  to: string;
  quota: string;
  enabled: boolean;
}) {
  const { enabled, ...queryParams } = params;
  return useQuery({
    queryKey: ['fares', 'estimate', queryParams],
    queryFn: () => railwayApi.getFareEstimate(queryParams),
    enabled: enabled && Boolean(queryParams.train_number && queryParams.from && queryParams.to),
    staleTime: 10 * 60_000,
  });
}

export function useFavourites() {
  return useQuery({
    queryKey: ['favourites'],
    queryFn: () => railwayApi.getFavourites(),
  });
}

export function useAddFavourite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: railwayApi.addFavourite,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['favourites'] }),
  });
}

export function useDeleteFavourite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: railwayApi.deleteFavourite,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['favourites'] }),
  });
}

export function useHistory() {
  return useQuery({
    queryKey: ['history'],
    queryFn: () => railwayApi.getHistory(),
  });
}

export function useSettingsQuery() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => railwayApi.getSettings(),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: railwayApi.updateSettings,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['settings'] }),
  });
}

export function useUsageQuery() {
  return useQuery({
    queryKey: ['usage'],
    queryFn: () => railwayApi.getUsage(),
    staleTime: 15_000,
  });
}
