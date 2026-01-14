/**
 * AI Feature Hooks
 *
 * Custom React hooks for AI-powered features using TanStack Query mutations.
 * These hooks call the backend AI endpoints for intelligent insights,
 * explanations, and recommendations.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPost } from '@/lib/api';
import { forecastKeys } from './useForecast';
import { healthKeys } from './useHealth';
import { ticketKeys } from './useTickets';

// =============================================================================
// Types
// =============================================================================

/**
 * Token usage statistics from AI API calls
 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/**
 * Base AI response structure
 */
interface AIResponseBase {
  generatedAt: string;
  cached: boolean;
  tokenUsage?: TokenUsage;
}

/**
 * Forecast explanation response
 */
export interface ForecastExplanationResponse extends AIResponseBase {
  forecastId: string;
  siteId: string;
  horizon: string;
  explanation: string;
}

/**
 * Health case explanation response
 */
export interface HealthExplanationResponse extends AIResponseBase {
  caseId: string;
  explanation: string;
}

/**
 * Ticket recommendation response
 */
export interface TicketRecommendationResponse extends AIResponseBase {
  caseId: string;
  recommendation: {
    title: string;
    description: string;
    priority: 'urgent' | 'high' | 'medium' | 'low';
    estimatedDuration: string;
    suggestedParts: string[];
    requiredSkills: string[];
  };
}

/**
 * Ticket analysis response
 */
export interface TicketAnalysisResponse extends AIResponseBase {
  ticketId: string;
  analysis: {
    summary: string;
    riskAssessment: string;
    priorityRecommendation: 'urgent' | 'high' | 'medium' | 'low';
    estimatedResolutionTime: string;
    suggestedActions: string[];
    relatedIssues: string[];
  };
}

/**
 * Insights query response
 */
export interface InsightsQueryResponse extends AIResponseBase {
  query: string;
  response: string;
  sources: Array<{
    type: 'forecast' | 'health' | 'ticket' | 'scada';
    id: string;
    relevance: number;
  }>;
}

/**
 * AI service status response
 */
export interface AIStatusResponse {
  available: boolean;
  model: string;
  maxTokens: number;
  rateLimitRemaining: number;
  rateLimitReset: string;
}

// =============================================================================
// Input Types
// =============================================================================

export interface ExplainForecastInput {
  forecastId: string;
  siteId: string;
  regenerate?: boolean;
}

export interface ExplainHealthCaseInput {
  caseId: string;
  regenerate?: boolean;
}

export interface RecommendTicketInput {
  caseId: string;
}

export interface AnalyzeTicketInput {
  ticketId: string;
  regenerate?: boolean;
}

export interface QueryInsightsInput {
  query: string;
  context?: {
    siteId?: string;
    turbineId?: string;
    dateRange?: {
      start: string;
      end: string;
    };
  };
}

// =============================================================================
// Query Keys
// =============================================================================

export const aiKeys = {
  all: ['ai'] as const,
  status: () => [...aiKeys.all, 'status'] as const,
  forecastExplanation: (forecastId: string) =>
    [...aiKeys.all, 'forecast', 'explanation', forecastId] as const,
  healthExplanation: (caseId: string) =>
    [...aiKeys.all, 'health', 'explanation', caseId] as const,
  ticketRecommendation: (caseId: string) =>
    [...aiKeys.all, 'health', 'recommendation', caseId] as const,
  ticketAnalysis: (ticketId: string) =>
    [...aiKeys.all, 'ticket', 'analysis', ticketId] as const,
  insights: () => [...aiKeys.all, 'insights'] as const,
};

// =============================================================================
// API Functions
// =============================================================================

async function explainForecast(
  input: ExplainForecastInput
): Promise<ForecastExplanationResponse> {
  return apiPost<ExplainForecastInput, ForecastExplanationResponse>(
    '/ai/forecast/explain',
    input
  );
}

