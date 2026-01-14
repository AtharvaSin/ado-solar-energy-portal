import { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ChartWrapperProps {
  /** Optional chart title */
  title?: string;
  /** Optional chart subtitle/description */
  subtitle?: string;
  /** Show legend placeholder area */
  legend?: boolean;
  /** Chart content (recharts components) */
  children: ReactNode;
  /** Chart height in pixels */
  height?: number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Chart theme configuration for recharts components
 * Use these values when configuring recharts axes, grids, and tooltips
 * Updated for Solar Energy theme
 */
export const chartTheme = {
  axis: {
    stroke: '#3A4256', // obsidian-500
    tick: { fill: '#94A3B8' }, // text-secondary
    fontSize: 12,
  },
  grid: {
    stroke: '#252A3B', // obsidian-700
    strokeDasharray: '3 3',
  },
  tooltip: {
    backgroundColor: '#1A1F2E', // obsidian-800
    border: '1px solid #252A3B', // obsidian-700
    borderRadius: 8,
    color: '#F8FAFC', // text-primary
  },
  colors: {
    // Primary metrics
    primary: '#10B981',     // sustain-500 - power/generation
    secondary: '#F59E0B',   // solar-500 - irradiance
    tertiary: '#8B5CF6',    // aurora-purple - AI/predictions
    quaternary: '#EF4444',  // ember-500 - temperature

    // Status colors
    success: '#22C55E',     // status-success
    warning: '#FBBF24',     // status-medium/solar
    danger: '#EF4444',      // status-critical

    // Chart-specific
    power: '#10B981',
    irradiance: '#FBBF24',
    temperature: '#EF4444',
    efficiency: '#8B5CF6',
    forecast: '#F59E0B',
    forecastBand: 'rgba(245, 158, 11, 0.15)',
  },
} as const;

/**
 * Custom tooltip styles as CSS object for recharts Tooltip component
 */
export const tooltipStyles = {
  contentStyle: {
    backgroundColor: chartTheme.tooltip.backgroundColor,
    border: chartTheme.tooltip.border,
    borderRadius: chartTheme.tooltip.borderRadius,
    color: chartTheme.tooltip.color,
    padding: '12px 16px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
  },
  labelStyle: {
    color: '#94A3B8', // text-secondary
    marginBottom: '8px',
    fontSize: '12px',
    fontWeight: 500,
  },
  itemStyle: {
    color: '#F8FAFC', // text-primary
    fontSize: '13px',
    padding: '2px 0',
  },
} as const;

/**
 * ChartWrapper - Base container for all chart components
 * Provides consistent dark theme styling, title/subtitle, and responsive layout
 */
export const ChartWrapper: FC<ChartWrapperProps> = ({
  title,
  subtitle,
  legend = false,
  children,
  height = 300,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg overflow-hidden',
        className
      )}
    >
      {/* Header section with title and subtitle */}
      {(title || subtitle) && (
        <div className="px-4 py-3 border-b border-obsidian-700">
          {title && (
            <h3 className="text-text-primary font-medium text-sm">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-text-secondary text-xs mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Chart content area */}
      <div
        className="p-4"
        style={{ height: `${height}px` }}
      >
        {children}
      </div>

      {/* Optional legend area */}
      {legend && (
        <div className="px-4 py-2 border-t border-obsidian-700 flex items-center justify-center gap-4">
          {/* Legend items are typically rendered by recharts Legend component */}
          {/* This area provides consistent spacing if custom legend is needed */}
        </div>
      )}
    </div>
  );
};

/**
 * Empty state component for charts with no data
 */
export interface ChartEmptyStateProps {
  message?: string;
  className?: string;
}

export const ChartEmptyState: FC<ChartEmptyStateProps> = ({
  message = 'No data available',
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center h-full text-text-secondary',
        className
      )}
    >
      <svg
        className="w-12 h-12 mb-3 text-obsidian-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
        />
      </svg>
      <span className="text-sm">{message}</span>
    </div>
  );
};
