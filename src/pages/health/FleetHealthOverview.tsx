/**
 * Module C - Fleet Health Overview
 *
 * Matrix view of inverter health by subsystem with filters and summary panels.
 * Shows fleet-wide health status with drill-down capabilities.
 */

import { FC, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Activity, Clock, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useHealthCases } from '@/hooks/useHealth';
import { useInverters } from '@/hooks/useInverters';
import { useSites } from '@/hooks/useSites';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { EvidenceDrawer } from '@/components/ui/EvidenceDrawer';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { HealthFilters, FleetMatrix } from '@/components/features/health';
import type { Severity, Component, CaseStatus, HealthCase } from '@/lib/types';

/**
 * Fleet Health Overview Page Component
 */
export const FleetHealthOverview: FC = () => {
  const navigate = useNavigate();

  // Filter state
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<Severity | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<CaseStatus | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<HealthCase | null>(null);

  // Data fetching
  const {
    data: healthCases,
    isLoading: casesLoading,
    error: casesError,
    refetch: refetchCases,
  } = useHealthCases();

  const {
    data: inverters,
    isLoading: invertersLoading,
    error: invertersError,
  } = useInverters(selectedSiteId ?? undefined);

  const {
    data: sites,
    isLoading: sitesLoading,
  } = useSites();

  /**
   * Filter health cases based on selected filters
   */
  const filteredCases = useMemo(() => {
    if (!healthCases) return [];

    return healthCases.filter((hc) => {
      if (selectedSiteId && hc.siteId !== selectedSiteId) return false;
      if (selectedComponent && hc.component !== selectedComponent) return false;
      if (selectedSeverity && hc.severity !== selectedSeverity) return false;
      if (selectedStatus && hc.status !== selectedStatus) return false;
      // Filter out snoozed and converted by default
      if (hc.status === 'snoozed' || hc.status === 'converted') return false;
      return true;
    });
  }, [healthCases, selectedSiteId, selectedComponent, selectedSeverity, selectedStatus]);

  /**
   * Calculate severity counts
   */
  const severityCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    filteredCases.forEach((hc) => {
      counts[hc.severity]++;
    });
    return counts;
  }, [filteredCases]);

  /**
   * Get summary patterns
   */
  const summaryData = useMemo(() => {
    if (!filteredCases.length) {
      return {
        topPattern: 'No patterns detected',
        newestCritical: 'No critical cases',
        recurringIssue: 'No recurring issues',
      };
    }

    // Find most common component
    const componentCounts: Record<string, number> = {};
    filteredCases.forEach((hc) => {
      componentCounts[hc.component] = (componentCounts[hc.component] || 0) + 1;
    });
    const topComponent = Object.entries(componentCounts).sort((a, b) => b[1] - a[1])[0];

    // Find newest critical case
    const criticalCases = filteredCases
      .filter((hc) => hc.severity === 'critical')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Find most recurring signal
    const signalCounts: Record<string, number> = {};
    filteredCases.forEach((hc) => {
      hc.evidence.forEach((e) => {
        const signalType = e.signal.split('_').slice(0, 2).join(' ');
        signalCounts[signalType] = (signalCounts[signalType] || 0) + 1;
      });
    });
    const topSignal = Object.entries(signalCounts).sort((a, b) => b[1] - a[1])[0];

    return {
      topPattern: topComponent
        ? `${topComponent[0].charAt(0).toUpperCase() + topComponent[0].slice(1)} issues across ${topComponent[1]} inverters`
        : 'No patterns detected',
      newestCritical: criticalCases[0]
        ? `${inverters?.find((i) => i.id === criticalCases[0].inverterId)?.name ?? 'Unknown'} ${criticalCases[0].component} anomaly`
        : 'No critical cases',
      recurringIssue: topSignal
        ? `${topSignal[0]} anomalies (${topSignal[1]} occurrences)`
        : 'No recurring issues',
    };
  }, [filteredCases, inverters]);

  /**
   * Handle cell click in fleet matrix
   */
  const handleCellClick = useCallback(
    (_turbineId: string, _component: Component, caseId: string | null) => {
      if (caseId) {
        const healthCase = healthCases?.find((hc) => hc.id === caseId);
        if (healthCase) {
          setSelectedCase(healthCase);
          setDrawerOpen(true);
        }
      }
    },
    [healthCases]
  );

  /**
   * Clear all filters
   */
  const handleClearFilters = useCallback(() => {
    setSelectedSiteId(null);
    setSelectedComponent(null);
    setSelectedSeverity(null);
    setSelectedStatus(null);
  }, []);

  /**
   * Navigate to case detail
   */
  const handleViewCase = useCallback(() => {
    if (selectedCase) {
      navigate(`/module-c/case/${selectedCase.id}`);
    }
    setDrawerOpen(false);
  }, [selectedCase, navigate]);

  // Loading state
  if (casesLoading || invertersLoading || sitesLoading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton variant="card" count={2} />
        <LoadingSkeleton variant="table" count={5} />
      </div>
    );
  }

  // Error state
  if (casesError || invertersError) {
    return (
      <div className="p-6">
        <ErrorState
          message="Failed to load health data. Please try again."
          onRetry={() => refetchCases()}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header with KPIs */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <HeartPulse className="w-7 h-7 text-aurora-pink" />
            Fleet Health Overview
          </h1>
          <p className="text-text-secondary mt-1">
            Predictive maintenance insights across all inverters
          </p>
        </div>

        {/* Severity Count Pills */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-2 bg-status-critical/10 rounded-lg border border-status-critical/20">
            <span className="text-2xl font-bold text-status-critical">
              {severityCounts.critical}
            </span>
            <span className="text-xs text-status-critical">Critical</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-status-high/10 rounded-lg border border-status-high/20">
            <span className="text-2xl font-bold text-status-high">
              {severityCounts.high}
            </span>
            <span className="text-xs text-status-high">High</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-status-medium/10 rounded-lg border border-status-medium/20">
            <span className="text-2xl font-bold text-status-medium">
              {severityCounts.medium}
            </span>
            <span className="text-xs text-status-medium">Medium</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-aurora-cyan/10 rounded-lg border border-aurora-cyan/20">
            <span className="text-2xl font-bold text-aurora-cyan">
              {severityCounts.low}
            </span>
            <span className="text-xs text-aurora-cyan">Low</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <HealthFilters
        sites={sites ?? []}
        selectedSiteId={selectedSiteId}
        onSiteChange={setSelectedSiteId}
        selectedComponent={selectedComponent}
        onComponentChange={setSelectedComponent}
        selectedSeverity={selectedSeverity}
        onSeverityChange={setSelectedSeverity}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedTimeframe={selectedTimeframe}
        onTimeframeChange={setSelectedTimeframe}
        onClearAll={handleClearFilters}
      />

      {/* Fleet Matrix */}
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Health Matrix
        </h3>
        <FleetMatrix
          inverters={inverters ?? []}
          healthCases={filteredCases}
          onCellClick={handleCellClick}
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
          <div className="flex items-center gap-2 text-text-secondary mb-2">
            <TrendingUp className="w-4 h-4 text-status-critical" />
            <span className="text-sm font-medium">Top Emerging Pattern</span>
          </div>
          <p className="text-text-primary">{summaryData.topPattern}</p>
        </div>

        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
          <div className="flex items-center gap-2 text-text-secondary mb-2">
            <Clock className="w-4 h-4 text-status-high" />
            <span className="text-sm font-medium">Newest Critical Case</span>
          </div>
          <p className="text-text-primary">{summaryData.newestCritical}</p>
        </div>

        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
          <div className="flex items-center gap-2 text-text-secondary mb-2">
            <Activity className="w-4 h-4 text-aurora-purple" />
            <span className="text-sm font-medium">Most Recurring Issue</span>
          </div>
          <p className="text-text-primary">{summaryData.recurringIssue}</p>
        </div>
      </div>

      {/* Preview Drawer */}
      <EvidenceDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedCase ? `Case ${selectedCase.id}` : 'Case Preview'}
      >
        {selectedCase && (
          <div className="space-y-4">
            {/* Case Header */}
            <div className="flex items-center gap-2">
              <StatusBadge severity={selectedCase.severity} />
              <span className="text-sm text-text-muted">
                {selectedCase.component.charAt(0).toUpperCase() +
                  selectedCase.component.slice(1)}
              </span>
            </div>

            {/* Inverter Info */}
            <div className="bg-obsidian-700/50 rounded-lg p-3">
              <p className="text-sm text-text-muted">Inverter</p>
              <p className="text-text-primary font-medium">
                {inverters?.find((i) => i.id === selectedCase.inverterId)?.name ??
                  selectedCase.inverterId}
              </p>
            </div>

            {/* Confidence */}
            <div className="bg-obsidian-700/50 rounded-lg p-3">
              <p className="text-sm text-text-muted mb-2">Confidence</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-obsidian-600 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      selectedCase.confidence >= 90
                        ? 'bg-status-critical'
                        : selectedCase.confidence >= 80
                          ? 'bg-status-high'
                          : 'bg-status-medium'
                    )}
                    style={{ width: `${selectedCase.confidence}%` }}
                  />
                </div>
                <span className="text-text-primary font-medium">
                  {selectedCase.confidence}%
                </span>
              </div>
            </div>

            {/* Evidence Preview */}
            <div>
              <p className="text-sm text-text-muted mb-2">Top Evidence</p>
              <div className="space-y-2">
                {selectedCase.evidence.slice(0, 2).map((e, i) => (
                  <div
                    key={i}
                    className="bg-obsidian-700/50 rounded-lg p-3 text-sm"
                  >
                    <p className="text-aurora-cyan font-medium">{e.signal}</p>
                    <p className="text-text-secondary text-xs mt-1">
                      {e.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={handleViewCase}
              className={cn(
                'w-full px-4 py-3 rounded-lg font-medium',
                'bg-aurora-cyan text-obsidian-900',
                'hover:bg-aurora-cyan/90 transition-colors'
              )}
            >
              View Full Case Details
            </button>
          </div>
        )}
      </EvidenceDrawer>
    </div>
  );
};
