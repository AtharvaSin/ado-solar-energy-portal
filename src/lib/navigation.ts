/**
 * Navigation utilities for cross-module integration
 * Provides URL state management and module handoff functions
 */

import { ROUTES } from './constants';

/**
 * Query parameter keys used across modules
 */
export const QUERY_PARAMS = {
  // Common
  SITE_ID: 'siteId',
  TURBINE_ID: 'turbineId',
  TIME_RANGE: 'timeRange',

  // Module A (Calculator)
  WIND_SOURCE: 'windSource',
  COMPARE_IDS: 'compare',

  // Module B (Forecast)
  RUN_ID: 'runId',
  SELECTED_HOUR: 'hour',
  SHOW_BANDS: 'showBands',

  // Module C (Health)
  SEVERITY: 'severity',
  COMPONENT: 'component',
  STATUS: 'status',

  // Module D (Tickets)
  HEALTH_CASE_ID: 'healthCaseId',
  PRIORITY: 'priority',
  ASSIGNEE: 'assignee',
} as const;

/**
 * Build URL with query parameters
 */
export function buildUrl(path: string, params?: Record<string, string | string[] | undefined>): string {
  if (!params) return path;

  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      value.forEach((v) => searchParams.append(key, v));
    } else {
      searchParams.set(key, value);
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${path}?${queryString}` : path;
}

/**
 * Parse URL search params to object
 */
export function parseQueryParams(search: string): Record<string, string | string[]> {
  const params = new URLSearchParams(search);
  const result: Record<string, string | string[]> = {};

  params.forEach((value, key) => {
    const existing = result[key];
    if (existing) {
      if (Array.isArray(existing)) {
        existing.push(value);
      } else {
        result[key] = [existing, value];
      }
    } else {
      result[key] = value;
    }
  });

  return result;
}

/**
 * Module handoff configuration
 */
export interface ModuleHandoff {
  /** Target path */
  path: string;
  /** Query parameters to pass */
  params?: Record<string, string | undefined>;
  /** State to pass via navigate state */
  state?: Record<string, unknown>;
}

// ============================================================================
// Module A → B: Send to Forecast
// ============================================================================

export interface SendToForecastParams {
  siteId: string;
  turbineId?: string;
  windSource?: 'observed' | 'forecast';
}

/**
 * Create handoff from Calculator to Forecast module
 */
export function createForecastHandoff(params: SendToForecastParams): ModuleHandoff {
  return {
    path: ROUTES.FORECAST,
    params: {
      [QUERY_PARAMS.SITE_ID]: params.siteId,
      [QUERY_PARAMS.TURBINE_ID]: params.turbineId,
    },
    state: {
      fromModule: 'calculator',
      windSource: params.windSource,
    },
  };
}

// ============================================================================
// Module B → D: Create Ticket from Forecast Risk
// ============================================================================

export interface CreateTicketFromForecastParams {
  siteId: string;
  turbineId: string;
  riskHour?: string;
  impactMwh?: number;
}

/**
 * Create handoff from Forecast to Ticket creation
 */
export function createTicketFromForecastHandoff(params: CreateTicketFromForecastParams): ModuleHandoff {
  return {
    path: `${ROUTES.TICKETS}/new`,
    params: {
      [QUERY_PARAMS.SITE_ID]: params.siteId,
      [QUERY_PARAMS.TURBINE_ID]: params.turbineId,
    },
    state: {
      fromModule: 'forecast',
      riskHour: params.riskHour,
      impactMwh: params.impactMwh,
      source: 'forecast_risk',
    },
  };
}

// ============================================================================
// Module C → D: Create Ticket from Health Case
// ============================================================================

export interface CreateTicketFromHealthParams {
  healthCaseId: string;
  turbineId: string;
  siteId: string;
  component: string;
  severity: string;
}

/**
 * Create handoff from Health to Ticket creation
 */
export function createTicketFromHealthHandoff(params: CreateTicketFromHealthParams): ModuleHandoff {
  return {
    path: `${ROUTES.TICKETS}/new`,
    params: {
      [QUERY_PARAMS.HEALTH_CASE_ID]: params.healthCaseId,
      [QUERY_PARAMS.TURBINE_ID]: params.turbineId,
      [QUERY_PARAMS.SITE_ID]: params.siteId,
      [QUERY_PARAMS.COMPONENT]: params.component,
    },
    state: {
      fromModule: 'health',
      caseId: params.healthCaseId,
      severity: params.severity,
      source: 'health_prediction',
    },
  };
}

// ============================================================================
// Module D → C: View Evidence from Ticket
// ============================================================================

export interface ViewEvidenceParams {
  caseId: string;
}

/**
 * Create handoff from Ticket to Health Case
 */
export function createViewEvidenceHandoff(params: ViewEvidenceParams): ModuleHandoff {
  return {
    path: ROUTES.HEALTH_CASE.replace(':id', params.caseId),
    state: {
      fromModule: 'tickets',
    },
  };
}

// ============================================================================
// Module D → B: View Forecast Impact
// ============================================================================

export interface ViewForecastImpactParams {
  siteId: string;
  turbineId: string;
  ticketId?: string;
}

/**
 * Create handoff from Ticket to Forecast impact view
 */
export function createViewForecastImpactHandoff(params: ViewForecastImpactParams): ModuleHandoff {
  return {
    path: ROUTES.FORECAST_WHAT_IF,
    params: {
      [QUERY_PARAMS.SITE_ID]: params.siteId,
      [QUERY_PARAMS.TURBINE_ID]: params.turbineId,
    },
    state: {
      fromModule: 'tickets',
      ticketId: params.ticketId,
    },
  };
}

// ============================================================================
// Journey Helpers
// ============================================================================

/**
 * Journey 1: Opportunity Planning (A → B)
 * Select turbine in Map Explorer → View expected generation → Send to Forecast
 */
export function getOpportunityPlanningJourney(siteId: string, turbineId: string): {
  step1: string; // Map Explorer with selection
  step2: ModuleHandoff; // Forecast with context
} {
  return {
    step1: buildUrl(ROUTES.CALCULATOR, {
      [QUERY_PARAMS.SITE_ID]: siteId,
      [QUERY_PARAMS.TURBINE_ID]: turbineId,
    }),
    step2: createForecastHandoff({ siteId, turbineId }),
  };
}

/**
 * Journey 2: Reliability to Execution (C → D)
 * View prediction in Inbox → Drill into Case → Create ticket
 */
export function getReliabilityExecutionJourney(caseId: string, turbineId: string, siteId: string, component: string, severity: string): {
  step1: string; // Predictions Inbox
  step2: string; // Case Detail
  step3: ModuleHandoff; // Create Ticket
} {
  return {
    step1: ROUTES.HEALTH_INBOX,
    step2: ROUTES.HEALTH_CASE.replace(':id', caseId),
    step3: createTicketFromHealthHandoff({
      healthCaseId: caseId,
      turbineId,
      siteId,
      component,
      severity,
    }),
  };
}

/**
 * Journey 3: Commercial Compliance (B → D)
 * View 48h forecast with risk → Identify driver → Navigate to ticket management
 */
export function getCommercialComplianceJourney(siteId: string, turbineId: string): {
  step1: string; // Forecast Overview
  step2: string; // Evidence Chain
  step3: string; // Ticket Board
} {
  return {
    step1: buildUrl(ROUTES.FORECAST, {
      [QUERY_PARAMS.SITE_ID]: siteId,
    }),
    step2: buildUrl(ROUTES.FORECAST_EVIDENCE, {
      [QUERY_PARAMS.SITE_ID]: siteId,
    }),
    step3: buildUrl(ROUTES.TICKETS, {
      [QUERY_PARAMS.TURBINE_ID]: turbineId,
    }),
  };
}

/**
 * Get turbine detail URL
 */
export function getTurbineDetailUrl(turbineId: string): string {
  return ROUTES.CALCULATOR_INVERTER.replace(':id', turbineId);
}

/**
 * Get case detail URL
 */
export function getCaseDetailUrl(caseId: string): string {
  return ROUTES.HEALTH_CASE.replace(':id', caseId);
}

/**
 * Get ticket detail URL
 */
export function getTicketDetailUrl(ticketId: string): string {
  return ROUTES.TICKETS_DETAIL.replace(':id', ticketId);
}
