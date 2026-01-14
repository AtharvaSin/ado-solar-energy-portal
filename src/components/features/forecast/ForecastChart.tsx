/**
 * ForecastChart Component
 *
 * Main forecast visualization chart showing:
 * - P50 power forecast line (solid cyan)
 * - P10-P90 uncertainty band (area, transparent)
 * - Irradiance driver as secondary line (dashed)
 * - Vertical lines for risk windows
 * - Interactive hour selection
 */

import { FC, useMemo, useCallback } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { cn, formatNumber } from '@/lib/utils';
import { chartTheme } from '@/components/ui/ChartWrapper';
import type { ForecastPoint } from '@/lib/types';

export interface ForecastChartProps {
  /** Array of forecast points to display */
  points: ForecastPoint[];
  /** Show P10-P90 uncertainty bands */
  showBands?: boolean;
  /** Show irradiance line */
  showIrradiance?: boolean;
  /** Selected hour index (for highlighting) */
  selectedHourIndex?: number | null;
  /** Callback when an hour is clicked */
  onHourClick?: (index: number, point: ForecastPoint) => void;
  /** Chart height in pixels */
  height?: number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Transform forecast points for chart display
 */
interface ChartDataPoint {
  index: number;
  timestamp: string;
  hour: string;
  dayLabel: string;
  powerP10: number;
  powerP50: number;
  powerP90: number;
  expectedIrradiance: number;
  confidence: number;
  riskFlag: string;
  isRiskWindow: boolean;
}

function transformData(points: ForecastPoint[]): ChartDataPoint[] {
  return points.map((point, index) => {
    const date = new Date(point.timestamp);
    const hour = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      hour12: false,
    });
    const dayLabel = date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    return {
      index,
      timestamp: point.timestamp,
      hour,
      dayLabel,
      // Convert kW to MW for display
      powerP10: point.powerP10 / 1000,
      powerP50: point.powerP50 / 1000,
      powerP90: point.powerP90 / 1000,
      expectedIrradiance: point.expectedIrradiance,
      confidence: point.confidence,
      riskFlag: point.riskFlag,
      isRiskWindow: point.riskFlag === 'high' || point.riskFlag === 'medium',
    };
  });
}

/**
 * Find continuous risk window regions
 */
interface RiskRegion {
  startIndex: number;
  endIndex: number;
  severity: 'high' | 'medium';
}

function findRiskRegions(data: ChartDataPoint[]): RiskRegion[] {
  const regions: RiskRegion[] = [];
  let currentRegion: RiskRegion | null = null;

  data.forEach((point, index) => {
    if (point.riskFlag === 'high' || point.riskFlag === 'medium') {
      if (!currentRegion) {
        currentRegion = {
          startIndex: index,
          endIndex: index,
          severity: point.riskFlag as 'high' | 'medium',
        };
      } else {
        currentRegion.endIndex = index;
        // Upgrade severity if we hit a high
        if (point.riskFlag === 'high') {
          currentRegion.severity = 'high';
        }
      }
    } else {
      if (currentRegion) {
        regions.push(currentRegion);
        currentRegion = null;
      }
    }
  });

  // Don't forget the last region if it extends to the end
  if (currentRegion) {
    regions.push(currentRegion);
  }

  return regions;
}

/**
 * Format x-axis tick to show hour or day boundary
 */
const formatXAxisTick = (value: string, _: number, data: ChartDataPoint[]): string => {
  if (data.length === 0) return value;

  const point = data.find((d) => d.hour === value);
  if (!point) return value;

  // Show day label at midnight (00:00)
  if (point.hour === '00') {
    return point.dayLabel;
  }

  // Show hour for other ticks
  return point.hour;
};

