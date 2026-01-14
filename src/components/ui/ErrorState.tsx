import { FC } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * ErrorState - Error display with optional retry button
 * Uses red status color for critical appearance
 */
export const ErrorState: FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-6 text-center',
        className
      )}
      role="alert"
      aria-live="assertive"
    >
      {/* Error icon */}
      <div
        className={cn(
          'w-16 h-16 rounded-full flex items-center justify-center mb-4',
          'bg-status-critical/10 border border-status-critical/20'
        )}
      >
        <AlertCircle
          className="w-8 h-8 text-status-critical"
          aria-hidden="true"
        />
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>

      {/* Error message */}
      <p className="text-sm text-text-secondary max-w-md mb-6">{message}</p>

      {/* Retry button */}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-lg',
            'font-medium text-sm transition-colors',
            'bg-obsidian-700 text-text-primary',
            'hover:bg-obsidian-600',
            'focus:outline-none focus:ring-2 focus:ring-status-critical focus:ring-offset-2 focus:ring-offset-obsidian-800'
          )}
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
};
