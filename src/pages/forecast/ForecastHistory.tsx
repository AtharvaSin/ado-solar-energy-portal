import { FC, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Filter,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  GitCompare,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
  Calendar,
  X,
} from 'lucide-react';
import { format, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

import type { DataTableColumn } from '@/components/ui/DataTable';
import { StatusBadge, StatusSeverity } from '@/components/ui/StatusBadge';
import { EvidenceDrawer } from '@/components/ui/EvidenceDrawer';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useForecastRuns } from '@/hooks/useForecast';
import { cn, formatNumber } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import type { ForecastRun, ForecastHorizon, ForecastStatus } from '@/lib/types';
import {
  mockForecastMetadata,
  getPreviousRunByHorizon,
  getUniqueProviders,
} from '@/mocks/data';

/**
 * Filter state for forecast runs
 */
interface ForecastFilters {
  horizon: ForecastHorizon | 'all';
  status: ForecastStatus | 'all';
  provider: string | 'all';
  dateFrom: string;
  dateTo: string;
}

/**
 * Extended forecast run with comparison data
 */
interface ForecastRunWithComparison extends ForecastRun {
  previousRun?: ForecastRun;
  energyDelta?: number;
  energyDeltaPercent?: number;
  confidenceDelta?: number;
}

/**
 * Format timestamp for display in table
 */
function formatTimestamp(timestamp: string): string {
  const date = parseISO(timestamp);
  return format(date, 'MMM d, yyyy HH:mm') + ' UTC';
}

/**
 * Convert energy from kWh to MWh
 */
function kwhToMwh(kwh: number): number {
  return kwh / 1000;
}

/**
 * Get horizon display label
 */
function getHorizonLabel(horizon: ForecastHorizon): string {
  const labels: Record<ForecastHorizon, string> = {
    intraday: 'Intraday',
    day_ahead: 'Day Ahead',
    week_ahead: 'Week Ahead',
    month_ahead: 'Month Ahead',
  };
  return labels[horizon];
}

/**
 * Get status badge severity
 */
function getStatusSeverity(status: ForecastStatus): StatusSeverity {
  const severityMap: Record<ForecastStatus, StatusSeverity> = {
    completed: 'success',
    pending: 'info',
    superseded: 'medium',
    failed: 'critical',
  };
  return severityMap[status];
}

/**
 * Get status display label
 */
function getStatusLabel(status: ForecastStatus): string {
  const labels: Record<ForecastStatus, string> = {
    completed: 'Completed',
    pending: 'Pending',
    superseded: 'Superseded',
    failed: 'Failed',
  };
  return labels[status];
}

/**
 * Horizon badge component
 */
const HorizonBadge: FC<{ horizon: ForecastHorizon }> = ({ horizon }) => {
  const colorClasses: Record<ForecastHorizon, string> = {
    intraday: 'bg-aurora-cyan/10 text-aurora-cyan border-aurora-cyan/20',
    day_ahead: 'bg-aurora-purple/10 text-aurora-purple border-aurora-purple/20',
    week_ahead: 'bg-aurora-pink/10 text-aurora-pink border-aurora-pink/20',
    month_ahead: 'bg-status-medium/10 text-status-medium border-status-medium/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
        colorClasses[horizon]
      )}
    >
      {getHorizonLabel(horizon)}
    </span>
  );
};

/**
 * Delta indicator component
 */
const DeltaIndicator: FC<{ value: number; suffix?: string; inverse?: boolean }> = ({
  value,
  suffix = '',
  inverse = false,
}) => {
  const isPositive = inverse ? value < 0 : value > 0;
  const isNegative = inverse ? value > 0 : value < 0;

  return (
    <span
      className={cn(
        'inline-flex items-center text-sm font-medium',
        isPositive && 'text-status-success',
        isNegative && 'text-status-critical',
        !isPositive && !isNegative && 'text-text-muted'
      )}
    >
      {value > 0 ? (
        <ArrowUpRight className="w-4 h-4 mr-0.5" />
      ) : value < 0 ? (
        <ArrowDownRight className="w-4 h-4 mr-0.5" />
      ) : null}
      {value !== 0 && (value > 0 ? '+' : '')}
      {formatNumber(value, 1)}
      {suffix}
    </span>
  );
};

