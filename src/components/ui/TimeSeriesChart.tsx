import { FC, useMemo } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { cn } from '@/lib/utils';
import { ChartWrapper, ChartEmptyState, chartTheme } from './ChartWrapper';

/**
 * Series configuration for multi-line charts
 */
export interface ChartSeries {
  /** Data key in the data array */
  key: string;
  /** Display label for legend/tooltip */
  label: string;
  /** Line/area color */
  color: string;
  /** Optional: show as dashed line */
  dashed?: boolean;
  /** Optional: hide this series */
  hidden?: boolean;
}

/**
 * Generic time series data point
 * Must have a timestamp field and at least one numeric value
 */
export interface TimeSeriesDataPoint {
  /** Timestamp or x-axis value */
  timestamp: string | number | Date;
  /** Dynamic value fields based on series keys */
  [key: string]: string | number | Date | undefined;
}

export interface TimeSeriesChartProps {
  /** Array of data points */
  data: TimeSeriesDataPoint[];
  /** Series configuration (lines to render) */
  series: ChartSeries[];
  /** Key for x-axis data (default: 'timestamp') */
  xAxisKey?: string;
  /** Show filled area under lines */
  showArea?: boolean;
  /** Show grid lines */
  showGrid?: boolean;
  /** Show legend */
  showLegend?: boolean;
  /** Chart title */
  title?: string;
  /** Chart subtitle */
  subtitle?: string;
  /** Chart height in pixels */
  height?: number;
  /** X-axis date/time format function */
  xAxisFormatter?: (value: string | number) => string;
  /** Y-axis value format function */
  yAxisFormatter?: (value: number) => string;
  /** Tooltip value format function */
  tooltipFormatter?: (value: number, name: string) => [string, string];
  /** Additional CSS classes */
  className?: string;
}

/**
 * Default x-axis formatter for timestamps
 */
const defaultXAxisFormatter = (value: string | number): string => {
  if (typeof value === 'number') {
    return new Date(value).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return String(value);
};

/**
 * Default y-axis formatter
 */
const defaultYAxisFormatter = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k`;
  }
  return value.toFixed(0);
};

/**
 * TimeSeriesChart - Line/Area chart for time-based data visualization
 * Supports multiple series, grid lines, and both line and area rendering modes
 */
export const TimeSeriesChart: FC<TimeSeriesChartProps> = ({
  data,
  series,
  xAxisKey = 'timestamp',
  showArea = false,
  showGrid = true,
  showLegend = false,
  title,
  subtitle,
  height = 300,
  xAxisFormatter = defaultXAxisFormatter,
  yAxisFormatter = defaultYAxisFormatter,
  tooltipFormatter,
  className,
}) => {
  // Filter visible series
  const visibleSeries = useMemo(
    () => series.filter((s) => !s.hidden),
    [series]
  );

  // Check for empty data
  const isEmpty = !data || data.length === 0 || visibleSeries.length === 0;

  // Custom tooltip content
  const CustomTooltip: FC<{
    active?: boolean;
    payload?: Array<{ value: number; name: string; color: string; dataKey: string }>;
    label?: string | number;
  }> = ({ active, payload, label }) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    return (
      <div
        className="bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600 rounded-lg px-3 py-2 shadow-lg"
      >
        <p className="text-text-secondary text-xs mb-2">
          {xAxisFormatter(label ?? '')}
        </p>
        {payload.map((entry, index) => {
          const seriesConfig = series.find((s) => s.key === entry.dataKey);
          const [formattedValue, formattedName] = tooltipFormatter
            ? tooltipFormatter(entry.value, entry.name)
            : [String(entry.value?.toFixed(2) ?? 'N/A'), seriesConfig?.label ?? entry.name];

          return (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-text-secondary">{formattedName}:</span>
              <span className="text-text-primary font-medium">{formattedValue}</span>
            </div>
          );
        })}
      </div>
    );
  };

  // Render the appropriate chart type
  const renderChart = (): JSX.Element => {
    if (isEmpty) {
      return <ChartEmptyState message="No time series data available" />;
    }

    const commonProps = {
      data,
      margin: { top: 10, right: 10, left: 0, bottom: 0 },
    };

    const axisProps = {
      xAxis: {
        dataKey: xAxisKey,
        stroke: chartTheme.axis.stroke,
        tick: { ...chartTheme.axis.tick, fontSize: chartTheme.axis.fontSize },
        tickLine: { stroke: chartTheme.axis.stroke },
        axisLine: { stroke: chartTheme.axis.stroke },
        tickFormatter: xAxisFormatter,
      },
      yAxis: {
        stroke: chartTheme.axis.stroke,
        tick: { ...chartTheme.axis.tick, fontSize: chartTheme.axis.fontSize },
        tickLine: { stroke: chartTheme.axis.stroke },
        axisLine: { stroke: chartTheme.axis.stroke },
        tickFormatter: yAxisFormatter,
        width: 50,
      },
      grid: showGrid
        ? {
            stroke: chartTheme.grid.stroke,
            strokeDasharray: chartTheme.grid.strokeDasharray,
            vertical: false,
          }
        : undefined,
    };

    if (showArea) {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid {...axisProps.grid} />}
            <XAxis {...axisProps.xAxis} />
            <YAxis {...axisProps.yAxis} />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && (
              <Legend
                wrapperStyle={{ paddingTop: '20px' }}
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span className="text-text-secondary text-xs">{value}</span>
                )}
              />
            )}
            {visibleSeries.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={2}
                fill={s.color}
                fillOpacity={0.1}
                strokeDasharray={s.dashed ? '5 5' : undefined}
                dot={false}
                activeDot={{
                  r: 4,
                  stroke: s.color,
                  strokeWidth: 2,
                  fill: chartTheme.tooltip.backgroundColor,
                }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart {...commonProps}>
          {showGrid && <CartesianGrid {...axisProps.grid} />}
          <XAxis {...axisProps.xAxis} />
          <YAxis {...axisProps.yAxis} />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && (
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
              iconSize={12}
              formatter={(value) => (
                <span className="text-text-secondary text-xs">{value}</span>
              )}
            />
          )}
          {visibleSeries.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              strokeDasharray={s.dashed ? '5 5' : undefined}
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
    );
  };

  return (
    <ChartWrapper
      title={title}
      subtitle={subtitle}
      height={height}
      legend={showLegend}
      className={cn(className)}
    >
      {renderChart()}
    </ChartWrapper>
  );
};
