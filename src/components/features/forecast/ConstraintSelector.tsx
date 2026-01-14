/**
 * ConstraintSelector Component
 *
 * Multi-select for inverter availability and grid curtailment slider
 * for the What-If Simulator scenario definition panel.
 */

import { FC, useState, useMemo } from 'react';
import { Check, ChevronDown, X, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Inverter } from '@/lib/types';

export interface ConstraintSelectorProps {
  /** Available inverters for selection */
  inverters: Inverter[];
  /** Currently selected inverter IDs to take offline */
  selectedInverterIds: string[];
  /** Callback when inverter selection changes */
  onInverterSelectionChange: (ids: string[]) => void;
  /** Grid curtailment percentage (0-100) */
  curtailmentPercent: number;
  /** Callback when curtailment changes */
  onCurtailmentChange: (percent: number) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * ConstraintSelector - Controls for inverter offline selection and grid curtailment
 */
export const ConstraintSelector: FC<ConstraintSelectorProps> = ({
  inverters,
  selectedInverterIds,
  onInverterSelectionChange,
  curtailmentPercent,
  onCurtailmentChange,
  className,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Group inverters by site for better organization
  const invertersBySite = useMemo(() => {
    const grouped: Record<string, Inverter[]> = {};
    inverters.forEach((inverter) => {
      if (!grouped[inverter.siteId]) {
        grouped[inverter.siteId] = [];
      }
      grouped[inverter.siteId].push(inverter);
    });
    return grouped;
  }, [inverters]);

  const handleInverterToggle = (inverterId: string): void => {
    if (selectedInverterIds.includes(inverterId)) {
      onInverterSelectionChange(selectedInverterIds.filter((id) => id !== inverterId));
    } else {
      onInverterSelectionChange([...selectedInverterIds, inverterId]);
    }
  };

  const handleSelectAll = (): void => {
    onInverterSelectionChange(inverters.map((inv) => inv.id));
  };

  const handleClearAll = (): void => {
    onInverterSelectionChange([]);
  };

  const selectedCount = selectedInverterIds.length;
  const totalCapacityOffline = useMemo(() => {
    return inverters
      .filter((inv) => selectedInverterIds.includes(inv.id))
      .reduce((sum, inv) => sum + inv.ratedPowerKwac, 0);
  }, [inverters, selectedInverterIds]);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Inverter Availability Multi-Select */}
      <div>
        <label className="text-sm font-medium text-text-secondary mb-2 block">
          Inverters to Take Offline
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={cn(
              'w-full flex items-center justify-between gap-2',
              'px-3 py-2.5 rounded-lg',
              'bg-obsidian-700 border border-obsidian-600',
              'text-text-primary text-sm',
              'hover:border-obsidian-500 transition-colors',
              isDropdownOpen && 'border-aurora-cyan'
            )}
          >
            <span className={cn(selectedCount === 0 && 'text-text-muted')}>
              {selectedCount === 0
                ? 'Select inverters...'
                : `${selectedCount} inverter${selectedCount > 1 ? 's' : ''} selected`}
            </span>
            <ChevronDown
              className={cn(
                'w-4 h-4 text-text-muted transition-transform',
                isDropdownOpen && 'rotate-180'
              )}
            />
          </button>

          {/* Dropdown Panel */}
          {isDropdownOpen && (
            <div className="absolute z-50 mt-1 w-full bg-obsidian-800 border border-obsidian-600 rounded-lg shadow-lg max-h-64 overflow-y-auto">
              {/* Quick Actions */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-obsidian-700">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs text-aurora-cyan hover:underline"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs text-text-muted hover:text-text-secondary"
                >
                  Clear All
                </button>
              </div>

              {/* Inverter List by Site */}
              {Object.entries(invertersBySite).map(([siteId, siteInverters]) => (
                <div key={siteId}>
                  <div className="px-3 py-1.5 text-xs text-text-muted bg-obsidian-700/50">
                    Site: {siteId}
                  </div>
                  {siteInverters.map((inverter) => {
                    const isSelected = selectedInverterIds.includes(inverter.id);
                    const isAlreadyOffline =
                      inverter.status === 'offline' || inverter.status === 'maintenance';
                    return (
                      <button
                        key={inverter.id}
                        type="button"
                        onClick={() => handleInverterToggle(inverter.id)}
                        disabled={isAlreadyOffline}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-2',
                          'text-sm text-left',
                          'hover:bg-obsidian-700 transition-colors',
                          isAlreadyOffline && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <div
                          className={cn(
                            'w-4 h-4 rounded border flex items-center justify-center',
                            isSelected
                              ? 'bg-aurora-cyan border-aurora-cyan'
                              : 'border-obsidian-500'
                          )}
                        >
                          {isSelected && <Check className="w-3 h-3 text-obsidian-900" />}
                        </div>
                        <div className="flex-1">
                          <span className="text-text-primary">{inverter.name}</span>
                          <span className="text-text-muted ml-2">
                            ({(inverter.ratedPowerKwac / 1000).toFixed(1)} MW)
                          </span>
                        </div>
                        {isAlreadyOffline && (
                          <span className="text-xs text-status-medium">
                            Already {inverter.status}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Summary */}
        {selectedCount > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {selectedInverterIds.slice(0, 5).map((id) => {
              const inverter = inverters.find((inv) => inv.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-status-critical/20 text-status-critical text-xs"
                >
                  {inverter?.name || id}
                  <button
                    type="button"
                    onClick={() => handleInverterToggle(id)}
                    className="hover:bg-status-critical/30 rounded-sm"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
            {selectedCount > 5 && (
              <span className="text-xs text-text-muted px-2 py-0.5">
                +{selectedCount - 5} more
              </span>
            )}
          </div>
        )}

        {/* Capacity Impact */}
        {totalCapacityOffline > 0 && (
          <div className="mt-2 p-2 rounded bg-status-critical/10 border border-status-critical/20">
            <div className="flex items-center gap-2 text-xs text-status-critical">
              <Zap className="w-3.5 h-3.5" />
              <span>
                Offline capacity: {(totalCapacityOffline / 1000).toFixed(1)} MW
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Grid Curtailment Slider */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-text-secondary">
            Grid Curtailment
          </label>
          <span className="text-sm text-aurora-cyan font-mono">
            {curtailmentPercent}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={curtailmentPercent}
          onChange={(e) => onCurtailmentChange(Number(e.target.value))}
          className="w-full h-2 bg-obsidian-700 rounded-lg appearance-none cursor-pointer accent-aurora-cyan"
        />
        <div className="flex items-center justify-between mt-1 text-xs text-text-muted">
          <span>No curtailment</span>
          <span>Full curtailment</span>
        </div>
        {curtailmentPercent > 0 && (
          <p className="mt-2 text-xs text-text-secondary">
            Output will be reduced by {curtailmentPercent}% due to grid constraints
          </p>
        )}
      </div>
    </div>
  );
};
