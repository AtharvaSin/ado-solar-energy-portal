/**
 * InverterDetail Page
 *
 * Detailed view of a single solar inverter with:
 * - Header with inverter info, status badge, and quick actions
 * - Real-time quick stats (irradiance, AC power, DC power, temperatures)
 * - Power vs irradiance chart with theoretical curve and actual operating points
 * - 24-hour time series chart with dual Y-axes
 * - Assumptions card for power calculations
 * - Data quality card for SCADA metrics
 */

import { FC, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sun, Activity, Thermometer, Zap, AlertCircle } from 'lucide-react';

import { cn, formatNumber } from '@/lib/utils';
import { useInverter } from '@/hooks/useInverters';
import { useScada } from '@/hooks/useScada';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import {
  InverterDetailHeader,
  PowerCurveChart,
  DualAxisTimeSeriesChart,
  DataQualityCard,
} from '@/components/features/calculator';
import type { ScadaPoint } from '@/lib/types';

interface QuickStat {
  icon: FC<{ className?: string }>;
  label: string;
  value: string;
  unit: string;
  color: string;
  trend?: 'up' | 'down' | 'stable';
}

/**
 * Get the latest SCADA point from timeseries
 */
function getLatestScadaPoint(points: ScadaPoint[]): ScadaPoint | undefined {
  if (!points || points.length === 0) return undefined;
  return points[points.length - 1];
}

/**
 * QuickStatCard - Individual stat display card
 */