async function explainHealthCase(
  input: ExplainHealthCaseInput
): Promise<HealthExplanationResponse> {
  return apiPost<ExplainHealthCaseInput, HealthExplanationResponse>(
    '/ai/health/explain',
    input
  );
}

async function recommendTicket(
  input: RecommendTicketInput
): Promise<TicketRecommendationResponse> {
  return apiPost<RecommendTicketInput, TicketRecommendationResponse>(
    '/ai/health/recommend-ticket',
    input
  );
}

async function analyzeTicket(
  input: AnalyzeTicketInput
): Promise<TicketAnalysisResponse> {
  return apiPost<AnalyzeTicketInput, TicketAnalysisResponse>(
    '/ai/tickets/analyze',
    input
  );
}

async function queryInsights(
  input: QueryInsightsInput
): Promise<InsightsQueryResponse> {
  return apiPost<QueryInsightsInput, InsightsQueryResponse>(
    '/ai/insights/query',
    input
  );
}

// =============================================================================
// Hooks
// =============================================================================

/**
 * Hook to get AI-powered explanation of a forecast
 * @returns TanStack Mutation for forecast explanation
 * @example
 * const explainMutation = useExplainForecast();
 * explainMutation.mutate({ forecastId: 'fc-001', siteId: 'site-001' });
 * // Access: explainMutation.data?.explanation
 */
export const useExplainForecast = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: explainForecast,
    onSuccess: (data) => {
      // Cache the explanation for future requests
      queryClient.setQueryData(
        aiKeys.forecastExplanation(data.forecastId),
        data
      );
      // Optionally invalidate forecast queries if the explanation affects cached data
      queryClient.invalidateQueries({ queryKey: forecastKeys.all });
    },
  });
};

/**
 * Hook to get AI-powered explanation of a health case
 * @returns TanStack Mutation for health case explanation
 * @example
 * const explainMutation = useExplainHealthCase();
 * explainMutation.mutate({ caseId: 'case-001' });
 * // Access: explainMutation.data?.explanation
 */
export const useExplainHealthCase = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: explainHealthCase,
    onSuccess: (data) => {
      // Cache the explanation
      queryClient.setQueryData(aiKeys.healthExplanation(data.caseId), data);
      // Invalidate health queries
      queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};

/**
 * Hook to get AI-recommended ticket from a health case
 * @returns TanStack Mutation for ticket recommendation
 * @example
 * const recommendMutation = useRecommendTicket();
 * recommendMutation.mutate({ caseId: 'case-001' });
 * // Access: recommendMutation.data?.recommendation
 */
export const useRecommendTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: recommendTicket,
    onSuccess: (data) => {
      // Cache the recommendation
      queryClient.setQueryData(
        aiKeys.ticketRecommendation(data.caseId),
        data
      );
    },
  });
};

/**
 * Hook to get AI analysis of an existing ticket
 * @returns TanStack Mutation for ticket analysis
 * @example
 * const analyzeMutation = useAnalyzeTicket();
 * analyzeMutation.mutate({ ticketId: 'ticket-001' });
 * // Access: analyzeMutation.data?.analysis
 */
export const useAnalyzeTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: analyzeTicket,
    onSuccess: (data) => {
      // Cache the analysis
      queryClient.setQueryData(aiKeys.ticketAnalysis(data.ticketId), data);
      // Invalidate ticket queries in case analysis updates priority recommendation
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    },
  });
};

/**
 * Hook for natural language insights query
 * @returns TanStack Mutation for insights query
 * @example
 * const queryMutation = useQueryInsights();
 * queryMutation.mutate({
 *   query: 'What is the expected power output for tomorrow?',
 *   context: { siteId: 'site-001' }
 * });
 * // Access: queryMutation.data?.response
 */
export const useQueryInsights = () => {
  return useMutation({
    mutationFn: queryInsights,
    // No caching for insights queries as they are always unique
  });
};
