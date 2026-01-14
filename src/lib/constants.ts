/**
 * Route paths for the application
 */
export const ROUTES = {
  // Root
  HOME: '/',

  // Module A - Solar Energy Generation Calculator
  CALCULATOR: '/module-a',
  CALCULATOR_INVERTER: '/module-a/inverter/:id',
  CALCULATOR_COMPARE: '/module-a/compare',
  CALCULATOR_SCENARIOS: '/module-a/scenarios',

  // Module B - Forecast & AI Impact
  FORECAST: '/module-b',
  FORECAST_EVIDENCE: '/module-b/evidence',
  FORECAST_WHAT_IF: '/module-b/what-if',
  FORECAST_HISTORY: '/module-b/history',

  // Module C - Asset Health
  HEALTH: '/module-c',
  HEALTH_INBOX: '/module-c/inbox',
  HEALTH_CASE: '/module-c/case/:id',
  HEALTH_STATUS: '/module-c/status',

  // Module D - Ticket Management
  TICKETS: '/module-d',
  TICKETS_CALENDAR: '/module-d/calendar',
  TICKETS_DETAIL: '/module-d/tickets/:id',
  TICKETS_ANALYTICS: '/module-d/analytics',
} as const;

/**
 * Navigation sections for the sidebar
 */
export const NAV_SECTIONS = [
  {
    title: 'Operations',
    items: [
      { name: 'Map Explorer', path: ROUTES.CALCULATOR, icon: 'Map' },
      { name: 'Forecast', path: ROUTES.FORECAST, icon: 'TrendingUp' },
    ],
  },
  {
    title: 'Reliability',
    items: [
      { name: 'Asset Health', path: ROUTES.HEALTH, icon: 'HeartPulse' },
    ],
  },
  {
    title: 'Execution',
    items: [
      { name: 'Tickets', path: ROUTES.TICKETS, icon: 'Ticket' },
    ],
  },
] as const;

/**
 * Inverter status values
 */
export const INVERTER_STATUS = {
  GENERATING: 'generating',
  LIMITED: 'limited',
  STANDBY: 'standby',
  OFFLINE: 'offline',
  FAULT: 'fault',
  MAINTENANCE: 'maintenance',
} as const;

/**
 * Ticket status values
 */
export const TICKET_STATUS = {
  NEW: 'new',
  TRIAGED: 'triaged',
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  WAITING_PARTS: 'waiting_parts',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
} as const;

/**
 * Health prediction severity levels
 */
export const SEVERITY = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
} as const;

/**
 * Solar PV components that can have health predictions
 */
export const COMPONENTS = {
  INVERTER: 'inverter',
  MPPT: 'mppt',
  DC_COMBINER: 'dc_combiner',
  STRING: 'string',
  MODULE: 'module',
  TRACKER: 'tracker',
  TRANSFORMER: 'transformer',
  JUNCTION_BOX: 'junction_box',
  WIRING: 'wiring',
  SURGE_PROTECTION: 'surge_protection',
  MONITORING: 'monitoring',
} as const;

/**
 * Time range presets for filtering
 */
export const TIME_RANGES = {
  NOW: 'now',
  LAST_24H: '24h',
  LAST_7D: '7d',
  LAST_30D: '30d',
  CUSTOM: 'custom',
} as const;

/**
 * API delay constants for simulating network latency
 */
export const API_DELAYS = {
  STANDARD: 300,
  AI_OPERATION: 2000,
  SEARCH: 150,
} as const;

/**
 * Chart colors for consistent visualization
 */
export const CHART_COLORS = {
  primary: '#F59E0B',      // Solar amber
  secondary: '#8B5CF6',    // Aurora purple
  tertiary: '#00D4FF',     // Aurora cyan
  danger: '#EF4444',       // Critical red
  warning: '#EAB308',      // Medium yellow
  success: '#22C55E',      // Success green
  muted: '#64748B',        // Muted text
} as const;

/**
 * Data refresh intervals (in milliseconds)
 */
export const REFRESH_INTERVALS = {
  SCADA: 60000,           // 1 minute
  FORECAST: 300000,       // 5 minutes
  HEALTH: 300000,         // 5 minutes
  TICKETS: 120000,        // 2 minutes
} as const;

/**
 * Pagination defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
} as const;

/**
 * Feature flags
 */
export const FEATURES = {
  DEMO_MODE: import.meta.env.VITE_DEMO_MODE === 'true',
} as const;