const QuickStatCard: FC<{ stat: QuickStat }> = ({ stat }) => {
  return (
    <div className="bg-obsidian-800 rounded-lg p-4 border border-obsidian-700">
      <div className="flex items-center gap-2 text-text-secondary text-sm mb-2">
        <stat.icon className={cn('w-4 h-4', stat.color)} />
        {stat.label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold text-text-primary">
          {stat.value}
        </span>
        <span className="text-text-muted text-sm">{stat.unit}</span>
      </div>
    </div>
  );
};

/**
 * InverterAssumptionsCard - Displays solar power calculation assumptions
 */
const InverterAssumptionsCard: FC<{
  ratedPowerKwac: number;
  maxDcInputKw: number;
  mpptChannels: number;
  efficiency: number;
  className?: string;
}> = ({ ratedPowerKwac, maxDcInputKw, mpptChannels, efficiency, className }) => {
  const assumptions = [
    {
      icon: Zap,
      label: 'Rated AC Power',
      value: ratedPowerKwac >= 1000
        ? formatNumber(ratedPowerKwac / 1000, 1)
        : formatNumber(ratedPowerKwac, 0),
      unit: ratedPowerKwac >= 1000 ? 'MW' : 'kW',
      description: 'Maximum AC power output',
    },
    {
      icon: Sun,
      label: 'Max DC Input',
      value: maxDcInputKw >= 1000
        ? formatNumber(maxDcInputKw / 1000, 1)
        : formatNumber(maxDcInputKw, 0),
      unit: maxDcInputKw >= 1000 ? 'MW' : 'kW',
      description: 'Maximum DC power input',
    },
    {
      icon: Activity,
      label: 'MPPT Channels',
      value: String(mpptChannels),
      unit: 'ch',
      description: 'Independent power tracking channels',
    },
    {
      icon: Thermometer,
      label: 'Nominal Efficiency',
      value: formatNumber(efficiency, 1),
      unit: '%',
      description: 'Euro-weighted efficiency rating',
    },
  ];

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-obsidian-700">
        <h3 className="text-text-primary font-medium text-sm">
          Inverter Specifications
        </h3>
        <p className="text-text-secondary text-xs mt-0.5">
          Key parameters for performance analysis
        </p>
      </div>

      {/* Assumptions list */}
      <div className="p-4">
        <div className="space-y-3">
          {assumptions.map((item) => (
            <div key={item.label} className="flex items-start gap-3 group">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-obsidian-700 flex items-center justify-center">
                <item.icon className="w-4 h-4 text-aurora-cyan" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between">
                  <span className="text-text-secondary text-sm">{item.label}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-text-primary font-medium text-sm">
                      {item.value}
                    </span>
                    <span className="text-text-muted text-xs">{item.unit}</span>
                  </div>
                </div>
                <p className="text-text-muted text-xs mt-0.5">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Formula reference */}
        <div className="mt-4 pt-4 border-t border-obsidian-700">
          <p className="text-text-muted text-xs">
            AC Power = DC Power x Efficiency x (1 - Temp Derating)
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * InverterDetail - Main page component
 */
export const InverterDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Fetch inverter data
  const {
    data: inverter,
    isLoading: inverterLoading,
    error: inverterError,
  } = useInverter(id ?? '');

  // Fetch SCADA timeseries (48 hours for power curve, filter to 24h for time series)
  const {
    data: scadaData,
    isLoading: scadaLoading,
    error: scadaError,
  } = useScada(id ?? '', 48);

  // Get latest SCADA readings for quick stats
  const latestScada = useMemo(() => {
    if (!scadaData?.points) return undefined;
    return getLatestScadaPoint(scadaData.points);
  }, [scadaData]);

  // Build quick stats from SCADA data
  const quickStats = useMemo((): QuickStat[] => {
    if (!latestScada || !inverter) {
      return [
        {
          icon: Sun,
          label: 'Irradiance',
          value: '--',
          unit: 'W/m2',
          color: 'text-aurora-cyan',
        },
        {
          icon: Activity,
          label: 'AC Power',
          value: '--',
          unit: 'kW',
          color: 'text-status-success',
        },
        {
          icon: Zap,
          label: 'DC Power',
          value: '--',
          unit: 'kW',
          color: 'text-aurora-purple',
        },
        {
          icon: Thermometer,
          label: 'Module Temp',
          value: '--',
          unit: 'C',
          color: 'text-status-medium',
        },
      ];
    }

    // Determine module temp color based on value
    let tempColor = 'text-status-success';
    if (latestScada.moduleTemp > 70) {
      tempColor = 'text-status-critical';
    } else if (latestScada.moduleTemp > 55) {
      tempColor = 'text-status-medium';
    }

    return [
      {
        icon: Sun,
        label: 'Irradiance',
        value: formatNumber(latestScada.poaIrradiance, 0),
        unit: 'W/m2',
        color: 'text-aurora-cyan',
      },
      {
        icon: Activity,
        label: 'AC Power',
        value: formatNumber(latestScada.acPower, 0),
        unit: 'kW',
        color: 'text-status-success',
      },
      {
        icon: Zap,
        label: 'DC Power',
        value: formatNumber(latestScada.dcPower, 0),
        unit: 'kW',
        color: 'text-aurora-purple',
      },
      {
        icon: Thermometer,
        label: 'Module Temp',
        value: formatNumber(latestScada.moduleTemp, 1),
        unit: 'C',
        color: tempColor,
      },
    ];
  }, [latestScada, inverter]);

  // Loading state
  if (inverterLoading) {
    return (
      <div className="p-6 space-y-6">
        {/* Header skeleton */}
        <div className="space-y-3">
          <LoadingSkeleton variant="text" lines={1} className="w-24" />
          <div className="flex items-center gap-3">
            <LoadingSkeleton variant="text" lines={1} className="w-48" />
            <LoadingSkeleton variant="text" lines={1} className="w-24" />
          </div>
          <LoadingSkeleton variant="text" lines={1} className="w-64" />
        </div>
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <LoadingSkeleton key={i} variant="card" className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <LoadingSkeleton variant="chart" className="h-80" />
          <LoadingSkeleton variant="chart" className="h-80" />
        </div>
      </div>
    );
  }

  // Error state
  if (inverterError || !inverter) {
    return (
      <div className="p-6">
        <ErrorState
          title="Inverter Not Found"
          message={
            inverterError?.message ||
            `Could not load inverter with ID: ${id}`
          }
          onRetry={() => navigate(-1)}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header Section */}
      <InverterDetailHeader inverter={inverter} />

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-4 gap-4">
        {quickStats.map((stat) => (
          <QuickStatCard key={stat.label} stat={stat} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Power vs Irradiance Chart */}
        <PowerCurveChart
          ratedPowerKwac={inverter.ratedPowerKwac}
          lowIrradianceThreshold={50}
          optimalIrradiance={1000}
          saturationIrradiance={1200}
          scadaPoints={scadaData?.points ?? []}
          height={320}
        />

        {/* 24h Time Series Chart */}
        <DualAxisTimeSeriesChart
          scadaPoints={scadaData?.points ?? []}
          hours={24}
          height={320}
        />
      </div>

      {/* Info Cards Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Inverter Specifications Card */}
        <InverterAssumptionsCard
          ratedPowerKwac={inverter.ratedPowerKwac}
          maxDcInputKw={inverter.maxDcInputKw}
          mpptChannels={inverter.mpptChannels}
          efficiency={inverter.efficiency}
        />

        {/* Data Quality Card */}
        <DataQualityCard
          scadaData={scadaData}
          turbineLastUpdated={inverter.lastUpdated}
        />
      </div>

      {/* SCADA Loading Overlay */}
      {scadaLoading && (
        <div className="fixed bottom-4 right-4 bg-obsidian-800 border border-obsidian-700 rounded-lg px-4 py-2 shadow-lg">
          <div className="flex items-center gap-2 text-text-secondary text-sm">
            <div className="w-4 h-4 border-2 border-aurora-cyan border-t-transparent rounded-full animate-spin" />
            <span>Loading SCADA data...</span>
          </div>
        </div>
      )}

      {/* SCADA Error Toast */}
      {scadaError && (
        <div className="fixed bottom-4 right-4 bg-status-critical/10 border border-status-critical/20 rounded-lg px-4 py-2 shadow-lg">
          <div className="flex items-center gap-2 text-status-critical text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>Failed to load SCADA data</span>
          </div>
        </div>
      )}
    </div>
  );
};
