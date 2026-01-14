/**
 * AI Feature Components
 *
 * This barrel file exports all AI-powered UI components for the WindOps portal.
 * These components use TanStack Query mutations to interact with the backend
 * AI endpoints powered by GPT-4.
 */

// Base panel component
export { AIExplanationPanel, type AIExplanationPanelProps } from './AIExplanationPanel';

// Forecast explanation component
export { ForecastExplanation, type ForecastExplanationProps } from './ForecastExplanation';

// Health case explanation component
export { HealthCaseExplanation, type HealthCaseExplanationProps } from './HealthCaseExplanation';

// Ticket recommendation component
export { TicketRecommendation, type TicketRecommendationProps } from './TicketRecommendation';

// Natural language insights query bar
export { InsightsQueryBar, type InsightsQueryBarProps } from './InsightsQueryBar';
