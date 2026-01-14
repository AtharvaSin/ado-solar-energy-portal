/**
 * DualAxisTimeSeriesChart Component
 *
 * Displays a dual Y-axis time series chart for irradiance (left axis)
 * and AC power output (right axis) over a 24-hour period.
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
} from 'recharts';
import { cn } from '@/lib/utils';
import { ChartWrapper, chartTheme } from '@/components/ui/ChartWrapper';
import type { ScadaPoint } from '@/lib/types';

export interface DualAxisTimeSeriesChartProps {
  /** SCADA data points for the chart */
  scadaPoints: ScadaPoint[];
  /** Number of hours to display (default: 24) */
  hours?: number;
  /** Chart height in pixels */
  height?: number;
  /** Additional CSS classes */
  className?: string;
}

interface ChartDataPoint {
  timestamp: number;
  displayTime: string;
  irradiance: number;
  acPower: number;
}

/**
 * Format timestamp for X-axis display
 */
function formatTimeLabel(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * DualAxisTimeSeriesChart - Time series with irradiance and AC power output
 */
export const DualAxisTimeSeriesChart: FC<DualAxisTimeSeriesChartProps> = ({
  scadaPoints,
  hours = 24,
  height = 300,
  className,
}) => {
  // Filter and transform data for the chart
  const chartData = useMemo((): ChartDataPoint[] => {
    const now = Date.now();
    const cutoffTime = now - hours * 60 * 60 * 1000;

    return scadaPoints
      .filter((point) => new Date(point.timestamp).getTime() >= cutoffTime)
      .map((point) => {
        const timestamp = new Date(point.timestamp).getTime();
        return {
          timestamp,
          displayTime: formatTimeLabel(timestamp),
          irradiance: point.poaIrradiance,
          acPower: point.acPower,
        };
      })
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [scadaPoints, hours]);

  // Calculate domains for Y axes
  const domains = useMemo(() => {
    if (chartData.length === 0) {
      return { irradiance: [0, 1200], power: [0, 5000] };
    }

    const maxIrradiance = Math.max(...chartData.map((d) => d.irradiance), 800);
    const maxPower = Math.max(...chartData.map((d) => d.acPower), 1000);

    return {
      irradiance: [0, Math.ceil(maxIrradiance / 200) * 200],
      power: [0, Math.ceil(maxPower / 1000) * 1000],
    };
  }, [chartData]);

  // Custom tooltip with full timestamp
  const CustomTooltip: FC<{
    active?: boolean;
    payload?: Array<{
      value: number;
      dataKey: string;
      color: string;
      name: string;
      payload?: ChartDataPoint;
    }>;
    label?: number;
  }> = ({ active, payload }) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    const dataPoint = payload[0]?.payload;

    return (
      <div className="bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600 rounded-lg px-3 py-2 shadow-lg">
        <p className="text-text-secondary text-xs mb-2">
          {dataPoint
            ? new Date(dataPoint.timestamp).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : ''}
        </p>
        {payload.map((entry, index) => {
          const unit = entry.dataKey === 'irradiance' ? 'W/m2' : 'kW';
          const formattedValue =
            entry.dataKey === 'irradiance'
              ? entry.value?.toFixed(0)
              : entry.value?.toFixed(0);

          return (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-text-secondary">{entry.name}:</span>
              <span className="text-text-primary font-medium">
                {formattedValue} {unit}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const isEmpty = chartData.length === 0;

  return (
    <ChartWrapper
      title="24h Time Series"
      subtitle="Irradiance and AC power output over time"
      height={height}
      className={cn(className)}
    >
      {isEmpty ? (
        <div className="flex items-center justify-center h-full text-text-secondary">
          No time series data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
          >
            <CartesianGrid
              stroke={chartTheme.grid.stroke}
              strokeDasharray={chartTheme.grid.strokeDasharray}
              vertical={false}
            />

            {/* X Axis - Time */}
            <XAxis
              dataKey="timestamp"
              type="number"
              domain={['dataMin', 'dataMax']}
              stroke={chartTheme.axis.stroke}
              tick={{ ...chartTheme.axis.tick, fontSize: 10 }}
              tickLine={{ stroke: chartTheme.axis.stroke }}
              axisLine={{ stroke: chartTheme.axis.stroke }}
              tickFormatter={formatTimeLabel}
              interval="preserveStartEnd"
              minTickGap={40}
            />

            {/* Left Y Axis - Irradiance */}
            <YAxis
              yAxisId="irradiance"
              orientation="left"
              domain={domains.irradiance as [number, number]}
              stroke={chartTheme.colors.primary}
              tick={{ fill: chartTheme.colors.primary, fontSize: 10 }}
              tickLine={{ stroke: chartTheme.colors.primary }}
              axisLine={{ stroke: chartTheme.colors.primary }}
              tickFormatter={(value) => `${value}`}
              label={{
                value: 'W/m2',
                angle: -90,
                position: 'insideLeft',
                fill: chartTheme.colors.primary,
                fontSize: 10,
                offset: 10,
              }}
              width={45}
            />

            {/* Right Y Axis - Power Output */}
            <YAxis
              yAxisId="power"
              orientation="right"
              domain={domains.power as [number, number]}
              stroke={chartTheme.colors.quaternary}
              tick={{ fill: chartTheme.colors.quaternary, fontSize: 10 }}
              tickLine={{ stroke: chartTheme.colors.quaternary }}
              axisLine={{ stroke: chartTheme.colors.quaternary }}
              tickFormatter={(value) =>
                value >= 1000 ? `${(value / 1000).toFixed(1)}k` : `${value}`
              }
              label={{
                value: 'kW',
                angle: 90,
                position: 'insideRight',
                fill: chartTheme.colors.quaternary,
                fontSize: 10,
                offset: 10,
              }}
              width={50}
            />

            <Tooltip content={<CustomTooltip />} />

            <Legend
              wrapperStyle={{ paddingTop: '10px' }}
              iconSize={10}
              formatter={(value) => (
                <span className="text-text-secondary text-xs">{value}</span>
              )}
            />

            {/* Irradiance Line */}
            <Line
              yAxisId="irradiance"
              type="monotone"
              dataKey="irradiance"
              name="Irradiance"
              stroke={chartTheme.colors.primary}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                stroke: chartTheme.colors.primary,
                strokeWidth: 2,
                fill: chartTheme.tooltip.backgroundColor,
              }}
            />

            {/* AC Power Output Line */}
            <Line
              yAxisId="power"
              type="monotone"
              dataKey="acPower"
              name="AC Power"
              stroke={chartTheme.colors.quaternary}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                stroke: chartTheme.colors.quaternary,
                strokeWidth: 2,
                fill: chartTheme.tooltip.backgroundColor,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartWrapper>
  );
};
