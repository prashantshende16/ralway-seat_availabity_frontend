import axios, { AxiosError } from 'axios';
import { queryClient } from '../lib/queryClient';
import type {
  ApiErrorDetail,
  ApiUsageDashboardResponse,
  AvailabilityCalendarResponse,
  FareEstimateResponse,
  FavouriteItem,
  HealthResponse,
  SearchHistoryItem,
  SeatAvailabilityResponse,
  StationItem,
  TrainSearchResponse,
  UserPreference,
} from '../types/railway';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 25000,
});

apiClient.interceptors.response.use((response) => {
  const remaining = response.data?.meta?.credits_remaining;
  if (typeof remaining === 'number') {
    queryClient.setQueryData<number>(['credits_remaining'], remaining);
    void queryClient.invalidateQueries({ queryKey: ['usage'] });
  }
  return response;
});

export class ApiClientError extends Error {
  code: string;
  status: number;
  retryable: boolean;
  retryAfter?: number | null;

  constructor(detail: ApiErrorDetail, status: number) {
    super(detail.message);
    this.code = detail.code;
    this.status = status;
    this.retryable = detail.retryable;
    this.retryAfter = detail.retry_after;
  }
}

function unwrapError(err: unknown): never {
  if (err instanceof AxiosError && err.response) {
    const data = err.response.data as { error?: ApiErrorDetail } | undefined;
    if (data?.error) {
      throw new ApiClientError(data.error, err.response.status);
    }
    throw new ApiClientError(
      {
        code: 'HTTP_ERROR',
        message: 'Unable to reach the railway backend service.',
        retryable: err.response.status >= 500,
      },
      err.response.status
    );
  }
  throw new ApiClientError(
    {
      code: 'NETWORK_ERROR',
      message: 'Network connection failed. Please verify the backend server is running.',
      retryable: true,
    },
    0
  );
}

export const railwayApi = {
  async getHealth(): Promise<HealthResponse> {
    try {
      const { data } = await apiClient.get<HealthResponse>('/health');
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async searchStations(query: string): Promise<StationItem[]> {
    try {
      const { data } = await apiClient.get<{ stations: StationItem[] }>('/stations/search', {
        params: { q: query },
      });
      return data.stations;
    } catch (err) {
      unwrapError(err);
    }
  },

  async searchTrains(params: {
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
  }): Promise<TrainSearchResponse> {
    try {
      const { data } = await apiClient.get<TrainSearchResponse>('/trains/search', { params });
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async getSeatAvailability(params: {
    train_number: string;
    from: string;
    to: string;
    date: string;
    class: string;
    quota: string;
    refresh?: boolean;
  }): Promise<SeatAvailabilityResponse> {
    try {
      const { data } = await apiClient.get<SeatAvailabilityResponse>('/availability', {
        params,
      });
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async getAvailableClasses(params: {
    train_number: string;
    from: string;
    to: string;
    date?: string;
  }): Promise<string[]> {
    try {
      const { data } = await apiClient.get<{ classes: string[] }>('/availability/classes', {
        params,
      });
      return data.classes;
    } catch (err) {
      unwrapError(err);
    }
  },

  async getAvailabilityCalendar(params: {
    train_number: string;
    from: string;
    to: string;
    date: string;
    class: string;
    quota: string;
    days: number;
  }): Promise<AvailabilityCalendarResponse> {
    try {
      const { data } = await apiClient.get<AvailabilityCalendarResponse>(
        '/availability/calendar',
        { params }
      );
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async getFareEstimate(params: {
    train_number: string;
    from: string;
    to: string;
    quota: string;
  }): Promise<FareEstimateResponse> {
    try {
      const { data } = await apiClient.get<FareEstimateResponse>('/fares/estimate', { params });
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async getFavourites(): Promise<FavouriteItem[]> {
    try {
      const { data } = await apiClient.get<{ favourites: FavouriteItem[] }>('/favourites');
      return data.favourites;
    } catch (err) {
      unwrapError(err);
    }
  },

  async addFavourite(payload: {
    train_number: string;
    train_name: string;
    from_station: string;
    to_station: string;
    preferred_class?: string;
    preferred_quota?: string;
    notes?: string;
  }): Promise<FavouriteItem> {
    try {
      const { data } = await apiClient.post<FavouriteItem>('/favourites', payload);
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async deleteFavourite(id: number): Promise<void> {
    try {
      await apiClient.delete(`/favourites/${id}`);
    } catch (err) {
      unwrapError(err);
    }
  },

  async getHistory(): Promise<SearchHistoryItem[]> {
    try {
      const { data } = await apiClient.get<{ history: SearchHistoryItem[] }>('/history');
      return data.history;
    } catch (err) {
      unwrapError(err);
    }
  },

  async getSettings(): Promise<UserPreference> {
    try {
      const { data } = await apiClient.get<UserPreference>('/settings');
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async updateSettings(payload: Partial<UserPreference>): Promise<UserPreference> {
    try {
      const { data } = await apiClient.put<UserPreference>('/settings', payload);
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },

  async getUsage(): Promise<ApiUsageDashboardResponse> {
    try {
      const { data } = await apiClient.get<ApiUsageDashboardResponse>('/usage');
      return data;
    } catch (err) {
      unwrapError(err);
    }
  },
};
