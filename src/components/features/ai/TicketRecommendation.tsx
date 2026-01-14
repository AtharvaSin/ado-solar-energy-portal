/**
 * TicketRecommendation - AI-powered ticket recommendation component
 *
 * Displays AI-generated ticket recommendations for health cases,
 * including suggested title, description, priority, and resource requirements.
 */

import { FC, useCallback } from 'react';
import { Ticket, Clock, Wrench, Users, AlertTriangle, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRecommendTicket } from '@/hooks';
import type { TicketRecommendationResponse } from '@/hooks';

export interface TicketRecommendationProps {
  caseId: string;
  onApply?: (recommendation: TicketRecommendationResponse['recommendation']) => void;
  showTokenUsage?: boolean;
  className?: string;
}

const priorityColors: Record<string, { bg: string; text: string }> = {
  urgent: { bg: 'bg-status-critical/10', text: 'text-status-critical' },
  high: { bg: 'bg-status-high/10', text: 'text-status-high' },
  medium: { bg: 'bg-status-medium/10', text: 'text-status-medium' },
  low: { bg: 'bg-aurora-cyan/10', text: 'text-aurora-cyan' },
};

export const TicketRecommendation: FC<TicketRecommendationProps> = ({
  caseId,
  onApply,
  showTokenUsage = false,
  className,
}) => {
  const recommendMutation = useRecommendTicket();

  const handleGenerate = useCallback((): void => {
    recommendMutation.mutate({ caseId });
  }, [caseId, recommendMutation]);

  const handleApply = useCallback((): void => {
    if (recommendMutation.data?.recommendation && onApply) {
      onApply(recommendMutation.data.recommendation);
    }
  }, [recommendMutation.data, onApply]);

  const recommendation = recommendMutation.data?.recommendation;
  const priorityStyle = recommendation
    ? priorityColors[recommendation.priority] || priorityColors.medium
    : priorityColors.medium;

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-obsidian-700 bg-obsidian-800/50">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-aurora-purple" />
          <h3 className="font-medium text-text-primary">AI Ticket Recommendation</h3>
          {recommendMutation.data?.cached && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-aurora-cyan/10 text-aurora-cyan">
              Cached
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Loading State */}
        {recommendMutation.isPending && (
          <div className="flex items-center justify-center py-8">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-aurora-purple animate-spin" />
              <p className="text-sm text-text-secondary">
                Generating ticket recommendation...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {recommendMutation.isError && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-status-critical/10 border border-status-critical/20">
            <AlertTriangle className="w-5 h-5 text-status-critical flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-status-critical">
                Failed to generate recommendation
              </p>
              <button
                type="button"
                onClick={handleGenerate}
                className="mt-3 text-sm text-aurora-cyan hover:text-aurora-cyan/80 underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Recommendation Display */}
        {!recommendMutation.isPending && !recommendMutation.isError && recommendation && (
          <div className="space-y-4">
            {/* Title & Priority */}
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <label className="text-xs text-text-muted uppercase tracking-wider">
                    Suggested Title
                  </label>
                  <p className="text-text-primary font-medium mt-1">
                    {recommendation.title}
                  </p>
                </div>
                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-sm font-medium capitalize',
                    priorityStyle.bg,
                    priorityStyle.text
                  )}
                >
                  {recommendation.priority}
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">
                Description
              </label>
              <p className="text-text-secondary text-sm mt-1 leading-relaxed">
                {recommendation.description}
              </p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-obsidian-700">
              {/* Duration */}
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-text-muted mt-0.5" />
                <div>
                  <label className="text-xs text-text-muted">
                    Est. Duration
                  </label>
                  <p className="text-sm text-text-primary">
                    {recommendation.estimatedDuration}
                  </p>
                </div>
              </div>

              {/* Required Skills */}
              <div className="flex items-start gap-2">
                <Users className="w-4 h-4 text-text-muted mt-0.5" />
                <div>
                  <label className="text-xs text-text-muted">
                    Required Skills
                  </label>
                  <p className="text-sm text-text-primary">
                    {recommendation.requiredSkills.join(', ') || 'General'}
                  </p>
                </div>
              </div>
            </div>

            {/* Suggested Parts */}
            {recommendation.suggestedParts.length > 0 && (
              <div className="pt-4 border-t border-obsidian-700">
                <div className="flex items-center gap-2 mb-2">
                  <Wrench className="w-4 h-4 text-text-muted" />
                  <label className="text-xs text-text-muted uppercase tracking-wider">
                    Suggested Parts
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recommendation.suggestedParts.map((part, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 rounded text-sm bg-obsidian-700 text-text-secondary"
                    >
                      {part}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-obsidian-700">
              <div className="text-xs text-text-muted">
                {showTokenUsage && recommendMutation.data?.tokenUsage && (
                  <span>
                    Tokens: {recommendMutation.data.tokenUsage.totalTokens.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm',
                    'text-text-secondary hover:text-text-primary',
                    'bg-obsidian-700 hover:bg-obsidian-600',
                    'transition-colors'
                  )}
                >
                  Regenerate
                </button>
                {onApply && (
                  <button
                    type="button"
                    onClick={handleApply}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
                      'bg-aurora-cyan text-obsidian-900',
                      'hover:bg-aurora-cyan/90 transition-colors'
                    )}
                  >
                    <Ticket className="w-4 h-4" />
                    Apply to Ticket
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!recommendMutation.isPending && !recommendMutation.isError && !recommendation && (
          <div className="text-center py-8">
            <Ticket className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-sm text-text-secondary mb-4">
              Generate an AI-powered ticket recommendation based on this health case
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              className={cn(
                'flex items-center justify-center gap-2 px-4 py-2 rounded-lg mx-auto',
                'bg-aurora-purple text-white font-medium',
                'hover:bg-aurora-purple/90 transition-colors'
              )}
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Recommendation</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
