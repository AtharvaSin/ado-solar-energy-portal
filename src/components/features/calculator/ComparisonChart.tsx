/**
 * ComparisonChart Component
 *
 * Synchronized time series chart for comparing multiple inverters.
 * Supports hover sync and zoom across multiple chart instances.
 */

import { FC, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from 'recharts';
import { cn } from '@/lib/utils';
import type { ComparisonDataPoint } from '@/lib/chart-utils';

// Re-export for backwards compatibility
export type { ComparisonDataPoint } from '@/lib/chart-utils';
export { INVERTER_COLORS, TURBINE_COLORS, generateComparisonData } from '@/lib/chart-utils';

export interface InverterSeries {
  /** Inverter ID */
  id: string;
  /** Display name */
  name: string;
  /** Line color */
  color: string;
}

// Legacy alias
export type TurbineSeries = InverterSeries;

export interface ComparisonChartProps {
  /** Chart title */
  title: string;
  /** Time series data points */
  data: ComparisonDataPoint[];
  /** Inverter series configuration */
  series: InverterSeries[];
  /** Y-axis unit label */
  yAxisUnit?: string;
  /** Show chart legend */
  showLegend?: boolean;
  /** Chart height in pixels */
  height?: number;
  /** Reference line value */
  referenceLine?: {
    value: number;
    label: string;
  };
  /** Additional CSS classes */
  className?: string;
}

/**
 * Chart theme colors for the obsidian aurora theme
 */
const chartTheme = {
  axis: {
    stroke: '#4A5568',
    tick: { fill: '#A0AEC0' },
    fontSize: 11,
  },
  grid: {
    stroke: '#2D3748',
    strokeDasharray: '3 3',
  },
  tooltip: {
    backgroundColor: '#1A1F2E',
    borderColor: '#4A5568',
    textColor: '#E2E8F0',
  },
};

/**
 * ComparisonChart - Multi-turbine time series comparison
 */
export const ComparisonChart: FC<ComparisonChartProps> = ({
  title,
  data,
  series,
  yAxisUnit = '',
  showLegend = true,
  height = 280,
  referenceLine,
  className,
}) => {
  /**
   * Format timestamp for X-axis
   */
  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  /**
   * Format Y-axis values
   */
  const formatYValue = (value: number): string => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}k`;
    }
    return value.toFixed(0);
  };

  /**
   * Custom tooltip component
   */
  const CustomTooltip: FC<{
    active?: boolean;
    payload?: Array<{
      value: number;
      name: string;
      color: string;
      dataKey: string;
    }>;
    label?: number;
  }> = ({ active, payload, label }) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    return (
      <div
        className="bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600 rounded-lg px-3 py-2 shadow-lg"
      >
        <p className="text-text-secondary text-xs mb-2">
          {label ? formatTime(label) : ''}
        </p>
        {payload.map((entry, index) => {
          const inverterSeries = series.find((s) => s.id === entry.dataKey);
          return (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-text-secondary">
                {inverterSeries?.name ?? entry.name}:
              </span>
              <span className="text-text-primary font-medium">
                {entry.value?.toFixed(1) ?? 'N/A'} {yAxisUnit}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  /**
   * Check if data is empty
   */
  const isEmpty = useMemo(() => !data || data.length === 0 || series.length === 0, [data, series]);

  if (isEmpty) {
    return (
      <div
        className={cn(
          'bg-obsidian-800 border border-obsidian-700 rounded-lg p-4',
          className
        )}
      >
        <h3 className="text-sm font-medium text-text-secondary mb-4">{title}</h3>
        <div
          className="flex items-center justify-center text-text-muted"
          style={{ height }}
        >
          Select inverters to view comparison chart
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg p-4',
        className
      )}
    >
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
        {yAxisUnit && (
          <span className="text-xs text-text-muted">Unit: {yAxisUnit}</span>
        )}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            stroke={chartTheme.grid.stroke}
            strokeDasharray={chartTheme.grid.strokeDasharray}
            vertical={false}
          />
          <XAxis
            dataKey="timestamp"
            stroke={chartTheme.axis.stroke}
            tick={{ fill: chartTheme.axis.tick.fill, fontSize: chartTheme.axis.fontSize }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            tickFormatter={formatTime}
          />
          <YAxis
            stroke={chartTheme.axis.stroke}
            tick={{ fill: chartTheme.axis.tick.fill, fontSize: chartTheme.axis.fontSize }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            tickFormatter={formatYValue}
            width={50}
          />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && (
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
              iconSize={12}
              formatter={(value) => {
                const inverterSeries = series.find((s) => s.id === value);
                return (
                  <span className="text-text-secondary text-xs">
                    {inverterSeries?.name ?? value}
                  </span>
                );
              }}
            />
          )}
          {referenceLine && (
            <ReferenceLine
              y={referenceLine.value}
              stroke="#F59E0B"
              strokeDasharray="5 5"
              label={{
                value: referenceLine.label,
                position: 'right',
                fill: '#F59E0B',
                fontSize: 11,
              }}
            />
          )}
          {series.map((s) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              name={s.name}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                stroke: s.color,
                strokeWidth: 2,
                fill: chartTheme.tooltip.backgroundColor,
              }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
