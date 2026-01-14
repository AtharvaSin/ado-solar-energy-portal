/**
 * InsightsQueryBar - Natural language insights query component
 *
 * Provides a search-like interface for asking natural language questions
 * about wind farm data, forecasts, health cases, and operations.
 */

import { FC, useState, useCallback, FormEvent, KeyboardEvent } from 'react';
import { Search, Sparkles, Loader2, X, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryInsights } from '@/hooks';

export interface InsightsQueryBarProps {
  placeholder?: string;
  siteId?: string;
  turbineId?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  className?: string;
}

const sourceTypeLabels: Record<string, string> = {
  forecast: 'Forecast',
  health: 'Health Case',
  ticket: 'Ticket',
  scada: 'SCADA Data',
};

const sourceTypeColors: Record<string, string> = {
  forecast: 'text-aurora-cyan',
  health: 'text-status-high',
  ticket: 'text-aurora-purple',
  scada: 'text-status-medium',
};

export const InsightsQueryBar: FC<InsightsQueryBarProps> = ({
  placeholder = 'Ask a question about your wind farm...',
  siteId,
  turbineId,
  dateRange,
  className,
}) => {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const queryMutation = useQueryInsights();

  const handleSubmit = useCallback(
    (e?: FormEvent): void => {
      e?.preventDefault();
      if (!query.trim() || queryMutation.isPending) return;

      queryMutation.mutate({
        query: query.trim(),
        context: {
          siteId,
          turbineId,
          dateRange,
        },
      });
      setIsExpanded(true);
    },
    [query, siteId, turbineId, dateRange, queryMutation]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>): void => {
      if (e.key === 'Enter' && !e.shiftKey) {
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const handleClear = useCallback((): void => {
    setQuery('');
    setIsExpanded(false);
    queryMutation.reset();
  }, [queryMutation]);

  const response = queryMutation.data;

  return (
    <div className={cn('w-full', className)}>
      {/* Search Input */}
      <form onSubmit={handleSubmit} className="relative">
        <div
          className={cn(
            'relative flex items-center',
            'bg-obsidian-800 border rounded-lg',
            'transition-all',
            isExpanded
              ? 'border-aurora-purple shadow-lg shadow-aurora-purple/10'
              : 'border-obsidian-700 hover:border-obsidian-600'
          )}
        >
          <div className="flex items-center gap-2 pl-4 text-text-muted">
            <Sparkles className="w-5 h-5 text-aurora-purple" />
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => response && setIsExpanded(true)}
            placeholder={placeholder}
            className={cn(
              'flex-1 bg-transparent px-3 py-3',
              'text-text-primary placeholder:text-text-muted',
              'focus:outline-none'
            )}
            disabled={queryMutation.isPending}
          />

          {query && !queryMutation.isPending && (
            <button
              type="button"
              onClick={handleClear}
              className="p-2 text-text-muted hover:text-text-secondary"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {queryMutation.isPending ? (
            <div className="pr-4">
              <Loader2 className="w-5 h-5 text-aurora-purple animate-spin" />
            </div>
          ) : (
            <button
              type="submit"
              disabled={!query.trim()}
              className={cn(
                'p-2 mr-2 rounded-lg transition-colors',
                query.trim()
                  ? 'bg-aurora-purple text-white hover:bg-aurora-purple/90'
                  : 'bg-obsidian-700 text-text-muted cursor-not-allowed'
              )}
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* Results Panel */}
      {isExpanded && (response || queryMutation.isError) && (
        <div
          className={cn(
            'mt-2 bg-obsidian-800 border border-obsidian-700 rounded-lg',
            'overflow-hidden shadow-lg'
          )}
        >
          {/* Error State */}
          {queryMutation.isError && (
            <div className="p-4">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-status-critical/10 border border-status-critical/20">
                <X className="w-5 h-5 text-status-critical flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-status-critical">
                    Failed to process query
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="mt-2 text-sm text-aurora-cyan hover:text-aurora-cyan/80 underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Response */}
          {response && (
            <div className="p-4 space-y-4">
              {/* Query Echo */}
              <div className="flex items-start gap-2 text-sm">
                <Search className="w-4 h-4 text-text-muted mt-0.5" />
                <span className="text-text-secondary italic">
                  &quot;{response.query}&quot;
                </span>
              </div>

              {/* Response Text */}
              <div className="pl-6">
                <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                  {response.response}
                </p>
              </div>

              {/* Sources */}
              {response.sources && response.sources.length > 0 && (
                <div className="pt-3 border-t border-obsidian-700">
                  <p className="text-xs text-text-muted uppercase tracking-wider mb-2">
                    Sources
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {response.sources.map((source, index) => (
                      <button
                        key={index}
                        type="button"
                        className={cn(
                          'flex items-center gap-1.5 px-2 py-1 rounded text-xs',
                          'bg-obsidian-700 hover:bg-obsidian-600 transition-colors',
                          sourceTypeColors[source.type] || 'text-text-secondary'
                        )}
                      >
                        <span>{sourceTypeLabels[source.type] || source.type}</span>
                        <span className="text-text-muted">
                          ({Math.round(source.relevance * 100)}%)
                        </span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-obsidian-700">
                <div className="flex items-center gap-1 text-xs text-text-muted">
                  <Sparkles className="w-3 h-3" />
                  <span>Powered by GPT-4</span>
                </div>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs text-aurora-cyan hover:text-aurora-cyan/80"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Suggestions (when empty) */}
      {!isExpanded && !query && (
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            'What is the expected power output for tomorrow?',
            'Show me turbines with recent gearbox issues',
            'Which sites have the highest availability?',
          ].map((suggestion, index) => (
            <button
              key={index}
              type="button"
              onClick={() => {
                setQuery(suggestion);
              }}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm',
                'bg-obsidian-800 border border-obsidian-700',
                'text-text-secondary hover:text-text-primary hover:border-obsidian-600',
                'transition-colors'
              )}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
