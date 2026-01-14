/**
 * Module C - Predictions Inbox
 *
 * List of health predictions awaiting review and action.
 * Features severity counts, quick filters, and prediction cards with actions.
 */

import { FC, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Inbox, Bell, Filter, SortAsc, SortDesc } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useHealthCases } from '@/hooks/useHealth';
import { useInverters } from '@/hooks/useInverters';
import { useSites } from '@/hooks/useSites';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { PredictionCard } from '@/components/features/health';
import type { Severity } from '@/lib/types';

type SortField = 'severity' | 'confidence' | 'createdAt';
type SortDirection = 'asc' | 'desc';

/**
 * Predictions Inbox Page Component
 */
export const PredictionsInbox: FC = () => {
  const navigate = useNavigate();

  // Filter state
  const [showNewOnly, setShowNewOnly] = useState(false);
  const [showUnreviewedOnly, setShowUnreviewedOnly] = useState(false);
  const [selectedSeverity, setSelectedSeverity] = useState<Severity | null>(null);
  const [sortField, setSortField] = useState<SortField>('severity');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Data fetching
  const {
    data: healthCases,
    isLoading: casesLoading,
    error: casesError,
    refetch: refetchCases,
  } = useHealthCases();

  const { data: inverters, isLoading: invertersLoading } = useInverters();
  const { data: sites, isLoading: sitesLoading } = useSites();

  /**
   * Get inverter name by ID
   */
  const getInverterName = useCallback(
    (inverterId: string): string => {
      return inverters?.find((i) => i.id === inverterId)?.name ?? inverterId;
    },
    [inverters]
  );

  /**
   * Get site name by ID
   */
  const getSiteName = useCallback(
    (siteId: string): string => {
      return sites?.find((s) => s.id === siteId)?.name ?? siteId;
    },
    [sites]
  );

  /**
   * Filter and sort health cases
   */
  const filteredAndSortedCases = useMemo(() => {
    if (!healthCases) return [];

    // Filter
    const filtered = healthCases.filter((hc) => {
      // Exclude snoozed and converted
      if (hc.status === 'snoozed' || hc.status === 'converted') return false;

      // Apply new only filter
      if (showNewOnly && hc.status !== 'new') return false;

      // Apply unreviewed only filter
      if (showUnreviewedOnly && (hc.status === 'reviewed' || hc.status === 'acknowledged')) {
        return false;
      }

      // Apply severity filter
      if (selectedSeverity && hc.severity !== selectedSeverity) return false;

      return true;
    });

    // Sort
    const severityOrder: Record<Severity, number> = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'severity':
          comparison = severityOrder[a.severity] - severityOrder[b.severity];
          break;
        case 'confidence':
          comparison = a.confidence - b.confidence;
          break;
        case 'createdAt':
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }

      return sortDirection === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [healthCases, showNewOnly, showUnreviewedOnly, selectedSeverity, sortField, sortDirection]);

  /**
   * Calculate severity counts
   */
  const severityCounts = useMemo(() => {
    if (!healthCases) return { critical: 0, high: 0, medium: 0, low: 0 };

    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    healthCases.forEach((hc) => {
      if (hc.status !== 'snoozed' && hc.status !== 'converted') {
        counts[hc.severity]++;
      }
    });
    return counts;
  }, [healthCases]);

  /**
   * Toggle sort direction or change field
   */
  const handleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('desc');
      }
    },
    [sortField]
  );

  /**
   * Handle acknowledge action
   */
  const handleAcknowledge = useCallback((_caseId: string) => {
    // In a real app, this would call an API to update the case status
    // For demo purposes, we just show a simulated action
  }, []);

  /**
   * Handle snooze action
   */
  const handleSnooze = useCallback((_caseId: string) => {
    // In a real app, this would call an API to snooze the case
  }, []);

  /**
   * Handle create ticket action
   */
  const handleCreateTicket = useCallback(
    (caseId: string) => {
      // Navigate to tickets module with prefilled data
      navigate(`/module-d/tickets/new?healthCaseId=${caseId}`);
    },
    [navigate]
  );

  /**
   * Toggle severity filter
   */
  const toggleSeverityFilter = useCallback(
    (severity: Severity) => {
      setSelectedSeverity((prev) => (prev === severity ? null : severity));
    },
    []
  );

  // Loading state
  if (casesLoading || invertersLoading || sitesLoading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton variant="card" count={1} />
        <LoadingSkeleton variant="card" count={4} />
      </div>
    );
  }

  // Error state
  if (casesError) {
    return (
      <div className="p-6">
        <ErrorState
          message="Failed to load predictions. Please try again."
          onRetry={() => refetchCases()}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <Inbox className="w-7 h-7 text-aurora-cyan" />
            Predictions Inbox
          </h1>
          <p className="text-text-secondary mt-1">
            Health predictions awaiting review and action
          </p>
        </div>

        {/* Quick Toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewOnly(!showNewOnly)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
              showNewOnly
                ? 'bg-aurora-purple/20 text-aurora-purple border border-aurora-purple/30'
                : 'bg-obsidian-700 text-text-secondary hover:text-text-primary'
            )}
          >
            <Bell className="w-4 h-4" />
            New since login
          </button>
          <button
            type="button"
            onClick={() => setShowUnreviewedOnly(!showUnreviewedOnly)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
              showUnreviewedOnly
                ? 'bg-aurora-cyan/20 text-aurora-cyan border border-aurora-cyan/30'
                : 'bg-obsidian-700 text-text-secondary hover:text-text-primary'
            )}
          >
            <Filter className="w-4 h-4" />
            Unreviewed only
          </button>
        </div>
      </div>

      {/* Severity Count Buttons */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => toggleSeverityFilter('critical')}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
            selectedSeverity === 'critical'
              ? 'bg-status-critical/20 border-2 border-status-critical'
              : 'bg-obsidian-800 border border-obsidian-700 hover:border-status-critical/50'
          )}
        >
          <span
            className={cn(
              'w-3 h-3 rotate-45',
              selectedSeverity === 'critical'
                ? 'bg-status-critical'
                : 'bg-status-critical/60'
            )}
          />
          <span className="text-xl font-bold text-status-critical">
            {severityCounts.critical}
          </span>
          <span className="text-sm text-text-secondary">Critical</span>
        </button>

        <button
          type="button"
          onClick={() => toggleSeverityFilter('high')}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
            selectedSeverity === 'high'
              ? 'bg-status-high/20 border-2 border-status-high'
              : 'bg-obsidian-800 border border-obsidian-700 hover:border-status-high/50'
          )}
        >
          <svg className="w-3 h-3 fill-status-high" viewBox="0 0 10 10">
            <polygon points="5,0 10,10 0,10" />
          </svg>
          <span className="text-xl font-bold text-status-high">
            {severityCounts.high}
          </span>
          <span className="text-sm text-text-secondary">High</span>
        </button>

        <button
          type="button"
          onClick={() => toggleSeverityFilter('medium')}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
            selectedSeverity === 'medium'
              ? 'bg-status-medium/20 border-2 border-status-medium'
              : 'bg-obsidian-800 border border-obsidian-700 hover:border-status-medium/50'
          )}
        >
          <span
            className={cn(
              'w-3 h-3',
              selectedSeverity === 'medium'
                ? 'bg-status-medium'
                : 'bg-status-medium/60'
            )}
          />
          <span className="text-xl font-bold text-status-medium">
            {severityCounts.medium}
          </span>
          <span className="text-sm text-text-secondary">Medium</span>
        </button>

        <button
          type="button"
          onClick={() => toggleSeverityFilter('low')}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
            selectedSeverity === 'low'
              ? 'bg-aurora-cyan/20 border-2 border-aurora-cyan'
              : 'bg-obsidian-800 border border-obsidian-700 hover:border-aurora-cyan/50'
          )}
        >
          <span
            className={cn(
              'w-3 h-3 rounded-full',
              selectedSeverity === 'low' ? 'bg-aurora-cyan' : 'bg-aurora-cyan/60'
            )}
          />
          <span className="text-xl font-bold text-aurora-cyan">
            {severityCounts.low}
          </span>
          <span className="text-sm text-text-secondary">Low</span>
        </button>

        {/* Sort Controls */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-text-muted">Sort by:</span>
          {(['severity', 'confidence', 'createdAt'] as SortField[]).map(
            (field) => (
              <button
                key={field}
                type="button"
                onClick={() => handleSort(field)}
                className={cn(
                  'flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  sortField === field
                    ? 'bg-aurora-cyan/20 text-aurora-cyan'
                    : 'bg-obsidian-700 text-text-secondary hover:text-text-primary'
                )}
              >
                {field === 'createdAt' ? 'Date' : field.charAt(0).toUpperCase() + field.slice(1)}
                {sortField === field &&
                  (sortDirection === 'desc' ? (
                    <SortDesc className="w-3 h-3" />
                  ) : (
                    <SortAsc className="w-3 h-3" />
                  ))}
              </button>
            )
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-muted">
          Showing {filteredAndSortedCases.length} of{' '}
          {healthCases?.filter(
            (hc) => hc.status !== 'snoozed' && hc.status !== 'converted'
          ).length ?? 0}{' '}
          predictions
        </p>
        {selectedSeverity && (
          <button
            type="button"
            onClick={() => setSelectedSeverity(null)}
            className="text-sm text-aurora-cyan hover:underline"
          >
            Clear severity filter
          </button>
        )}
      </div>

      {/* Prediction Cards */}
      {filteredAndSortedCases.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No predictions found"
          description="There are no health predictions matching your current filters."
          action={{
            label: 'Clear filters',
            onClick: () => {
              setShowNewOnly(false);
              setShowUnreviewedOnly(false);
              setSelectedSeverity(null);
            },
          }}
        />
      ) : (
        <div className="space-y-4">
          {filteredAndSortedCases.map((healthCase) => (
            <PredictionCard
              key={healthCase.id}
              healthCase={healthCase}
              inverterName={getInverterName(healthCase.inverterId)}
              siteName={getSiteName(healthCase.siteId)}
              onAcknowledge={handleAcknowledge}
              onSnooze={handleSnooze}
              onCreateTicket={handleCreateTicket}
            />
          ))}
        </div>
      )}
    </div>
  );
};
