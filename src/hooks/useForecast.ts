/**
 * Forecast Data Access Hooks
 *
 * Custom React hooks for fetching power production forecast data
 * using TanStack Query (React Query) with MSW fallback support.
 */

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type { ForecastPoint, ForecastRun, ForecastMetadata } from '@/lib/types';

/**
 * Response type for forecast detail endpoint
 */
export interface ForecastDetailResponse {
  run: ForecastRun;
  points: ForecastPoint[];
  metadata?: ForecastMetadata;
  siteId?: string;
}

/**
 * Extended forecast run with site-specific data
 */
export interface ForecastRunWithPoints extends ForecastRun {
  points?: ForecastPoint[];
  metadata?: ForecastMetadata;
}

/**
 * Query key factory for forecasts
 */
export const forecastKeys = {
  all: ['forecast'] as const,
  runs: () => [...forecastKeys.all, 'runs'] as const,
  latest: (horizon: string) => [...forecastKeys.all, 'latest', horizon] as const,
  details: () => [...forecastKeys.all, 'detail'] as const,
  detail: (runId: string) => [...forecastKeys.details(), runId] as const,
  detailWithSite: (runId: string, siteId: string) =>
    [...forecastKeys.details(), runId, siteId] as const,
};

/**
 * Fetches all forecast runs from the API
 * @returns Promise resolving to array of ForecastRun objects
 */
async function fetchForecastRuns(): Promise<ForecastRunWithPoints[]> {
  return apiFetch<ForecastRunWithPoints[]>('/forecast');
}

/**
 * Fetches the latest forecast run for a given horizon
 * @param horizon - The forecast horizon (e.g., 'day_ahead')
 * @returns Promise resolving to ForecastRun object
 */
async function fetchLatestForecast(horizon: string): Promise<ForecastRunWithPoints> {
  const forecasts = await apiFetch<ForecastRunWithPoints[]>('/forecast');

  // Filter by horizon and get the latest
  const filtered = Array.isArray(forecasts)
    ? forecasts.filter((f) => f.horizon === horizon)
    : [];

  if (filtered.length > 0) {
    // Sort by runTimestamp descending and return the first
    return filtered.sort(
      (a, b) =>
        new Date(b.runTimestamp).getTime() - new Date(a.runTimestamp).getTime()
    )[0];
  }

  // Return first forecast if no horizon match
  return forecasts[0];
}

/**
 * Fetches forecast detail including run metadata and forecast points
 * @param runId - The forecast run ID to fetch
 * @param siteId - Optional site ID for site-specific forecast
 * @returns Promise resolving to ForecastRunWithPoints object
 */
async function fetchForecastDetail(
  runId: string,
  siteId?: string
): Promise<ForecastRunWithPoints> {
  const forecasts = await apiFetch<ForecastRunWithPoints[]>('/forecast');

  // Find by ID or siteId
  let forecast = Array.isArray(forecasts)
    ? forecasts.find((f) => f.id === runId)
    : undefined;

  // If siteId is provided, try to find by siteId instead
  if (!forecast && siteId && Array.isArray(forecasts)) {
    forecast = forecasts.find((f) => f.siteId === siteId);
  }

  if (forecast) {
    return forecast;
  }

  throw new Error(`Forecast not found: ${runId}`);
}

/**
 * Hook to fetch all forecast runs
 * @returns TanStack Query result containing array of ForecastRun objects
 * @example
 * const { data: forecastRuns, isLoading } = useForecastRuns();
 */
export const useForecastRuns = () => {
  return useQuery({
    queryKey: forecastKeys.runs(),
    queryFn: fetchForecastRuns,
    staleTime: 15 * 60 * 1000, // 15 minutes - forecasts update less frequently
  });
};

/**
 * Hook to fetch the latest forecast for a given horizon
 * @param horizon - The forecast horizon (default: 'day_ahead')
 * @returns TanStack Query result containing ForecastRun
 * @example
 * const { data: latestForecast } = useLatestForecast('day_ahead');
 */
export const useLatestForecast = (horizon: string = 'day_ahead') => {
  return useQuery({
    queryKey: forecastKeys.latest(horizon),
    queryFn: () => fetchLatestForecast(horizon),
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

/**
 * Hook to fetch forecast detail including run info and forecast points
 * @param runId - The forecast run ID to fetch
 * @param siteId - Optional site ID for site-specific data
 * @returns TanStack Query result containing ForecastRunWithPoints
 * @example
 * const { data: forecast } = useForecast('forecast-run-001', 'site-001');
 * // Access forecast.points for the data points
 */
export const useForecast = (runId: string, siteId?: string) => {
  return useQuery({
    queryKey: siteId
      ? forecastKeys.detailWithSite(runId, siteId)
      : forecastKeys.detail(runId),
    queryFn: () => fetchForecastDetail(runId, siteId),
    enabled: Boolean(runId),
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};
