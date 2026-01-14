/**
 * Inverter Data Access Hooks
 *
 * Custom React hooks for fetching and managing inverter data
 * using TanStack Query (React Query) with MSW fallback support.
 */

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type { Inverter } from '@/lib/types';

/**
 * Query key factory for inverters
 */
export const inverterKeys = {
  all: ['inverters'] as const,
  lists: () => [...inverterKeys.all, 'list'] as const,
  list: (siteId?: string) => [...inverterKeys.lists(), { siteId }] as const,
  details: () => [...inverterKeys.all, 'detail'] as const,
  detail: (id: string) => [...inverterKeys.details(), id] as const,
};

/**
 * Fetches inverters with optional site filter
 * @param siteId - Optional site ID to filter inverters
 * @returns Promise resolving to array of Inverter objects
 */
async function fetchInverters(siteId?: string): Promise<Inverter[]> {
  const endpoint = siteId
    ? `/inverters?siteId=${encodeURIComponent(siteId)}`
    : '/inverters';

  const inverters = await apiFetch<Inverter[]>(endpoint);

  // For static fallback, filter client-side if siteId provided
  if (siteId && Array.isArray(inverters)) {
    return inverters.filter((i) => i.siteId === siteId);
  }

  return inverters;
}

/**
 * Hook to fetch inverters with optional site filter
 * @param siteId - Optional site ID to filter inverters by
 * @returns TanStack Query result containing array of Inverter objects
 * @example
 * const { data: inverters } = useInverters(); // All inverters
 * const { data: siteInverters } = useInverters('site-001'); // Filtered by site
 */
export const useInverters = (siteId?: string) => {
  return useQuery({
    queryKey: inverterKeys.list(siteId),
    queryFn: () => fetchInverters(siteId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to fetch a single inverter by ID
 * @param id - The inverter ID to fetch
 * @returns TanStack Query result containing an Inverter object
 * @example
 * const { data: inverter, isLoading, error } = useInverter('inverter-001');
 */
export const useInverter = (id: string) => {
  return useQuery({
    queryKey: inverterKeys.detail(id),
    queryFn: () => apiFetch<Inverter>(`/inverters/${id}`),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
