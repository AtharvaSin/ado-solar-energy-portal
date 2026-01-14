/**
 * Mock Data Barrel Export
 *
 * Central export point for all mock data used in the SolarOps SaaS demo.
 * Import from this file to access all mock entities and helper functions.
 */

// Sites
export {
  mockSites,
  mockSiteSummaries,
  getSiteById,
  getSiteSummaryById,
} from './sites';

// Inverters
export {
  mockInverters,
  mockInverterSummaries,
  inverterModels,
  getInverterById,
  getInvertersBySiteId,
  getInverterSummaryById,
} from './inverters';

// SCADA Data
export {
  mockScadaData,
  getScadaByInverterId,
  getLatestScadaPoint,
  getScadaInRange,
  getScadaAggregation,
  getDailyProduction,
  getAnomalyIndicators,
  getAnomalousInverters,
} from './scada';

// Forecasts
export {
  mockForecastRuns,
  mockForecastPoints,
  mockForecastMetadata,
  getForecastRunById,
  getForecastPoints,
  getLatestForecastRun,
  getForecastDetail,
  getAllForecastRuns,
  getActiveForecastRuns,
  getPreviousRunByHorizon,
  getUniqueProviders,
} from './forecasts';

// Health Cases
export {
  mockHealthCases,
  getHealthCaseById,
  getHealthCasesByInverterId,
  getHealthCasesBySiteId,
  getHealthCasesBySeverity,
  getHealthCasesByStatus,
  getHealthCaseSummaryBySite,
  getNewHealthCases,
  getUrgentHealthCases,
} from './health';

// Tickets
export {
  mockTickets,
  getTicketById,
  getTicketsBySiteId,
  getTicketsByInverterId,
  getTicketsByStatus,
  getTicketsByPriority,
  getTicketsByAssignee,
  getOpenTickets,
  getSlaBreachedTickets,
  getTicketsLinkedToCases,
  getTicketSummaryBySite,
  getAllAssignees,
} from './tickets';

// Re-export types for convenience
export type { Site, SiteSummary, SiteStatus } from '@/lib/types/site';
export type {
  Inverter,
  InverterModel,
  InverterSummary,
  InverterStatus,
} from '@/lib/types/inverter';
export type {
  ScadaPoint,
  ScadaTimeseries,
  ScadaResolution,
  ScadaAggregation,
  ScadaSnapshot,
} from '@/lib/types/scada';
export type {
  ForecastRun,
  ForecastPoint,
  ForecastDetail,
  ForecastMetadata,
  ForecastStatus,
  ForecastHorizon,
  ForecastRiskFlag,
  ForecastAccuracy,
} from '@/lib/types/forecast';
export type {
  HealthCase,
  Evidence,
  FailureWindow,
  Severity,
  Component,
  CaseStatus,
  HealthCaseSummary,
  HealthCaseAction,
} from '@/lib/types/health';
export type {
  Ticket,
  TicketStatus,
  Priority,
  Comment,
  TicketSummary,
  TicketAction,
  TicketFilter,
  CreateTicketPayload,
} from '@/lib/types/ticket';
