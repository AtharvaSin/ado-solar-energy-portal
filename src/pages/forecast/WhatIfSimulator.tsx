/**
 * What-If Simulator Page (Phase 5.3)
 *
 * Scenario simulation tool for analyzing the impact of operational changes
 * on power production forecasts. Allows users to simulate turbine outages,
 * grid curtailment, and see before/after forecast comparisons.
 */

import { FC, useState, useMemo, useCallback } from 'react';
import {
  FlaskConical,
  Play,
  RotateCcw,
  Save,
  Download,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { addHours, isWithinInterval } from 'date-fns';
import { cn, formatNumber } from '@/lib/utils';
import { useForecastRuns, useForecast } from '@/hooks/useForecast';
import { useInverters } from '@/hooks/useInverters';
import {
  ConstraintSelector,
  TimeControls,
  ScopeToggle,
  BeforeAfterChart,
  ImpactSummary,
} from '@/components/features/forecast';
import type { SimulationScope } from '@/components/features/forecast/ScopeToggle';
import type {
  ModifiedForecastPoint,
  ImpactMetrics,
  RecommendedAction,
} from '@/components/features/forecast';
import type { ForecastPoint, Inverter } from '@/lib/types';

/** Price per kWh in AED for revenue calculations */
const PRICE_PER_KWH_AED = 0.25;

/**
 * Calculate modified forecast based on scenario parameters
 */
function calculateModifiedForecast(
  originalPoints: ForecastPoint[],
  offlineInverters: Inverter[],
  allInverters: Inverter[],
  curtailmentPercent: number,
  outageStart: Date,
  outageEnd: Date
): ModifiedForecastPoint[] {
  // Calculate total fleet capacity
  const totalFleetCapacity = allInverters.reduce((sum, inv: Inverter) => sum + inv.ratedPowerKwac, 0);

  // Calculate offline capacity
  const offlineCapacity = offlineInverters.reduce((sum, inv: Inverter) => sum + inv.ratedPowerKwac, 0);

  // Calculate capacity factor reduction
  const capacityReductionFactor = totalFleetCapacity > 0
    ? (totalFleetCapacity - offlineCapacity) / totalFleetCapacity
    : 1;

  // Apply curtailment factor
  const curtailmentFactor = (100 - curtailmentPercent) / 100;

  return originalPoints.map((point) => {
    const timestamp = new Date(point.timestamp);
    const isOutageWindow = isWithinInterval(timestamp, {
      start: outageStart,
      end: outageEnd,
    });

    let modifiedPowerP50 = point.powerP50;

    if (isOutageWindow) {
      // Apply capacity reduction for offline turbines
      modifiedPowerP50 = modifiedPowerP50 * capacityReductionFactor;
      // Apply curtailment
      modifiedPowerP50 = modifiedPowerP50 * curtailmentFactor;
    }

    // Round to avoid floating point issues
    modifiedPowerP50 = Math.round(modifiedPowerP50);

    return {
      ...point,
      modifiedPowerP50,
      delta: modifiedPowerP50 - point.powerP50,
      isOutageWindow,
    };
  });
}

/**
 * Calculate impact metrics from modified forecast
 */
function calculateImpactMetrics(
  modifiedPoints: ModifiedForecastPoint[],
  originalConfidence: number
): ImpactMetrics {
  // Calculate total energy delta (assuming hourly points)
  const totalEnergyDelta = modifiedPoints.reduce(
    (sum, point) => sum + point.delta,
    0
  );

  // Calculate revenue delta (kWh * price)
  const revenueDelta = totalEnergyDelta * PRICE_PER_KWH_AED;

  // Determine risk change based on outage impact
  const outageHours = modifiedPoints.filter((p) => p.isOutageWindow).length;
  const significantImpact = Math.abs(totalEnergyDelta) > 1000; // > 1 MWh
  let riskChange: 'increased' | 'decreased' | 'unchanged' = 'unchanged';
  if (outageHours > 0 && significantImpact) {
    riskChange = totalEnergyDelta < 0 ? 'increased' : 'decreased';
  }

  // Confidence typically decreases slightly with scenarios
  const modifiedConfidence = Math.max(
    50,
    originalConfidence - (outageHours > 0 ? 5 : 0)
  );

  return {
    energyDeltaKwh: totalEnergyDelta,
    revenueDeltaAed: revenueDelta,
    riskChange,
    originalConfidence,
    modifiedConfidence,
  };
}

/**
 * Generate recommended actions based on scenario
 */
function generateRecommendations(
  metrics: ImpactMetrics,
  offlineInverters: Inverter[],
  curtailmentPercent: number
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  // If significant energy loss, recommend scheduling optimization
  if (metrics.energyDeltaKwh < -5000) {
    actions.push({
      id: 'optimize-timing',
      title: 'Optimize Maintenance Timing',
      description: 'Consider rescheduling to lower-irradiance periods to minimize production loss',
      priority: 'high',
      ticketLink: '/module-d?action=create',
    });
  }

  // If multiple inverters offline, recommend staggered maintenance
  if (offlineInverters.length > 2) {
    actions.push({
      id: 'stagger-maintenance',
      title: 'Stagger Maintenance Windows',
      description: `Taking ${offlineInverters.length} inverters offline simultaneously. Consider parallel work streams.`,
      priority: 'medium',
      ticketLink: '/module-d?action=create',
    });
  }

  // If curtailment is high, recommend grid coordination
  if (curtailmentPercent > 30) {
    actions.push({
      id: 'grid-coordination',
      title: 'Coordinate with Grid Operator',
      description: 'High curtailment detected. Review grid constraints and export schedules.',
      priority: 'medium',
    });
  }

  // If revenue impact is significant
  if (Math.abs(metrics.revenueDeltaAed) > 10000) {
    actions.push({
      id: 'financial-review',
      title: 'Review Financial Impact',
      description: `Estimated ${metrics.revenueDeltaAed < 0 ? 'loss' : 'gain'} of ${formatNumber(Math.abs(metrics.revenueDeltaAed), 0)} AED. Update budget forecasts.`,
      priority: metrics.revenueDeltaAed < 0 ? 'high' : 'low',
    });
  }

  // Always recommend documentation
  actions.push({
    id: 'document-scenario',
    title: 'Document Scenario Analysis',
    description: 'Save this scenario for future reference and audit trail',
    priority: 'low',
  });

  return actions;
}

/**
 * WhatIfSimulator - Scenario simulation with constraint adjustments
 */
export const WhatIfSimulator: FC = () => {
  // Fetch data
  const { data: forecastRuns, isLoading: isLoadingRuns } = useForecastRuns();
  const { data: inverters, isLoading: isLoadingInverters } = useInverters();

  // Get the latest day-ahead forecast run
  const latestRunId = useMemo(() => {
    if (!forecastRuns) return null;
    const dayAheadRun = forecastRuns.find(
      (run) => run.horizon === 'day_ahead' && run.status === 'completed'
    );
    return dayAheadRun?.id || null;
  }, [forecastRuns]);

  const { data: forecastData, isLoading: isLoadingForecast } = useForecast(
    latestRunId || ''
  );

  // Scenario state
  const [selectedInverterIds, setSelectedInverterIds] = useState<string[]>([]);
  const [curtailmentPercent, setCurtailmentPercent] = useState<number>(0);
  const [scope, setScope] = useState<SimulationScope>('inverter');
  const [startTime, setStartTime] = useState<Date>(() => {
    const now = new Date();
    now.setMinutes(0, 0, 0);
    return addHours(now, 2);
  });
  const [endTime, setEndTime] = useState<Date>(() => {
    const now = new Date();
    now.setMinutes(0, 0, 0);
    return addHours(now, 10);
  });

  // Simulation state
  const [hasSimulated, setHasSimulated] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  // Get offline inverters based on scope
  const offlineInverters = useMemo(() => {
    if (!inverters) return [];
    if (scope === 'fleet') return inverters;
    if (scope === 'site' && selectedInverterIds.length > 0) {
      const firstInverter = inverters.find((inv: Inverter) => inv.id === selectedInverterIds[0]);
      if (firstInverter) {
        return inverters.filter((inv: Inverter) => inv.siteId === firstInverter.siteId);
      }
    }
    return inverters.filter((inv: Inverter) => selectedInverterIds.includes(inv.id));
  }, [inverters, selectedInverterIds, scope]);

  // Calculate modified forecast
  const modifiedForecast = useMemo<ModifiedForecastPoint[]>(() => {
    if (!forecastData?.points || !inverters || !hasSimulated) {
      return [];
    }
    return calculateModifiedForecast(
      forecastData.points,
      offlineInverters,
      inverters,
      curtailmentPercent,
      startTime,
      endTime
    );
  }, [forecastData?.points, offlineInverters, inverters, curtailmentPercent, startTime, endTime, hasSimulated]);

  // Calculate impact metrics
  const impactMetrics = useMemo<ImpactMetrics>(() => {
    if (!hasSimulated || modifiedForecast.length === 0) {
      return {
        energyDeltaKwh: 0,
        revenueDeltaAed: 0,
        riskChange: 'unchanged',
        originalConfidence: forecastData?.confidenceScore || 85,
        modifiedConfidence: forecastData?.confidenceScore || 85,
      };
    }
    return calculateImpactMetrics(
      modifiedForecast,
      forecastData?.confidenceScore || 85
    );
  }, [modifiedForecast, forecastData?.confidenceScore, hasSimulated]);

  // Generate recommendations
  const recommendations = useMemo<RecommendedAction[]>(() => {
    if (!hasSimulated) return [];
    return generateRecommendations(impactMetrics, offlineInverters, curtailmentPercent);
  }, [impactMetrics, offlineInverters, curtailmentPercent, hasSimulated]);

  // Run simulation
  const handleRunSimulation = useCallback((): void => {
    setIsSimulating(true);
    // Simulate processing time
    setTimeout(() => {
      setHasSimulated(true);
      setIsSimulating(false);
    }, 1500);
  }, []);

  // Reset scenario
  const handleResetScenario = useCallback((): void => {
    setSelectedInverterIds([]);
    setCurtailmentPercent(0);
    setScope('inverter');
    const now = new Date();
    now.setMinutes(0, 0, 0);
    setStartTime(addHours(now, 2));
    setEndTime(addHours(now, 10));
    setHasSimulated(false);
  }, []);

  // Loading state
  const isLoading = isLoadingRuns || isLoadingInverters || isLoadingForecast;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3 text-text-secondary">
          <Loader2 className="w-8 h-8 animate-spin text-aurora-cyan" />
          <p>Loading simulation data...</p>
        </div>
      </div>
    );
  }

  if (!forecastData?.points || !inverters) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3 text-text-secondary">
          <AlertCircle className="w-8 h-8 text-status-medium" />
          <p>Unable to load forecast or inverter data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <FlaskConical className="w-7 h-7 text-aurora-cyan" />
            What-If Simulator
          </h1>
          <p className="text-text-secondary mt-1">
            Simulate forecast impact of operational changes
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetScenario}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg',
              'bg-obsidian-700 border border-obsidian-600',
              'text-text-secondary hover:text-text-primary',
              'hover:border-obsidian-500 transition-colors'
            )}
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleRunSimulation}
            disabled={isSimulating}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg',
              'bg-aurora-cyan text-obsidian-900 font-medium',
              'hover:bg-aurora-cyan/90 transition-colors',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isSimulating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Simulating...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run Simulation
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Panel - Scenario Definition (35%) */}
        <div className="col-span-4 space-y-6">
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-5">
            <h2 className="text-lg font-semibold text-text-primary mb-5">
              Scenario Definition
            </h2>

            {/* Constraint Selector */}
            <ConstraintSelector
              inverters={inverters}
              selectedInverterIds={selectedInverterIds}
              onInverterSelectionChange={setSelectedInverterIds}
              curtailmentPercent={curtailmentPercent}
              onCurtailmentChange={setCurtailmentPercent}
            />

            {/* Divider */}
            <div className="h-px bg-obsidian-700 my-6" />

            {/* Time Controls */}
            <TimeControls
              startTime={startTime}
              endTime={endTime}
              onStartTimeChange={setStartTime}
              onEndTimeChange={setEndTime}
            />

            {/* Divider */}
            <div className="h-px bg-obsidian-700 my-6" />

            {/* Scope Toggle */}
            <ScopeToggle
              scope={scope}
              onScopeChange={setScope}
              inverterCount={selectedInverterIds.length}
              siteName={
                selectedInverterIds.length > 0
                  ? inverters.find((inv: Inverter) => inv.id === selectedInverterIds[0])?.siteId
                  : undefined
              }
            />
          </div>
        </div>

        {/* Center Panel - Chart (40%) */}
        <div className="col-span-5">
          <BeforeAfterChart
            data={hasSimulated ? modifiedForecast : forecastData.points.map((p) => ({
              ...p,
              modifiedPowerP50: p.powerP50,
              delta: 0,
              isOutageWindow: false,
            }))}
            title="48-Hour Forecast Comparison"
            subtitle={
              hasSimulated
                ? `Showing impact of ${offlineInverters.length} inverter(s) offline with ${curtailmentPercent}% curtailment`
                : 'Configure scenario and run simulation to see comparison'
            }
            height={450}
            showOutageWindow={hasSimulated}
            outageStart={startTime}
            outageEnd={endTime}
          />
        </div>

        {/* Right Panel - Impact Summary (25%) */}
        <div className="col-span-3">
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-5">
            <ImpactSummary
              metrics={impactMetrics}
              recommendations={recommendations}
              hasSimulated={hasSimulated}
            />
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div
        className={cn(
          'fixed bottom-0 left-0 right-0 z-40',
          'bg-obsidian-900/95 backdrop-blur-sm',
          'px-6 py-4',
          'border-t border-obsidian-700',
          'shadow-lg shadow-obsidian-900/50'
        )}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm">
            {hasSimulated && (
              <>
                <div className="flex items-center gap-2 text-text-secondary">
                  <span>Simulated Impact:</span>
                  <span
                    className={cn(
                      'font-medium',
                      impactMetrics.energyDeltaKwh < 0
                        ? 'text-status-critical'
                        : 'text-status-success'
                    )}
                  >
                    {impactMetrics.energyDeltaKwh >= 0 ? '+' : ''}
                    {(impactMetrics.energyDeltaKwh / 1000).toFixed(1)} MWh
                  </span>
                </div>
                <div className="h-4 w-px bg-obsidian-600" />
                <div className="flex items-center gap-2 text-text-secondary">
                  <span>Revenue:</span>
                  <span
                    className={cn(
                      'font-medium',
                      impactMetrics.revenueDeltaAed < 0
                        ? 'text-status-critical'
                        : 'text-status-success'
                    )}
                  >
                    {impactMetrics.revenueDeltaAed >= 0 ? '+' : ''}
                    {formatNumber(impactMetrics.revenueDeltaAed, 0)} AED
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!hasSimulated}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg',
                'bg-obsidian-700 border border-obsidian-600',
                'text-text-secondary hover:text-text-primary',
                'hover:border-obsidian-500 transition-colors',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              <Download className="w-4 h-4" />
              Export Report
            </button>
            <button
              type="button"
              disabled={!hasSimulated}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg',
                'bg-aurora-purple text-white font-medium',
                'hover:bg-aurora-purple/90 transition-colors',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              <Save className="w-4 h-4" />
              Save Scenario
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
