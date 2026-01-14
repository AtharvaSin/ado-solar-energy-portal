/**
 * SolarOps SaaS Custom Hooks
 *
 * This barrel file exports all custom React hooks for data access
 * using TanStack Query (React Query).
 */

// Site hooks
export { siteKeys, useSite, useSites } from './useSites';

// Inverter hooks
export { inverterKeys, useInverter, useInverters } from './useInverters';

// SCADA hooks
export { scadaKeys, useScada } from './useScada';

// Forecast hooks
export {
  forecastKeys,
  useForecast,
  useForecastRuns,
  useLatestForecast,
  type ForecastDetailResponse,
  type ForecastRunWithPoints,
} from './useForecast';

// Health case hooks
export { healthKeys, useHealthCase, useHealthCases } from './useHealth';

// Ticket hooks
export {
  ticketKeys,
  useCreateTicket,
  useDeleteTicket,
  useTicket,
  useTickets,
  useUpdateTicket,
  type UpdateTicketInput,
} from './useTickets';

// URL state management hooks
export {
  useQueryParam,
  useQueryParams,
  useFilterParams,
  useModuleNavigation,
} from './useQueryParams';

// AI feature hooks
export {
  aiKeys,
  useExplainForecast,
  useExplainHealthCase,
  useRecommendTicket,
  useAnalyzeTicket,
  useQueryInsights,
  type TokenUsage,
  type ForecastExplanationResponse,
  type HealthExplanationResponse,
  type TicketRecommendationResponse,
  type TicketAnalysisResponse,
  type InsightsQueryResponse,
  type AIStatusResponse,
  type ExplainForecastInput,
  type ExplainHealthCaseInput,
  type RecommendTicketInput,
  type AnalyzeTicketInput,
  type QueryInsightsInput,
} from './useAI';
