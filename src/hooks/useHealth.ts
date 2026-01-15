/**
 * Health Case Data Access Hooks
 *
 * Custom React hooks for fetching predictive health monitoring cases
 * using TanStack Query (React Query) with MSW fallback support.
 */

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type { HealthCase, Severity } from '@/lib/types';

/**
 * Query key factory for health cases
 */
export const healthKeys = {
  all: ['health'] as const,
  cases: () => [...healthKeys.all, 'cases'] as const,
  caseList: (severity?: Severity) =>
    [...healthKeys.cases(), { severity }] as const,
  details: () => [...healthKeys.all, 'detail'] as const,
  detail: (caseId: string) => [...healthKeys.details(), caseId] as const,
};

/**
 * Fetches health cases from the API with optional severity filter
 * @param severity - Optional severity level to filter cases
 * @returns Promise resolving to array of HealthCase objects
 */
async function fetchHealthCases(severity?: Severity): Promise<HealthCase[]> {
  const endpoint = severity
    ? `/health/cases?severity=${encodeURIComponent(severity)}`
    : '/health/cases';

  return apiFetch<HealthCase[]>(endpoint);
}

/**
 * Fetches a single health case by ID from the API
 * @param caseId - The health case ID to fetch
 * @returns Promise resolving to a HealthCase object
 */
async function fetchHealthCase(caseId: string): Promise<HealthCase> {
  return apiFetch<HealthCase>(`/health/cases/${encodeURIComponent(caseId)}`);
}

/**
 * Hook to fetch health cases with optional severity filter
 * @param severity - Optional severity level to filter by ('critical' | 'high' | 'medium' | 'low')
 * @returns TanStack Query result containing array of HealthCase objects
 * @example
 * const { data: allCases } = useHealthCases(); // All cases
 * const { data: criticalCases } = useHealthCases('critical'); // Only critical
 */
export const useHealthCases = (severity?: Severity) => {
  return useQuery({
    queryKey: healthKeys.caseList(severity),
    queryFn: () => fetchHealthCases(severity),
    staleTime: 2 * 60 * 1000, // 2 minutes - health cases may change frequently
  });
};

/**
 * Hook to fetch a single health case by ID
 * @param caseId - The health case ID to fetch
 * @returns TanStack Query result containing a HealthCase object
 * @example
 * const { data: healthCase, isLoading } = useHealthCase('case-001');
 */
export const useHealthCase = (caseId: string) => {
  return useQuery({
    queryKey: healthKeys.detail(caseId),
    queryFn: () => fetchHealthCase(caseId),
    enabled: Boolean(caseId),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};
