/**
 * EvidenceTimelinePanel - Timeline of evidence events
 *
 * Displays a chronological list of anomaly detection events,
 * correlated events, and similar historical cases.
 */

import { FC, useMemo } from 'react';
import {
  AlertCircle,
  TrendingUp,
  Search,
  Link2,
  History,
  Clock,
} from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import type { HealthCase } from '@/lib/types';
import type { LucideIcon } from 'lucide-react';

export interface TimelineEvent {
  id: string;
  type: 'anomaly' | 'correlation' | 'historical' | 'confidence';
  timestamp: string;
  title: string;
  description: string;
  icon: LucideIcon;
  correlation?: number;
}

export interface EvidenceTimelinePanelProps {
  healthCase: HealthCase;
  className?: string;
}

/**
 * Generate timeline events from health case evidence
 */
const generateTimelineEvents = (healthCase: HealthCase): TimelineEvent[] => {
  const events: TimelineEvent[] = [];

  // Add evidence items as anomaly events
  healthCase.evidence.forEach((evidence, index) => {
    events.push({
      id: `evidence-${index}`,
      type: 'anomaly',
      timestamp: evidence.timestamp,
      title: `Anomaly detected: ${evidence.signal}`,
      description: evidence.description,
      icon: AlertCircle,
      correlation: evidence.correlation,
    });
  });

  // Add case creation event
  events.push({
    id: 'case-created',
    type: 'confidence',
    timestamp: healthCase.createdAt,
    title: 'Prediction case created',
    description: `Initial confidence: ${healthCase.confidence}%`,
    icon: TrendingUp,
  });

  // Add simulated correlated events
  if (healthCase.severity === 'critical' || healthCase.severity === 'high') {
    const correlatedTime = new Date(
      new Date(healthCase.createdAt).getTime() - 2 * 60 * 60 * 1000
    ).toISOString();

    events.push({
      id: 'correlated-1',
      type: 'correlation',
      timestamp: correlatedTime,
      title: 'Correlated signal detected',
      description: `Similar pattern observed in related subsystem`,
      icon: Link2,
      correlation: 0.75,
    });
  }

  // Add simulated historical match
  const historicalTime = new Date(
    new Date(healthCase.createdAt).getTime() - 24 * 60 * 60 * 1000
  ).toISOString();

  events.push({
    id: 'historical-1',
    type: 'historical',
    timestamp: historicalTime,
    title: 'Similar historical case found',
    description: `Previous ${healthCase.component} failure with matching signature`,
    icon: History,
    correlation: 0.82,
  });

  // Sort by timestamp (newest first)
  events.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return events;
};

/**
 * Get color based on event type
 */
const getEventColors = (
  type: TimelineEvent['type']
): { bg: string; icon: string; line: string } => {
  switch (type) {
    case 'anomaly':
      return {
        bg: 'bg-status-critical/20',
        icon: 'text-status-critical',
        line: 'border-status-critical/30',
      };
    case 'correlation':
      return {
        bg: 'bg-aurora-purple/20',
        icon: 'text-aurora-purple',
        line: 'border-aurora-purple/30',
      };
    case 'historical':
      return {
        bg: 'bg-aurora-cyan/20',
        icon: 'text-aurora-cyan',
        line: 'border-aurora-cyan/30',
      };
    case 'confidence':
      return {
        bg: 'bg-status-success/20',
        icon: 'text-status-success',
        line: 'border-status-success/30',
      };
    default:
      return {
        bg: 'bg-obsidian-700',
        icon: 'text-text-secondary',
        line: 'border-obsidian-600',
      };
  }
};

export const EvidenceTimelinePanel: FC<EvidenceTimelinePanelProps> = ({
  healthCase,
  className,
}) => {
  const timelineEvents = useMemo(
    () => generateTimelineEvents(healthCase),
    [healthCase]
  );

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg p-6',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Search className="w-5 h-5 text-aurora-purple" />
        <h3 className="text-lg font-semibold text-text-primary">
          Evidence Timeline
        </h3>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-4 top-0 bottom-0 w-px bg-obsidian-600" />

        {/* Events */}
        <div className="space-y-6">
          {timelineEvents.map((event) => {
            const colors = getEventColors(event.type);
            const Icon = event.icon;

            return (
              <div key={event.id} className="relative pl-10">
                {/* Icon */}
                <div
                  className={cn(
                    'absolute left-0 w-8 h-8 rounded-full flex items-center justify-center',
                    'border-2 bg-obsidian-800',
                    colors.line
                  )}
                >
                  <Icon className={cn('w-4 h-4', colors.icon)} />
                </div>

                {/* Content */}
                <div
                  className={cn(
                    'p-3 rounded-lg border',
                    'bg-obsidian-700/30',
                    colors.line
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">
                        {event.title}
                      </p>
                      <p className="text-xs text-text-secondary mt-1">
                        {event.description}
                      </p>
                    </div>
                    {event.correlation !== undefined && (
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-xs font-medium',
                          event.correlation >= 0.85
                            ? 'bg-status-critical/20 text-status-critical'
                            : event.correlation >= 0.75
                              ? 'bg-status-high/20 text-status-high'
                              : 'bg-status-medium/20 text-status-medium'
                        )}
                      >
                        {Math.round(event.correlation * 100)}%
                      </span>
                    )}
                  </div>

                  {/* Timestamp */}
                  <div className="flex items-center gap-1 mt-2 text-xs text-text-muted">
                    <Clock className="w-3 h-3" />
                    <span>{formatDate(event.timestamp, 'MMM d, HH:mm')}</span>
                    <span className="mx-1">-</span>
                    <span>{formatRelativeTime(event.timestamp)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-obsidian-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xl font-bold text-status-critical">
              {healthCase.evidence.length}
            </p>
            <p className="text-xs text-text-muted">Anomalies</p>
          </div>
          <div>
            <p className="text-xl font-bold text-aurora-purple">
              {timelineEvents.filter((e) => e.type === 'correlation').length}
            </p>
            <p className="text-xs text-text-muted">Correlations</p>
          </div>
          <div>
            <p className="text-xl font-bold text-aurora-cyan">
              {timelineEvents.filter((e) => e.type === 'historical').length}
            </p>
            <p className="text-xs text-text-muted">Historical</p>
          </div>
        </div>
      </div>
    </div>
  );
};
