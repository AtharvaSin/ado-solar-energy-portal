/**
 * ForecastKPIStrip Component
 *
 * Displays 4 KPI cards for forecast overview:
 * - Expected Energy (48h) with vs last run comparison
 * - Peak Hour Output with time
 * - Confidence Score with trend
 * - Risk Windows count with severity breakdown
 */

import { FC, useMemo } from 'react';
import { Zap, TrendingUp, Gauge, AlertTriangle } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';
import {
  calculateTrendDirection,
  calculateTrendPercentage,
  getTrendColorClass,
} from '@/lib/trends';
import type { ForecastPoint } from '@/lib/types';

export interface ForecastKPIStripProps {
  /** Array of forecast points for the current run */
  points: ForecastPoint[];
  /** Previous run's total energy for comparison (optional) */
  previousTotalEnergy?: number;
  /** Previous run's confidence for comparison (optional) */
  previousConfidence?: number;
  /** Site total capacity in kW for context */
  siteCapacityKw?: number;
  /** Loading state */
  isLoading?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Calculate forecast KPIs from points array
 */
function calculateKPIs(points: ForecastPoint[]): {
  totalEnergyMwh: number;
  peakPowerMw: number;
  peakHour: string;
  avgConfidence: number;
  riskWindows: {
    total: number;
    high: number;
    medium: number;
  };
  sparklineData: number[];
} {
  if (!points || points.length === 0) {
    return {
      totalEnergyMwh: 0,
      peakPowerMw: 0,
      peakHour: '--:--',
      avgConfidence: 0,
      riskWindows: { total: 0, high: 0, medium: 0 },
      sparklineData: [],
    };
  }

  // Total energy (sum of hourly P50 values, convert kW to MWh)
  // Each point represents 1 hour, so kW * 1h = kWh
  const totalEnergyKwh = points.reduce((sum, p) => sum + p.powerP50, 0);
  const totalEnergyMwh = totalEnergyKwh / 1000;

  // Peak power and hour
  let peakPowerKw = 0;
  let peakTimestamp = '';
  points.forEach((p) => {
    if (p.powerP50 > peakPowerKw) {
      peakPowerKw = p.powerP50;
      peakTimestamp = p.timestamp;
    }
  });
  const peakPowerMw = peakPowerKw / 1000;
  const peakDate = peakTimestamp ? new Date(peakTimestamp) : new Date();
  const peakHour = peakDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  // Average confidence
  const avgConfidence =
    points.reduce((sum, p) => sum + p.confidence, 0) / points.length;

  // Count risk windows (consecutive hours with high/medium risk)
  const riskWindows = { total: 0, high: 0, medium: 0 };
  let inRiskWindow = false;
  let currentRiskLevel: 'high' | 'medium' | null = null;

  points.forEach((p) => {
    const isRisk = p.riskFlag === 'high' || p.riskFlag === 'medium';

    if (isRisk && !inRiskWindow) {
      // Starting a new risk window
      inRiskWindow = true;
      currentRiskLevel = p.riskFlag as 'high' | 'medium';
      riskWindows.total++;
      if (p.riskFlag === 'high') {
        riskWindows.high++;
      } else {
        riskWindows.medium++;
      }
    } else if (!isRisk && inRiskWindow) {
      // Ending risk window
      inRiskWindow = false;
      currentRiskLevel = null;
    } else if (
      isRisk &&
      inRiskWindow &&
      p.riskFlag !== currentRiskLevel
    ) {
      // Risk level changed, count as new window
      riskWindows.total++;
      if (p.riskFlag === 'high') {
        riskWindows.high++;
      } else {
        riskWindows.medium++;
      }
      currentRiskLevel = p.riskFlag as 'high' | 'medium';
    }
  });

  // Sparkline data (P50 values, sampled to ~12 points for compact display)
  const sampleInterval = Math.max(1, Math.floor(points.length / 12));
  const sparklineData = points
    .filter((_, index) => index % sampleInterval === 0)
    .map((p) => p.powerP50 / 1000); // Convert to MW

  return {
    totalEnergyMwh,
    peakPowerMw,
    peakHour,
    avgConfidence,
    riskWindows,
    sparklineData,
  };
}

export const ForecastKPIStrip: FC<ForecastKPIStripProps> = ({
  points,
  previousTotalEnergy,
  previousConfidence,
  siteCapacityKw,
  isLoading = false,
  className,
}) => {
  const kpis = useMemo(() => calculateKPIs(points), [points]);

  const energyTrend = calculateTrendDirection(
    kpis.totalEnergyMwh,
    previousTotalEnergy
  );
  const energyTrendValue = calculateTrendPercentage(
    kpis.totalEnergyMwh,
    previousTotalEnergy
  );

  const confidenceTrend = calculateTrendDirection(
    kpis.avgConfidence,
    previousConfidence
  );
  const confidenceTrendValue = calculateTrendPercentage(
    kpis.avgConfidence,
    previousConfidence
  );

  if (isLoading) {
    return (
      <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4', className)}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4 animate-pulse"
          >
            <div className="h-4 w-24 bg-obsidian-700 rounded mb-3" />
            <div className="h-8 w-20 bg-obsidian-700 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4', className)}>
      {/* Expected Energy (48h) */}
      <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-aurora-cyan" />
            <span className="text-sm text-text-secondary font-medium">
              Expected Energy (48h)
            </span>
          </div>
          {energyTrend && energyTrendValue !== undefined && (
            <span
              className={cn('text-xs font-medium', getTrendColorClass(energyTrend))}
            >
              {energyTrendValue > 0 ? '+' : ''}
              {formatNumber(energyTrendValue, 1)}%
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-text-primary">
            {formatNumber(kpis.totalEnergyMwh, 1)}
          </span>
          <span className="text-sm text-text-muted">MWh</span>
        </div>
        {previousTotalEnergy !== undefined && (
          <div className="mt-2 text-xs text-text-muted">
            vs {formatNumber(previousTotalEnergy, 1)} MWh last run
          </div>
        )}
      </div>

      {/* Peak Hour Output */}
      <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-aurora-cyan" />
          <span className="text-sm text-text-secondary font-medium">
            Peak Hour Output
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-text-primary">
            {formatNumber(kpis.peakPowerMw, 2)}
          </span>
          <span className="text-sm text-text-muted">MW</span>
        </div>
        <div className="mt-2 text-xs text-text-muted">
          at {kpis.peakHour}
        </div>
        {siteCapacityKw && (
          <div className="mt-1 text-xs text-aurora-cyan">
            {formatNumber((kpis.peakPowerMw * 1000 / siteCapacityKw) * 100, 0)}% of capacity
          </div>
        )}
      </div>

      {/* Confidence Score */}
      <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-aurora-cyan" />
            <span className="text-sm text-text-secondary font-medium">
              Confidence Score
            </span>
          </div>
          {confidenceTrend && confidenceTrendValue !== undefined && (
            <span
              className={cn('text-xs font-medium', getTrendColorClass(confidenceTrend))}
            >
              {confidenceTrendValue > 0 ? '+' : ''}
              {formatNumber(confidenceTrendValue, 1)}%
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-text-primary">
            {formatNumber(kpis.avgConfidence, 0)}
          </span>
          <span className="text-sm text-text-muted">%</span>
        </div>
        <div className="mt-2 flex items-center gap-1">
          <div
            className="h-1.5 rounded-full bg-aurora-cyan"
            style={{ width: `${kpis.avgConfidence}%` }}
          />
          <div
            className="h-1.5 rounded-full bg-obsidian-600 flex-1"
          />
        </div>
      </div>

      {/* Risk Windows */}
      <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle
            className={cn(
              'w-4 h-4',
              kpis.riskWindows.high > 0
                ? 'text-status-critical'
                : kpis.riskWindows.medium > 0
                  ? 'text-status-medium'
                  : 'text-aurora-cyan'
            )}
          />
          <span className="text-sm text-text-secondary font-medium">
            Risk Windows
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-text-primary">
            {kpis.riskWindows.total}
          </span>
          <span className="text-sm text-text-muted">
            {kpis.riskWindows.total === 1 ? 'period' : 'periods'}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3 text-xs">
          {kpis.riskWindows.high > 0 && (
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-status-critical" />
              <span className="text-text-muted">{kpis.riskWindows.high} high</span>
            </span>
          )}
          {kpis.riskWindows.medium > 0 && (
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-status-medium" />
              <span className="text-text-muted">{kpis.riskWindows.medium} medium</span>
            </span>
          )}
          {kpis.riskWindows.total === 0 && (
            <span className="text-status-success">All clear</span>
          )}
        </div>
      </div>
    </div>
  );
};
