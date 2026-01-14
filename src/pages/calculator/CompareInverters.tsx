/**
 * Compare Inverters Page
 *
 * Side-by-side comparison of 2-5 inverters with KPI tiles,
 * synchronized charts, and "Why Different?" analysis drawer.
 */

import { FC, useState, useMemo } from 'react';
import { GitCompare, HelpCircle, Sun, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useInverters } from '@/hooks/useInverters';
import { useSites } from '@/hooks/useSites';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  InverterMultiSelect,
  InverterKPIRow,
  ComparisonChart,
  generateComparisonData,
  INVERTER_COLORS,
  WhyDifferentDrawer,
} from '@/components/features/calculator';
import type { DifferenceFactorData } from '@/components/features/calculator';
import { mockInverterSummaries } from '@/mocks/data/inverters';

/**
 * CompareInverters - Main comparison page component
 */
export const CompareInverters: FC = () => {
  const [selectedInverterIds, setSelectedInverterIds] = useState<string[]>([]);
  const [isWhyDifferentOpen, setIsWhyDifferentOpen] = useState(false);

  // Fetch inverters and sites
  const {
    data: inverters,
    isLoading: invertersLoading,
    error: invertersError,
    refetch: refetchInverters,
  } = useInverters();

  const {
    data: sites,
    isLoading: sitesLoading,
    error: sitesError,
  } = useSites();

  /**
   * Get selected inverter data with summaries
   */
  const selectedInvertersData = useMemo(() => {
    if (!inverters) return [];

    return selectedInverterIds
      .map((id) => {
        const inverter = inverters.find((i) => i.id === id);
        const summary = mockInverterSummaries.find((s) => s.inverterId === id);

        if (!inverter || !summary) return null;

        return { inverter, summary };
      })
      .filter((item): item is DifferenceFactorData => item !== null);
  }, [inverters, selectedInverterIds]);

  /**
   * Generate chart series configuration
   */
  const chartSeries = useMemo(() => {
    return selectedInvertersData.map((data, index) => ({
      id: data.inverter.id,
      name: data.inverter.name,
      color: INVERTER_COLORS[index % INVERTER_COLORS.length],
    }));
  }, [selectedInvertersData]);

  /**
   * Generate power output chart data
   */
  const powerChartData = useMemo(() => {
    if (selectedInvertersData.length === 0) return [];

    const baseValues: Record<string, number> = {};
    selectedInvertersData.forEach((data) => {
      baseValues[data.inverter.id] = data.summary.currentPowerKw;
    });

    return generateComparisonData(selectedInverterIds, 24, baseValues);
  }, [selectedInvertersData, selectedInverterIds]);

  /**
   * Generate irradiance chart data
   */
  const irradianceChartData = useMemo(() => {
    if (selectedInvertersData.length === 0) return [];

    const baseValues: Record<string, number> = {};
    selectedInvertersData.forEach((data) => {
      // Estimate irradiance from DC power and rated capacity
      const estimatedIrradiance = (data.summary.dcPowerKw / (data.inverter.ratedPowerKwac || 1)) * 1000;
      baseValues[data.inverter.id] = estimatedIrradiance;
    });

    return generateComparisonData(selectedInverterIds, 24, baseValues);
  }, [selectedInvertersData, selectedInverterIds]);

  /**
   * Handle refresh
   */
  const handleRefresh = (): void => {
    refetchInverters();
  };

  // Loading state
  if (invertersLoading || sitesLoading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton variant="card" count={3} />
      </div>
    );
  }

  // Error state
  if (invertersError || sitesError) {
    return (
      <div className="p-6">
        <ErrorState
          title="Failed to load inverter data"
          message="Unable to fetch inverter information. Please try again."
          onRetry={handleRefresh}
        />
      </div>
    );
  }

  const hasSelection = selectedInverterIds.length >= 2;

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <GitCompare className="w-7 h-7 text-aurora-cyan" />
            Compare Inverters
          </h1>
          <p className="text-text-secondary mt-1">
            Select 2-5 inverters to compare performance metrics side by side
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasSelection && (
            <button
              type="button"
              onClick={() => setIsWhyDifferentOpen(true)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg',
                'bg-aurora-purple/10 text-aurora-purple',
                'border border-aurora-purple/20',
                'hover:bg-aurora-purple/20 transition-colors'
              )}
            >
              <HelpCircle className="w-4 h-4" />
              Why Different?
            </button>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg',
              'bg-obsidian-700 text-text-secondary',
              'hover:bg-obsidian-600 transition-colors'
            )}
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Inverter Selector */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
        <InverterMultiSelect
          inverters={inverters ?? []}
          sites={sites ?? []}
          selectedIds={selectedInverterIds}
          onChange={setSelectedInverterIds}
          minSelection={2}
          maxSelection={5}
        />
      </div>

      {/* No Selection State */}
      {!hasSelection && (
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
          <EmptyState
            icon={GitCompare}
            title="Select inverters to compare"
            description="Choose at least 2 inverters from the dropdown above to see a side-by-side comparison of their performance metrics."
          />
        </div>
      )}

      {/* Comparison Content */}
      {hasSelection && (
        <>
          {/* KPI Comparison Grid */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Sun className="w-5 h-5 text-aurora-cyan" />
              Performance Metrics
            </h2>

            <div className="space-y-6">
              {/* Current Power */}
              <InverterKPIRow
                label="Current AC Power"
                data={selectedInvertersData.map((d) => ({
                  inverterId: d.inverter.id,
                  inverterName: d.inverter.name,
                  value: d.summary.currentPowerKw,
                  unit: 'kW',
                }))}
                higherIsBetter={true}
              />

              {/* DC Power */}
              <InverterKPIRow
                label="DC Power Input"
                data={selectedInvertersData.map((d) => ({
                  inverterId: d.inverter.id,
                  inverterName: d.inverter.name,
                  value: d.summary.dcPowerKw,
                  unit: 'kW',
                }))}
                higherIsBetter={true}
              />

              {/* Efficiency */}
              <InverterKPIRow
                label="Efficiency"
                data={selectedInvertersData.map((d) => ({
                  inverterId: d.inverter.id,
                  inverterName: d.inverter.name,
                  value: d.summary.efficiency,
                  unit: '%',
                }))}
                higherIsBetter={true}
              />

              {/* Availability */}
              <InverterKPIRow
                label="Availability"
                data={selectedInvertersData.map((d) => ({
                  inverterId: d.inverter.id,
                  inverterName: d.inverter.name,
                  value: d.summary.availability,
                  unit: '%',
                }))}
                higherIsBetter={true}
              />

              {/* Active Alarms */}
              <InverterKPIRow
                label="Active Alarms"
                data={selectedInvertersData.map((d) => ({
                  inverterId: d.inverter.id,
                  inverterName: d.inverter.name,
                  value: d.summary.activeAlarms,
                  unit: '',
                }))}
                higherIsBetter={false}
              />
            </div>
          </div>

          {/* Time Series Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Power Output Chart */}
            <ComparisonChart
              title="AC Power Output (Last 24h)"
              data={powerChartData}
              series={chartSeries}
              yAxisUnit="kW"
              showLegend={true}
              height={280}
            />

            {/* Irradiance Chart */}
            <ComparisonChart
              title="Effective Irradiance (Last 24h)"
              data={irradianceChartData}
              series={chartSeries}
              yAxisUnit="W/m2"
              showLegend={true}
              height={280}
            />
          </div>

          {/* Inverter Details Summary */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">
              Inverter Specifications
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-obsidian-700">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Inverter
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Model
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Rated AC Power
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Max DC Input
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      MPPT Channels
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian-700">
                  {selectedInvertersData.map((data, index) => (
                    <tr key={data.inverter.id} className="hover:bg-obsidian-700/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{
                              backgroundColor:
                                INVERTER_COLORS[index % INVERTER_COLORS.length],
                            }}
                          />
                          <span className="text-text-primary font-medium">
                            {data.inverter.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {data.inverter.model}
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {data.inverter.ratedPowerKwac.toLocaleString()} kW
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {data.inverter.maxDcInputKw.toLocaleString()} kW
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {data.inverter.mpptChannels}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                            data.inverter.status === 'generating' &&
                              'bg-status-success/10 text-status-success',
                            data.inverter.status === 'limited' &&
                              'bg-status-medium/10 text-status-medium',
                            data.inverter.status === 'standby' &&
                              'bg-aurora-cyan/10 text-aurora-cyan',
                            data.inverter.status === 'offline' &&
                              'bg-status-critical/10 text-status-critical',
                            data.inverter.status === 'fault' &&
                              'bg-status-critical/10 text-status-critical',
                            data.inverter.status === 'maintenance' &&
                              'bg-aurora-purple/10 text-aurora-purple'
                          )}
                        >
                          {data.inverter.status.charAt(0).toUpperCase() +
                            data.inverter.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Why Different Drawer */}
      <WhyDifferentDrawer
        isOpen={isWhyDifferentOpen}
        onClose={() => setIsWhyDifferentOpen(false)}
        inverters={selectedInvertersData}
      />
    </div>
  );
};
