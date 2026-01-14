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
 * @param _hours - Number of hours of historical data to fetch (used by MSW, ignored for static)
 * @returns Promise resolving to ScadaTimeseries object
 */
async function fetchScada(
  inverterId: string,
  _hours: number
): Promise<ScadaTimeseries> {
  // For static fallback, we'll fetch all SCADA data and filter client-side
  const scadaData = await apiFetch<ScadaTimeseries[]>('/scada');

  // Find the timeseries for this inverter
  const inverterScada = Array.isArray(scadaData)
    ? scadaData.find((s) => s.inverterId === inverterId)
    : undefined;

  if (inverterScada) {
    // Filter by hours if needed (for static data, just return what we have)
    return inverterScada;
  }

  // Return empty timeseries if not found
  const now = new Date().toISOString();
  return {
    inverterId,
    points: [],
    startTime: now,
    endTime: now,
    resolution: '10min',
  };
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
