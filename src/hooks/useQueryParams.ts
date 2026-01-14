/**
 * Custom hook for URL query parameter management
 * Provides reactive access to query params with type safety
 */

import { useCallback, useMemo } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { parseQueryParams, buildUrl, QUERY_PARAMS } from '@/lib/navigation';

/**
 * Hook to get and set a single query parameter
 */
export function useQueryParam(key: string): [string | null, (value: string | null) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const value = useMemo(() => searchParams.get(key), [searchParams, key]);

  const setValue = useCallback(
    (newValue: string | null) => {
      const params = new URLSearchParams(searchParams);
      if (newValue === null) {
        params.delete(key);
      } else {
        params.set(key, newValue);
      }
      setSearchParams(params, { replace: true });
    },
    [key, searchParams, setSearchParams]
  );

  return [value, setValue];
}

/**
 * Hook to get and set multiple query parameters
 */
export function useQueryParams(): {
  params: Record<string, string | string[]>;
  setParams: (updates: Record<string, string | string[] | null | undefined>) => void;
  clearParams: () => void;
  getParam: (key: string) => string | null;
  getParamArray: (key: string) => string[];
} {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => parseQueryParams(searchParams.toString()), [searchParams]);

  const setParams = useCallback(
    (updates: Record<string, string | string[] | null | undefined>) => {
      const newParams = new URLSearchParams(searchParams);

      Object.entries(updates).forEach(([key, value]) => {
        // Remove existing values for this key
        newParams.delete(key);

        if (value === null || value === undefined) {
          // Key removed
        } else if (Array.isArray(value)) {
          value.forEach((v) => newParams.append(key, v));
        } else {
          newParams.set(key, value);
        }
      });

      setSearchParams(newParams, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const clearParams = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const getParam = useCallback(
    (key: string): string | null => {
      return searchParams.get(key);
    },
    [searchParams]
  );

  const getParamArray = useCallback(
    (key: string): string[] => {
      return searchParams.getAll(key);
    },
    [searchParams]
  );

  return {
    params,
    setParams,
    clearParams,
    getParam,
    getParamArray,
  };
}

/**
 * Hook for module-specific filter state from URL
 */
export function useFilterParams() {
  const { params, setParams, getParam, getParamArray } = useQueryParams();

  return {
    // Site/Turbine context
    siteId: getParam(QUERY_PARAMS.SITE_ID),
    turbineId: getParam(QUERY_PARAMS.TURBINE_ID),
    setSiteId: (siteId: string | null) => setParams({ [QUERY_PARAMS.SITE_ID]: siteId }),
    setTurbineId: (turbineId: string | null) => setParams({ [QUERY_PARAMS.TURBINE_ID]: turbineId }),

    // Time range
    timeRange: getParam(QUERY_PARAMS.TIME_RANGE),
    setTimeRange: (timeRange: string | null) => setParams({ [QUERY_PARAMS.TIME_RANGE]: timeRange }),

    // Health filters
    severity: getParam(QUERY_PARAMS.SEVERITY),
    component: getParam(QUERY_PARAMS.COMPONENT),
    status: getParam(QUERY_PARAMS.STATUS),
    setHealthFilters: (filters: { severity?: string; component?: string; status?: string }) =>
      setParams({
        [QUERY_PARAMS.SEVERITY]: filters.severity ?? null,
        [QUERY_PARAMS.COMPONENT]: filters.component ?? null,
        [QUERY_PARAMS.STATUS]: filters.status ?? null,
      }),

    // Ticket filters
    priority: getParam(QUERY_PARAMS.PRIORITY),
    assignee: getParam(QUERY_PARAMS.ASSIGNEE),
    healthCaseId: getParam(QUERY_PARAMS.HEALTH_CASE_ID),
    setTicketFilters: (filters: { priority?: string; assignee?: string }) =>
      setParams({
        [QUERY_PARAMS.PRIORITY]: filters.priority ?? null,
        [QUERY_PARAMS.ASSIGNEE]: filters.assignee ?? null,
      }),

    // Forecast filters
    runId: getParam(QUERY_PARAMS.RUN_ID),
    selectedHour: getParam(QUERY_PARAMS.SELECTED_HOUR),
    setForecastFilters: (filters: { runId?: string; selectedHour?: string }) =>
      setParams({
        [QUERY_PARAMS.RUN_ID]: filters.runId ?? null,
        [QUERY_PARAMS.SELECTED_HOUR]: filters.selectedHour ?? null,
      }),

    // Calculator state
    compareIds: getParamArray(QUERY_PARAMS.COMPARE_IDS),
    windSource: getParam(QUERY_PARAMS.WIND_SOURCE) as 'observed' | 'forecast' | null,
    setCalculatorState: (state: { compareIds?: string[]; windSource?: 'observed' | 'forecast' }) =>
      setParams({
        [QUERY_PARAMS.COMPARE_IDS]: state.compareIds ?? null,
        [QUERY_PARAMS.WIND_SOURCE]: state.windSource ?? null,
      }),

    // Raw access
    params,
    setParams,
    getParam,
    getParamArray,
  };
}

/**
 * Hook for navigating with module handoff
 */
export function useModuleNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const navigateWithState = useCallback(
    (path: string, params?: Record<string, string | undefined>, state?: Record<string, unknown>) => {
      const url = buildUrl(path, params);
      navigate(url, { state });
    },
    [navigate]
  );

  const getNavigationState = useCallback((): Record<string, unknown> | null => {
    return location.state as Record<string, unknown> | null;
  }, [location.state]);

  const getFromModule = useCallback((): string | null => {
    const state = getNavigationState();
    return (state?.fromModule as string) ?? null;
  }, [getNavigationState]);

  return {
    navigateWithState,
    getNavigationState,
    getFromModule,
    location,
  };
}
