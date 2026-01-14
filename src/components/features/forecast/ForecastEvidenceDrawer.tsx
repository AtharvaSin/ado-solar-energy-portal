/**
 * ForecastEvidenceDrawer Component
 *
 * Right-side panel showing detailed evidence for a selected forecast hour:
 * - Selected hour context
 * - Weather evidence (source, timestamp)
 * - Inverter utilization (offline count)
 * - Change since last run (delta)
 * - Links to related tickets
 */

import { FC } from 'react';
import {
  X,
  Clock,
  CloudSun,
  Sun,
  Gauge,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Zap,
  Wrench,
  ExternalLink,
} from 'lucide-react';
import { cn, formatNumber, formatDate, formatRelativeTime } from '@/lib/utils';
import type { ForecastPoint, ForecastMetadata } from '@/lib/types';

export interface ForecastEvidenceDrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback to close the drawer */
  onClose: () => void;
  /** The selected forecast point to display */
  point: ForecastPoint | null;
  /** Forecast metadata for weather source info */
  metadata?: ForecastMetadata;
  /** Previous forecast point for comparison */
  previousPoint?: ForecastPoint | null;
  /** Number of inverters offline at this site */
  invertersOffline?: number;
  /** Total number of inverters at this site */
  totalInverters?: number;
  /** Related ticket IDs */
  relatedTicketIds?: string[];
  /** Site name for context */
  siteName?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Format a timestamp for display
 */
function formatTimestamp(timestamp: string): { date: string; time: string; relative: string } {
  const d = new Date(timestamp);
  return {
    date: formatDate(d, 'EEE, MMM d'),
    time: formatDate(d, 'HH:mm'),
    relative: formatRelativeTime(d),
  };
}

/**
 * Calculate delta between current and previous value
 */
function calculateDelta(
  current: number,
  previous: number | undefined
): { value: number; percent: number; direction: 'up' | 'down' | 'flat' } | null {
  if (previous === undefined || previous === 0) return null;
  const diff = current - previous;
  const percent = (diff / previous) * 100;
  const threshold = Math.abs(previous) * 0.01;
  const direction = diff > threshold ? 'up' : diff < -threshold ? 'down' : 'flat';
  return { value: diff, percent, direction };
}