/**
 * Mini Diff View component for row expansion
 */
const MiniDiffView: FC<{
  currentRun: ForecastRunWithComparison;
  onViewDetails: () => void;
  onCompare: () => void;
}> = ({ currentRun, onViewDetails, onCompare }) => {
  const previousRun = currentRun.previousRun;

  return (
    <div className="px-4 py-4 bg-obsidian-900/50 border-t border-obsidian-700">
      <div className="grid grid-cols-4 gap-6">
        {/* Comparison to Previous Run */}
        <div className="col-span-2">
          <h4 className="text-sm font-semibold text-text-primary mb-3">
            Comparison to Previous {getHorizonLabel(currentRun.horizon)} Run
          </h4>
          {previousRun ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-obsidian-800 border border-obsidian-700">
                <p className="text-xs text-text-secondary mb-1">Energy Delta (P50)</p>
                <DeltaIndicator
                  value={currentRun.energyDeltaPercent ?? 0}
                  suffix="%"
                />
                <p className="text-xs text-text-muted mt-1">
                  {currentRun.energyDelta !== undefined && (
                    <>
                      {currentRun.energyDelta > 0 ? '+' : ''}
                      {formatNumber(kwhToMwh(currentRun.energyDelta), 2)} MWh
                    </>
                  )}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-obsidian-800 border border-obsidian-700">
                <p className="text-xs text-text-secondary mb-1">Confidence Delta</p>
                <DeltaIndicator value={currentRun.confidenceDelta ?? 0} suffix="%" />
              </div>
            </div>
          ) : (
            <p className="text-sm text-text-muted italic">
              No previous run available for comparison
            </p>
          )}
        </div>

        {/* Key Changes Summary */}
        <div>
          <h4 className="text-sm font-semibold text-text-primary mb-3">Key Changes</h4>
          <ul className="space-y-1.5 text-sm text-text-secondary">
            {currentRun.status === 'completed' && (
              <>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-status-success" />
                  Forecast generated successfully
                </li>
                {currentRun.energyDelta !== undefined && Math.abs(currentRun.energyDeltaPercent ?? 0) > 5 && (
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-medium" />
                    Significant energy revision ({currentRun.energyDeltaPercent?.toFixed(1)}%)
                  </li>
                )}
              </>
            )}
            {currentRun.status === 'superseded' && (
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-text-muted" />
                Replaced by newer forecast
              </li>
            )}
            {currentRun.status === 'failed' && (
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-status-critical" />
                Generation failed
              </li>
            )}
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <h4 className="text-sm font-semibold text-text-primary mb-1">Actions</h4>
          <button
            onClick={onViewDetails}
            className={cn(
              'flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
              'bg-aurora-cyan/10 text-aurora-cyan border border-aurora-cyan/20',
              'hover:bg-aurora-cyan/20 transition-colors'
            )}
          >
            <Eye className="w-4 h-4" />
            View Details
          </button>
          <button
            onClick={onCompare}
            disabled={!previousRun}
            className={cn(
              'flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
              'bg-obsidian-700 text-text-secondary border border-obsidian-600',
              'hover:bg-obsidian-600 hover:text-text-primary transition-colors',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-obsidian-700'
            )}
          >
            <GitCompare className="w-4 h-4" />
            Compare
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Evidence Drawer Content
 */
const EvidenceDrawerContent: FC<{ run: ForecastRun }> = ({ run }) => {
  const metadata = mockForecastMetadata[run.id];

  return (
    <div className="space-y-6">
      {/* Run Summary */}
      <section>
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
          Run Summary
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-text-secondary">Run ID</span>
            <span className="text-text-primary font-mono">{run.id}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-secondary">Timestamp</span>
            <span className="text-text-primary">{formatTimestamp(run.runTimestamp)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-secondary">Horizon</span>
            <HorizonBadge horizon={run.horizon} />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-secondary">Status</span>
            <StatusBadge severity={getStatusSeverity(run.status)} label={getStatusLabel(run.status)} size="sm" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-secondary">Total Energy (P50)</span>
            <span className="text-text-primary font-medium">
              {formatNumber(kwhToMwh(run.totalEnergyP50), 2)} MWh
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-secondary">Confidence</span>
            <span className="text-text-primary font-medium">{run.confidenceScore}%</span>
          </div>
        </div>
      </section>

      {/* Metadata */}
      {metadata && (
        <section>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Metadata
          </h3>
          <div className="space-y-3 p-3 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
            <div className="flex justify-between items-center">
              <span className="text-text-secondary text-sm">Weather Model</span>
              <span className="text-text-primary text-sm">{metadata.weatherModel}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-text-secondary text-sm">Algorithm Version</span>
              <span className="text-text-primary text-sm font-mono">{metadata.algorithmVersion}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-text-secondary text-sm">Resolution</span>
              <span className="text-text-primary text-sm">{metadata.resolutionMinutes} min</span>
            </div>
          </div>
        </section>
      )}

      {/* Notes */}
      {metadata?.notes && metadata.notes.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Notes
          </h3>
          <ul className="space-y-2">
            {metadata.notes.map((note, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-text-secondary"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-aurora-cyan mt-2 flex-shrink-0" />
                {note}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Link to Evidence Chain */}
      <section className="pt-4 border-t border-obsidian-700">
        <Link
          to={ROUTES.FORECAST_EVIDENCE}
          className={cn(
            'flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg',
            'bg-aurora-purple/10 text-aurora-purple border border-aurora-purple/20',
            'hover:bg-aurora-purple/20 transition-colors font-medium'
          )}
        >
          <ExternalLink className="w-4 h-4" />
          View Full Evidence Chain
        </Link>
      </section>
    </div>
  );
};

/**
 * Filter Bar Component
 */
const FilterBar: FC<{
  filters: ForecastFilters;
  onFilterChange: (filters: ForecastFilters) => void;
  providers: string[];
}> = ({ filters, onFilterChange, providers }) => {
  const handleChange = (key: keyof ForecastFilters, value: string): void => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilters = (): void => {
    onFilterChange({
      horizon: 'all',
      status: 'all',
      provider: 'all',
      dateFrom: '',
      dateTo: '',
    });
  };

  const hasActiveFilters =
    filters.horizon !== 'all' ||
    filters.status !== 'all' ||
    filters.provider !== 'all' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '';

  return (
    <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-4 h-4 text-text-secondary" />
        <span className="text-sm font-medium text-text-primary">Filters</span>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="ml-auto flex items-center gap-1 text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        )}
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Horizon Filter */}
        <div>
          <label className="block text-xs text-text-secondary mb-1.5">Horizon</label>
          <select
            value={filters.horizon}
            onChange={(e) => handleChange('horizon', e.target.value)}
            className={cn(
              'w-full px-3 py-2 rounded-lg text-sm',
              'bg-obsidian-700 border border-obsidian-600 text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-transparent'
            )}
          >
            <option value="all">All Horizons</option>
            <option value="intraday">Intraday</option>
            <option value="day_ahead">Day Ahead</option>
            <option value="week_ahead">Week Ahead</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-xs text-text-secondary mb-1.5">Status</label>
          <select
            value={filters.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className={cn(
              'w-full px-3 py-2 rounded-lg text-sm',
              'bg-obsidian-700 border border-obsidian-600 text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-transparent'
            )}
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="superseded">Superseded</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {/* Provider Filter */}
        <div>
          <label className="block text-xs text-text-secondary mb-1.5">Provider</label>
          <select
            value={filters.provider}
            onChange={(e) => handleChange('provider', e.target.value)}
            className={cn(
              'w-full px-3 py-2 rounded-lg text-sm',
              'bg-obsidian-700 border border-obsidian-600 text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-transparent'
            )}
          >
            <option value="all">All Providers</option>
            {providers.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
        </div>

        {/* Date From */}
        <div>
          <label className="block text-xs text-text-secondary mb-1.5">From Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleChange('dateFrom', e.target.value)}
              className={cn(
                'w-full pl-9 pr-3 py-2 rounded-lg text-sm',
                'bg-obsidian-700 border border-obsidian-600 text-text-primary',
                'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-transparent'
              )}
            />
          </div>
        </div>

        {/* Date To */}
        <div>
          <label className="block text-xs text-text-secondary mb-1.5">To Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleChange('dateTo', e.target.value)}
              className={cn(
                'w-full pl-9 pr-3 py-2 rounded-lg text-sm',
                'bg-obsidian-700 border border-obsidian-600 text-text-primary',
                'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:border-transparent'
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Page size for pagination
 */
const PAGE_SIZE = 10;

/**
 * Module B - Forecast Run History Page
 * Historical forecast runs with comparison capability
 */
export const ForecastHistory: FC = () => {
  const { data: forecastRuns, isLoading, error } = useForecastRuns();

  // State for filters
  const [filters, setFilters] = useState<ForecastFilters>({
    horizon: 'all',
    status: 'all',
    provider: 'all',
    dateFrom: '',
    dateTo: '',
  });

  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);

  // State for expanded row
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);

  // State for evidence drawer
  const [selectedRun, setSelectedRun] = useState<ForecastRun | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Get unique providers for filter dropdown
  const providers = useMemo(() => getUniqueProviders(), []);

  // Filter and enrich forecast runs
  const processedRuns = useMemo<ForecastRunWithComparison[]>(() => {
    if (!forecastRuns) return [];

    // Apply filters
    let filtered = forecastRuns.filter((run) => {
      // Horizon filter
      if (filters.horizon !== 'all' && run.horizon !== filters.horizon) {
        return false;
      }

      // Status filter
      if (filters.status !== 'all' && run.status !== filters.status) {
        return false;
      }

      // Provider filter
      if (filters.provider !== 'all' && run.provider !== filters.provider) {
        return false;
      }

      // Date range filter
      if (filters.dateFrom || filters.dateTo) {
        const runDate = parseISO(run.runTimestamp);
        const fromDate = filters.dateFrom ? startOfDay(parseISO(filters.dateFrom)) : new Date(0);
        const toDate = filters.dateTo ? endOfDay(parseISO(filters.dateTo)) : new Date();

        if (!isWithinInterval(runDate, { start: fromDate, end: toDate })) {
          return false;
        }
      }

      return true;
    });

    // Sort by timestamp descending (most recent first)
    filtered = filtered.sort(
      (a, b) =>
        new Date(b.runTimestamp).getTime() - new Date(a.runTimestamp).getTime()
    );

    // Enrich with comparison data
    return filtered.map((run) => {
      const previousRun = getPreviousRunByHorizon(run.id, run.horizon);
      let energyDelta: number | undefined;
      let energyDeltaPercent: number | undefined;
      let confidenceDelta: number | undefined;

      if (previousRun && previousRun.totalEnergyP50 > 0) {
        energyDelta = run.totalEnergyP50 - previousRun.totalEnergyP50;
        energyDeltaPercent =
          (energyDelta / previousRun.totalEnergyP50) * 100;
        confidenceDelta = run.confidenceScore - previousRun.confidenceScore;
      }

      return {
        ...run,
        previousRun,
        energyDelta,
        energyDeltaPercent,
        confidenceDelta,
      };
    });
  }, [forecastRuns, filters]);

  // Reset page when filters change
  const handleFilterChange = useCallback((newFilters: ForecastFilters): void => {
    setFilters(newFilters);
    setCurrentPage(1);
  }, []);

  // Pagination calculations
  const totalPages = Math.ceil(processedRuns.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedRuns = processedRuns.slice(startIndex, endIndex);

  // Handle row click to expand/collapse
  const handleRowClick = useCallback((run: ForecastRunWithComparison): void => {
    setExpandedRunId((prev) => (prev === run.id ? null : run.id));
  }, []);

  // Handle view details button
  const handleViewDetails = useCallback((run: ForecastRun): void => {
    setSelectedRun(run);
    setIsDrawerOpen(true);
  }, []);

  // Handle compare button (placeholder for now)
  const handleCompare = useCallback((run: ForecastRunWithComparison): void => {
    if (run.previousRun) {
      setSelectedRun(run);
      setIsDrawerOpen(true);
    }
  }, []);

  // Close evidence drawer
  const closeDrawer = useCallback((): void => {
    setIsDrawerOpen(false);
    setSelectedRun(null);
  }, []);

  // Table columns definition
  const columns: DataTableColumn<ForecastRunWithComparison>[] = useMemo(
    () => [
      {
        key: 'id',
        label: 'Run ID',
        sortable: true,
        width: '120px',
        render: (_, row) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleViewDetails(row);
            }}
            className="font-mono text-aurora-cyan hover:text-aurora-cyan/80 transition-colors"
          >
            {row.id}
          </button>
        ),
      },
      {
        key: 'runTimestamp',
        label: 'Timestamp',
        sortable: true,
        width: '200px',
        render: (value) => (
          <span className="text-text-primary">{formatTimestamp(value as string)}</span>
        ),
      },
      {
        key: 'horizon',
        label: 'Horizon',
        sortable: true,
        width: '120px',
        render: (value) => <HorizonBadge horizon={value as ForecastHorizon} />,
      },
      {
        key: 'provider',
        label: 'Provider',
        sortable: true,
        render: (value) => (
          <span className="text-text-secondary text-sm">{value as string}</span>
        ),
      },
      {
        key: 'totalEnergyP50',
        label: 'Total Energy P50',
        sortable: true,
        align: 'right',
        width: '140px',
        render: (value) => (
          <span className="text-text-primary font-medium">
            {formatNumber(kwhToMwh(value as number), 2)} MWh
          </span>
        ),
      },
      {
        key: 'confidenceScore',
        label: 'Confidence',
        sortable: true,
        align: 'right',
        width: '100px',
        render: (value) => {
          const score = value as number;
          return (
            <span
              className={cn(
                'font-medium',
                score >= 80 && 'text-status-success',
                score >= 60 && score < 80 && 'text-status-medium',
                score < 60 && 'text-status-critical'
              )}
            >
              {score}%
            </span>
          );
        },
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        width: '120px',
        render: (value) => {
          const status = value as ForecastStatus;
          return (
            <StatusBadge
              severity={getStatusSeverity(status)}
              label={getStatusLabel(status)}
              size="sm"
            />
          );
        },
      },
      {
        key: 'actions',
        label: '',
        width: '80px',
        align: 'center',
        render: (_, row) => (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleViewDetails(row);
              }}
              className="p-1.5 rounded-lg text-text-secondary hover:text-aurora-cyan hover:bg-obsidian-700 transition-colors"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCompare(row);
              }}
              disabled={!row.previousRun}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                row.previousRun
                  ? 'text-text-secondary hover:text-aurora-purple hover:bg-obsidian-700'
                  : 'text-text-muted cursor-not-allowed opacity-50'
              )}
              title="Compare with Previous"
            >
              <GitCompare className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [handleViewDetails, handleCompare]
  );

  // Render custom row with expansion
  const renderRow = useCallback(
    (run: ForecastRunWithComparison, index: number) => {
      const isExpanded = expandedRunId === run.id;

      return (
        <>
          <tr
            key={run.id}
            onClick={() => handleRowClick(run)}
            className={cn(
              'transition-colors cursor-pointer',
              isExpanded
                ? 'bg-obsidian-700/50'
                : 'hover:bg-obsidian-700/30'
            )}
          >
            {columns.map((col) => (
              <td
                key={col.key}
                className={cn(
                  'px-4 py-3 text-sm',
                  col.align === 'center' && 'text-center',
                  col.align === 'right' && 'text-right'
                )}
              >
                {col.render
                  ? col.render(run[col.key as keyof ForecastRunWithComparison], run, index)
                  : String(run[col.key as keyof ForecastRunWithComparison] ?? '-')}
              </td>
            ))}
            <td className="px-2 py-3 w-8">
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-text-secondary" />
              ) : (
                <ChevronDown className="w-4 h-4 text-text-secondary" />
              )}
            </td>
          </tr>
          {isExpanded && (
            <tr key={`${run.id}-expansion`}>
              <td colSpan={columns.length + 1} className="p-0">
                <MiniDiffView
                  currentRun={run}
                  onViewDetails={() => handleViewDetails(run)}
                  onCompare={() => handleCompare(run)}
                />
              </td>
            </tr>
          )}
        </>
      );
    },
    [columns, expandedRunId, handleRowClick, handleViewDetails, handleCompare]
  );

  // Error state
  if (error) {
    return (
      <div className="p-6">
        <div className="bg-status-critical/10 border border-status-critical/20 rounded-lg p-6 text-center">
          <p className="text-status-critical font-medium">Failed to load forecast history</p>
          <p className="text-text-secondary text-sm mt-2">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
          <History className="w-7 h-7 text-aurora-purple" />
          Forecast Run History
        </h1>
        <p className="text-text-secondary mt-1">
          Historical forecast runs and accuracy metrics
        </p>
      </div>

      {/* Filters Bar */}
      <FilterBar filters={filters} onFilterChange={handleFilterChange} providers={providers} />

      {/* Data Table */}
      {isLoading ? (
        <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg">
          <LoadingSkeleton variant="table" count={10} />
        </div>
      ) : (
        <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-obsidian-700 bg-obsidian-900/50">
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className={cn(
                        'px-4 py-3 text-xs font-semibold uppercase tracking-wider',
                        'text-text-secondary text-left',
                        column.align === 'center' && 'text-center',
                        column.align === 'right' && 'text-right'
                      )}
                      style={{ width: column.width }}
                    >
                      {column.label}
                    </th>
                  ))}
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-700">
                {processedRuns.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className="px-4 py-12 text-center text-text-secondary"
                    >
                      No forecast runs match the current filters
                    </td>
                  </tr>
                ) : (
                  paginatedRuns.map((run, index) => renderRow(run, startIndex + index))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination controls */}
          {processedRuns.length > 0 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-obsidian-700">
              <div className="text-sm text-text-secondary">
                Showing {startIndex + 1} to {Math.min(endIndex, processedRuns.length)} of{' '}
                {processedRuns.length} results
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  {/* First page */}
                  <button
                    type="button"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className={cn(
                      'p-1.5 rounded-lg transition-colors',
                      'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
                      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
                    )}
                    aria-label="First page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>

                  {/* Previous page */}
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className={cn(
                      'p-1.5 rounded-lg transition-colors',
                      'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
                      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
                    )}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {/* Page numbers */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={cn(
                          'min-w-[32px] h-8 px-2 rounded-lg text-sm font-medium transition-colors',
                          pageNum === currentPage
                            ? 'bg-aurora-cyan/20 text-aurora-cyan'
                            : 'text-text-secondary hover:text-text-primary hover:bg-obsidian-700'
                        )}
                        aria-label={`Page ${pageNum}`}
                        aria-current={pageNum === currentPage ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  {/* Next page */}
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className={cn(
                      'p-1.5 rounded-lg transition-colors',
                      'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
                      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
                    )}
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {/* Last page */}
                  <button
                    type="button"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className={cn(
                      'p-1.5 rounded-lg transition-colors',
                      'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
                      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
                    )}
                    aria-label="Last page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Evidence Drawer */}
      <EvidenceDrawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        title={selectedRun ? `Forecast Run ${selectedRun.id}` : 'Run Details'}
      >
        {selectedRun && <EvidenceDrawerContent run={selectedRun} />}
      </EvidenceDrawer>
    </div>
  );
};
