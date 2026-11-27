export type SupportedQuota = 'GN' | 'TQ' | 'SS' | 'LD';

export type AvailabilityStatus =
  | 'AVAILABLE'
  | 'RAC'
  | 'WAITLIST'
  | 'REGRET'
  | 'NOT_AVAILABLE'
  | 'TRAIN_CANCELLED'
  | 'TRAIN_DEPARTED'
  | 'UNKNOWN';

export interface DataSourceMeta {
  provider: string;
  is_mock: boolean;
  cached: boolean;
  cache_age_seconds?: number | null;
  last_updated_at?: string | null;
  retrieved_at: string;
  request_id?: string | null;
  credits_cost?: number | null;
  credits_remaining?: number | null;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  retryable: boolean;
  retry_after?: number | null;
}

export interface StationItem {
  code: string;
  name: string;
  city?: string | null;
  state?: string | null;
  zone?: string | null;
}

export interface TrainSummary {
  train_number: string;
  train_name: string;
  train_type?: string | null;
  from_station_code: string;
  to_station_code: string;
  source_station_code?: string | null;
  destination_station_code?: string | null;
  departure_time: string;
  arrival_time: string;
  duration: string;
  duration_minutes: number;
  running_days: string[];
  classes: string[];
}

export interface TrainSearchResponse {
  success: boolean;
  from_station: string;
  to_station: string;
  journey_date: string;
  quota: string;
  total_before_filters: number;
  trains: TrainSummary[];
  meta: DataSourceMeta;
}

export interface ConfirmationProbability {
  percentage?: number | null;
  label?: string | null;
  text?: string | null;
}

export interface ClassAvailabilityItem {
  class_code: string;
  status: AvailabilityStatus;
  availability_text: string;
  available_count?: number | null;
  rac_count?: number | null;
  waitlist_count?: number | null;
  fare?: number | null;
  total_fare?: number | null;
  confirmation_probability?: ConfirmationProbability | null;
  last_updated_at?: string | null;
}

export interface SeatAvailabilityResponse {
  success: boolean;
  train_number: string;
  train_name?: string | null;
  from_station_code: string;
  to_station_code: string;
  journey_date: string;
  quota: string;
  classes: ClassAvailabilityItem[];
  meta: DataSourceMeta;
}

export interface CalendarDayClassStatus {
  class_code: string;
  status: AvailabilityStatus;
  availability_text: string;
  available_count?: number | null;
  rac_count?: number | null;
  waitlist_count?: number | null;
  fare?: number | null;
  last_updated_at?: string | null;
}

export interface CalendarDayEntry {
  date: string;
  classes: CalendarDayClassStatus[];
}

export interface AvailabilityCalendarResponse {
  success: boolean;
  train_number: string;
  from_station_code: string;
  to_station_code: string;
  quota: string;
  start_date: string;
  end_date: string;
  supported_classes: string[];
  days: CalendarDayEntry[];
  meta: DataSourceMeta;
}

export interface FareClassItem {
  class_code: string;
  base_fare?: number | null;
  reservation_charge?: number | null;
  superfast_charge?: number | null;
  gst?: number | null;
  total_fare?: number | null;
}

export interface FareEstimateResponse {
  success: boolean;
  train_number: string;
  from_station_code: string;
  to_station_code: string;
  quota: string;
  fares: FareClassItem[];
  meta: DataSourceMeta;
}

export interface FavouriteItem {
  id: number;
  train_number: string;
  train_name: string;
  from_station: string;
  to_station: string;
  preferred_class?: string | null;
  preferred_quota: string;
  notes?: string | null;
  created_at: string;
}

export interface SearchHistoryItem {
  id: number;
  from_station: string;
  to_station: string;
  journey_date: string;
  departure_from?: string | null;
  departure_to?: string | null;
  results_count: number;
  searched_at: string;
}

export interface UserPreference {
  default_quota: string;
  default_class: string;
  auto_refresh_enabled: boolean;
  auto_refresh_interval_seconds: number;
}

export interface ApiUsageSummary {
  total_requests: number;
  requests_today: number;
  requests_this_month: number;
  successful_requests: number;
  failed_requests: number;
  rate_limit_errors: number;
  cache_hits: number;
  estimated_credits_used: number;
  latest_credits_remaining?: number | null;
}

export interface ApiUsageLogItem {
  id: number;
  endpoint: string;
  method: string;
  status_code: number;
  success: boolean;
  rate_limited: boolean;
  cache_hit: boolean;
  credits_cost: number;
  credits_remaining?: number | null;
  error_code?: string | null;
  latency_ms: number;
  created_at: string;
}

export interface ApiUsageDashboardResponse {
  success: boolean;
  summary: ApiUsageSummary;
  recent_logs: ApiUsageLogItem[];
  mock_mode_active: boolean;
}

export interface HealthResponse {
  status: string;
  database: string;
  redis: string;
  railcore_configured: boolean;
  mock_fallback_active: boolean;
}
