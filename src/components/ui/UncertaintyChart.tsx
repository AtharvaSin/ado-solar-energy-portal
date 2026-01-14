import { FC, useMemo } from 'react';
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { cn } from '@/lib/utils';
import { ChartWrapper, ChartEmptyState, chartTheme } from './ChartWrapper';

/**
 * Data point with uncertainty bands (P10, P50, P90)
 * P10 = 10th percentile (lower bound)
 * P50 = 50th percentile (median/expected)
 * P90 = 90th percentile (upper bound)
 */
export interface UncertaintyDataPoint {
  /** Timestamp or x-axis value */
  timestamp: string | number | Date;
  /** 10th percentile (lower bound) */
  p10: number;
  /** 50th percentile (median) */
  p50: number;
  /** 90th percentile (upper bound) */
  p90: number;
  /** Optional: actual observed value */
  actual?: number;
}

export interface UncertaintyChartProps {
  /** Array of data points with P10, P50, P90 values */
  data: UncertaintyDataPoint[];
  /** Show P10-P90 uncertainty bands */
  showBands?: boolean;
  /** Show the actual value line if present in data */
  showActual?: boolean;
  /** Show grid lines */
  showGrid?: boolean;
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
  /** Y-axis label */
  yAxisLabel?: string;
  /** Color for median line */
  medianColor?: string;
  /** Color for uncertainty bands */
  bandColor?: string;
  /** Color for actual value line */
  actualColor?: string;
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
 * UncertaintyChart - Area chart with P10-P50-P90 probability bands
 * Perfect for displaying forecast uncertainty ranges in wind power predictions
 */
export const UncertaintyChart: FC<UncertaintyChartProps> = ({
  data,
  showBands = true,
  showActual = true,
  showGrid = true,
  title,
  subtitle,
  height = 300,
  xAxisFormatter = defaultXAxisFormatter,
  yAxisFormatter = defaultYAxisFormatter,
  yAxisLabel,
  medianColor = chartTheme.colors.primary, // aurora-cyan
  bandColor = chartTheme.colors.tertiary, // wind-500
  actualColor = chartTheme.colors.success, // green for actual
  className,
}) => {
  // Check for empty data
  const isEmpty = !data || data.length === 0;

  // Calculate min/max for y-axis domain
  const yDomain = useMemo(() => {
    if (isEmpty) return [0, 100];

    const allValues = data.flatMap((d) => [
      d.p10,
      d.p50,
      d.p90,
      ...(d.actual !== undefined ? [d.actual] : []),
    ]);
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    const padding = (max - min) * 0.1;

    return [Math.max(0, min - padding), max + padding];
  }, [data, isEmpty]);

  // Transform data to include band range for area fill
  const transformedData = useMemo(() => {
    if (isEmpty) return [];

    return data.map((point) => ({
      ...point,
      // Range for the uncertainty band (p10 to p90)
      bandRange: [point.p10, point.p90] as [number, number],
    }));
  }, [data, isEmpty]);

  // Check if any actual values exist
  const hasActualValues = useMemo(
    () => data.some((d) => d.actual !== undefined),
    [data]
  );

  // Custom tooltip
  const CustomTooltip: FC<{
    active?: boolean;
    payload?: Array<{
      value: number | [number, number];
      name: string;
      dataKey: string;
    }>;
    label?: string | number;
  }> = ({ active, payload, label }) => {
    if (!active || !payload) {
      return null;
    }

    // Find the original data point
    const dataPoint = transformedData.find(
      (d) => String(d.timestamp) === String(label)
    );

    if (!dataPoint) {
      return null;
    }

    return (
      <div className="bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600 rounded-lg px-3 py-2 shadow-lg">
        <p className="text-text-secondary text-xs mb-2">
          {xAxisFormatter(label ?? '')}
        </p>

        {/* P50 Median */}
        <div className="flex items-center gap-2 text-sm">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: medianColor }}
          />
          <span className="text-text-secondary">Expected (P50):</span>
          <span className="text-text-primary font-medium">
            {yAxisFormatter(dataPoint.p50)}
          </span>
        </div>

        {/* Uncertainty Range */}
        {showBands && (
          <div className="flex items-center gap-2 text-sm mt-1">
            <span
              className="w-2 h-2 rounded-sm"
              style={{ backgroundColor: bandColor, opacity: 0.3 }}
            />
            <span className="text-text-secondary">Range (P10-P90):</span>
            <span className="text-text-primary font-medium">
              {yAxisFormatter(dataPoint.p10)} - {yAxisFormatter(dataPoint.p90)}
            </span>
          </div>
        )}

        {/* Actual Value */}
        {showActual && dataPoint.actual !== undefined && (
          <div className="flex items-center gap-2 text-sm mt-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: actualColor }}
            />
            <span className="text-text-secondary">Actual:</span>
            <span className="text-text-primary font-medium">
              {yAxisFormatter(dataPoint.actual)}
            </span>
          </div>
        )}
      </div>
    );
  };

  // Render chart content
  const renderChart = (): JSX.Element => {
    if (isEmpty) {
      return <ChartEmptyState message="No forecast data available" />;
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={transformedData}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          {/* Gradient definitions for uncertainty band */}
          <defs>
            <linearGradient id="uncertaintyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={bandColor} stopOpacity={0.3} />
              <stop offset="95%" stopColor={bandColor} stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="medianGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={medianColor} stopOpacity={0.2} />
              <stop offset="95%" stopColor={medianColor} stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Grid */}
          {showGrid && (
            <CartesianGrid
              stroke={chartTheme.grid.stroke}
              strokeDasharray={chartTheme.grid.strokeDasharray}
              vertical={false}
            />
          )}

          {/* Axes */}
          <XAxis
            dataKey="timestamp"
            stroke={chartTheme.axis.stroke}
            tick={{ ...chartTheme.axis.tick, fontSize: chartTheme.axis.fontSize }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            tickFormatter={xAxisFormatter}
          />
          <YAxis
            stroke={chartTheme.axis.stroke}
            tick={{ ...chartTheme.axis.tick, fontSize: chartTheme.axis.fontSize }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            tickFormatter={yAxisFormatter}
            domain={yDomain}
            width={50}
            label={
              yAxisLabel
                ? {
                    value: yAxisLabel,
                    angle: -90,
                    position: 'insideLeft',
                    style: { fill: chartTheme.axis.tick.fill, fontSize: 11 },
                  }
                : undefined
            }
          />

          {/* Tooltip */}
          <Tooltip content={<CustomTooltip />} />

          {/* P10-P90 Uncertainty Band (rendered as area between two values) */}
          {showBands && (
            <>
              {/* P90 area (upper bound) */}
              <Area
                type="monotone"
                dataKey="p90"
                stroke="none"
                fill={bandColor}
                fillOpacity={0.15}
                isAnimationActive={false}
              />
              {/* P10 area to mask lower portion (uses background color) */}
              <Area
                type="monotone"
                dataKey="p10"
                stroke="none"
                fill="#1A1F2E"
                fillOpacity={1}
                isAnimationActive={false}
              />
              {/* P10 line (lower bound) */}
              <Line
                type="monotone"
                dataKey="p10"
                stroke={bandColor}
                strokeWidth={1}
                strokeDasharray="4 4"
                strokeOpacity={0.5}
                dot={false}
                isAnimationActive={false}
              />
              {/* P90 line (upper bound) */}
              <Line
                type="monotone"
                dataKey="p90"
                stroke={bandColor}
                strokeWidth={1}
                strokeDasharray="4 4"
                strokeOpacity={0.5}
                dot={false}
                isAnimationActive={false}
              />
            </>
          )}

          {/* P50 Median Line (main prediction) */}
          <Area
            type="monotone"
            dataKey="p50"
            stroke={medianColor}
            strokeWidth={2}
            fill="url(#medianGradient)"
            dot={false}
            activeDot={{
              r: 4,
              stroke: medianColor,
              strokeWidth: 2,
              fill: chartTheme.tooltip.backgroundColor,
            }}
          />

          {/* Actual Value Line (if present) */}
          {showActual && hasActualValues && (
            <Line
              type="monotone"
              dataKey="actual"
              stroke={actualColor}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                stroke: actualColor,
                strokeWidth: 2,
                fill: chartTheme.tooltip.backgroundColor,
              }}
              connectNulls
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    );
  };

  return (
    <ChartWrapper
      title={title}
      subtitle={subtitle}
      height={height}
      className={cn(className)}
    >
      {renderChart()}
    </ChartWrapper>
  );
};

