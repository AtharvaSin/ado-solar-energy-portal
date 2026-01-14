/**
 * Site Data Access Hooks
 *
 * Custom React hooks for fetching and managing site (wind farm) data
 * using TanStack Query (React Query) with MSW fallback support.
 */

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type { Site } from '@/lib/types';

/**
 * Query key factory for sites
 */
export const siteKeys = {
  all: ['sites'] as const,
  lists: () => [...siteKeys.all, 'list'] as const,
  list: (filters: string) => [...siteKeys.lists(), { filters }] as const,
  details: () => [...siteKeys.all, 'detail'] as const,
  detail: (id: string) => [...siteKeys.details(), id] as const,
};

/**
 * Hook to fetch all sites
 * @returns TanStack Query result containing array of Site objects
 * @example
 * const { data: sites, isLoading, error } = useSites();
 */
export const useSites = () => {
  return useQuery({
    queryKey: siteKeys.lists(),
    queryFn: () => apiFetch<Site[]>('/sites'),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to fetch a single site by ID
 * @param id - The site ID to fetch
 * @returns TanStack Query result containing a Site object
 * @example
 * const { data: site, isLoading, error } = useSite('site-001');
 */
export const useSite = (id: string) => {
  return useQuery({
    queryKey: siteKeys.detail(id),
    queryFn: () => apiFetch<Site>(`/sites/${id}`),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
