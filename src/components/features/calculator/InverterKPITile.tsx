/**
 * InverterKPITile Component
 *
 * Displays a single KPI metric for an inverter in the comparison view.
 * Shows value with appropriate coloring based on performance.
 */

import { FC } from 'react';
import { cn } from '@/lib/utils';

export interface InverterKPITileProps {
  /** KPI label */
  label: string;
  /** KPI value */
  value: number | string;
  /** Unit for the value */
  unit?: string;
  /** Inverter name for reference */
  inverterName: string;
  /** Color variant */
  variant?: 'default' | 'success' | 'warning' | 'danger';
  /** Is this the best value among compared inverters */
  isBest?: boolean;
  /** Is this the worst value among compared inverters */
  isWorst?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * InverterKPITile - Individual KPI display for inverter comparison
 */
export const InverterKPITile: FC<InverterKPITileProps> = ({
  value,
  unit,
  inverterName,
  variant = 'default',
  isBest = false,
  isWorst = false,
  className,
}) => {
  const variantClasses: Record<string, string> = {
    default: 'text-text-primary',
    success: 'text-status-success',
    warning: 'text-status-medium',
    danger: 'text-status-critical',
  };

  const formatValue = (val: number | string): string => {
    if (typeof val === 'string') return val;
    if (Number.isInteger(val)) return val.toString();
    return val.toFixed(1);
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center p-4 rounded-lg',
        'bg-obsidian-800/50 border border-obsidian-700',
        isBest && 'border-status-success/50 bg-status-success/5',
        isWorst && 'border-status-critical/50 bg-status-critical/5',
        className
      )}
    >
      {/* Inverter Name */}
      <span className="text-xs text-text-muted mb-1 truncate max-w-full">
        {inverterName}
      </span>

      {/* Value */}
      <span
        className={cn(
          'text-2xl font-bold',
          variantClasses[variant],
          isBest && 'text-status-success',
          isWorst && 'text-status-critical'
        )}
      >
        {formatValue(value)}
      </span>

      {/* Unit */}
      {unit && (
        <span className="text-xs text-text-secondary mt-0.5">{unit}</span>
      )}

      {/* Best/Worst Indicator */}
      {(isBest || isWorst) && (
        <span
          className={cn(
            'text-xs mt-2 px-2 py-0.5 rounded-full',
            isBest && 'bg-status-success/10 text-status-success',
            isWorst && 'bg-status-critical/10 text-status-critical'
          )}
        >
          {isBest ? 'Best' : 'Lowest'}
        </span>
      )}
    </div>
  );
};

export interface InverterKPIRowProps {
  /** KPI label */
  label: string;
  /** Array of KPI data for each inverter */
  data: Array<{
    inverterId: string;
    inverterName: string;
    value: number;
    unit?: string;
  }>;
  /** Higher is better for this metric */
  higherIsBetter?: boolean;
  /** Show best/worst indicators */
  showComparison?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * InverterKPIRow - Row of KPI tiles for comparing multiple inverters
 */
export const InverterKPIRow: FC<InverterKPIRowProps> = ({
  label,
  data,
  higherIsBetter = true,
  showComparison = true,
  className,
}) => {
  // Find best and worst values
  const values = data.map((d) => d.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);

  const getVariant = (value: number): 'default' | 'success' | 'warning' | 'danger' => {
    if (!showComparison || data.length < 2) return 'default';

    if (higherIsBetter) {
      if (value === maxValue) return 'success';
      if (value === minValue) return 'danger';
    } else {
      if (value === minValue) return 'success';
      if (value === maxValue) return 'danger';
    }
    return 'default';
  };

  return (
    <div className={cn('space-y-2', className)}>
      {/* KPI Label */}
      <h4 className="text-sm font-medium text-text-secondary">{label}</h4>

      {/* KPI Tiles Grid */}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}>
        {data.map((item) => (
          <InverterKPITile
            key={item.inverterId}
            label={label}
            value={item.value}
            unit={item.unit}
            inverterName={item.inverterName}
            variant={getVariant(item.value)}
            isBest={
              showComparison &&
              data.length > 1 &&
              ((higherIsBetter && item.value === maxValue) ||
                (!higherIsBetter && item.value === minValue))
            }
            isWorst={
              showComparison &&
              data.length > 1 &&
              ((higherIsBetter && item.value === minValue) ||
                (!higherIsBetter && item.value === maxValue))
            }
          />
        ))}
      </div>
    </div>
  );
};

// Legacy aliases for backward compatibility
export const TurbineKPITile = InverterKPITile;
export type TurbineKPITileProps = InverterKPITileProps;
export const TurbineKPIRow = InverterKPIRow;
export type TurbineKPIRowProps = InverterKPIRowProps;
