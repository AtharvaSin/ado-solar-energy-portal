/**
 * InverterAssumptionsCard Component
 *
 * Displays solar inverter calculation assumptions including
 * rated power, DC input capacity, MPPT channels, and efficiency.
 */

import { FC } from 'react';
import { Zap, Sun, Activity, Thermometer } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';

export interface InverterAssumptionsCardProps {
  /** Rated AC power output in kilowatts */
  ratedPowerKwac: number;
  /** Maximum DC input power in kilowatts */
  maxDcInputKw: number;
  /** Number of MPPT channels */
  mpptChannels: number;
  /** Nominal efficiency (typically 96-98%) */
  efficiency: number;
  /** Performance ratio (optional, default 0.82) */
  performanceRatio?: number;
  /** Additional CSS classes */
  className?: string;
}

interface AssumptionItem {
  icon: FC<{ className?: string }>;
  label: string;
  value: string;
  unit: string;
  description: string;
}

/**
 * InverterAssumptionsCard - Displays key inverter assumptions for power calculations
 */
export const InverterAssumptionsCard: FC<InverterAssumptionsCardProps> = ({
  ratedPowerKwac,
  maxDcInputKw,
  mpptChannels,
  efficiency,
  performanceRatio = 0.82,
  className,
}) => {
  // Calculate DC/AC ratio
  const dcAcRatio = maxDcInputKw / ratedPowerKwac;

  const assumptions: AssumptionItem[] = [
    {
      icon: Zap,
      label: 'Rated AC Power',
      value: ratedPowerKwac >= 1000
        ? formatNumber(ratedPowerKwac / 1000, 1)
        : formatNumber(ratedPowerKwac, 0),
      unit: ratedPowerKwac >= 1000 ? 'MW' : 'kW',
      description: 'Maximum continuous AC output',
    },
    {
      icon: Sun,
      label: 'Max DC Input',
      value: maxDcInputKw >= 1000
        ? formatNumber(maxDcInputKw / 1000, 1)
        : formatNumber(maxDcInputKw, 0),
      unit: maxDcInputKw >= 1000 ? 'MW' : 'kW',
      description: `DC/AC ratio: ${dcAcRatio.toFixed(2)}`,
    },
    {
      icon: Activity,
      label: 'MPPT Channels',
      value: String(mpptChannels),
      unit: 'ch',
      description: 'Independent power point trackers',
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
          Key parameters for solar power calculations
        </p>
      </div>

      {/* Assumptions list */}
      <div className="p-4">
        <div className="space-y-3">
          {assumptions.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 group"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-obsidian-700 flex items-center justify-center">
                <item.icon className="w-4 h-4 text-solar-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between">
                  <span className="text-text-secondary text-sm">
                    {item.label}
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-text-primary font-medium text-sm">
                      {item.value}
                    </span>
                    <span className="text-text-muted text-xs">
                      {item.unit}
                    </span>
                  </div>
                </div>
                <p className="text-text-muted text-xs mt-0.5">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Performance Ratio section */}
        <div className="mt-4 pt-4 border-t border-obsidian-700">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Performance Ratio (PR)</span>
            <span className="text-solar-400 font-medium">{(performanceRatio * 100).toFixed(0)}%</span>
          </div>
          <p className="text-text-muted text-xs mt-2">
            AC Power = Irradiance × Area × η × PR × Temp Factor
          </p>
        </div>
      </div>
    </div>
  );
};

// Legacy alias for backward compatibility
export const TurbineAssumptionsCard = InverterAssumptionsCard;
export type TurbineAssumptionsCardProps = InverterAssumptionsCardProps;
