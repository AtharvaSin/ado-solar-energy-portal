/**
 * TicketTimeline Component
 *
 * Displays an audit log timeline of all actions taken on a ticket.
 * Shows status changes, assignments, comments, and other events.
 */

import { FC } from 'react';
import {
  Clock,
  User,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Calendar,
  Play,
  Pause,
  RotateCcw,
  FileText,
  Link2,
} from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import type { TicketStatus, Comment } from '@/lib/types';

export interface TimelineEvent {
  id: string;
  type:
    | 'created'
    | 'status_change'
    | 'assigned'
    | 'comment'
    | 'linked'
    | 'priority_change';
  timestamp: string;
  user: string;
  details: {
    previousStatus?: TicketStatus;
    newStatus?: TicketStatus;
    assignee?: string;
    comment?: string;
    linkedCaseId?: string;
    previousPriority?: string;
    newPriority?: string;
  };
}

export interface TicketTimelineProps {
  /** Array of timeline events */
  events: TimelineEvent[];
  /** Loading state */
  isLoading?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Get icon and color for timeline event type
 */
function getEventIcon(type: TimelineEvent['type'], details: TimelineEvent['details']): {
  icon: React.ReactNode;
  color: string;
  bgColor: string;
} {
  switch (type) {
    case 'created':
      return {
        icon: <FileText className="w-4 h-4" />,
        color: 'text-aurora-cyan',
        bgColor: 'bg-aurora-cyan/20',
      };
    case 'status_change': {
      const statusIcon = getStatusChangeIcon(details.newStatus);
      return statusIcon;
    }
    case 'assigned':
      return {
        icon: <User className="w-4 h-4" />,
        color: 'text-aurora-purple',
        bgColor: 'bg-aurora-purple/20',
      };
    case 'comment':
      return {
        icon: <MessageSquare className="w-4 h-4" />,
        color: 'text-solar-400',
        bgColor: 'bg-solar-500/20',
      };
    case 'linked':
      return {
        icon: <Link2 className="w-4 h-4" />,
        color: 'text-aurora-purple',
        bgColor: 'bg-aurora-purple/20',
      };
    case 'priority_change':
      return {
        icon: <AlertCircle className="w-4 h-4" />,
        color: 'text-status-high',
        bgColor: 'bg-status-high/20',
      };
    default:
      return {
        icon: <Clock className="w-4 h-4" />,
        color: 'text-text-muted',
        bgColor: 'bg-obsidian-700',
      };
  }
}

/**
 * Get specific icon for status changes
 */
function getStatusChangeIcon(status?: TicketStatus): {
  icon: React.ReactNode;
  color: string;
  bgColor: string;
} {
  switch (status) {
    case 'triaged':
      return {
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'text-aurora-cyan',
        bgColor: 'bg-aurora-cyan/20',
      };
    case 'scheduled':
      return {
        icon: <Calendar className="w-4 h-4" />,
        color: 'text-aurora-purple',
        bgColor: 'bg-aurora-purple/20',
      };
    case 'in_progress':
      return {
        icon: <Play className="w-4 h-4" />,
        color: 'text-solar-400',
        bgColor: 'bg-solar-500/20',
      };
    case 'waiting_parts':
      return {
        icon: <Pause className="w-4 h-4" />,
        color: 'text-status-medium',
        bgColor: 'bg-status-medium/20',
      };
    case 'resolved':
      return {
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'text-status-success',
        bgColor: 'bg-status-success/20',
      };
    case 'closed':
      return {
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'text-text-muted',
        bgColor: 'bg-obsidian-600',
      };
    default:
      return {
        icon: <RotateCcw className="w-4 h-4" />,
        color: 'text-text-secondary',
        bgColor: 'bg-obsidian-700',
      };
  }
}

/**
 * Format status label
 */
function formatStatus(status: TicketStatus): string {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Generate event description
 */
function getEventDescription(event: TimelineEvent): string {
  switch (event.type) {
    case 'created':
      return 'created this ticket';
    case 'status_change':
      if (event.details.previousStatus && event.details.newStatus) {
        return `changed status from ${formatStatus(event.details.previousStatus)} to ${formatStatus(event.details.newStatus)}`;
      }
      return `set status to ${formatStatus(event.details.newStatus || 'new')}`;
    case 'assigned':
      if (event.details.assignee) {
        return `assigned ticket to ${event.details.assignee}`;
      }
      return 'unassigned ticket';
    case 'comment':
      return 'added a comment';
    case 'linked':
      return `linked to health case ${event.details.linkedCaseId}`;
    case 'priority_change':
      return `changed priority from ${event.details.previousPriority} to ${event.details.newPriority}`;
    default:
      return 'updated ticket';
  }
}

export const TicketTimeline: FC<TicketTimelineProps> = ({
  events,
  isLoading = false,
  className,
}) => {
  if (isLoading) {
    return (
      <div className={cn('space-y-4', className)}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-obsidian-700" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 bg-obsidian-700 rounded" />
              <div className="h-3 w-24 bg-obsidian-700 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className={cn('text-center py-8', className)}>
        <Clock className="w-8 h-8 text-text-muted mx-auto mb-2" />
        <p className="text-text-secondary">No activity recorded yet</p>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* Timeline line */}
      <div className="absolute left-4 top-0 bottom-0 w-px bg-obsidian-700" />

      {/* Timeline events */}
      <div className="space-y-6">
        {events.map((event) => {
          const { icon, color, bgColor } = getEventIcon(event.type, event.details);

          return (
            <div key={event.id} className="relative flex gap-4">
              {/* Icon */}
              <div
                className={cn(
                  'relative z-10 w-8 h-8 rounded-full flex items-center justify-center',
                  bgColor
                )}
              >
                <span className={color}>{icon}</span>
              </div>

              {/* Content */}
              <div className="flex-1 pt-0.5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-text-primary">{event.user}</span>
                  <span className="text-text-secondary text-sm">
                    {getEventDescription(event)}
                  </span>
                </div>

                {/* Comment content if applicable */}
                {event.type === 'comment' && event.details.comment && (
                  <div className="mt-2 p-3 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
                    <p className="text-sm text-text-primary">{event.details.comment}</p>
                  </div>
                )}

                {/* Timestamp */}
                <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
                  <Clock className="w-3 h-3" />
                  <span title={formatDate(event.timestamp, 'PPpp')}>
                    {formatRelativeTime(event.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Helper function to generate timeline events from ticket data
 */
export function generateTimelineFromTicket(
  ticket: {
    id: string;
    createdAt: string;
    updatedAt: string;
    status: TicketStatus;
    assignee: string | null;
    linkedCaseId: string | null;
    comments: Comment[];
  }
): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  // Created event
  events.push({
    id: `${ticket.id}-created`,
    type: 'created',
    timestamp: ticket.createdAt,
    user: 'System',
    details: {},
  });

  // Linked case event if applicable
  if (ticket.linkedCaseId) {
    events.push({
      id: `${ticket.id}-linked`,
      type: 'linked',
      timestamp: ticket.createdAt,
      user: 'System',
      details: { linkedCaseId: ticket.linkedCaseId },
    });
  }

  // Assigned event if applicable
  if (ticket.assignee) {
    events.push({
      id: `${ticket.id}-assigned`,
      type: 'assigned',
      timestamp: ticket.createdAt,
      user: 'System',
      details: { assignee: ticket.assignee },
    });
  }

  // Comment events
  ticket.comments.forEach((comment, _index) => {
    void _index;
    events.push({
      id: comment.id,
      type: 'comment',
      timestamp: comment.timestamp,
      user: comment.author,
      details: { comment: comment.content },
    });
  });

  // Status change event (simulated based on current status)
  if (ticket.status !== 'new') {
    events.push({
      id: `${ticket.id}-status`,
      type: 'status_change',
      timestamp: ticket.updatedAt,
      user: ticket.assignee || 'System',
      details: {
        previousStatus: 'new',
        newStatus: ticket.status,
      },
    });
  }

  // Sort by timestamp descending (newest first)
  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return events;
}
