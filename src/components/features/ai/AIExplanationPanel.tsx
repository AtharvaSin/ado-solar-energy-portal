/**
 * AIExplanationPanel - Generic panel for displaying AI-generated explanations
 *
 * Displays AI content with loading states, error handling, and optional
 * regeneration capability. Used as a base component for specific AI features.
 */

import { FC, ReactNode } from 'react';
import { Sparkles, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AIExplanationPanelProps {
  title: string;
  explanation: string | null;
  isLoading: boolean;
  isError: boolean;
  error?: Error | null;
  onRegenerate?: () => void;
  cached?: boolean;
  generatedAt?: string;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  showTokenUsage?: boolean;
  icon?: ReactNode;
  className?: string;
}

export const AIExplanationPanel: FC<AIExplanationPanelProps> = ({
  title,
  explanation,
  isLoading,
  isError,
  error,
  onRegenerate,
  cached = false,
  generatedAt,
  tokenUsage,
  showTokenUsage = false,
  icon,
  className,
}) => {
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
          {icon || <Sparkles className="w-5 h-5 text-aurora-purple" />}
          <h3 className="font-medium text-text-primary">{title}</h3>
          {cached && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-aurora-cyan/10 text-aurora-cyan">
              Cached
            </span>
          )}
        </div>
        {onRegenerate && !isLoading && (
          <button
            type="button"
            onClick={onRegenerate}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm',
              'text-text-secondary hover:text-text-primary',
              'bg-obsidian-700 hover:bg-obsidian-600',
              'transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-800'
            )}
            aria-label="Regenerate explanation"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Regenerate</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-aurora-purple animate-spin" />
              <p className="text-sm text-text-secondary">
                Generating AI explanation...
              </p>
            </div>
          </div>
        )}

        {isError && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-status-critical/10 border border-status-critical/20">
            <AlertCircle className="w-5 h-5 text-status-critical flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-status-critical">
                Failed to generate explanation
              </p>
              {error && (
                <p className="text-sm text-text-secondary mt-1">
                  {error.message}
                </p>
              )}
              {onRegenerate && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  className="mt-3 text-sm text-aurora-cyan hover:text-aurora-cyan/80 underline"
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        )}

        {!isLoading && !isError && explanation && (
          <div className="space-y-4">
            <div className="prose prose-sm prose-invert max-w-none">
              <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
                {explanation}
              </p>
            </div>

            {/* Footer with metadata */}
            <div className="flex items-center justify-between pt-3 border-t border-obsidian-700">
              <div className="flex items-center gap-4 text-xs text-text-muted">
                {generatedAt && (
                  <span>
                    Generated:{' '}
                    {new Date(generatedAt).toLocaleString()}
                  </span>
                )}
                {showTokenUsage && tokenUsage && (
                  <span>
                    Tokens: {tokenUsage.totalTokens.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs text-text-muted">
                <Sparkles className="w-3 h-3" />
                <span>Powered by GPT-4</span>
              </div>
            </div>
          </div>
        )}

        {!isLoading && !isError && !explanation && (
          <div className="text-center py-8">
            <Sparkles className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-sm text-text-secondary">
              Click the button below to generate an AI explanation
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