/**
 * Legend component for UncertaintyChart
 * Can be used separately if custom legend placement is needed
 */
export interface UncertaintyLegendProps {
  showBands?: boolean;
  showActual?: boolean;
  medianColor?: string;
  bandColor?: string;
  actualColor?: string;
  className?: string;
}

export const UncertaintyLegend: FC<UncertaintyLegendProps> = ({
  showBands = true,
  showActual = true,
  medianColor = chartTheme.colors.primary,
  bandColor = chartTheme.colors.tertiary,
  actualColor = chartTheme.colors.success,
  className,
}) => {
  return (
    <div className={cn('flex items-center gap-4 text-xs', className)}>
      {/* Median */}
      <div className="flex items-center gap-1.5">
        <div
          className="w-4 h-0.5"
          style={{ backgroundColor: medianColor }}
        />
        <span className="text-text-secondary">Expected (P50)</span>
      </div>

      {/* Uncertainty Range */}
      {showBands && (
        <div className="flex items-center gap-1.5">
          <div
            className="w-4 h-3 rounded-sm opacity-30"
            style={{ backgroundColor: bandColor }}
          />
          <span className="text-text-secondary">Uncertainty (P10-P90)</span>
        </div>
      )}

      {/* Actual */}
      {showActual && (
        <div className="flex items-center gap-1.5">
          <div
            className="w-4 h-0.5"
            style={{ backgroundColor: actualColor }}
          />
          <span className="text-text-secondary">Actual</span>
        </div>
      )}
    </div>
  );
};
