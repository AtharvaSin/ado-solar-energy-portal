/**
 * Evidence Chain Page (Phase 5.2)
 *
 * Step-by-step evidence trail for forecast generation.
 * Shows complete audit trail with input snapshots, processing steps,
 * and validation status for regulatory compliance.
 */

import { FC, useState, useMemo } from 'react';
import {
  GitBranch,
  Download,
  Cloud,
  Activity,
  FileText,
  ChevronDown,
  Calendar,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { formatDate, formatRelativeTime, formatPower } from '@/lib/utils';
import { useSites } from '@/hooks/useSites';
import { useForecastRuns } from '@/hooks/useForecast';
import {
  EvidenceTimeline,
  type EvidenceStep,
} from '@/components/features/forecast/EvidenceTimeline';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { mockForecastMetadata } from '@/mocks/data/forecasts';

/**
 * Audit log entry type
 */
interface AuditLogEntry {
  timestamp: string;
  action: string;
  component: string;
  status: 'success' | 'warning' | 'info';
  details?: string;
}

/**
 * Generate mock evidence steps for a forecast run
 */
const generateEvidenceSteps = (runId: string, runTimestamp: string): EvidenceStep[] => {
  const baseTime = new Date(runTimestamp);
  const metadata = mockForecastMetadata[runId];
  const weatherModel = metadata?.weatherModel || 'ECMWF IFS';
  const algorithmVersion = metadata?.algorithmVersion || '2.1.0';

  return [
    {
      id: 'weather-ingestion',
      title: 'Weather Data Ingestion',
      description: `Received forecast data from ${weatherModel}`,
      timestamp: baseTime.toISOString(),
      status: 'completed',
      duration: '45s',
      details: [
        { label: 'Source Model', value: weatherModel },
        { label: 'Data Timestamp', value: formatDate(baseTime, 'yyyy-MM-dd HH:mm') + ' UTC' },
        { label: 'Grid Resolution', value: '0.25 degree (~25km)' },
        { label: 'Variables', value: 'GHI, DNI, DHI, Temperature, Cloud Cover' },
        { label: 'Forecast Hours', value: '0-168 hours' },
        { label: 'Data Quality', value: '99.8% complete', highlight: true },
      ],
      notes: [
        'All grid points received successfully',
        'Data integrity checksum verified',
        metadata?.notes?.[0] || 'Standard processing applied',
      ],
    },
    {
      id: 'irradiance-processing',
      title: 'Irradiance Processing',
      description: 'POA irradiance calculation from satellite data',
      timestamp: new Date(baseTime.getTime() + 2 * 60 * 1000).toISOString(),
      status: 'completed',
      duration: '18s',
      details: [
        { label: 'Transposition Model', value: 'Perez Sky Diffuse Model' },
        { label: 'Surface Type', value: 'Fixed tilt (25 degrees)' },
        { label: 'Albedo Factor', value: '0.2 (desert sand)' },
        { label: 'Soiling Adjustment', value: '-3% (current soiling)' },
        { label: 'Air Mass Correction', value: 'Applied', highlight: true },
        { label: 'Spectral Adjustment', value: 'Monocrystalline Si' },
      ],
      notes: [
        'POA irradiance calculated using site tilt/azimuth',
        'Horizon shading analysis completed',
      ],
    },
    {
      id: 'power-conversion',
      title: 'PV Power Conversion',
      description: 'Converting irradiance to AC power output using PV models',
      timestamp: new Date(baseTime.getTime() + 5 * 60 * 1000).toISOString(),
      status: 'completed',
      duration: '32s',
      details: [
        { label: 'PV Model', value: 'PVWatts v8 + Sandia Array Model' },
        { label: 'Module Type', value: 'Monocrystalline 550W Bifacial' },
        { label: 'Temperature Coefficient', value: '-0.35%/C' },
        { label: 'Inverter Efficiency', value: '98.2%' },
        { label: 'DC/AC Ratio', value: '1.25', highlight: true },
        { label: 'System Losses', value: '14.0%', highlight: true },
      ],
      notes: [
        'Site-specific temperature derate applied',
        'Module degradation factor: 0.5%/year',
      ],
    },
    {
      id: 'ai-correction',
      title: 'AI Bias Correction',
      description: 'Machine learning adjustments based on historical forecast errors',
      timestamp: new Date(baseTime.getTime() + 8 * 60 * 1000).toISOString(),
      status: metadata?.notes?.some(n => n.toLowerCase().includes('dust') || n.toLowerCase().includes('disturbance'))
        ? 'warning'
        : 'completed',
      duration: '1m 15s',
      details: [
        { label: 'Model Version', value: `SolarML ${algorithmVersion}` },
        { label: 'Bias Adjustment', value: '+2.3%', highlight: true },
        { label: 'Historical MAE', value: '4.2% (last 30 days)' },
        { label: 'Pattern Detection', value: 'Morning ramp identified' },
        { label: 'Ensemble Members', value: '15 models averaged' },
        { label: 'Confidence Score', value: '87%', highlight: true },
      ],
      notes: metadata?.notes?.slice(1) || [
        'Systematic under-prediction corrected',
        'Seasonal adjustment factor: 1.02',
      ],
    },
    {
      id: 'final-forecast',
      title: 'Final Forecast Published',
      description: 'Validated forecast output released to downstream systems',
      timestamp: new Date(baseTime.getTime() + 10 * 60 * 1000).toISOString(),
      status: 'completed',
      duration: '8s',
      details: [
        { label: 'Output Format', value: 'JSON + Parquet' },
        { label: 'Time Resolution', value: '15-minute intervals' },
        { label: 'Forecast Horizon', value: '48 hours (day-ahead)' },
        { label: 'P10/P50/P90', value: 'Generated', highlight: true },
        { label: 'API Published', value: formatDate(new Date(baseTime.getTime() + 10 * 60 * 1000), 'HH:mm:ss') + ' UTC' },
        { label: 'Validation Status', value: 'Passed', highlight: true },
      ],
      notes: [
        'All quality checks passed',
        'Published to trading desk API',
        'Grid operator notification sent',
      ],
    },
  ];
};

/**
 * Generate mock audit log entries
 */
const generateAuditLog = (runTimestamp: string): AuditLogEntry[] => {
  const baseTime = new Date(runTimestamp);

  return [
    {
      timestamp: baseTime.toISOString(),
      action: 'Forecast run initiated',
      component: 'Scheduler',
      status: 'info',
      details: 'Automated 6-hourly run',
    },
    {
      timestamp: new Date(baseTime.getTime() + 15 * 1000).toISOString(),
      action: 'Weather data download started',
      component: 'Data Ingestion',
      status: 'info',
    },
    {
      timestamp: new Date(baseTime.getTime() + 45 * 1000).toISOString(),
      action: 'Weather data validated',
      component: 'Data Ingestion',
      status: 'success',
      details: '384 grid points received',
    },
    {
      timestamp: new Date(baseTime.getTime() + 2 * 60 * 1000).toISOString(),
      action: 'POA irradiance calculation complete',
      component: 'Irradiance Processing',
      status: 'success',
    },
    {
      timestamp: new Date(baseTime.getTime() + 5 * 60 * 1000).toISOString(),
      action: 'PV power model applied',
      component: 'Power Conversion',
      status: 'success',
    },
    {
      timestamp: new Date(baseTime.getTime() + 6 * 60 * 1000).toISOString(),
      action: 'Temperature derate warning',
      component: 'Power Conversion',
      status: 'warning',
      details: 'High module temperature expected for hours 12-16',
    },
    {
      timestamp: new Date(baseTime.getTime() + 8 * 60 * 1000).toISOString(),
      action: 'ML bias correction applied',
      component: 'AI Engine',
      status: 'success',
      details: 'Adjustment: +2.3%',
    },
    {
      timestamp: new Date(baseTime.getTime() + 9 * 60 * 1000).toISOString(),
      action: 'Forecast validation passed',
      component: 'Quality Control',
      status: 'success',
    },
    {
      timestamp: new Date(baseTime.getTime() + 10 * 60 * 1000).toISOString(),
      action: 'Forecast published to API',
      component: 'Distribution',
      status: 'success',
    },
  ];
};

/**
 * EvidenceChain Page Component
 */
export const EvidenceChain: FC = () => {
  const { data: sites, isLoading: sitesLoading } = useSites();
  const { data: forecastRuns, isLoading: runsLoading } = useForecastRuns();

  const [selectedRunId, setSelectedRunId] = useState<string>('fcst-run-001');
  const [selectedSiteId, setSelectedSiteId] = useState<string>('site-001');

  // Get active forecast runs (not superseded)
  const activeRuns = useMemo(() => {
    return forecastRuns?.filter(run => run.status !== 'superseded') || [];
  }, [forecastRuns]);

  // Get selected run
  const selectedRun = useMemo(() => {
    return activeRuns.find(run => run.id === selectedRunId) || activeRuns[0];
  }, [activeRuns, selectedRunId]);

  // Get selected site
  const selectedSite = useMemo(() => {
    return sites?.find(site => site.id === selectedSiteId) || sites?.[0];
  }, [sites, selectedSiteId]);

  // Generate evidence steps for selected run
  const evidenceSteps = useMemo(() => {
    if (!selectedRun) return [];
    return generateEvidenceSteps(selectedRun.id, selectedRun.runTimestamp);
  }, [selectedRun]);

  // Generate audit log
  const auditLog = useMemo(() => {
    if (!selectedRun) return [];
    return generateAuditLog(selectedRun.runTimestamp);
  }, [selectedRun]);

  // Get site summary for utilization snapshot
  const siteSummary = useMemo(() => {
    if (!selectedSite) return null;
    // Mock utilization data based on site
    const invertersAvailable = Math.floor(selectedSite.inverterCount * 0.92);
    return {
      invertersAvailable,
      inverterCount: selectedSite.inverterCount,
      availability: ((invertersAvailable / selectedSite.inverterCount) * 100).toFixed(1),
      capacity: selectedSite.totalCapacityKwac,
    };
  }, [selectedSite]);

  const isLoading = sitesLoading || runsLoading;

  /**
   * Handle export evidence button click
   * In production, this would generate and download a PDF/JSON compliance report
   */
  const handleExportEvidence = (): void => {
    // Build evidence data structure for export
    const evidenceData = {
      runId: selectedRun?.id,
      siteId: selectedSiteId,
      siteName: selectedSite?.name,
      exportTimestamp: new Date().toISOString(),
      steps: evidenceSteps.length,
      auditEntries: auditLog.length,
    };
    // Demo: show export summary in alert
    const message = `Evidence Export Summary:
- Run ID: ${evidenceData.runId}
- Site: ${evidenceData.siteName}
- Processing Steps: ${evidenceData.steps}
- Audit Entries: ${evidenceData.auditEntries}

In production, this would download a PDF/JSON compliance report.`;
    alert(message);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton variant="text" lines={2} />
        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-2">
            <LoadingSkeleton variant="card" className="h-96" />
          </div>
          <div className="col-span-3 space-y-4">
            <LoadingSkeleton variant="card" className="h-44" />
            <LoadingSkeleton variant="card" className="h-44" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <GitBranch className="w-7 h-7 text-aurora-purple" />
            Evidence Chain
          </h1>
          <p className="text-text-secondary mt-1">
            Complete audit trail for forecast generation - regulatory compliance documentation
          </p>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExportEvidence}
          className="flex items-center gap-2 px-4 py-2 bg-aurora-purple/20 text-aurora-purple border border-aurora-purple/40 rounded-lg hover:bg-aurora-purple/30 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Evidence
        </button>
      </div>

      {/* Controls Row */}
      <div className="flex items-center gap-4">
        {/* Forecast Run Selector */}
        <div className="relative">
          <label className="block text-xs text-text-muted uppercase tracking-wide mb-1">
            Forecast Run
          </label>
          <div className="relative">
            <select
              value={selectedRunId}
              onChange={(e) => setSelectedRunId(e.target.value)}
              className="appearance-none bg-obsidian-800 border border-obsidian-600 rounded-lg px-4 py-2 pr-10 text-text-primary text-sm focus:outline-none focus:border-aurora-cyan min-w-[240px]"
            >
              {activeRuns.map((run) => (
                <option key={run.id} value={run.id}>
                  {run.horizon.replace('_', '-')} - {formatDate(run.runTimestamp, 'MMM dd, HH:mm')} UTC
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
          </div>
        </div>

        {/* Site Selector */}
        <div className="relative">
          <label className="block text-xs text-text-muted uppercase tracking-wide mb-1">
            Site
          </label>
          <div className="relative">
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="appearance-none bg-obsidian-800 border border-obsidian-600 rounded-lg px-4 py-2 pr-10 text-text-primary text-sm focus:outline-none focus:border-aurora-cyan min-w-[200px]"
            >
              {sites?.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
          </div>
        </div>

        {/* Run Info Badge */}
        {selectedRun && (
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <Calendar className="w-4 h-4" />
              <span>Generated {formatRelativeTime(selectedRun.runTimestamp)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <MapPin className="w-4 h-4" />
              <span>{selectedSite?.region}, {selectedSite?.country}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-5 gap-6">
        {/* Left Panel - Evidence Timeline (40%) */}
        <div className="col-span-2">
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6 h-full">
            <h3 className="text-lg font-semibold text-text-primary mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-aurora-cyan" />
              Processing Steps
            </h3>
            <EvidenceTimeline steps={evidenceSteps} />
          </div>
        </div>

        {/* Right Panel - Artifacts (60%) */}
        <div className="col-span-3 space-y-4">
          {/* Input Snapshots Card */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Cloud className="w-5 h-5 text-aurora-cyan" />
              Input Snapshots
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                <p className="text-xs text-text-muted uppercase tracking-wide">Weather Model</p>
                <p className="text-text-primary font-medium mt-2">
                  {mockForecastMetadata[selectedRunId]?.weatherModel || 'ECMWF IFS'}
                </p>
                <p className="text-sm text-text-secondary mt-1">
                  {formatDate(mockForecastMetadata[selectedRunId]?.weatherDataTimestamp || new Date(), 'HH:mm')} UTC initialization
                </p>
              </div>
              <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                <p className="text-xs text-text-muted uppercase tracking-wide">Grid Coverage</p>
                <p className="text-text-primary font-medium mt-2">384 Grid Points</p>
                <p className="text-sm text-text-secondary mt-1">0.25 degree resolution</p>
              </div>
              <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                <p className="text-xs text-text-muted uppercase tracking-wide">Data Quality</p>
                <p className="text-status-success font-medium mt-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  99.8% Complete
                </p>
                <p className="text-sm text-text-secondary mt-1">All variables validated</p>
              </div>
            </div>
          </div>

          {/* Utilization Snapshot Card */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-aurora-purple" />
              Utilization Snapshot
            </h3>
            {siteSummary && (
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                  <p className="text-xs text-text-muted uppercase tracking-wide">Inverters Available</p>
                  <p className="text-2xl font-bold text-text-primary mt-2">
                    {siteSummary.invertersAvailable}/{siteSummary.inverterCount}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                  <p className="text-xs text-text-muted uppercase tracking-wide">Availability</p>
                  <p className="text-2xl font-bold text-status-success mt-2">
                    {siteSummary.availability}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                  <p className="text-xs text-text-muted uppercase tracking-wide">Rated Capacity</p>
                  <p className="text-2xl font-bold text-text-primary mt-2">
                    {formatPower(siteSummary.capacity, 'MW')}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                  <p className="text-xs text-text-muted uppercase tracking-wide">Expected Output</p>
                  <p className="text-2xl font-bold text-aurora-cyan mt-2">
                    {formatPower(Math.round(siteSummary.capacity * 0.75), 'MW')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Audit Trail Card */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-aurora-pink" />
              Audit Trail
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {auditLog.map((entry, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-obsidian-700/30 border border-obsidian-600/50"
                >
                  {/* Status Icon */}
                  <div className="mt-0.5">
                    {entry.status === 'success' && (
                      <CheckCircle2 className="w-4 h-4 text-status-success" />
                    )}
                    {entry.status === 'warning' && (
                      <AlertTriangle className="w-4 h-4 text-status-medium" />
                    )}
                    {entry.status === 'info' && (
                      <Info className="w-4 h-4 text-status-info" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm text-text-primary font-medium truncate">
                        {entry.action}
                      </p>
                      <span className="text-xs text-text-muted whitespace-nowrap">
                        {formatDate(entry.timestamp, 'HH:mm:ss')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded bg-obsidian-600 text-text-secondary">
                        {entry.component}
                      </span>
                      {entry.details && (
                        <span className="text-xs text-text-muted truncate">
                          {entry.details}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
