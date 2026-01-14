/**
 * ImpactSummary Component
 *
 * Displays delta KPI tiles showing energy impact, revenue impact,
 * risk change, confidence change, and recommended actions.
 */

import { FC } from 'react';
import {
  Zap,
  DollarSign,
  AlertTriangle,
  Target,
  Lightbulb,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';

export interface ImpactMetrics {
  /** Energy impact in kWh (negative = loss) */
  energyDeltaKwh: number;
  /** Revenue impact in AED (negative = loss) */
  revenueDeltaAed: number;
  /** Risk level change: 'increased' | 'decreased' | 'unchanged' */
  riskChange: 'increased' | 'decreased' | 'unchanged';
  /** Original confidence score (0-100) */
  originalConfidence: number;
  /** Modified confidence score (0-100) */
  modifiedConfidence: number;
}

export interface RecommendedAction {
  /** Unique identifier */
  id: string;
  /** Action title */
  title: string;
  /** Brief description */
  description: string;
  /** Action priority */
  priority: 'high' | 'medium' | 'low';
  /** Link path for creating ticket (optional) */
  ticketLink?: string;
}

export interface ImpactSummaryProps {
  /** Impact metrics */
  metrics: ImpactMetrics;
  /** Recommended actions based on scenario */
  recommendations: RecommendedAction[];
  /** Whether simulation has been run */
  hasSimulated?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Delta KPI Tile subcomponent
 */
interface DeltaKPIProps {
  icon: typeof Zap;
  label: string;
  value: string;
  delta?: number;
  deltaLabel?: string;
  variant?: 'positive' | 'negative' | 'neutral';
  className?: string;
}

const DeltaKPI: FC<DeltaKPIProps> = ({
  icon: Icon,
  label,
  value,
  delta,
  deltaLabel,
  variant = 'neutral',
  className,
}) => {
  const getVariantStyles = (): {
    bg: string;
    border: string;
    iconColor: string;
    deltaColor: string;
  } => {
    switch (variant) {
      case 'positive':
        return {
          bg: 'bg-status-success/10',
          border: 'border-status-success/20',
          iconColor: 'text-status-success',
          deltaColor: 'text-status-success',
        };
      case 'negative':
        return {
          bg: 'bg-status-critical/10',
          border: 'border-status-critical/20',
          iconColor: 'text-status-critical',
          deltaColor: 'text-status-critical',
        };
      default:
        return {
          bg: 'bg-obsidian-700/50',
          border: 'border-obsidian-600',
          iconColor: 'text-aurora-cyan',
          deltaColor: 'text-text-secondary',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div
      className={cn(
        'p-4 rounded-lg border',
        styles.bg,
        styles.border,
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <Icon className={cn('w-4 h-4', styles.iconColor)} />
          <span className="text-xs text-text-secondary font-medium">{label}</span>
        </div>
        {delta !== undefined && (
          <div className={cn('flex items-center gap-1 text-xs', styles.deltaColor)}>
            {delta > 0 ? (
              <TrendingUp className="w-3 h-3" />
            ) : delta < 0 ? (
              <TrendingDown className="w-3 h-3" />
            ) : (
              <Minus className="w-3 h-3" />
            )}
            <span>{deltaLabel}</span>
          </div>
        )}
      </div>
      <p className="text-xl font-bold text-text-primary mt-2">{value}</p>
    </div>
  );
};

/**
 * ImpactSummary - Delta KPIs and recommended actions
 */
export const ImpactSummary: FC<ImpactSummaryProps> = ({
  metrics,
  recommendations,
  hasSimulated = false,
  className,
}) => {
  // Calculate derived values
  const energyMwh = metrics.energyDeltaKwh / 1000;
  const confidenceDelta = metrics.modifiedConfidence - metrics.originalConfidence;

  // Format currency
  const formatAed = (value: number): string => {
    const absValue = Math.abs(value);
    if (absValue >= 1000000) {
      return `${(value / 1000000).toFixed(2)}M`;
    }
    if (absValue >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return formatNumber(value, 0);
  };

  // Determine variants based on values
  const getEnergyVariant = (): 'positive' | 'negative' | 'neutral' => {
    if (metrics.energyDeltaKwh > 0) return 'positive';
    if (metrics.energyDeltaKwh < 0) return 'negative';
    return 'neutral';
  };

  const getRevenueVariant = (): 'positive' | 'negative' | 'neutral' => {
    if (metrics.revenueDeltaAed > 0) return 'positive';
    if (metrics.revenueDeltaAed < 0) return 'negative';
    return 'neutral';
  };

  const getRiskVariant = (): 'positive' | 'negative' | 'neutral' => {
    if (metrics.riskChange === 'decreased') return 'positive';
    if (metrics.riskChange === 'increased') return 'negative';
    return 'neutral';
  };

  const getConfidenceVariant = (): 'positive' | 'negative' | 'neutral' => {
    if (confidenceDelta > 0) return 'positive';
    if (confidenceDelta < 0) return 'negative';
    return 'neutral';
  };

  if (!hasSimulated) {
    return (
      <div className={cn('space-y-4', className)}>
        <h3 className="text-sm font-medium text-text-secondary">Impact Summary</h3>
        <div className="flex flex-col items-center justify-center p-8 rounded-lg bg-obsidian-700/30 border border-obsidian-700 text-center">
          <Target className="w-10 h-10 text-text-muted mb-3" />
          <p className="text-text-secondary text-sm">
            Configure scenario parameters and run simulation to see impact analysis
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      <h3 className="text-sm font-medium text-text-secondary">Impact Summary</h3>

      {/* Delta KPI Tiles */}
      <div className="grid grid-cols-2 gap-3">
        {/* Energy Impact */}
        <DeltaKPI
          icon={Zap}
          label="Energy Impact"
          value={`${metrics.energyDeltaKwh >= 0 ? '+' : ''}${energyMwh.toFixed(1)} MWh`}
          delta={metrics.energyDeltaKwh}
          deltaLabel={`${((metrics.energyDeltaKwh / Math.abs(metrics.energyDeltaKwh || 1)) * 100).toFixed(0)}%`}
          variant={getEnergyVariant()}
        />

        {/* Revenue Impact */}
        <DeltaKPI
          icon={DollarSign}
          label="Revenue Impact"
          value={`${metrics.revenueDeltaAed >= 0 ? '+' : '-'}${formatAed(Math.abs(metrics.revenueDeltaAed))} AED`}
          delta={metrics.revenueDeltaAed}
          deltaLabel={metrics.revenueDeltaAed >= 0 ? 'Gain' : 'Loss'}
          variant={getRevenueVariant()}
        />

        {/* Risk Change */}
        <DeltaKPI
          icon={AlertTriangle}
          label="Risk Level"
          value={
            metrics.riskChange === 'unchanged'
              ? 'Unchanged'
              : metrics.riskChange === 'increased'
              ? 'Increased'
              : 'Decreased'
          }
          variant={getRiskVariant()}
        />

        {/* Confidence Change */}
        <DeltaKPI
          icon={Target}
          label="Confidence"
          value={`${metrics.modifiedConfidence}%`}
          delta={confidenceDelta}
          deltaLabel={`${confidenceDelta >= 0 ? '+' : ''}${confidenceDelta}%`}
          variant={getConfidenceVariant()}
        />
      </div>

      {/* Recommended Actions */}
      <div className="pt-2">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-aurora-purple" />
          <h4 className="text-sm font-medium text-text-secondary">
            Recommended Actions
          </h4>
        </div>

        {recommendations.length === 0 ? (
          <p className="text-xs text-text-muted p-3 bg-obsidian-700/30 rounded-lg">
            No specific recommendations for this scenario
          </p>
        ) : (
          <ul className="space-y-2">
            {recommendations.map((action) => (
              <li
                key={action.id}
                className="p-3 rounded-lg bg-obsidian-700/50 border border-obsidian-600 hover:border-obsidian-500 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'w-1.5 h-1.5 rounded-full',
                          action.priority === 'high'
                            ? 'bg-status-critical'
                            : action.priority === 'medium'
                            ? 'bg-status-medium'
                            : 'bg-aurora-cyan'
                        )}
                      />
                      <span className="text-sm font-medium text-text-primary">
                        {action.title}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary mt-1 ml-3.5">
                      {action.description}
                    </p>
                  </div>
                  {action.ticketLink && (
                    <button
                      type="button"
                      className="flex items-center gap-1 text-xs text-aurora-cyan hover:underline shrink-0"
                    >
                      Create Ticket
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
