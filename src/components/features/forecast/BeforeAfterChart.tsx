/**
 * BeforeAfterChart Component
 *
 * Displays two overlaid forecast lines (original dashed, modified solid)
 * with a delta band showing the difference area over a 48-hour horizon.
 */

import { FC, useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { cn, formatDate } from '@/lib/utils';
import { ChartWrapper, chartTheme, ChartEmptyState } from '@/components/ui/ChartWrapper';
import type { ForecastPoint } from '@/lib/types';

export interface ModifiedForecastPoint extends ForecastPoint {
  /** Modified power at P50 after scenario applied */
  modifiedPowerP50: number;
  /** Delta between original and modified */
  delta: number;
  /** Whether this point is within the outage window */
  isOutageWindow: boolean;
}

export interface BeforeAfterChartProps {
  /** Array of forecast points with original and modified values */
  data: ModifiedForecastPoint[];
  /** Chart title */
  title?: string;
  /** Chart subtitle */
  subtitle?: string;
  /** Chart height */
  height?: number;
  /** Show the outage window indicator */
  showOutageWindow?: boolean;
  /** Outage start timestamp */
  outageStart?: Date;
  /** Outage end timestamp */
  outageEnd?: Date;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Custom tooltip for the chart
 */
interface TooltipPayload {
  value: number;
  name: string;
  color: string;
  dataKey: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

const CustomTooltip: FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const originalValue = payload.find((p) => p.dataKey === 'powerP50')?.value;
  const modifiedValue = payload.find((p) => p.dataKey === 'modifiedPowerP50')?.value;
  const delta = originalValue && modifiedValue ? modifiedValue - originalValue : 0;

  return (
    <div className="bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600 rounded-lg px-4 py-3 shadow-lg">
      <p className="text-text-secondary text-xs mb-2">
        {label ? formatDate(label, 'EEE, MMM d, h:mm a') : ''}
      </p>
      <div className="space-y-1.5">
        {originalValue !== undefined && (
          <div className="flex items-center gap-2 text-sm">
            <span className="w-3 h-0.5 bg-text-muted" style={{ borderStyle: 'dashed' }} />
            <span className="text-text-secondary">Original:</span>
            <span className="text-text-primary font-medium">
              {(originalValue / 1000).toFixed(2)} MW
            </span>
          </div>
        )}
        {modifiedValue !== undefined && (
          <div className="flex items-center gap-2 text-sm">
            <span className="w-3 h-0.5 bg-aurora-cyan" />
            <span className="text-text-secondary">Modified:</span>
            <span className="text-aurora-cyan font-medium">
              {(modifiedValue / 1000).toFixed(2)} MW
            </span>
          </div>
        )}
        {delta !== 0 && (
          <div className="flex items-center gap-2 text-sm pt-1 border-t border-obsidian-700">
            <span className="text-text-secondary">Impact:</span>
            <span
              className={cn(
                'font-medium',
                delta > 0 ? 'text-status-success' : 'text-status-critical'
              )}
            >
              {delta > 0 ? '+' : ''}
              {(delta / 1000).toFixed(2)} MW
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Format x-axis timestamp
 */
const formatXAxis = (value: string): string => {
  const date = new Date(value);
  return formatDate(date, 'HH:mm');
};

/**
 * Format y-axis power value to MW
 */
const formatYAxis = (value: number): string => {
  return `${(value / 1000).toFixed(0)}`;
};

/**
 * BeforeAfterChart - Overlaid forecast comparison with delta band
 */
export const BeforeAfterChart: FC<BeforeAfterChartProps> = ({
  data,
  title = 'Forecast Comparison',
  subtitle = '48-hour horizon with scenario impact',
  height = 350,
  showOutageWindow = true,
  outageStart,
  outageEnd,
  className,
}) => {
  // Calculate chart data domain (must be before early return)
  const { minY, maxY } = useMemo(() => {
    if (!data || data.length === 0) {
      return { minY: 0, maxY: 100 };
    }
    const allValues = data.flatMap((d) => [d.powerP50, d.modifiedPowerP50]);
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    const padding = (max - min) * 0.1;
    return {
      minY: Math.max(0, min - padding),
      maxY: max + padding,
    };
  }, [data]);

  // Prepare data with delta area values (must be before early return)
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    return data.map((point) => ({
      ...point,
      // For area chart, we need upper and lower bounds
      deltaUpper: Math.max(point.powerP50, point.modifiedPowerP50),
      deltaLower: Math.min(point.powerP50, point.modifiedPowerP50),
    }));
  }, [data]);

  // Check for empty data
  if (!data || data.length === 0) {
    return (
      <ChartWrapper title={title} subtitle={subtitle} height={height} className={className}>
        <ChartEmptyState message="No forecast data available" />
      </ChartWrapper>
    );
  }

  // Custom legend
  const renderLegend = (): JSX.Element => (
    <div className="flex items-center justify-center gap-6 pt-2">
      <div className="flex items-center gap-2">
        <span
          className="w-6 h-0.5 bg-text-muted"
          style={{ borderTop: '2px dashed #94A3B8' }}
        />
        <span className="text-xs text-text-secondary">Original Forecast</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-6 h-0.5 bg-aurora-cyan" />
        <span className="text-xs text-text-secondary">Modified Forecast</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-4 h-4 bg-status-critical/30 rounded-sm" />
        <span className="text-xs text-text-secondary">Impact Delta</span>
      </div>
    </div>
  );

  return (
    <ChartWrapper title={title} subtitle={subtitle} height={height} className={className}>
      <div className="h-full flex flex-col">
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="deltaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0.05} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke={chartTheme.grid.stroke}
                strokeDasharray={chartTheme.grid.strokeDasharray}
                vertical={false}
              />

              <XAxis
                dataKey="timestamp"
                stroke={chartTheme.axis.stroke}
                tick={{ ...chartTheme.axis.tick, fontSize: 10 }}
                tickLine={{ stroke: chartTheme.axis.stroke }}
                axisLine={{ stroke: chartTheme.axis.stroke }}
                tickFormatter={formatXAxis}
                interval="preserveStartEnd"
                minTickGap={50}
              />

              <YAxis
                stroke={chartTheme.axis.stroke}
                tick={{ ...chartTheme.axis.tick, fontSize: 10 }}
                tickLine={{ stroke: chartTheme.axis.stroke }}
                axisLine={{ stroke: chartTheme.axis.stroke }}
                tickFormatter={formatYAxis}
                width={40}
                domain={[minY, maxY]}
                label={{
                  value: 'MW',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#94A3B8',
                  fontSize: 11,
                }}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* Outage window reference area */}
              {showOutageWindow && outageStart && outageEnd && (
                <>
                  <ReferenceLine
                    x={outageStart.toISOString()}
                    stroke="#EF4444"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    label={{
                      value: 'Start',
                      fill: '#EF4444',
                      fontSize: 10,
                      position: 'top',
                    }}
                  />
                  <ReferenceLine
                    x={outageEnd.toISOString()}
                    stroke="#22C55E"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    label={{
                      value: 'End',
                      fill: '#22C55E',
                      fontSize: 10,
                      position: 'top',
                    }}
                  />
                </>
              )}

              {/* Delta area between the two forecasts */}
              <Area
                type="monotone"
                dataKey="deltaUpper"
                stroke="none"
                fill="url(#deltaGradient)"
                fillOpacity={1}
                baseValue="dataMin"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="deltaLower"
                stroke="none"
                fill="#1A1F2E"
                fillOpacity={1}
                baseValue="dataMin"
                isAnimationActive={false}
              />

              {/* Original forecast line (dashed) */}
              <Line
                type="monotone"
                dataKey="powerP50"
                name="Original"
                stroke="#94A3B8"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={false}
                activeDot={{
                  r: 4,
                  stroke: '#94A3B8',
                  strokeWidth: 2,
                  fill: '#1A1F2E',
                }}
              />

              {/* Modified forecast line (solid) */}
              <Line
                type="monotone"
                dataKey="modifiedPowerP50"
                name="Modified"
                stroke="#00D4FF"
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 4,
                  stroke: '#00D4FF',
                  strokeWidth: 2,
                  fill: '#1A1F2E',
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        {renderLegend()}
      </div>
    </ChartWrapper>
  );
};
