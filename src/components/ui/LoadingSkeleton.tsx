import { FC } from 'react';
import { cn } from '@/lib/utils';

export type SkeletonVariant = 'text' | 'card' | 'table' | 'chart';

export interface LoadingSkeletonProps {
  variant?: SkeletonVariant;
  lines?: number;
  count?: number;
  className?: string;
}

/**
 * LoadingSkeleton - Animated loading placeholders
 * Supports multiple variants for different content types
 */
export const LoadingSkeleton: FC<LoadingSkeletonProps> = ({
  variant = 'text',
  lines = 3,
  count = 1,
  className,
}) => {
  /**
   * Base skeleton element with pulse animation
   */
  const SkeletonBox: FC<{ className?: string; style?: React.CSSProperties }> = ({
    className: boxClassName,
    style,
  }) => (
    <div
      className={cn('animate-pulse bg-obsidian-700 rounded', boxClassName)}
      style={style}
      aria-hidden="true"
    />
  );

  /**
   * Text skeleton variant - multiple lines of text
   */
  const renderTextSkeleton = (): JSX.Element => (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, index) => (
        <SkeletonBox
          key={index}
          className={cn(
            'h-4',
            // Last line is shorter for natural appearance
            index === lines - 1 ? 'w-3/4' : 'w-full'
          )}
        />
      ))}
    </div>
  );

  /**
   * Card skeleton variant - simulates a KPI or info card
   */
  const renderCardSkeleton = (): JSX.Element => (
    <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4 space-y-3">
      {/* Header line */}
      <SkeletonBox className="h-4 w-1/3" />
      {/* Main value */}
      <SkeletonBox className="h-8 w-1/2" />
      {/* Trend line */}
      <div className="flex items-center gap-2">
        <SkeletonBox className="h-4 w-16" />
        <SkeletonBox className="h-4 w-24" />
      </div>
    </div>
  );

  /**
   * Table skeleton variant - simulates table rows
   */
  const renderTableSkeleton = (): JSX.Element => (
    <div className="space-y-0">
      {/* Header row */}
      <div className="flex gap-4 px-4 py-3 border-b border-obsidian-700 bg-obsidian-900/50">
        <SkeletonBox className="h-4 w-24" />
        <SkeletonBox className="h-4 w-32" />
        <SkeletonBox className="h-4 w-28" />
        <SkeletonBox className="h-4 w-20" />
        <SkeletonBox className="h-4 w-16 ml-auto" />
      </div>
      {/* Data rows */}
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex gap-4 px-4 py-3 border-b border-obsidian-700 last:border-b-0"
        >
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-4 w-32" />
          <SkeletonBox className="h-4 w-28" />
          <SkeletonBox className="h-4 w-20" />
          <SkeletonBox className="h-4 w-16 ml-auto" />
        </div>
      ))}
    </div>
  );

  /**
   * Chart skeleton variant - simulates chart loading
   */
  const renderChartSkeleton = (): JSX.Element => (
    <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4 space-y-4">
      {/* Chart title */}
      <SkeletonBox className="h-5 w-32" />
      {/* Chart area */}
      <div className="flex items-end gap-2 h-40">
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonBox
            key={index}
            className="flex-1"
            style={{
              height: `${Math.random() * 60 + 40}%`,
            }}
          />
        ))}
      </div>
      {/* X-axis labels */}
      <div className="flex justify-between">
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonBox key={index} className="h-3 w-8" />
        ))}
      </div>
    </div>
  );

  /**
   * Render appropriate skeleton based on variant
   */
  const renderSkeleton = (): JSX.Element => {
    switch (variant) {
      case 'text':
        return renderTextSkeleton();
      case 'card':
        return renderCardSkeleton();
      case 'table':
        return renderTableSkeleton();
      case 'chart':
        return renderChartSkeleton();
      default:
        return renderTextSkeleton();
    }
  };

  /**
   * For text and card variants, render multiple if count > 1
   */
  if ((variant === 'text' || variant === 'card') && count > 1) {
    return (
      <div
        className={cn('space-y-4', className)}
        role="status"
        aria-label="Loading..."
      >
        {Array.from({ length: count }).map((_, index) => (
          <div key={index}>{renderSkeleton()}</div>
        ))}
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  return (
    <div className={className} role="status" aria-label="Loading...">
      {renderSkeleton()}
      <span className="sr-only">Loading...</span>
    </div>
  );
};
