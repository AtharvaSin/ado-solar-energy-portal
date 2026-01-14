/**
 * HealthFilters - Filter bar component for health module
 *
 * Provides filtering controls for site, component type, severity,
 * status, and timeframe selection.
 */

import { FC } from 'react';
import { Filter, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Severity, Component, CaseStatus } from '@/lib/types';
import type { Site } from '@/lib/types';

export interface HealthFiltersProps {
  sites: Site[];
  selectedSiteId: string | null;
  onSiteChange: (siteId: string | null) => void;
  selectedComponent: Component | null;
  onComponentChange: (component: Component | null) => void;
  selectedSeverity: Severity | null;
  onSeverityChange: (severity: Severity | null) => void;
  selectedStatus: CaseStatus | null;
  onStatusChange: (status: CaseStatus | null) => void;
  selectedTimeframe: string;
  onTimeframeChange: (timeframe: string) => void;
  onClearAll: () => void;
  className?: string;
}

const COMPONENTS: { value: Component; label: string }[] = [
  { value: 'inverter', label: 'Inverter' },
  { value: 'mppt', label: 'MPPT' },
  { value: 'dc_combiner', label: 'DC Combiner' },
  { value: 'string', label: 'String' },
  { value: 'module', label: 'Module' },
  { value: 'tracker', label: 'Tracker' },
  { value: 'transformer', label: 'Transformer' },
  { value: 'junction_box', label: 'Junction Box' },
  { value: 'wiring', label: 'Wiring' },
  { value: 'surge_protection', label: 'Surge Protection' },
  { value: 'monitoring', label: 'Monitoring' },
];

const SEVERITIES: { value: Severity; label: string; color: string }[] = [
  { value: 'critical', label: 'Critical', color: 'text-status-critical' },
  { value: 'high', label: 'High', color: 'text-status-high' },
  { value: 'medium', label: 'Medium', color: 'text-status-medium' },
  { value: 'low', label: 'Low', color: 'text-aurora-cyan' },
];

const STATUSES: { value: CaseStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'acknowledged', label: 'Acknowledged' },
];

const TIMEFRAMES = [
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

export const HealthFilters: FC<HealthFiltersProps> = ({
  sites,
  selectedSiteId,
  onSiteChange,
  selectedComponent,
  onComponentChange,
  selectedSeverity,
  onSeverityChange,
  selectedStatus,
  onStatusChange,
  selectedTimeframe,
  onTimeframeChange,
  onClearAll,
  className,
}) => {
  const hasActiveFilters =
    selectedSiteId !== null ||
    selectedComponent !== null ||
    selectedSeverity !== null ||
    selectedStatus !== null;

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg p-4',
        className
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-text-secondary">
          <Filter className="w-4 h-4" />
          <span className="text-sm font-medium">Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="flex items-center gap-1 text-xs text-text-muted hover:text-text-primary transition-colors"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {/* Site Selector */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Site</label>
          <select
            value={selectedSiteId ?? ''}
            onChange={(e) => onSiteChange(e.target.value || null)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm',
              'bg-obsidian-900 border border-obsidian-600',
              'text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-aurora-cyan',
              'min-w-[160px]'
            )}
          >
            <option value="">All Sites</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name}
              </option>
            ))}
          </select>
        </div>

        {/* Component Type Filter */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Component</label>
          <select
            value={selectedComponent ?? ''}
            onChange={(e) =>
              onComponentChange((e.target.value as Component) || null)
            }
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm',
              'bg-obsidian-900 border border-obsidian-600',
              'text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-aurora-cyan',
              'min-w-[140px]'
            )}
          >
            <option value="">All Components</option>
            {COMPONENTS.map((comp) => (
              <option key={comp.value} value={comp.value}>
                {comp.label}
              </option>
            ))}
          </select>
        </div>

        {/* Severity Filter */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Severity</label>
          <select
            value={selectedSeverity ?? ''}
            onChange={(e) =>
              onSeverityChange((e.target.value as Severity) || null)
            }
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm',
              'bg-obsidian-900 border border-obsidian-600',
              'text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-aurora-cyan',
              'min-w-[120px]'
            )}
          >
            <option value="">All Severities</option>
            {SEVERITIES.map((sev) => (
              <option key={sev.value} value={sev.value}>
                {sev.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Status</label>
          <select
            value={selectedStatus ?? ''}
            onChange={(e) =>
              onStatusChange((e.target.value as CaseStatus) || null)
            }
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm',
              'bg-obsidian-900 border border-obsidian-600',
              'text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-aurora-cyan',
              'min-w-[140px]'
            )}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Timeframe Selector */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-text-muted">Timeframe</label>
          <select
            value={selectedTimeframe}
            onChange={(e) => onTimeframeChange(e.target.value)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm',
              'bg-obsidian-900 border border-obsidian-600',
              'text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-aurora-cyan',
              'min-w-[140px]'
            )}
          >
            {TIMEFRAMES.map((tf) => (
              <option key={tf.value} value={tf.value}>
                {tf.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
