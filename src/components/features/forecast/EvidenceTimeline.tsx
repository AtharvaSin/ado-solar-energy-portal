/**
 * EvidenceTimeline Component
 *
 * Vertical timeline showing forecast generation steps with expandable/collapsible
 * details. Each step shows processing status, timestamps, and relevant metadata.
 */

import { FC, useState } from 'react';
import {
  Cloud,
  Gauge,
  GitBranch,
  Brain,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';

/**
 * Status for each evidence step
 */
export type EvidenceStepStatus = 'pending' | 'in_progress' | 'completed' | 'warning' | 'error';

/**
 * Evidence step detail item
 */
export interface EvidenceStepDetail {
  label: string;
  value: string;
  highlight?: boolean;
}

/**
 * Evidence step data structure
 */
export interface EvidenceStep {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: EvidenceStepStatus;
  duration?: string;
  details: EvidenceStepDetail[];
  notes?: string[];
}

interface EvidenceTimelineProps {
  steps: EvidenceStep[];
  className?: string;
}

/**
 * Map step ID to appropriate icon component
 */
const getStepIcon = (stepId: string): typeof Cloud => {
  const iconMap: Record<string, typeof Cloud> = {
    'weather-ingestion': Cloud,
    'hub-height': Gauge,
    'power-conversion': GitBranch,
    'ai-correction': Brain,
    'final-forecast': CheckCircle,
  };
  return iconMap[stepId] || CheckCircle;
};

/**
 * Get status color and background classes
 */
const getStatusClasses = (status: EvidenceStepStatus): { icon: string; bg: string; border: string } => {
  const statusMap: Record<EvidenceStepStatus, { icon: string; bg: string; border: string }> = {
    pending: {
      icon: 'text-text-muted',
      bg: 'bg-obsidian-600/50',
      border: 'border-obsidian-600',
    },
    in_progress: {
      icon: 'text-aurora-cyan',
      bg: 'bg-aurora-cyan/20',
      border: 'border-aurora-cyan/40',
    },
    completed: {
      icon: 'text-status-success',
      bg: 'bg-status-success/20',
      border: 'border-status-success/40',
    },
    warning: {
      icon: 'text-status-medium',
      bg: 'bg-status-medium/20',
      border: 'border-status-medium/40',
    },
    error: {
      icon: 'text-status-critical',
      bg: 'bg-status-critical/20',
      border: 'border-status-critical/40',
    },
  };
  return statusMap[status];
};

/**
 * Individual timeline step component
 */
interface TimelineStepProps {
  step: EvidenceStep;
  isLast: boolean;
  defaultExpanded?: boolean;
}

const TimelineStep: FC<TimelineStepProps> = ({ step, isLast, defaultExpanded = false }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const Icon = getStepIcon(step.id);
  const statusClasses = getStatusClasses(step.status);

  return (
    <div className="flex gap-4">
      {/* Timeline connector and icon */}
      <div className="flex flex-col items-center">
        <div
          className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center border',
            statusClasses.bg,
            statusClasses.border
          )}
        >
          <Icon className={cn('w-5 h-5', statusClasses.icon)} />
        </div>
        {!isLast && (
          <div
            className={cn(
              'w-0.5 flex-1 min-h-[2rem] mt-2',
              step.status === 'completed' ? 'bg-status-success/40' : 'bg-obsidian-600'
            )}
          />
        )}
      </div>

      {/* Step content */}
      <div className={cn('flex-1', !isLast && 'pb-6')}>
        {/* Header - clickable to expand/collapse */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-left group"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className="font-medium text-text-primary group-hover:text-aurora-cyan transition-colors">
                {step.title}
              </span>
              {step.status === 'warning' && (
                <AlertTriangle className="w-4 h-4 text-status-medium" />
              )}
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-text-muted" />
              ) : (
                <ChevronRight className="w-4 h-4 text-text-muted" />
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDate(step.timestamp, 'HH:mm:ss')}</span>
              {step.duration && (
                <span className="text-text-muted">({step.duration})</span>
              )}
            </div>
          </div>
          <p className="text-sm text-text-secondary mt-1">{step.description}</p>
        </button>

        {/* Expandable details */}
        {isExpanded && (
          <div className="mt-4 space-y-3 animate-fade-in">
            {/* Detail items */}
            <div className="grid grid-cols-2 gap-3">
              {step.details.map((detail, index) => (
                <div
                  key={index}
                  className={cn(
                    'p-3 rounded-lg border',
                    detail.highlight
                      ? 'bg-aurora-cyan/10 border-aurora-cyan/30'
                      : 'bg-obsidian-700/50 border-obsidian-600'
                  )}
                >
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    {detail.label}
                  </p>
                  <p
                    className={cn(
                      'text-sm font-medium mt-1',
                      detail.highlight ? 'text-aurora-cyan' : 'text-text-primary'
                    )}
                  >
                    {detail.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Notes section */}
            {step.notes && step.notes.length > 0 && (
              <div className="p-3 rounded-lg bg-obsidian-700/30 border border-obsidian-600">
                <p className="text-xs text-text-muted uppercase tracking-wide mb-2">Notes</p>
                <ul className="space-y-1">
                  {step.notes.map((note, index) => (
                    <li key={index} className="text-sm text-text-secondary flex items-start gap-2">
                      <span className="text-aurora-purple mt-1">-</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * EvidenceTimeline - Vertical timeline displaying forecast generation steps
 */
export const EvidenceTimeline: FC<EvidenceTimelineProps> = ({ steps, className }) => {
  return (
    <div className={cn('space-y-2', className)}>
      {steps.map((step, index) => (
        <TimelineStep
          key={step.id}
          step={step}
          isLast={index === steps.length - 1}
          defaultExpanded={index === steps.length - 1} // Expand the last (final) step by default
        />
      ))}
    </div>
  );
};
