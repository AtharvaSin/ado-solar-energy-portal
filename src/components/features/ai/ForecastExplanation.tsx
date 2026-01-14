/**
 * ForecastExplanation - AI-powered forecast explanation component
 *
 * Displays AI-generated explanations for power production forecasts,
 * including factors affecting the prediction and confidence levels.
 */

import { FC, useCallback } from 'react';
import { TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useExplainForecast } from '@/hooks';
import { AIExplanationPanel } from './AIExplanationPanel';

export interface ForecastExplanationProps {
  forecastId: string;
  siteId: string;
  autoLoad?: boolean;
  showTokenUsage?: boolean;
  className?: string;
}

export const ForecastExplanation: FC<ForecastExplanationProps> = ({
  forecastId,
  siteId,
  autoLoad = false,
  showTokenUsage = false,
  className,
}) => {
  const explainMutation = useExplainForecast();

  const handleGenerate = useCallback((): void => {
    explainMutation.mutate({
      forecastId,
      siteId,
      regenerate: explainMutation.data?.explanation ? true : false,
    });
  }, [forecastId, siteId, explainMutation]);

  // Auto-load on mount if requested
  if (autoLoad && !explainMutation.data && !explainMutation.isPending) {
    handleGenerate();
  }

  return (
    <div className={cn('space-y-4', className)}>
      <AIExplanationPanel
        title="Forecast Analysis"
        explanation={explainMutation.data?.explanation ?? null}
        isLoading={explainMutation.isPending}
        isError={explainMutation.isError}
        error={explainMutation.error ?? null}
        onRegenerate={handleGenerate}
        cached={explainMutation.data?.cached}
        generatedAt={explainMutation.data?.generatedAt}
        tokenUsage={explainMutation.data?.tokenUsage}
        showTokenUsage={showTokenUsage}
        icon={<TrendingUp className="w-5 h-5 text-aurora-cyan" />}
      />

      {/* Generate button when no explanation exists */}
      {!explainMutation.data && !explainMutation.isPending && (
        <button
          type="button"
          onClick={handleGenerate}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg',
            'bg-aurora-purple text-white font-medium',
            'hover:bg-aurora-purple/90 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-aurora-purple focus:ring-offset-2 focus:ring-offset-obsidian-900'
          )}
        >
          <TrendingUp className="w-5 h-5" />
          <span>Explain This Forecast</span>
        </button>
      )}
    </div>
  );
};
