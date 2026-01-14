/**
 * WhyDifferentDrawer Component
 *
 * Explanation drawer showing factors affecting performance differences
 * between compared inverters.
 */

import { FC } from 'react';
import {
  Sun,
  Activity,
  Wrench,
  AlertTriangle,
  Thermometer,
  Gauge,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { EvidenceDrawer } from '@/components/ui/EvidenceDrawer';
import type { Inverter, InverterSummary } from '@/lib/types';

export interface DifferenceFactorData {
  /** Inverter info */
  inverter: Inverter;
  /** Inverter summary metrics */
  summary: InverterSummary;
}

export interface WhyDifferentDrawerProps {
  /** Is drawer open */
  isOpen: boolean;
  /** Close handler */
  onClose: () => void;
  /** Inverters being compared */
  inverters: DifferenceFactorData[];
  /** Additional CSS classes */
  className?: string;
}

interface FactorComparison {
  label: string;
  icon: typeof Sun;
  values: Array<{
    inverterName: string;
    value: string | number;
    status: 'good' | 'warning' | 'bad' | 'neutral';
  }>;
  explanation: string;
}

/**
 * WhyDifferentDrawer - Shows factors explaining inverter performance differences
 */
export const WhyDifferentDrawer: FC<WhyDifferentDrawerProps> = ({
  isOpen,
  onClose,
  inverters,
  className,
}) => {
  /**
   * Build factor comparisons
   */
  const factors: FactorComparison[] = [];

  if (inverters.length >= 2) {
    // Irradiance Factor
    const irradianceValues = inverters.map((i) => ({
      inverterName: i.inverter.name,
      value: `${(i.summary.dcPowerKw / (i.inverter.ratedPowerKwac || 1) * 1000).toFixed(0)} W/m2`,
      status: getIrradianceStatus((i.summary.dcPowerKw / (i.inverter.ratedPowerKwac || 1) * 1000)),
    }));

    factors.push({
      label: 'Effective Irradiance',
      icon: Sun,
      values: irradianceValues,
      explanation: getIrradianceExplanation(inverters),
    });

    // Status Factor
    const statuses = inverters.map((i) => ({
      inverterName: i.inverter.name,
      value: formatStatus(i.inverter.status),
      status: getStatusHealth(i.inverter.status),
    }));

    factors.push({
      label: 'Operational Status',
      icon: Activity,
      values: statuses,
      explanation: getStatusExplanation(inverters),
    });

    // Active Alarms Factor
    const alarms = inverters.map((i) => ({
      inverterName: i.inverter.name,
      value: i.summary.activeAlarms,
      status: getAlarmStatus(i.summary.activeAlarms),
    }));

    factors.push({
      label: 'Active Alarms',
      icon: AlertTriangle,
      values: alarms,
      explanation: getAlarmExplanation(inverters),
    });

    // Model Specifications Factor
    const specs = inverters.map((i) => ({
      inverterName: i.inverter.name,
      value: `${i.inverter.ratedPowerKwac} kWac`,
      status: 'neutral' as const,
    }));

    factors.push({
      label: 'Rated AC Capacity',
      icon: Gauge,
      values: specs,
      explanation: getSpecsExplanation(inverters),
    });

    // Temperature Factor
    const temps = inverters.map((i) => ({
      inverterName: i.inverter.name,
      value: `${i.summary.inverterTemp?.toFixed(1) ?? '--'}C`,
      status: getTempStatus(i.summary.inverterTemp ?? 40),
    }));

    factors.push({
      label: 'Inverter Temperature',
      icon: Thermometer,
      values: temps,
      explanation: getTempExplanation(inverters),
    });

    // Availability Factor
    const availability = inverters.map((i) => ({
      inverterName: i.inverter.name,
      value: `${i.summary.availability.toFixed(1)}%`,
      status: getAvailabilityStatus(i.summary.availability),
    }));

    factors.push({
      label: 'Availability',
      icon: Wrench,
      values: availability,
      explanation: getAvailabilityExplanation(inverters),
    });
  }

  return (
    <EvidenceDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Why Are They Different?"
      className={className}
    >
      <div className="space-y-6">
        {/* Summary */}
        <div className="bg-obsidian-700/30 rounded-lg p-4">
          <p className="text-sm text-text-secondary">
            Analyzing {inverters.length} inverters to explain performance differences.
            Below are the key factors affecting output variation.
          </p>
        </div>

        {/* Factor Cards */}
        {factors.map((factor, index) => (
          <FactorCard key={index} factor={factor} />
        ))}

        {/* Key Insights */}
        {inverters.length >= 2 && (
          <div className="bg-aurora-cyan/5 border border-aurora-cyan/20 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-aurora-cyan mb-2">
              Key Insights
            </h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              {generateInsights(inverters).map((insight, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-aurora-cyan mt-1">-</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Empty State */}
        {inverters.length < 2 && (
          <div className="text-center py-8 text-text-muted">
            <Sun className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Select at least 2 inverters to analyze differences</p>
          </div>
        )}
      </div>
    </EvidenceDrawer>
  );
};

/**
 * FactorCard - Individual factor comparison card
 */
const FactorCard: FC<{ factor: FactorComparison }> = ({ factor }) => {
  const Icon = factor.icon;

  return (
    <div className="bg-obsidian-700/30 rounded-lg p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-aurora-cyan" />
        <h4 className="text-sm font-semibold text-text-primary">{factor.label}</h4>
      </div>

      {/* Value Comparison */}
      <div className="grid gap-2">
        {factor.values.map((item, idx) => (
          <div
            key={idx}
            className={cn(
              'flex items-center justify-between px-3 py-2 rounded',
              'bg-obsidian-800/50'
            )}
          >
            <span className="text-sm text-text-secondary">{item.inverterName}</span>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'text-sm font-medium',
                  item.status === 'good' && 'text-status-success',
                  item.status === 'warning' && 'text-status-medium',
                  item.status === 'bad' && 'text-status-critical',
                  item.status === 'neutral' && 'text-text-primary'
                )}
              >
                {item.value}
              </span>
              {item.status !== 'neutral' && (
                <StatusIndicator status={item.status} />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Explanation */}
      <p className="text-xs text-text-muted">{factor.explanation}</p>
    </div>
  );
};

/**
 * StatusIndicator - Visual status indicator
 */
const StatusIndicator: FC<{ status: 'good' | 'warning' | 'bad' | 'neutral' }> = ({
  status,
}) => {
  const iconClass = 'w-3 h-3';

  switch (status) {
    case 'good':
      return <TrendingUp className={cn(iconClass, 'text-status-success')} />;
    case 'warning':
      return <Minus className={cn(iconClass, 'text-status-medium')} />;
    case 'bad':
      return <TrendingDown className={cn(iconClass, 'text-status-critical')} />;
    default:
      return null;
  }
};

/**
 * Helper functions for determining status and generating explanations
 */

function getIrradianceStatus(irradiance: number): 'good' | 'warning' | 'bad' | 'neutral' {
  if (irradiance >= 800) return 'good';
  if (irradiance >= 400) return 'warning';
  return 'bad';
}

function getIrradianceExplanation(inverters: DifferenceFactorData[]): string {
  const powers = inverters.map((i) => i.summary.dcPowerKw);
  const diff = Math.max(...powers) - Math.min(...powers);

  if (diff < 10) {
    return 'Solar irradiance is similar across compared inverters.';
  }
  return `DC power input varies significantly. Higher irradiance generally means more power output.`;
}

function formatStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getStatusHealth(status: string): 'good' | 'warning' | 'bad' | 'neutral' {
  switch (status) {
    case 'generating':
      return 'good';
    case 'limited':
    case 'standby':
      return 'warning';
    case 'offline':
    case 'fault':
    case 'maintenance':
      return 'bad';
    default:
      return 'neutral';
  }
}

function getStatusExplanation(inverters: DifferenceFactorData[]): string {
  const statuses = inverters.map((i) => i.inverter.status);
  const hasOffline = statuses.includes('offline') || statuses.includes('fault');
  const hasLimited = statuses.includes('limited');

  if (hasOffline) {
    return 'One or more inverters are offline or faulted, resulting in zero output.';
  }
  if (hasLimited) {
    return 'Limited inverters are derated and produce less power than capacity allows.';
  }
  return 'All compared inverters are operating normally.';
}

function getAlarmStatus(alarms: number): 'good' | 'warning' | 'bad' | 'neutral' {
  if (alarms === 0) return 'good';
  if (alarms <= 2) return 'warning';
  return 'bad';
}

function getAlarmExplanation(inverters: DifferenceFactorData[]): string {
  const totalAlarms = inverters.reduce((sum, i) => sum + i.summary.activeAlarms, 0);

  if (totalAlarms === 0) {
    return 'No active alarms on any compared inverters.';
  }
  return 'Active alarms may indicate issues affecting performance.';
}

function getSpecsExplanation(inverters: DifferenceFactorData[]): string {
  const capacities = inverters.map((i) => i.inverter.ratedPowerKwac);
  const uniqueCapacities = [...new Set(capacities)];

  if (uniqueCapacities.length === 1) {
    return 'All inverters have the same rated AC capacity.';
  }
  return 'Different rated capacities affect maximum possible output.';
}

function getTempStatus(temp: number): 'good' | 'warning' | 'bad' | 'neutral' {
  if (temp <= 45) return 'good';
  if (temp <= 55) return 'warning';
  return 'bad';
}

function getTempExplanation(inverters: DifferenceFactorData[]): string {
  const temps = inverters.map((i) => i.summary.inverterTemp ?? 40);
  const maxTemp = Math.max(...temps);

  if (maxTemp <= 45) {
    return 'All inverters operating at optimal temperature.';
  }
  if (maxTemp <= 55) {
    return 'Some inverters running warm but within limits.';
  }
  return 'High temperatures may cause derating and reduced output.';
}

function getAvailabilityStatus(availability: number): 'good' | 'warning' | 'bad' | 'neutral' {
  if (availability >= 95) return 'good';
  if (availability >= 80) return 'warning';
  return 'bad';
}

function getAvailabilityExplanation(inverters: DifferenceFactorData[]): string {
  const availabilities = inverters.map((i) => i.summary.availability);
  const minAvail = Math.min(...availabilities);

  if (minAvail >= 95) {
    return 'All inverters showing excellent availability.';
  }
  return 'Lower availability may indicate maintenance or downtime issues.';
}

function generateInsights(inverters: DifferenceFactorData[]): string[] {
  const insights: string[] = [];

  // Find best performer
  const bestPower = inverters.reduce((best, i) =>
    i.summary.currentPowerKw > best.summary.currentPowerKw ? i : best
  );

  // Find worst performer
  const worstPower = inverters.reduce((worst, i) =>
    i.summary.currentPowerKw < worst.summary.currentPowerKw ? i : worst
  );

  insights.push(
    `${bestPower.inverter.name} is producing the most power at ${bestPower.summary.currentPowerKw.toLocaleString()} kW.`
  );

  if (worstPower.inverter.status !== 'generating') {
    insights.push(
      `${worstPower.inverter.name} has lower output due to ${worstPower.inverter.status} status.`
    );
  } else {
    const effDiff = bestPower.summary.efficiency - worstPower.summary.efficiency;
    if (effDiff > 1) {
      insights.push(
        `Efficiency difference of ${effDiff.toFixed(1)}% is a key factor in output variation.`
      );
    }
  }

  // Check for model differences
  const models = [...new Set(inverters.map((i) => i.inverter.model))];
  if (models.length > 1) {
    insights.push(
      'Different inverter models have varying efficiency and performance characteristics.'
    );
  }

  return insights;
}

// Legacy export for backward compatibility - maps old interface to new
export type { DifferenceFactorData as TurbineDifferenceFactorData };