export const ForecastEvidenceDrawer: FC<ForecastEvidenceDrawerProps> = ({
  isOpen,
  onClose,
  point,
  metadata,
  previousPoint,
  invertersOffline = 0,
  totalInverters = 0,
  relatedTicketIds = [],
  siteName,
  className,
}) => {
  if (!isOpen) return null;

  const timestamp = point ? formatTimestamp(point.timestamp) : null;

  // Calculate deltas from previous run
  const powerDelta = point && previousPoint
    ? calculateDelta(point.powerP50, previousPoint.powerP50)
    : null;
  const irradianceDelta = point && previousPoint
    ? calculateDelta(point.expectedIrradiance, previousPoint.expectedIrradiance)
    : null;
  const confidenceDelta = point && previousPoint
    ? calculateDelta(point.confidence, previousPoint.confidence)
    : null;

  // Inverter availability percentage
  const inverterAvailability = totalInverters > 0
    ? ((totalInverters - invertersOffline) / totalInverters) * 100
    : 100;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-obsidian-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={cn(
          'absolute right-0 top-0 h-full w-[420px] max-w-full',
          'bg-obsidian-800 border-l border-obsidian-700',
          'shadow-2xl shadow-obsidian-900/50',
          'flex flex-col',
          'animate-slide-in',
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-drawer-title"
      >
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-obsidian-700">
          <div>
            <h2
              id="evidence-drawer-title"
              className="text-lg font-semibold text-text-primary"
            >
              Hour Detail
            </h2>
            {siteName && (
              <p className="text-sm text-text-secondary mt-0.5">{siteName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'p-2 rounded-lg transition-colors',
              'text-text-secondary hover:text-text-primary',
              'hover:bg-obsidian-700',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-800'
            )}
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {!point ? (
            <div className="flex items-center justify-center h-full text-text-secondary">
              <p>Select an hour on the chart to view details</p>
            </div>
          ) : (
            <div className="p-6 space-y-6">
              {/* Selected Hour Context */}
              <section className="space-y-3">
                <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider">
                  Selected Hour
                </h3>
                <div className="bg-obsidian-700/50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Clock className="w-5 h-5 text-aurora-cyan" />
                    <div>
                      <div className="text-lg font-semibold text-text-primary">
                        {timestamp?.time}
                      </div>
                      <div className="text-sm text-text-secondary">
                        {timestamp?.date}
                      </div>
                    </div>
                  </div>

                  {/* Power forecast */}
                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-obsidian-600">
                    <div>
                      <div className="text-xs text-text-muted mb-1">Expected Power</div>
                      <div className="text-xl font-bold text-aurora-cyan">
                        {formatNumber(point.powerP50 / 1000, 2)} MW
                      </div>
                      {powerDelta && (
                        <div className={cn(
                          'flex items-center gap-1 text-xs mt-1',
                          powerDelta.direction === 'up' && 'text-status-success',
                          powerDelta.direction === 'down' && 'text-status-critical',
                          powerDelta.direction === 'flat' && 'text-text-muted'
                        )}>
                          {powerDelta.direction === 'up' && <ArrowUpRight className="w-3 h-3" />}
                          {powerDelta.direction === 'down' && <ArrowDownRight className="w-3 h-3" />}
                          {powerDelta.direction === 'flat' && <Minus className="w-3 h-3" />}
                          <span>
                            {powerDelta.percent > 0 ? '+' : ''}{formatNumber(powerDelta.percent, 1)}% vs last run
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-xs text-text-muted mb-1">Uncertainty Range</div>
                      <div className="text-sm text-text-primary">
                        {formatNumber(point.powerP10 / 1000, 2)} - {formatNumber(point.powerP90 / 1000, 2)} MW
                      </div>
                      <div className="text-xs text-text-muted mt-1">P10 to P90</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Weather Evidence */}
              <section className="space-y-3">
                <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider">
                  Weather Evidence
                </h3>
                <div className="bg-obsidian-700/50 rounded-lg p-4 space-y-4">
                  <div className="flex items-start gap-3">
                    <CloudSun className="w-5 h-5 text-aurora-purple mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm text-text-primary font-medium">
                        {metadata?.weatherModel || 'Weather Model'}
                      </div>
                      <div className="text-xs text-text-muted mt-1">
                        Data from {metadata?.weatherDataTimestamp
                          ? formatRelativeTime(metadata.weatherDataTimestamp)
                          : 'unknown'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Sun className="w-5 h-5 text-aurora-purple mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-secondary">Irradiance</span>
                        <span className="text-sm text-text-primary font-medium">
                          {formatNumber(point.expectedIrradiance, 0)} W/m2
                        </span>
                      </div>
                      {irradianceDelta && (
                        <div className={cn(
                          'flex items-center gap-1 text-xs mt-1',
                          irradianceDelta.direction === 'up' && 'text-status-success',
                          irradianceDelta.direction === 'down' && 'text-status-critical',
                          irradianceDelta.direction === 'flat' && 'text-text-muted'
                        )}>
                          {irradianceDelta.direction === 'up' && <ArrowUpRight className="w-3 h-3" />}
                          {irradianceDelta.direction === 'down' && <ArrowDownRight className="w-3 h-3" />}
                          {irradianceDelta.direction === 'flat' && <Minus className="w-3 h-3" />}
                          <span>
                            {irradianceDelta.value > 0 ? '+' : ''}{formatNumber(irradianceDelta.value, 0)} W/m2 vs last run
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Gauge className="w-5 h-5 text-aurora-purple mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-secondary">Confidence</span>
                        <span className="text-sm text-text-primary font-medium">
                          {formatNumber(point.confidence, 0)}%
                        </span>
                      </div>
                      {confidenceDelta && (
                        <div className={cn(
                          'flex items-center gap-1 text-xs mt-1',
                          confidenceDelta.direction === 'up' && 'text-status-success',
                          confidenceDelta.direction === 'down' && 'text-status-critical',
                          confidenceDelta.direction === 'flat' && 'text-text-muted'
                        )}>
                          {confidenceDelta.direction === 'up' && <ArrowUpRight className="w-3 h-3" />}
                          {confidenceDelta.direction === 'down' && <ArrowDownRight className="w-3 h-3" />}
                          {confidenceDelta.direction === 'flat' && <Minus className="w-3 h-3" />}
                          <span>
                            {confidenceDelta.percent > 0 ? '+' : ''}{formatNumber(confidenceDelta.percent, 1)}% vs last run
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Risk Assessment */}
              {point.riskFlag !== 'low' && (
                <section className="space-y-3">
                  <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider">
                    Risk Assessment
                  </h3>
                  <div
                    className={cn(
                      'rounded-lg p-4',
                      point.riskFlag === 'high' && 'bg-status-critical/10 border border-status-critical/30',
                      point.riskFlag === 'medium' && 'bg-status-medium/10 border border-status-medium/30'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className={cn(
                          'w-5 h-5 mt-0.5',
                          point.riskFlag === 'high' && 'text-status-critical',
                          point.riskFlag === 'medium' && 'text-status-medium'
                        )}
                      />
                      <div>
                        <div
                          className={cn(
                            'text-sm font-medium',
                            point.riskFlag === 'high' && 'text-status-critical',
                            point.riskFlag === 'medium' && 'text-status-medium'
                          )}
                        >
                          {point.riskFlag === 'high' ? 'High Risk Period' : 'Medium Risk Period'}
                        </div>
                        <div className="text-xs text-text-secondary mt-1">
                          {point.riskFlag === 'high'
                            ? 'Significant forecast uncertainty. Consider contingency planning.'
                            : 'Some uncertainty in forecast. Monitor conditions.'}
                        </div>
                        {metadata?.notes && metadata.notes.length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {metadata.notes.map((note, idx) => (
                              <li key={idx} className="text-xs text-text-muted">
                                - {note}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Inverter Utilization */}
              <section className="space-y-3">
                <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider">
                  Inverter Utilization
                </h3>
                <div className="bg-obsidian-700/50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-aurora-cyan mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-text-secondary">Availability</span>
                        <span className="text-sm text-text-primary font-medium">
                          {formatNumber(inverterAvailability, 0)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-obsidian-600 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-aurora-cyan rounded-full"
                            style={{ width: `${inverterAvailability}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-text-muted">
                        <span>{totalInverters - invertersOffline} online</span>
                        <span>{invertersOffline} offline</span>
                      </div>
                    </div>
                  </div>

                  {invertersOffline > 0 && (
                    <div className="flex items-start gap-3 mt-4 pt-4 border-t border-obsidian-600">
                      <Wrench className="w-5 h-5 text-status-medium mt-0.5" />
                      <div>
                        <div className="text-sm text-text-primary">
                          {invertersOffline} {invertersOffline === 1 ? 'inverter' : 'inverters'} offline
                        </div>
                        <div className="text-xs text-text-muted mt-1">
                          Forecast adjusted for current availability
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Related Tickets */}
              {relatedTicketIds.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider">
                    Related Tickets
                  </h3>
                  <div className="space-y-2">
                    {relatedTicketIds.map((ticketId) => (
                      <a
                        key={ticketId}
                        href={`/module-d/ticket/${ticketId}`}
                        className={cn(
                          'flex items-center justify-between',
                          'bg-obsidian-700/50 rounded-lg p-3',
                          'hover:bg-obsidian-700 transition-colors',
                          'group'
                        )}
                      >
                        <span className="text-sm text-text-primary">{ticketId}</span>
                        <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-aurora-cyan transition-colors" />
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Metadata */}
              {metadata && (
                <section className="space-y-3">
                  <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider">
                    Forecast Metadata
                  </h3>
                  <div className="bg-obsidian-700/50 rounded-lg p-4">
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-text-muted">Algorithm Version</dt>
                        <dd className="text-text-primary">{metadata.algorithmVersion}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-text-muted">Resolution</dt>
                        <dd className="text-text-primary">{metadata.resolutionMinutes} min</dd>
                      </div>
                    </dl>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