export const ForecastChart: FC<ForecastChartProps> = ({
  points,
  showBands = true,
  showIrradiance = true,
  selectedHourIndex = null,
  onHourClick,
  height = 350,
  className,
}) => {
  const chartData = useMemo(() => transformData(points), [points]);
  const riskRegions = useMemo(() => findRiskRegions(chartData), [chartData]);

  // Calculate domains
  const powerDomain = useMemo(() => {
    if (chartData.length === 0) return [0, 100];
    const allPowers = chartData.flatMap((d) => [d.powerP10, d.powerP50, d.powerP90]);
    const max = Math.max(...allPowers);
    return [0, Math.ceil(max * 1.1)]; // 10% padding
  }, [chartData]);

  const irradianceDomain = useMemo(() => {
    if (chartData.length === 0) return [0, 1200];
    const allIrradiances = chartData.map((d) => d.expectedIrradiance);
    const max = Math.max(...allIrradiances);
    return [0, Math.ceil(max * 1.2)]; // 20% padding
  }, [chartData]);

  /**
   * Handle chart click to select hour
   */
  const handleChartClick = useCallback(
    (data: { activeTooltipIndex?: number }) => {
      if (data?.activeTooltipIndex !== undefined && onHourClick && chartData[data.activeTooltipIndex]) {
        const index = data.activeTooltipIndex;
        const point = points[index];
        onHourClick(index, point);
      }
    },
    [chartData, points, onHourClick]
  );

  /**
   * Custom tooltip component
   */
  const CustomTooltip: FC<{
    active?: boolean;
    payload?: Array<{ value: number; name: string; dataKey: string; color: string }>;
    label?: string;
  }> = ({ active, payload, label }) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    const dataPoint = chartData.find((d) => d.hour === label);
    if (!dataPoint) return null;

    return (
      <div className="bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600 rounded-lg px-4 py-3 shadow-lg">
        <div className="text-text-secondary text-xs mb-2">
          {dataPoint.dayLabel} {dataPoint.hour}:00
        </div>

        {/* Power P50 */}
        <div className="flex items-center gap-2 text-sm mb-1">
          <span className="w-3 h-0.5 bg-aurora-cyan rounded-full" />
          <span className="text-text-secondary">Expected (P50):</span>
          <span className="text-text-primary font-medium">
            {formatNumber(dataPoint.powerP50, 2)} MW
          </span>
        </div>

        {/* Uncertainty range */}
        {showBands && (
          <div className="flex items-center gap-2 text-sm mb-1">
            <span className="w-3 h-2 bg-solar-500/30 rounded" />
            <span className="text-text-secondary">Range (P10-P90):</span>
            <span className="text-text-primary font-medium">
              {formatNumber(dataPoint.powerP10, 2)} - {formatNumber(dataPoint.powerP90, 2)} MW
            </span>
          </div>
        )}

        {/* Irradiance */}
        {showIrradiance && (
          <div className="flex items-center gap-2 text-sm mb-1">
            <span className="w-3 h-0.5 bg-aurora-purple rounded-full border-dashed" />
            <span className="text-text-secondary">Irradiance:</span>
            <span className="text-text-primary font-medium">
              {formatNumber(dataPoint.expectedIrradiance, 0)} W/m2
            </span>
          </div>
        )}

        {/* Confidence */}
        <div className="flex items-center gap-2 text-sm mb-1">
          <span className="text-text-secondary">Confidence:</span>
          <span className="text-text-primary font-medium">
            {formatNumber(dataPoint.confidence, 0)}%
          </span>
        </div>

        {/* Risk flag */}
        {dataPoint.riskFlag !== 'low' && (
          <div
            className={cn(
              'mt-2 px-2 py-1 rounded text-xs font-medium text-center',
              dataPoint.riskFlag === 'high' && 'bg-status-critical/20 text-status-critical',
              dataPoint.riskFlag === 'medium' && 'bg-status-medium/20 text-status-medium'
            )}
          >
            {dataPoint.riskFlag === 'high' ? 'High Risk Period' : 'Medium Risk Period'}
          </div>
        )}

        {onHourClick && (
          <div className="mt-2 pt-2 border-t border-obsidian-600 text-xs text-text-muted text-center">
            Click for details
          </div>
        )}
      </div>
    );
  };

  if (chartData.length === 0) {
    return (
      <div
        className={cn(
          'bg-obsidian-800 border border-obsidian-700 rounded-lg flex items-center justify-center',
          className
        )}
        style={{ height }}
      >
        <div className="text-text-secondary text-sm">No forecast data available</div>
      </div>
    );
  }

  return (
    <div className={cn('bg-obsidian-800 border border-obsidian-700 rounded-lg p-4', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 60, left: 10, bottom: 5 }}
          onClick={handleChartClick}
        >
          <defs>
            {/* Gradient for uncertainty band */}
            <linearGradient id="forecastBandGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartTheme.colors.tertiary} stopOpacity={0.3} />
              <stop offset="95%" stopColor={chartTheme.colors.tertiary} stopOpacity={0.05} />
            </linearGradient>
            {/* Gradient for P50 area under line */}
            <linearGradient id="forecastP50Gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartTheme.colors.primary} stopOpacity={0.15} />
              <stop offset="95%" stopColor={chartTheme.colors.primary} stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Grid */}
          <CartesianGrid
            stroke={chartTheme.grid.stroke}
            strokeDasharray={chartTheme.grid.strokeDasharray}
            vertical={false}
          />

          {/* Risk window shaded regions */}
          {riskRegions.map((region, idx) => (
            <ReferenceArea
              key={`risk-${idx}`}
              x1={chartData[region.startIndex]?.hour}
              x2={chartData[region.endIndex]?.hour}
              fill={region.severity === 'high' ? '#EF4444' : '#EAB308'}
              fillOpacity={0.1}
              stroke={region.severity === 'high' ? '#EF4444' : '#EAB308'}
              strokeOpacity={0.3}
              strokeDasharray="4 4"
            />
          ))}

          {/* Selected hour indicator */}
          {selectedHourIndex !== null && chartData[selectedHourIndex] && (
            <ReferenceLine
              x={chartData[selectedHourIndex].hour}
              stroke={chartTheme.colors.primary}
              strokeWidth={2}
              strokeDasharray="4 4"
            />
          )}

          {/* X Axis - Hours */}
          <XAxis
            dataKey="hour"
            stroke={chartTheme.axis.stroke}
            tick={{ fill: chartTheme.axis.tick.fill, fontSize: 11 }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            interval={3}
            tickFormatter={(value, index) => formatXAxisTick(value, index, chartData)}
          />

          {/* Y Axis - Power (MW) */}
          <YAxis
            yAxisId="power"
            orientation="left"
            stroke={chartTheme.axis.stroke}
            tick={{ fill: chartTheme.axis.tick.fill, fontSize: 11 }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            domain={powerDomain}
            tickFormatter={(value) => `${value}`}
            label={{
              value: 'Power (MW)',
              angle: -90,
              position: 'insideLeft',
              style: { fill: chartTheme.axis.tick.fill, fontSize: 11 },
            }}
          />

          {/* Y Axis - Irradiance (W/m2) - Right side */}
          {showIrradiance && (
            <YAxis
              yAxisId="irradiance"
              orientation="right"
              stroke={chartTheme.axis.stroke}
              tick={{ fill: chartTheme.colors.secondary, fontSize: 11 }}
              tickLine={{ stroke: chartTheme.axis.stroke }}
              axisLine={{ stroke: chartTheme.axis.stroke }}
              domain={irradianceDomain}
              tickFormatter={(value) => `${value}`}
              label={{
                value: 'Irradiance (W/m2)',
                angle: 90,
                position: 'insideRight',
                style: { fill: chartTheme.colors.secondary, fontSize: 11 },
              }}
            />
          )}

          {/* Tooltip */}
          <Tooltip content={<CustomTooltip />} />

          {/* P90 area (upper bound of uncertainty) */}
          {showBands && (
            <Area
              yAxisId="power"
              type="monotone"
              dataKey="powerP90"
              stroke="none"
              fill={chartTheme.colors.tertiary}
              fillOpacity={0.15}
              isAnimationActive={false}
            />
          )}

          {/* Background fill to mask below P10 */}
          {showBands && (
            <Area
              yAxisId="power"
              type="monotone"
              dataKey="powerP10"
              stroke="none"
              fill="#1A1F2E"
              fillOpacity={1}
              isAnimationActive={false}
            />
          )}

          {/* P10 line (lower bound) */}
          {showBands && (
            <Line
              yAxisId="power"
              type="monotone"
              dataKey="powerP10"
              stroke={chartTheme.colors.tertiary}
              strokeWidth={1}
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              dot={false}
              isAnimationActive={false}
            />
          )}

          {/* P90 line (upper bound) */}
          {showBands && (
            <Line
              yAxisId="power"
              type="monotone"
              dataKey="powerP90"
              stroke={chartTheme.colors.tertiary}
              strokeWidth={1}
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              dot={false}
              isAnimationActive={false}
            />
          )}

          {/* P50 line with area fill (main prediction) */}
          <Area
            yAxisId="power"
            type="monotone"
            dataKey="powerP50"
            stroke={chartTheme.colors.primary}
            strokeWidth={2}
            fill="url(#forecastP50Gradient)"
            dot={false}
            activeDot={{
              r: 5,
              stroke: chartTheme.colors.primary,
              strokeWidth: 2,
              fill: '#1A1F2E',
              cursor: 'pointer',
            }}
          />

          {/* Irradiance line (secondary axis) */}
          {showIrradiance && (
            <Line
              yAxisId="irradiance"
              type="monotone"
              dataKey="expectedIrradiance"
              stroke={chartTheme.colors.secondary}
              strokeWidth={1.5}
              strokeDasharray="6 3"
              dot={false}
              activeDot={{
                r: 4,
                stroke: chartTheme.colors.secondary,
                strokeWidth: 2,
                fill: '#1A1F2E',
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

/**
 * Chart legend component for external placement
 */
export interface ForecastChartLegendProps {
  showBands?: boolean;
  showIrradiance?: boolean;
  className?: string;
}

export const ForecastChartLegend: FC<ForecastChartLegendProps> = ({
  showBands = true,
  showIrradiance = true,
  className,
}) => {
  return (
    <div className={cn('flex items-center gap-6 text-xs', className)}>
      {/* P50 */}
      <div className="flex items-center gap-2">
        <div className="w-4 h-0.5 bg-aurora-cyan rounded-full" />
        <span className="text-text-secondary">Expected (P50)</span>
      </div>

      {/* Uncertainty band */}
      {showBands && (
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 bg-solar-500/20 border border-solar-500/40 rounded border-dashed" />
          <span className="text-text-secondary">Uncertainty (P10-P90)</span>
        </div>
      )}

      {/* Irradiance */}
      {showIrradiance && (
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-aurora-purple rounded-full" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #8B5CF6 0px, #8B5CF6 4px, transparent 4px, transparent 8px)' }} />
          <span className="text-text-secondary">Irradiance</span>
        </div>
      )}

      {/* Risk windows */}
      <div className="flex items-center gap-2">
        <div className="w-4 h-3 bg-status-critical/20 border border-status-critical/40 rounded border-dashed" />
        <span className="text-text-secondary">Risk Window</span>
      </div>
    </div>
  );
};
