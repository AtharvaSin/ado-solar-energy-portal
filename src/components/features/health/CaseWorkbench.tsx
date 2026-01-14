/**
 * CaseWorkbench - Charts workbench for case detail
 *
 * Displays multi-signal trend charts using TimeSeriesChart,
 * with normal/abnormal bands overlay and correlation view.
 */

import { FC, useState, useMemo } from 'react';
import { BarChart2, Layers, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TimeSeriesChart, ChartSeries, TimeSeriesDataPoint } from '@/components/ui/TimeSeriesChart';
import type { HealthCase } from '@/lib/types';

export interface CaseWorkbenchProps {
  healthCase: HealthCase;
  className?: string;
}

type ViewMode = 'trend' | 'correlation' | 'comparison';

/**
 * Generate mock time series data for signals
 */
const generateSignalData = (
  signal: string,
  severity: string,
  days: number = 14
): Array<{ timestamp: number; value: number; normalLow: number; normalHigh: number }> => {
  const now = Date.now();
  const data: Array<{
    timestamp: number;
    value: number;
    normalLow: number;
    normalHigh: number;
  }> = [];

  const baseValue =
    signal.includes('temp') ? 65 : signal.includes('vibration') ? 2.5 : 50;
  const normalRange =
    signal.includes('temp') ? 10 : signal.includes('vibration') ? 0.5 : 15;

  for (let i = days; i >= 0; i--) {
    const timestamp = now - i * 24 * 60 * 60 * 1000;

    // Create trending anomaly pattern for recent days
    const dayFactor = i < 5 ? (5 - i) * 0.1 : 0;
    const anomalyMultiplier = severity === 'critical' ? 1.5 : severity === 'high' ? 1.2 : 1.0;

    const value =
      baseValue +
      (Math.random() - 0.3) * normalRange * anomalyMultiplier +
      dayFactor * normalRange * anomalyMultiplier;

    data.push({
      timestamp,
      value: Math.round(value * 100) / 100,
      normalLow: baseValue - normalRange * 0.5,
      normalHigh: baseValue + normalRange * 0.5,
    });
  }

  return data;
};

/**
 * Get signal unit based on name
 */
const getSignalUnit = (signal: string): string => {
  if (signal.includes('temp')) return 'C';
  if (signal.includes('vibration')) return 'mm/s';
  if (signal.includes('current')) return 'A';
  if (signal.includes('voltage')) return 'V';
  if (signal.includes('pressure')) return 'bar';
  if (signal.includes('speed')) return 'rpm';
  return '';
};

/**
 * Get signal color based on severity
 */
const getSignalColor = (index: number): string => {
  const colors = ['#00D4FF', '#EC4899', '#8B5CF6', '#F59E0B', '#22C55E'];
  return colors[index % colors.length];
};

