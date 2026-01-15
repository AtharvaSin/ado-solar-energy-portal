/**
 * SCADA Timeseries Data Access Hooks
 *
 * Custom React hooks for fetching SCADA (Supervisory Control and Data Acquisition)
 * timeseries data using TanStack Query (React Query) with MSW fallback support.
 */

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type { ScadaTimeseries } from '@/lib/types';

/**
 * Default number of hours of SCADA data to fetch
 */
const DEFAULT_HOURS = 48;

/**
 * Query key factory for SCADA data
 */
export const scadaKeys = {
  all: ['scada'] as const,
  lists: () => [...scadaKeys.all, 'list'] as const,
  list: (inverterId: string, hours: number) =>
    [...scadaKeys.lists(), { inverterId, hours }] as const,
};

/**
 * Fetches SCADA timeseries data for an inverter
 * @param inverterId - The inverter ID to fetch SCADA data for
 * @param hours - Number of hours of historical data to fetch
 * @returns Promise resolving to ScadaTimeseries object
 */
async function fetchScada(
  inverterId: string,
  hours: number
): Promise<ScadaTimeseries> {
  // Call the specific inverter endpoint with hours parameter
  return apiFetch<ScadaTimeseries>(
    `/scada/${encodeURIComponent(inverterId)}?hours=${hours}`
  );
}

/**
 * Hook to fetch SCADA timeseries data for an inverter
 * @param inverterId - The inverter ID to fetch SCADA data for
 * @param hours - Number of hours of historical data to fetch (default: 48)
 * @returns TanStack Query result containing ScadaTimeseries object
 * @example
 * const { data: scadaData } = useScada('inverter-001'); // Default 48 hours
 * const { data: scadaData } = useScada('inverter-001', 24); // Last 24 hours
 */
export const useScada = (inverterId: string, hours: number = DEFAULT_HOURS) => {
  return useQuery({
    queryKey: scadaKeys.list(inverterId, hours),
    queryFn: () => fetchScada(inverterId, hours),
    enabled: Boolean(inverterId),
    staleTime: 1 * 60 * 1000, // 1 minute - SCADA data updates frequently
    refetchInterval: 60 * 1000, // Auto-refetch every minute for near real-time updates
  });
};
