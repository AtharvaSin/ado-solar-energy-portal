/**
 * PredictionCard - Card component for inbox display
 *
 * Displays a health prediction with inverter info, severity badge,
 * confidence bar, failure window, and action buttons.
 */

import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  Eye,
  Ticket,
  BellOff,
  ChevronRight,
} from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import { getConfidenceColor, getSeverityColors } from '@/lib/colors';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { HealthCase } from '@/lib/types';

export interface PredictionCardProps {
  healthCase: HealthCase;
  inverterName: string;
  siteName: string;
  onAcknowledge: (caseId: string) => void;
  onSnooze: (caseId: string) => void;
  onCreateTicket: (caseId: string) => void;
  className?: string;
}

/**
 * Format component name for display
 */
const formatComponentName = (component: string): string => {
  return component.charAt(0).toUpperCase() + component.slice(1);
};

export const PredictionCard: FC<PredictionCardProps> = ({
  healthCase,
  inverterName,
  siteName,
  onAcknowledge,
  onSnooze,
  onCreateTicket,
  className,
}) => {
  const navigate = useNavigate();
  const severityColors = getSeverityColors(healthCase.severity);

  const handleReview = (): void => {
    navigate(`/module-c/case/${healthCase.id}`);
  };

  const failureWindowText = `${formatDate(healthCase.predictedFailureWindow.earliest, 'MMM d')} - ${formatDate(healthCase.predictedFailureWindow.latest, 'MMM d')}`;

  const topEvidence = healthCase.evidence.slice(0, 3);

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg p-4',
        'hover:border-obsidian-600 transition-all',
        'group',
        className
      )}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {/* Severity Icon */}
          <div
            className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
              severityColors.bg
            )}
          >
            <AlertCircle
              className={cn('w-5 h-5', severityColors.text)}
            />
          </div>

          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <span className="font-mono text-aurora-cyan font-medium">
                {inverterName}
              </span>
              <span className="text-text-muted">-</span>
              <span className="text-text-primary font-medium">
                {formatComponentName(healthCase.component)}
              </span>
              <StatusBadge severity={healthCase.severity} size="sm" />
              {healthCase.status === 'new' && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-aurora-purple/20 text-aurora-purple">
                  NEW
                </span>
              )}
            </div>

            <p className="text-sm text-text-secondary mt-1">{siteName}</p>

            {/* Confidence & Failure Window */}
            <div className="flex items-center gap-4 mt-3">
              {/* Confidence Bar */}
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-text-muted" />
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-obsidian-700 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        getConfidenceColor(healthCase.confidence)
                      )}
                      style={{ width: `${healthCase.confidence}%` }}
                    />
                  </div>
                  <span className="text-sm text-text-primary font-medium">
                    {healthCase.confidence}%
                  </span>
                </div>
              </div>

              {/* Failure Window */}
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Clock className="w-4 h-4" />
                <span>Failure window: {failureWindowText}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigate Button */}
        <button
          type="button"
          onClick={handleReview}
          className={cn(
            'p-2 rounded-lg transition-colors',
            'text-text-muted hover:text-text-primary hover:bg-obsidian-700',
            'opacity-0 group-hover:opacity-100'
          )}
          aria-label="View case details"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Evidence Signals */}
      <div className="mt-4 pt-4 border-t border-obsidian-700">
        <p className="text-xs text-text-muted mb-2 uppercase tracking-wider">
          Top Evidence Signals
        </p>
        <div className="flex flex-wrap gap-2">
          {topEvidence.map((evidence, index) => (
            <div
              key={index}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm',
                'bg-obsidian-700/50 border border-obsidian-600',
                'flex items-center gap-2'
              )}
            >
              <span className="text-text-secondary">{evidence.signal}</span>
              <span
                className={cn(
                  'text-xs font-medium',
                  evidence.correlation >= 0.85
                    ? 'text-status-critical'
                    : evidence.correlation >= 0.75
                      ? 'text-status-high'
                      : 'text-status-medium'
                )}
              >
                {Math.round(evidence.correlation * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 mt-4">
        <button
          type="button"
          onClick={handleReview}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
            'bg-aurora-cyan text-obsidian-900',
            'hover:bg-aurora-cyan/90 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-800'
          )}
        >
          <Eye className="w-4 h-4" />
          Review
        </button>

        <button
          type="button"
          onClick={() => onCreateTicket(healthCase.id)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
            'bg-obsidian-700 text-text-primary',
            'hover:bg-obsidian-600 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-800'
          )}
        >
          <Ticket className="w-4 h-4" />
          Create Ticket
        </button>

        {healthCase.status !== 'acknowledged' && (
          <button
            type="button"
            onClick={() => onAcknowledge(healthCase.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
              'bg-obsidian-700 text-text-secondary',
              'hover:bg-obsidian-600 hover:text-text-primary transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-800'
            )}
          >
            <CheckCircle2 className="w-4 h-4" />
            Acknowledge
          </button>
        )}

        <button
          type="button"
          onClick={() => onSnooze(healthCase.id)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
            'bg-obsidian-700 text-text-secondary',
            'hover:bg-obsidian-600 hover:text-text-primary transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-800'
          )}
        >
          <BellOff className="w-4 h-4" />
          Snooze
        </button>

        {/* Time since created */}
        <span className="ml-auto text-xs text-text-muted">
          Detected {formatRelativeTime(healthCase.createdAt)}
        </span>
      </div>
    </div>
  );
};
