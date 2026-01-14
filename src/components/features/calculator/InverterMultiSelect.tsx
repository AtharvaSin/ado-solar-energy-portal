/**
 * InverterMultiSelect Component
 *
 * Multi-select dropdown for choosing 2-5 inverters with site grouping.
 * Selected inverters appear as removable chips below the selector.
 */

import { FC, useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, X, Sun, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Inverter, Site } from '@/lib/types';

export interface InverterMultiSelectProps {
  /** All available inverters */
  inverters: Inverter[];
  /** Sites for grouping inverters */
  sites: Site[];
  /** Currently selected inverter IDs */
  selectedIds: string[];
  /** Callback when selection changes */
  onChange: (selectedIds: string[]) => void;
  /** Minimum number of inverters to select */
  minSelection?: number;
  /** Maximum number of inverters to select */
  maxSelection?: number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * InverterMultiSelect - Grouped multi-select dropdown with chips
 */
export const InverterMultiSelect: FC<InverterMultiSelectProps> = ({
  inverters,
  sites,
  selectedIds,
  onChange,
  minSelection = 2,
  maxSelection = 5,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  /**
   * Group inverters by site
   */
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

  /**
   * Get site name by ID
   */
  const getSiteName = (siteId: string): string => {
    const site = sites.find((s) => s.id === siteId);
    return site?.name ?? 'Unknown Site';
  };

  /**
   * Get inverter by ID
   */
  const getInverter = (id: string): Inverter | undefined => {
    return inverters.find((i) => i.id === id);
  };

  /**
   * Toggle inverter selection
   */
  const toggleSelection = (inverterId: string): void => {
    const isSelected = selectedIds.includes(inverterId);

    if (isSelected) {
      // Remove from selection
      onChange(selectedIds.filter((id) => id !== inverterId));
    } else {
      // Add to selection if under max limit
      if (selectedIds.length < maxSelection) {
        onChange([...selectedIds, inverterId]);
      }
    }
  };

  /**
   * Remove an inverter from selection
   */
  const removeSelection = (inverterId: string): void => {
    onChange(selectedIds.filter((id) => id !== inverterId));
  };

  /**
   * Close dropdown when clicking outside
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /**
   * Check if selection is at max capacity
   */
  const isAtMaxCapacity = selectedIds.length >= maxSelection;

  return (
    <div className={cn('w-full', className)} ref={containerRef}>
      {/* Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between px-4 py-3 rounded-lg',
          'bg-obsidian-800 border border-obsidian-700',
          'text-text-primary hover:border-obsidian-600',
          'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-900',
          'transition-colors'
        )}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-aurora-cyan" />
          <span>
            {selectedIds.length === 0
              ? 'Select inverters to compare...'
              : `${selectedIds.length} inverter${selectedIds.length !== 1 ? 's' : ''} selected`}
          </span>
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-text-muted transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Selection Info */}
      {selectedIds.length > 0 && (
        <p className="mt-2 text-xs text-text-secondary">
          Select {minSelection}-{maxSelection} inverters ({selectedIds.length}/{maxSelection} selected)
        </p>
      )}

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 w-full max-h-80 overflow-y-auto',
            'bg-obsidian-800 border border-obsidian-700 rounded-lg shadow-xl',
            'animate-fade-in'
          )}
          role="listbox"
          aria-multiselectable="true"
        >
          {Object.entries(invertersBySite).map(([siteId, siteInverters]) => (
            <div key={siteId}>
              {/* Site Group Header */}
              <div
                className={cn(
                  'px-4 py-2 text-xs font-semibold uppercase tracking-wider',
                  'text-text-secondary bg-obsidian-900/50 border-b border-obsidian-700',
                  'sticky top-0'
                )}
              >
                {getSiteName(siteId)}
              </div>

              {/* Inverters in Site */}
              {siteInverters.map((inverter) => {
                const isSelected = selectedIds.includes(inverter.id);
                const isDisabled = !isSelected && isAtMaxCapacity;

                return (
                  <button
                    key={inverter.id}
                    type="button"
                    onClick={() => !isDisabled && toggleSelection(inverter.id)}
                    disabled={isDisabled}
                    className={cn(
                      'w-full flex items-center justify-between px-4 py-2.5',
                      'text-left transition-colors',
                      isSelected
                        ? 'bg-aurora-cyan/10 text-aurora-cyan'
                        : 'text-text-primary hover:bg-obsidian-700/50',
                      isDisabled && 'opacity-50 cursor-not-allowed'
                    )}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center',
                          isSelected
                            ? 'bg-aurora-cyan/20'
                            : 'bg-obsidian-700/50'
                        )}
                      >
                        <Sun
                          className={cn(
                            'w-4 h-4',
                            isSelected ? 'text-aurora-cyan' : 'text-text-muted'
                          )}
                        />
                      </div>
                      <div>
                        <p className="font-medium">{inverter.name}</p>
                        <p className="text-xs text-text-secondary">
                          {inverter.model} - {inverter.ratedPowerKwac} kWac
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-aurora-cyan" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Selected Inverters Chips */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {selectedIds.map((id) => {
            const inverter = getInverter(id);
            if (!inverter) return null;

            return (
              <span
                key={id}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-1.5 rounded-full',
                  'bg-aurora-cyan/10 text-aurora-cyan text-sm',
                  'border border-aurora-cyan/20'
                )}
              >
                <Sun className="w-3 h-3" />
                <span>{inverter.name}</span>
                <button
                  type="button"
                  onClick={() => removeSelection(id)}
                  className={cn(
                    'p-0.5 rounded-full hover:bg-aurora-cyan/20',
                    'focus:outline-none focus:ring-2 focus:ring-aurora-cyan'
                  )}
                  aria-label={`Remove ${inverter.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Legacy aliases for backward compatibility
export { InverterMultiSelect as TurbineMultiSelect };
export type { InverterMultiSelectProps as TurbineMultiSelectProps };
