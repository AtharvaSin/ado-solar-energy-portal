/**
 * DataQualityCard Component
 *
 * Displays data quality metrics including data freshness,
 * missing data percentage, and last SCADA update timestamp.
 */

import { FC, useMemo } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Database,
  Activity,
} from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { ScadaTimeseries } from '@/lib/types';

export interface DataQualityCardProps {
  /** SCADA timeseries data for quality assessment */
  scadaData?: ScadaTimeseries;
  /** Turbine last updated timestamp (ISO 8601) */
  turbineLastUpdated?: string;
  /** Additional CSS classes */
  className?: string;
}

type QualityLevel = 'good' | 'warning' | 'critical';

interface QualityMetric {
  icon: FC<{ className?: string }>;
  label: string;
  value: string;
  level: QualityLevel;
  description: string;
}

/**
 * Get quality level color classes
 */
function getQualityColors(level: QualityLevel): {
  text: string;
  bg: string;
  icon: string;
} {
  switch (level) {
    case 'good':
      return {
        text: 'text-status-success',
        bg: 'bg-status-success/10',
        icon: 'text-status-success',
      };
    case 'warning':
      return {
        text: 'text-status-medium',
        bg: 'bg-status-medium/10',
        icon: 'text-status-medium',
      };
    case 'critical':
      return {
        text: 'text-status-critical',
        bg: 'bg-status-critical/10',
        icon: 'text-status-critical',
      };
  }
}

/**
 * Get the quality indicator icon based on level
 */
function QualityIcon({
  level,
  className,
}: {
  level: QualityLevel;
  className?: string;
}): JSX.Element {
  const colors = getQualityColors(level);

  switch (level) {
    case 'good':
      return <CheckCircle2 className={cn(colors.icon, className)} />;
    case 'warning':
      return <AlertTriangle className={cn(colors.icon, className)} />;
    case 'critical':
      return <XCircle className={cn(colors.icon, className)} />;
  }
}

/**
 * Calculate data freshness level based on last update
 */
function calculateFreshness(lastUpdated: string): {
  level: QualityLevel;
  label: string;
} {
  const now = Date.now();
  const lastUpdateTime = new Date(lastUpdated).getTime();
  const ageMinutes = (now - lastUpdateTime) / (1000 * 60);

  if (ageMinutes < 15) {
    return { level: 'good', label: 'Real-time' };
  } else if (ageMinutes < 60) {
    return { level: 'warning', label: 'Delayed' };
  } else {
    return { level: 'critical', label: 'Stale' };
  }
}

/**
 * Calculate missing data percentage
 */
function calculateMissingData(scadaData?: ScadaTimeseries): {
  percentage: number;
  level: QualityLevel;
} {
  if (!scadaData || scadaData.points.length === 0) {
    return { percentage: 100, level: 'critical' };
  }

  // Expected points for 48 hours at 10-minute intervals
  const expectedPoints = 288;
  const actualPoints = scadaData.points.length;
  const missingPercentage = Math.max(
    0,
    ((expectedPoints - actualPoints) / expectedPoints) * 100
  );

  let level: QualityLevel;
  if (missingPercentage < 5) {
    level = 'good';
  } else if (missingPercentage < 15) {
    level = 'warning';
  } else {
    level = 'critical';
  }

  return { percentage: missingPercentage, level };
}

/**
 * DataQualityCard - Displays SCADA data quality metrics
 */
export const DataQualityCard: FC<DataQualityCardProps> = ({
  scadaData,
  turbineLastUpdated,
  className,
}) => {
  // Calculate quality metrics
  const metrics = useMemo((): QualityMetric[] => {
    const lastScadaUpdate =
      scadaData?.points?.[scadaData.points.length - 1]?.timestamp ||
      turbineLastUpdated ||
      new Date().toISOString();

    const freshness = calculateFreshness(lastScadaUpdate);
    const missing = calculateMissingData(scadaData);

    return [
      {
        icon: Activity,
        label: 'Data Freshness',
        value: freshness.label,
        level: freshness.level,
        description: `Last update: ${formatRelativeTime(lastScadaUpdate)}`,
      },
      {
        icon: Database,
        label: 'Missing Data',
        value: `${missing.percentage.toFixed(1)}%`,
        level: missing.level,
        description: `${scadaData?.points.length ?? 0} of 288 expected points`,
      },
      {
        icon: Clock,
        label: 'Last SCADA Update',
        value: formatRelativeTime(lastScadaUpdate),
        level: freshness.level,
        description: new Date(lastScadaUpdate).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ];
  }, [scadaData, turbineLastUpdated]);

  // Overall quality level
  const overallLevel = useMemo((): QualityLevel => {
    const levels = metrics.map((m) => m.level);
    if (levels.includes('critical')) return 'critical';
    if (levels.includes('warning')) return 'warning';
    return 'good';
  }, [metrics]);

  const overallColors = getQualityColors(overallLevel);

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg overflow-hidden',
        className
      )}
    >
      {/* Header with overall quality indicator */}
      <div className="px-4 py-3 border-b border-obsidian-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-text-primary font-medium text-sm">
              Data Quality
            </h3>
            <p className="text-text-secondary text-xs mt-0.5">
              SCADA data availability and freshness
            </p>
          </div>
          <div
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
              overallColors.bg,
              overallColors.text
            )}
          >
            <QualityIcon level={overallLevel} className="w-3.5 h-3.5" />
            <span className="capitalize">{overallLevel}</span>
          </div>
        </div>
      </div>

      {/* Quality metrics list */}
      <div className="p-4">
        <div className="space-y-4">
          {metrics.map((metric) => {
            const colors = getQualityColors(metric.level);

            return (
              <div key={metric.label} className="flex items-start gap-3">
                <div
                  className={cn(
                    'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center',
                    colors.bg
                  )}
                >
                  <metric.icon className={cn('w-4 h-4', colors.icon)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between">
                    <span className="text-text-secondary text-sm">
                      {metric.label}
                    </span>
                    <span className={cn('font-medium text-sm', colors.text)}>
                      {metric.value}
                    </span>
                  </div>
                  <p className="text-text-muted text-xs mt-0.5">
                    {metric.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Data collection info */}
        <div className="mt-4 pt-4 border-t border-obsidian-700">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted">Resolution:</span>
            <span className="text-text-secondary">10-minute intervals</span>
          </div>
          <div className="flex items-center justify-between text-xs mt-1">
            <span className="text-text-muted">Data window:</span>
            <span className="text-text-secondary">48 hours</span>
          </div>
        </div>
      </div>
    </div>
  );
};
