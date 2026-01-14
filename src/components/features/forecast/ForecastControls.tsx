/**
 * ForecastControls Component
 *
 * Control panel for the forecast view:
 * - Site selector dropdown
 * - Toggle: Show P10/P90 bands
 * - Toggle: Show irradiance
 * - Export button
 */

import { FC } from 'react';
import { ChevronDown, Eye, EyeOff, Sun, Download, RefreshCw } from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { Site } from '@/lib/types';

export interface ForecastControlsProps {
  /** Array of available sites */
  sites: Site[];
  /** Currently selected site ID */
  selectedSiteId: string;
  /** Callback when site selection changes */
  onSiteChange: (siteId: string) => void;
  /** Whether to show P10/P90 uncertainty bands */
  showBands: boolean;
  /** Callback to toggle band visibility */
  onToggleBands: () => void;
  /** Whether to show irradiance line */
  showIrradiance: boolean;
  /** Callback to toggle irradiance visibility */
  onToggleIrradiance: () => void;
  /** Callback for export action */
  onExport?: () => void;
  /** Callback for refresh action */
  onRefresh?: () => void;
  /** Whether data is currently loading */
  isLoading?: boolean;
  /** Last updated timestamp */
  lastUpdated?: string;
  /** Additional CSS classes */
  className?: string;
}

export const ForecastControls: FC<ForecastControlsProps> = ({
  sites,
  selectedSiteId,
  onSiteChange,
  showBands,
  onToggleBands,
  showIrradiance,
  onToggleIrradiance,
  onExport,
  onRefresh,
  isLoading = false,
  lastUpdated,
  className,
}) => {
  return (
    <div className={cn('flex flex-wrap items-center gap-4', className)}>
      {/* Site Selector */}
      <div className="relative">
        <label htmlFor="site-selector" className="sr-only">
          Select Site
        </label>
        <select
          id="site-selector"
          value={selectedSiteId}
          onChange={(e) => onSiteChange(e.target.value)}
          className={cn(
            'appearance-none bg-obsidian-700 border border-obsidian-600 rounded-lg',
            'px-4 py-2 pr-10 text-sm text-text-primary',
            'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-aurora-cyan',
            'cursor-pointer hover:bg-obsidian-600 transition-colors',
            'min-w-[200px]'
          )}
          disabled={isLoading}
        >
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none" />
      </div>

      {/* Divider */}
      <div className="h-8 w-px bg-obsidian-600 hidden sm:block" />

      {/* Toggle: Show Bands */}
      <button
        type="button"
        onClick={onToggleBands}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
          showBands
            ? 'bg-solar-500/20 text-solar-400 border border-solar-500/30'
            : 'bg-obsidian-700 text-text-secondary border border-obsidian-600 hover:bg-obsidian-600'
        )}
        disabled={isLoading}
        aria-pressed={showBands}
      >
        {showBands ? (
          <Eye className="w-4 h-4" />
        ) : (
          <EyeOff className="w-4 h-4" />
        )}
        <span className="hidden sm:inline">P10/P90 Bands</span>
        <span className="sm:hidden">Bands</span>
      </button>

      {/* Toggle: Show Irradiance */}
      <button
        type="button"
        onClick={onToggleIrradiance}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
          showIrradiance
            ? 'bg-aurora-purple/20 text-aurora-purple border border-aurora-purple/30'
            : 'bg-obsidian-700 text-text-secondary border border-obsidian-600 hover:bg-obsidian-600'
        )}
        disabled={isLoading}
        aria-pressed={showIrradiance}
      >
        <Sun className="w-4 h-4" />
        <span className="hidden sm:inline">Irradiance</span>
        <span className="sm:hidden">GHI</span>
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Last updated */}
      {lastUpdated && (
        <span className="text-xs text-text-muted hidden lg:block">
          Updated {formatRelativeTime(lastUpdated)}
        </span>
      )}

      {/* Refresh Button */}
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
            'bg-obsidian-700 text-text-secondary border border-obsidian-600',
            'hover:bg-obsidian-600 hover:text-text-primary',
            'focus:outline-none focus:ring-2 focus:ring-aurora-cyan',
            isLoading && 'opacity-50 cursor-not-allowed'
          )}
          disabled={isLoading}
        >
          <RefreshCw className={cn('w-4 h-4', isLoading && 'animate-spin')} />
          <span className="sr-only sm:not-sr-only">Refresh</span>
        </button>
      )}

      {/* Export Button */}
      {onExport && (
        <button
          type="button"
          onClick={onExport}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
            'bg-aurora-cyan/20 text-aurora-cyan border border-aurora-cyan/30',
            'hover:bg-aurora-cyan/30',
            'focus:outline-none focus:ring-2 focus:ring-aurora-cyan',
            isLoading && 'opacity-50 cursor-not-allowed'
          )}
          disabled={isLoading}
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Export</span>
        </button>
      )}
    </div>
  );
};

/**
 * ForecastRunSelector - Dropdown to select forecast run
 */
export interface ForecastRunSelectorProps {
  /** Available forecast runs */
  runs: Array<{
    id: string;
    runTimestamp: string;
    horizon: string;
    status: string;
  }>;
  /** Currently selected run ID */
  selectedRunId: string;
  /** Callback when run selection changes */
  onRunChange: (runId: string) => void;
  /** Whether the selector is disabled */
  disabled?: boolean;
  /** Additional CSS classes */
  className?: string;
}

export const ForecastRunSelector: FC<ForecastRunSelectorProps> = ({
  runs,
  selectedRunId,
  onRunChange,
  disabled = false,
  className,
}) => {
  // Filter to only completed runs and sort by timestamp (newest first)
  const completedRuns = runs
    .filter((run) => run.status === 'completed')
    .sort((a, b) => new Date(b.runTimestamp).getTime() - new Date(a.runTimestamp).getTime());

  const formatRunLabel = (run: { runTimestamp: string; horizon: string }): string => {
    const date = new Date(run.runTimestamp);
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const dateStr = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const horizonLabels: Record<string, string> = {
      intraday: 'Intraday',
      day_ahead: '48h',
      week_ahead: '7 Day',
      month_ahead: '30 Day',
    };

    return `${horizonLabels[run.horizon] || run.horizon} - ${dateStr} ${timeStr}`;
  };

  return (
    <div className={cn('relative', className)}>
      <label htmlFor="run-selector" className="sr-only">
        Select Forecast Run
      </label>
      <select
        id="run-selector"
        value={selectedRunId}
        onChange={(e) => onRunChange(e.target.value)}
        className={cn(
          'appearance-none bg-obsidian-700 border border-obsidian-600 rounded-lg',
          'px-4 py-2 pr-10 text-sm text-text-primary',
          'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-aurora-cyan',
          'cursor-pointer hover:bg-obsidian-600 transition-colors',
          'min-w-[180px]',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        disabled={disabled}
      >
        {completedRuns.map((run) => (
          <option key={run.id} value={run.id}>
            {formatRunLabel(run)}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none" />
    </div>
  );
};
