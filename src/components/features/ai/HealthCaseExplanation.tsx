/**
 * HealthCaseExplanation - AI-powered health case explanation component
 *
 * Displays AI-generated explanations for predictive maintenance cases,
 * including analysis of evidence signals and failure predictions.
 */

import { FC, useCallback } from 'react';
import { Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useExplainHealthCase } from '@/hooks';
import { AIExplanationPanel } from './AIExplanationPanel';

export interface HealthCaseExplanationProps {
  caseId: string;
  autoLoad?: boolean;
  showTokenUsage?: boolean;
  className?: string;
}

export const HealthCaseExplanation: FC<HealthCaseExplanationProps> = ({
  caseId,
  autoLoad = false,
  showTokenUsage = false,
  className,
}) => {
  const explainMutation = useExplainHealthCase();

  const handleGenerate = useCallback((): void => {
    explainMutation.mutate({
      caseId,
      regenerate: explainMutation.data?.explanation ? true : false,
    });
  }, [caseId, explainMutation]);

  // Auto-load on mount if requested
  if (autoLoad && !explainMutation.data && !explainMutation.isPending) {
    handleGenerate();
  }

  return (
    <div className={cn('space-y-4', className)}>
      <AIExplanationPanel
        title="Health Case Analysis"
        explanation={explainMutation.data?.explanation ?? null}
        isLoading={explainMutation.isPending}
        isError={explainMutation.isError}
        error={explainMutation.error ?? null}
        onRegenerate={handleGenerate}
        cached={explainMutation.data?.cached}
        generatedAt={explainMutation.data?.generatedAt}
        tokenUsage={explainMutation.data?.tokenUsage}
        showTokenUsage={showTokenUsage}
        icon={<Activity className="w-5 h-5 text-status-high" />}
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
          <Activity className="w-5 h-5" />
          <span>Explain This Case</span>
        </button>
      )}
    </div>
  );
};
