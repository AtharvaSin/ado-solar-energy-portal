/**
 * ScopeToggle Component
 *
 * Toggle to select the scope of scenario application:
 * single inverter, site, or fleet.
 */

import { FC } from 'react';
import { Zap, MapPin, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SimulationScope = 'inverter' | 'site' | 'fleet';

export interface ScopeToggleProps {
  /** Currently selected scope */
  scope: SimulationScope;
  /** Callback when scope changes */
  onScopeChange: (scope: SimulationScope) => void;
  /** Number of inverters in current selection */
  inverterCount?: number;
  /** Site name for site scope */
  siteName?: string;
  /** Additional CSS classes */
  className?: string;
}

interface ScopeOption {
  value: SimulationScope;
  label: string;
  description: string;
  icon: typeof Zap;
}

const scopeOptions: ScopeOption[] = [
  {
    value: 'inverter',
    label: 'Inverter',
    description: 'Selected inverters only',
    icon: Zap,
  },
  {
    value: 'site',
    label: 'Site',
    description: 'All inverters at site',
    icon: MapPin,
  },
  {
    value: 'fleet',
    label: 'Fleet',
    description: 'All inverters globally',
    icon: Globe,
  },
];

/**
 * ScopeToggle - Radio button group for simulation scope selection
 */
export const ScopeToggle: FC<ScopeToggleProps> = ({
  scope,
  onScopeChange,
  inverterCount,
  siteName,
  className,
}) => {
  return (
    <div className={cn('space-y-3', className)}>
      <label className="text-sm font-medium text-text-secondary block">
        Apply Scenario To
      </label>

      <div className="grid grid-cols-3 gap-2">
        {scopeOptions.map((option) => {
          const isSelected = scope === option.value;
          const Icon = option.icon;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onScopeChange(option.value)}
              className={cn(
                'flex flex-col items-center gap-2 p-3 rounded-lg',
                'border transition-all duration-200',
                isSelected
                  ? 'bg-aurora-cyan/10 border-aurora-cyan text-aurora-cyan'
                  : 'bg-obsidian-700 border-obsidian-600 text-text-secondary hover:border-obsidian-500'
              )}
            >
              <Icon
                className={cn(
                  'w-5 h-5',
                  isSelected ? 'text-aurora-cyan' : 'text-text-muted'
                )}
              />
              <span className="text-sm font-medium">{option.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scope Info */}
      <div className="p-2.5 rounded-lg bg-obsidian-700/50 text-xs">
        {scope === 'inverter' && (
          <p className="text-text-secondary">
            Scenario will apply to{' '}
            <span className="text-text-primary font-medium">
              {inverterCount || 0} selected inverter{inverterCount !== 1 ? 's' : ''}
            </span>
          </p>
        )}
        {scope === 'site' && (
          <p className="text-text-secondary">
            Scenario will apply to all inverters at{' '}
            <span className="text-text-primary font-medium">
              {siteName || 'selected site'}
            </span>
          </p>
        )}
        {scope === 'fleet' && (
          <p className="text-text-secondary">
            Scenario will apply to{' '}
            <span className="text-text-primary font-medium">all inverters</span> across
            the entire fleet
          </p>
        )}
      </div>
    </div>
  );
};
