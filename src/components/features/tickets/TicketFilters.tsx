/**
 * TicketFilters Component
 *
 * Filter bar for the Kanban board with dropdowns for:
 * - Farm/Site selector
 * - Component filter
 * - Assignee filter
 * - Priority filter
 * - Due date filter
 * - Toggle for showing forecast impact
 */

import { FC, useState } from 'react';
import {
  Filter,
  X,
  ChevronDown,
  MapPin,
  Wrench,
  User,
  AlertCircle,
  Calendar,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Priority, Component } from '@/lib/types';

export interface TicketFiltersProps {
  /** Available sites for filtering */
  sites: Array<{ id: string; name: string }>;
  /** Available assignees for filtering */
  assignees: string[];
  /** Currently selected site filter */
  selectedSite: string | null;
  /** Currently selected component filter */
  selectedComponent: Component | null;
  /** Currently selected assignee filter */
  selectedAssignee: string | null;
  /** Currently selected priority filter */
  selectedPriority: Priority | null;
  /** Currently selected due date filter */
  selectedDueDateRange: 'overdue' | 'today' | 'week' | 'month' | null;
  /** Whether to show forecast impact indicators */
  showForecastImpact: boolean;
  /** Callback when site filter changes */
  onSiteChange: (siteId: string | null) => void;
  /** Callback when component filter changes */
  onComponentChange: (component: Component | null) => void;
  /** Callback when assignee filter changes */
  onAssigneeChange: (assignee: string | null) => void;
  /** Callback when priority filter changes */
  onPriorityChange: (priority: Priority | null) => void;
  /** Callback when due date filter changes */
  onDueDateChange: (range: 'overdue' | 'today' | 'week' | 'month' | null) => void;
  /** Callback when forecast impact toggle changes */
  onForecastImpactToggle: (show: boolean) => void;
  /** Callback to clear all filters */
  onClearAll: () => void;
  /** Additional CSS classes */
  className?: string;
}

const COMPONENTS: Component[] = [
  'inverter',
  'mppt',
  'dc_combiner',
  'string',
  'module',
  'tracker',
  'transformer',
  'junction_box',
  'wiring',
  'surge_protection',
  'monitoring',
];

const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];

const DUE_DATE_OPTIONS = [
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
] as const;

interface FilterDropdownProps {
  label: string;
  icon: React.ReactNode;
  value: string | null;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string | null) => void;
  placeholder?: string;
}

const FilterDropdown: FC<FilterDropdownProps> = ({
  label,
  icon,
  value,
  options,
  onChange,
  placeholder = 'All',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="relative">
      <button
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg',
          'bg-obsidian-700 border border-obsidian-600',
          'hover:bg-obsidian-600 transition-colors',
          'text-sm min-w-36',
          value && 'border-aurora-cyan/50'
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        {icon}
        <span className="flex-1 text-left truncate">
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-text-muted transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={cn(
              'absolute top-full left-0 mt-1 z-20',
              'bg-obsidian-700 border border-obsidian-600 rounded-lg shadow-lg',
              'py-1 min-w-full max-h-64 overflow-y-auto'
            )}
          >
            <button
              className={cn(
                'w-full px-3 py-2 text-left text-sm',
                'hover:bg-obsidian-600 transition-colors',
                !value && 'text-aurora-cyan'
              )}
              onClick={() => {
                onChange(null);
                setIsOpen(false);
              }}
            >
              All {label}
            </button>
            {options.map((option) => (
              <button
                key={option.value}
                className={cn(
                  'w-full px-3 py-2 text-left text-sm',
                  'hover:bg-obsidian-600 transition-colors',
                  value === option.value && 'text-aurora-cyan bg-obsidian-600'
                )}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const TicketFilters: FC<TicketFiltersProps> = ({
  sites,
  assignees,
  selectedSite,
  selectedComponent,
  selectedAssignee,
  selectedPriority,
  selectedDueDateRange,
  showForecastImpact,
  onSiteChange,
  onComponentChange,
  onAssigneeChange,
  onPriorityChange,
  onDueDateChange,
  onForecastImpactToggle,
  onClearAll,
  className,
}) => {
  const hasActiveFilters =
    selectedSite ||
    selectedComponent ||
    selectedAssignee ||
    selectedPriority ||
    selectedDueDateRange;

  const activeFilterCount = [
    selectedSite,
    selectedComponent,
    selectedAssignee,
    selectedPriority,
    selectedDueDateRange,
  ].filter(Boolean).length;

  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      {/* Filter Icon with Count */}
      <div className="flex items-center gap-2 text-text-secondary">
        <Filter className="w-4 h-4" />
        <span className="text-sm font-medium">Filters</span>
        {activeFilterCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-aurora-cyan text-obsidian-900 text-xs font-bold">
            {activeFilterCount}
          </span>
        )}
      </div>

      {/* Site Filter */}
      <FilterDropdown
        label="Sites"
        icon={<MapPin className="w-4 h-4 text-text-muted" />}
        value={selectedSite}
        options={sites.map((s) => ({ value: s.id, label: s.name }))}
        onChange={onSiteChange}
        placeholder="All Sites"
      />

      {/* Component Filter */}
      <FilterDropdown
        label="Components"
        icon={<Wrench className="w-4 h-4 text-text-muted" />}
        value={selectedComponent}
        options={COMPONENTS.map((c) => ({
          value: c,
          label: c.charAt(0).toUpperCase() + c.slice(1),
        }))}
        onChange={(v) => onComponentChange(v as Component | null)}
        placeholder="All Components"
      />

      {/* Assignee Filter */}
      <FilterDropdown
        label="Assignees"
        icon={<User className="w-4 h-4 text-text-muted" />}
        value={selectedAssignee}
        options={assignees.map((a) => ({ value: a, label: a }))}
        onChange={onAssigneeChange}
        placeholder="All Assignees"
      />

      {/* Priority Filter */}
      <FilterDropdown
        label="Priority"
        icon={<AlertCircle className="w-4 h-4 text-text-muted" />}
        value={selectedPriority}
        options={PRIORITIES.map((p) => ({
          value: p,
          label: p.charAt(0).toUpperCase() + p.slice(1),
        }))}
        onChange={(v) => onPriorityChange(v as Priority | null)}
        placeholder="All Priorities"
      />

      {/* Due Date Filter */}
      <FilterDropdown
        label="Due Date"
        icon={<Calendar className="w-4 h-4 text-text-muted" />}
        value={selectedDueDateRange}
        options={DUE_DATE_OPTIONS.map((opt) => ({
          value: opt.value,
          label: opt.label,
        }))}
        onChange={(v) =>
          onDueDateChange(v as 'overdue' | 'today' | 'week' | 'month' | null)
        }
        placeholder="Any Due Date"
      />

      {/* Forecast Impact Toggle */}
      <button
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg',
          'border transition-colors text-sm',
          showForecastImpact
            ? 'bg-aurora-purple/20 border-aurora-purple/50 text-aurora-purple'
            : 'bg-obsidian-700 border-obsidian-600 text-text-secondary hover:bg-obsidian-600'
        )}
        onClick={() => onForecastImpactToggle(!showForecastImpact)}
      >
        <Zap className="w-4 h-4" />
        <span>Forecast Impact</span>
      </button>

      {/* Clear All Button */}
      {hasActiveFilters && (
        <button
          className="flex items-center gap-1 px-2 py-1 text-sm text-text-muted hover:text-text-primary transition-colors"
          onClick={onClearAll}
        >
          <X className="w-4 h-4" />
          Clear All
        </button>
      )}
    </div>
  );
};
