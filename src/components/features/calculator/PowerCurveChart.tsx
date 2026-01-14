/**
 * PowerCurveChart Component
 *
 * Displays an irradiance vs power chart showing theoretical power curve and actual operating points.
 * Includes reference markers for low irradiance, optimal, and saturation thresholds.
 */

import { FC, useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from 'recharts';
import { cn } from '@/lib/utils';
import { ChartWrapper, chartTheme } from '@/components/ui/ChartWrapper';
import type { ScadaPoint } from '@/lib/types';

export interface PowerCurveChartProps {
  /** Rated power in kilowatts AC */
  ratedPowerKwac: number;
  /** Low irradiance threshold in W/m2 (default: 50) */
  lowIrradianceThreshold?: number;
  /** Optimal irradiance in W/m2 (default: 1000) */
  optimalIrradiance?: number;
  /** Saturation irradiance in W/m2 (default: 1200) */
  saturationIrradiance?: number;
  /** SCADA data points for scatter plot */
  scadaPoints?: ScadaPoint[];
  /** Chart height in pixels */
  height?: number;
  /** Additional CSS classes */
  className?: string;
}

interface TheoreticalPoint {
  irradiance: number;
  theoreticalPower: number;
}

interface ScatterPoint {
  irradiance: number;
  actualPower: number;
}

/**
 * Generate theoretical power curve points for solar (linear relationship with irradiance)
 * Power = Irradiance * Area * Efficiency * PR (simplified to normalized curve)
 */
function generateTheoreticalCurve(
  ratedPowerKwac: number,
  lowIrradianceThreshold: number,
  optimalIrradiance: number,
  saturationIrradiance: number
): TheoreticalPoint[] {
  const points: TheoreticalPoint[] = [];

  // Points from 0 to low threshold (minimal power)
  for (let irr = 0; irr < lowIrradianceThreshold; irr += 25) {
    const power = (irr / optimalIrradiance) * ratedPowerKwac * 0.5; // Reduced efficiency at low irradiance
    points.push({ irradiance: irr, theoreticalPower: Math.max(0, Math.round(power)) });
  }

  // Points from low threshold to optimal (linear relationship)
  for (let irr = lowIrradianceThreshold; irr < optimalIrradiance; irr += 50) {
    const power = (irr / optimalIrradiance) * ratedPowerKwac;
    points.push({ irradiance: irr, theoreticalPower: Math.round(power) });
  }

  // Points from optimal to saturation (gradual saturation)
  for (let irr = optimalIrradiance; irr <= saturationIrradiance; irr += 50) {
    // Slight increase above optimal, then flatten
    const excessRatio = (irr - optimalIrradiance) / (saturationIrradiance - optimalIrradiance);
    const power = ratedPowerKwac * (1 + 0.05 * (1 - Math.pow(excessRatio, 2)));
    points.push({ irradiance: irr, theoreticalPower: Math.min(Math.round(power), ratedPowerKwac * 1.05) });
  }

  return points;
}

/**
 * PowerCurveChart - Displays theoretical power curve with actual operating points
 */
export const PowerCurveChart: FC<PowerCurveChartProps> = ({
  ratedPowerKwac,
  lowIrradianceThreshold = 50,
  optimalIrradiance = 1000,
  saturationIrradiance = 1200,
  scadaPoints = [],
  height = 300,
  className,
}) => {
  // Generate theoretical curve data
  const theoreticalCurve = useMemo(
    () => generateTheoreticalCurve(ratedPowerKwac, lowIrradianceThreshold, optimalIrradiance, saturationIrradiance),
    [ratedPowerKwac, lowIrradianceThreshold, optimalIrradiance, saturationIrradiance]
  );

  // Transform SCADA points for scatter plot
  const scatterData: ScatterPoint[] = useMemo(() => {
    return scadaPoints
      .filter((point) => point.acPower > 0 || point.poaIrradiance > 0)
      .map((point) => ({
        irradiance: point.poaIrradiance,
        actualPower: point.acPower,
      }));
  }, [scadaPoints]);

  // Combine data for the composed chart
  const chartData = useMemo(() => {
    // Start with theoretical curve points
    const combined: Array<{
      irradiance: number;
      theoreticalPower?: number;
      actualPower?: number;
    }> = theoreticalCurve.map((p) => ({
      irradiance: p.irradiance,
      theoreticalPower: p.theoreticalPower,
    }));

    // Add scatter points
    scatterData.forEach((point) => {
      combined.push({
        irradiance: point.irradiance,
        actualPower: point.actualPower,
      });
    });

    return combined;
  }, [theoreticalCurve, scatterData]);

  // Custom tooltip
  const CustomTooltip: FC<{
    active?: boolean;
    payload?: Array<{ value: number; dataKey: string; color: string }>;
    label?: number;
  }> = ({ active, payload, label }) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    return (
      <div className="bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600 rounded-lg px-3 py-2 shadow-lg">
        <p className="text-text-secondary text-xs mb-2">
          Irradiance: {label?.toFixed(0)} W/m2
        </p>
        {payload.map((entry, index) => {
          const tooltipLabel =
            entry.dataKey === 'theoreticalPower' ? 'Theoretical' : 'Actual';
          return (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-text-secondary">{tooltipLabel}:</span>
              <span className="text-text-primary font-medium">
                {entry.value?.toFixed(0) ?? 'N/A'} kW
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <ChartWrapper
      title="Power vs Irradiance"
      subtitle="Theoretical curve vs actual operating points"
      height={height}
      className={cn(className)}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
        >
          <CartesianGrid
            stroke={chartTheme.grid.stroke}
            strokeDasharray={chartTheme.grid.strokeDasharray}
            vertical={false}
          />
          <XAxis
            dataKey="irradiance"
            type="number"
            domain={[0, 1200]}
            stroke={chartTheme.axis.stroke}
            tick={{ ...chartTheme.axis.tick, fontSize: 11 }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            label={{
              value: 'Irradiance (W/m2)',
              position: 'insideBottom',
              offset: -5,
              fill: '#94A3B8',
              fontSize: 11,
            }}
          />
          <YAxis
            type="number"
            domain={[0, ratedPowerKwac * 1.1]}
            stroke={chartTheme.axis.stroke}
            tick={{ ...chartTheme.axis.tick, fontSize: 11 }}
            tickLine={{ stroke: chartTheme.axis.stroke }}
            axisLine={{ stroke: chartTheme.axis.stroke }}
            tickFormatter={(value) =>
              value >= 1000 ? `${(value / 1000).toFixed(1)}` : `${value}`
            }
            label={{
              value: 'Power (kW)',
              angle: -90,
              position: 'insideLeft',
              fill: '#94A3B8',
              fontSize: 11,
            }}
            width={50}
          />

          {/* Reference lines for key irradiance thresholds */}
          <ReferenceLine
            x={lowIrradianceThreshold}
            stroke={chartTheme.colors.warning}
            strokeDasharray="3 3"
            label={{
              value: 'Low',
              position: 'top',
              fill: chartTheme.colors.warning,
              fontSize: 10,
            }}
          />
          <ReferenceLine
            x={optimalIrradiance}
            stroke={chartTheme.colors.success}
            strokeDasharray="3 3"
            label={{
              value: 'Optimal',
              position: 'top',
              fill: chartTheme.colors.success,
              fontSize: 10,
            }}
          />
          <ReferenceLine
            x={saturationIrradiance}
            stroke={chartTheme.colors.danger}
            strokeDasharray="3 3"
            label={{
              value: 'Saturation',
              position: 'top',
              fill: chartTheme.colors.danger,
              fontSize: 10,
            }}
          />

          <Tooltip content={<CustomTooltip />} />

          <Legend
            wrapperStyle={{ paddingTop: '10px' }}
            iconSize={10}
            formatter={(value) => (
              <span className="text-text-secondary text-xs">{value}</span>
            )}
          />

          {/* Theoretical power curve line */}
          <Line
            type="monotone"
            dataKey="theoreticalPower"
            name="Theoretical Curve"
            stroke={chartTheme.colors.primary}
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />

          {/* Actual operating points scatter */}
          <Scatter
            dataKey="actualPower"
            name="Actual Points"
            fill={chartTheme.colors.quaternary}
            opacity={0.7}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
};
