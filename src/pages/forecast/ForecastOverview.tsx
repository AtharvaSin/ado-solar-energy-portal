/**
 * ForecastOverview Page - Module B
 *
 * 48-hour power production forecast with:
 * - KPI strip (4 cards)
 * - Main forecast chart with P10/P50/P90 bands
 * - Evidence drawer for hour details
 * - Site selector and display controls
 */

import { FC, useState, useEffect, useMemo, useCallback } from 'react';

import {
  ForecastKPIStrip,
  ForecastChart,
  ForecastChartLegend,
  ForecastEvidenceDrawer,
  ForecastControls,
  ForecastRunSelector,
} from '@/components/features/forecast';
import { LoadingSkeleton, ErrorState } from '@/components/ui';
import { useForecastRuns, useForecast, useSites } from '@/hooks';
import { formatRelativeTime } from '@/lib/utils';
import type { ForecastPoint } from '@/lib/types';

/**
 * Export forecast data to CSV
 */
function exportForecastToCSV(
  points: ForecastPoint[],
  siteName: string,
  runTimestamp: string
): void {
  const headers = ['Timestamp', 'Power P10 (kW)', 'Power P50 (kW)', 'Power P90 (kW)', 'Irradiance (W/m2)', 'Confidence (%)', 'Risk Flag'];
  const rows = points.map((p) => [
    p.timestamp,
    p.powerP10,
    p.powerP50,
    p.powerP90,
    p.expectedIrradiance,
    p.confidence,
    p.riskFlag,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `forecast_${siteName.replace(/\s+/g, '_')}_${new Date(runTimestamp).toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const ForecastOverview: FC = () => {
  // Fetch sites
  const {
    data: sites = [],
    isLoading: sitesLoading,
    error: sitesError,
  } = useSites();

  // Fetch forecast runs
  const {
    data: forecastRuns = [],
    isLoading: runsLoading,
    error: runsError,
    refetch: refetchRuns,
  } = useForecastRuns();

  // State for selections
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [selectedRunId, setSelectedRunId] = useState<string>('');
  const [showBands, setShowBands] = useState(true);
  const [showIrradiance, setShowIrradiance] = useState(true);
  const [selectedHourIndex, setSelectedHourIndex] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Initialize selected site when sites load
  useEffect(() => {
    if (sites.length > 0 && !selectedSiteId) {
      setSelectedSiteId(sites[0].id);
    }
  }, [sites, selectedSiteId]);

  // Initialize selected run when runs load (default to latest day_ahead)
  useEffect(() => {
    if (forecastRuns.length > 0 && !selectedRunId) {
      const latestDayAhead = forecastRuns
        .filter((r) => r.horizon === 'day_ahead' && r.status === 'completed')
        .sort((a, b) => new Date(b.runTimestamp).getTime() - new Date(a.runTimestamp).getTime())[0];

      if (latestDayAhead) {
        setSelectedRunId(latestDayAhead.id);
      } else if (forecastRuns[0]) {
        setSelectedRunId(forecastRuns[0].id);
      }
    }
  }, [forecastRuns, selectedRunId]);

  // Fetch forecast detail for selected run and site
  const {
    data: forecastDetail,
    isLoading: forecastLoading,
    error: forecastError,
    refetch: refetchForecast,
  } = useForecast(selectedRunId, selectedSiteId);

  // Get the forecast points, limiting to 48 hours for display
  const forecastPoints = useMemo(() => {
    if (!forecastDetail?.points) return [];
    // Limit to 48 hours (48 points since each point is 1 hour)
    return forecastDetail.points.slice(0, 48);
  }, [forecastDetail]);

  // Get selected site info
  const selectedSite = useMemo(() => {
    return sites.find((s) => s.id === selectedSiteId);
  }, [sites, selectedSiteId]);

  // Get selected point for drawer
  const selectedPoint = useMemo(() => {
    if (selectedHourIndex === null || !forecastPoints[selectedHourIndex]) {
      return null;
    }
    return forecastPoints[selectedHourIndex];
  }, [forecastPoints, selectedHourIndex]);

  // Count inverters offline (mock - in real app would come from SCADA)
  const invertersOffline = useMemo(() => {
    // Simulated based on site status
    if (!selectedSite) return 0;
    // Valid SiteStatus: 'operational', 'partial_outage', 'offline', 'maintenance', 'commissioning'
    const base = selectedSite.status === 'partial_outage' ? 3 : 1;
    return base;
  }, [selectedSite]);

  /**
   * Handle hour click on chart
   */
  const handleHourClick = useCallback((index: number, _point: ForecastPoint) => {
    setSelectedHourIndex(index);
    setIsDrawerOpen(true);
  }, []);

  /**
   * Handle drawer close
   */
  const handleDrawerClose = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  /**
   * Handle export
   */
  const handleExport = useCallback(() => {
    if (!forecastPoints.length || !selectedSite || !forecastDetail) return;
    exportForecastToCSV(
      forecastPoints,
      selectedSite.name,
      forecastDetail.runTimestamp
    );
  }, [forecastPoints, selectedSite, forecastDetail]);

  /**
   * Handle refresh
   */
  const handleRefresh = useCallback(() => {
    refetchRuns();
    refetchForecast();
  }, [refetchRuns, refetchForecast]);

  // Loading state
  const isLoading = sitesLoading || runsLoading || forecastLoading;

  // Error state
  const error = sitesError || runsError || forecastError;

  if (error) {
    return (
      <div className="p-6">
        <ErrorState
          title="Failed to load forecast data"
          message={error instanceof Error ? error.message : 'An unknown error occurred'}
          onRetry={handleRefresh}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            48-Hour Power Forecast
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Probabilistic forecast with P10/P50/P90 confidence intervals
          </p>
        </div>

        {/* Forecast Run Selector */}
        {!runsLoading && forecastRuns.length > 0 && (
          <ForecastRunSelector
            runs={forecastRuns}
            selectedRunId={selectedRunId}
            onRunChange={setSelectedRunId}
            disabled={isLoading}
          />
        )}
      </div>

      {/* Controls Bar */}
      {!sitesLoading && sites.length > 0 && (
        <ForecastControls
          sites={sites}
          selectedSiteId={selectedSiteId}
          onSiteChange={setSelectedSiteId}
          showBands={showBands}
          onToggleBands={() => setShowBands(!showBands)}
          showIrradiance={showIrradiance}
          onToggleIrradiance={() => setShowIrradiance(!showIrradiance)}
          onExport={forecastPoints.length > 0 ? handleExport : undefined}
          onRefresh={handleRefresh}
          isLoading={isLoading}
          lastUpdated={forecastDetail?.runTimestamp}
        />
      )}

      {/* KPI Strip */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <LoadingSkeleton key={i} variant="card" />
          ))}
        </div>
      ) : (
        <ForecastKPIStrip
          points={forecastPoints}
          siteCapacityKw={selectedSite?.totalCapacityKwp}
          isLoading={isLoading}
        />
      )}

      {/* Main Chart */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">
            Forecast Timeline
            {selectedSite && (
              <span className="text-text-secondary font-normal ml-2">
                - {selectedSite.name}
              </span>
            )}
          </h2>
          <ForecastChartLegend
            showBands={showBands}
            showIrradiance={showIrradiance}
            className="hidden lg:flex"
          />
        </div>

        {isLoading ? (
          <LoadingSkeleton variant="chart" />
        ) : (
          <>
            <ForecastChart
              points={forecastPoints}
              showBands={showBands}
              showIrradiance={showIrradiance}
              selectedHourIndex={selectedHourIndex}
              onHourClick={handleHourClick}
              height={380}
            />
            {/* Mobile legend */}
            <ForecastChartLegend
              showBands={showBands}
              showIrradiance={showIrradiance}
              className="lg:hidden justify-center"
            />
          </>
        )}

        {/* Chart instructions */}
        <p className="text-xs text-text-muted text-center">
          Click on any hour to view detailed forecast evidence
        </p>
      </div>

      {/* Evidence Summary Cards (always visible) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Weather Source */}
        <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
          <h3 className="text-sm font-medium text-text-secondary mb-2">
            Weather Source
          </h3>
          {isLoading ? (
            <LoadingSkeleton variant="text" lines={2} />
          ) : (
            <>
              <p className="text-text-primary font-medium">
                {forecastDetail?.metadata?.weatherModel || 'ECMWF IFS + GFS Ensemble'}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {forecastDetail?.metadata?.weatherDataTimestamp
                  ? `Data from ${formatRelativeTime(forecastDetail.metadata.weatherDataTimestamp)}`
                  : 'Updated recently'}
              </p>
            </>
          )}
        </div>

        {/* AI Correction */}
        <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
          <h3 className="text-sm font-medium text-text-secondary mb-2">
            AI Model
          </h3>
          {isLoading ? (
            <LoadingSkeleton variant="text" lines={2} />
          ) : (
            <>
              <p className="text-text-primary font-medium">
                {forecastDetail?.provider || 'WindOps ML Engine v2.1'}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {forecastDetail?.metadata?.algorithmVersion
                  ? `Algorithm v${forecastDetail.metadata.algorithmVersion}`
                  : 'Bias-corrected ensemble'}
              </p>
            </>
          )}
        </div>

        {/* Inverter Utilization */}
        <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
          <h3 className="text-sm font-medium text-text-secondary mb-2">
            Inverter Availability
          </h3>
          {isLoading ? (
            <LoadingSkeleton variant="text" lines={2} />
          ) : (
            <>
              <p className="text-text-primary font-medium">
                {selectedSite
                  ? `${selectedSite.inverterCount - invertersOffline} / ${selectedSite.inverterCount} online`
                  : '-- / -- online'}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {invertersOffline > 0
                  ? `${invertersOffline} inverter${invertersOffline > 1 ? 's' : ''} offline - forecast adjusted`
                  : 'All inverters operational'}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Forecast Notes */}
      {forecastDetail?.metadata?.notes && forecastDetail.metadata.notes.length > 0 && (
        <div className="bg-obsidian-800/50 border border-obsidian-700 rounded-lg p-4">
          <h3 className="text-sm font-medium text-text-secondary mb-2">
            Forecast Notes
          </h3>
          <ul className="space-y-1">
            {forecastDetail.metadata.notes.map((note, idx) => (
              <li key={idx} className="text-sm text-text-primary flex items-start gap-2">
                <span className="text-aurora-cyan mt-1">-</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Evidence Drawer */}
      <ForecastEvidenceDrawer
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
        point={selectedPoint}
        metadata={forecastDetail?.metadata}
        invertersOffline={invertersOffline}
        totalInverters={selectedSite?.inverterCount || 0}
        siteName={selectedSite?.name}
      />
    </div>
  );
};