export const CaseWorkbench: FC<CaseWorkbenchProps> = ({
  healthCase,
  className,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('trend');
  const [selectedSignals, setSelectedSignals] = useState<Set<string>>(
    new Set(healthCase.evidence.slice(0, 2).map((e) => e.signal))
  );

  /**
   * Toggle signal selection
   */
  const toggleSignal = (signal: string): void => {
    const newSelected = new Set(selectedSignals);
    if (newSelected.has(signal)) {
      if (newSelected.size > 1) {
        newSelected.delete(signal);
      }
    } else {
      newSelected.add(signal);
    }
    setSelectedSignals(newSelected);
  };

  /**
   * Generate chart data for selected signals
   */
  const chartData = useMemo((): TimeSeriesDataPoint[] => {
    const allSignals = Array.from(selectedSignals);
    if (allSignals.length === 0) return [];

    // Generate data for first signal as base
    const baseData = generateSignalData(
      allSignals[0],
      healthCase.severity,
      14
    );

    // Add additional signal values
    return baseData.map((point, index) => {
      const dataPoint: TimeSeriesDataPoint = {
        timestamp: point.timestamp,
        [allSignals[0]]: point.value,
        normalLow: point.normalLow,
        normalHigh: point.normalHigh,
      };

      // Add other signals
      allSignals.slice(1).forEach((signal) => {
        const signalData = generateSignalData(signal, healthCase.severity, 14);
        dataPoint[signal] = signalData[index]?.value ?? 0;
      });

      return dataPoint;
    });
  }, [selectedSignals, healthCase.severity]);

  /**
   * Build series configuration
   */
  const series: ChartSeries[] = useMemo(() => {
    return Array.from(selectedSignals).map((signal, index) => ({
      key: signal,
      label: signal.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      color: getSignalColor(index),
      dashed: false,
    }));
  }, [selectedSignals]);

  /**
   * X-axis formatter
   */
  const formatXAxis = (value: string | number): string => {
    const timestamp = typeof value === 'string' ? parseInt(value, 10) : value;
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  /**
   * Y-axis formatter
   */
  const formatYAxis = (value: number): string => {
    return value.toFixed(1);
  };

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg p-6',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text-primary">
          Signal Analysis
        </h3>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-obsidian-900 rounded-lg p-1">
          <button
            type="button"
            onClick={() => setViewMode('trend')}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors',
              viewMode === 'trend'
                ? 'bg-aurora-cyan/20 text-aurora-cyan'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            <BarChart2 className="w-4 h-4" />
            Trend
          </button>
          <button
            type="button"
            onClick={() => setViewMode('correlation')}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors',
              viewMode === 'correlation'
                ? 'bg-aurora-cyan/20 text-aurora-cyan'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            <Layers className="w-4 h-4" />
            Correlation
          </button>
          <button
            type="button"
            onClick={() => setViewMode('comparison')}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors',
              viewMode === 'comparison'
                ? 'bg-aurora-cyan/20 text-aurora-cyan'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            <Activity className="w-4 h-4" />
            Compare
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-72 mb-4">
        {viewMode === 'trend' && (
          <TimeSeriesChart
            data={chartData}
            series={series}
            xAxisKey="timestamp"
            showArea
            showGrid
            showLegend
            height={280}
            xAxisFormatter={formatXAxis}
            yAxisFormatter={formatYAxis}
          />
        )}
        {viewMode === 'correlation' && (
          <div className="h-full flex items-center justify-center border border-dashed border-obsidian-600 rounded-lg">
            <div className="text-center">
              <Layers className="w-12 h-12 text-aurora-purple mx-auto mb-3" />
              <p className="text-text-secondary">
                Correlation matrix view
              </p>
              <p className="text-sm text-text-muted mt-1">
                Shows signal cross-correlations
              </p>
            </div>
          </div>
        )}
        {viewMode === 'comparison' && (
          <TimeSeriesChart
            data={chartData}
            series={series}
            xAxisKey="timestamp"
            showArea={false}
            showGrid
            showLegend
            height={280}
            xAxisFormatter={formatXAxis}
            yAxisFormatter={formatYAxis}
          />
        )}
      </div>

      {/* Signal Selector */}
      <div className="flex flex-wrap gap-2">
        {healthCase.evidence.map((evidence) => {
          const isSelected = selectedSignals.has(evidence.signal);
          const color = getSignalColor(
            Array.from(selectedSignals).indexOf(evidence.signal)
          );

          return (
            <button
              key={evidence.signal}
              type="button"
              onClick={() => toggleSignal(evidence.signal)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                'border',
                isSelected
                  ? 'border-aurora-cyan/50'
                  : 'border-obsidian-600 hover:border-obsidian-500'
              )}
              style={{
                backgroundColor: isSelected ? `${color}20` : undefined,
                color: isSelected ? color : undefined,
              }}
            >
              <span className="flex items-center gap-2">
                {isSelected && (
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                )}
                {evidence.signal.replace(/_/g, ' ')}
                <span className="text-xs opacity-70">
                  ({getSignalUnit(evidence.signal) || 'unit'})
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Anomaly Zone Legend */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-obsidian-700">
        <div className="flex items-center gap-2">
          <div className="w-4 h-2 bg-status-success/30 rounded" />
          <span className="text-xs text-text-muted">Normal Range</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-2 bg-status-critical/30 rounded" />
          <span className="text-xs text-text-muted">Anomaly Zone</span>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-text-muted">
            Data: Last 14 days | Resolution: Daily
          </span>
        </div>
      </div>
    </div>
  );
};
