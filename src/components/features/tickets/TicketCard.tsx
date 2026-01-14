/**
 * TicketCard Component
 *
 * A draggable card component for displaying ticket information on the Kanban board.
 * Shows ticket summary, priority, SLA status, and quick actions.
 */

import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Link2,
  AlertTriangle,
  User,
  MessageSquare,
  MoreVertical,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPriorityColors, getSlaStatusColors, type SlaStatus } from '@/lib/colors';
import type { Ticket, TicketStatus } from '@/lib/types';

export interface TicketCardProps {
  /** The ticket data to display */
  ticket: Ticket;
  /** Whether the card is currently being dragged */
  isDragging?: boolean;
  /** Callback when card is clicked */
  onClick?: () => void;
  /** Callback for quick status change */
  onStatusChange?: (ticketId: string, newStatus: TicketStatus) => void;
  /** Callback for quick assign */
  onAssign?: (ticketId: string) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Calculate SLA status and time remaining/overdue
 */
function calculateSlaStatus(dueDate: string): {
  status: SlaStatus;
  label: string;
  daysRemaining: number;
} {
  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: 'breached',
      label: `${Math.abs(diffDays)}d overdue`,
      daysRemaining: diffDays,
    };
  } else if (diffDays <= 2) {
    return {
      status: 'at_risk',
      label: diffDays === 0 ? 'Due today' : `${diffDays}d left`,
      daysRemaining: diffDays,
    };
  } else {
    return {
      status: 'on_track',
      label: `${diffDays}d left`,
      daysRemaining: diffDays,
    };
  }
}

export const TicketCard: FC<TicketCardProps> = ({
  ticket,
  isDragging = false,
  onClick,
  onStatusChange,
  onAssign,
  className,
}) => {
  const navigate = useNavigate();
  const [showActions, setShowActions] = useState(false);

  const priorityClasses = getPriorityColors(ticket.priority);
  const slaStatus = calculateSlaStatus(ticket.dueDate);
  const slaColors = getSlaStatusColors(slaStatus.status);

  const handleCardClick = (): void => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/module-d/tickets/${ticket.id}`);
    }
  };

  const handleQuickAction = (
    e: React.MouseEvent,
    action: 'view' | 'assign' | 'status'
  ): void => {
    e.stopPropagation();
    setShowActions(false);

    switch (action) {
      case 'view':
        navigate(`/module-d/tickets/${ticket.id}`);
        break;
      case 'assign':
        onAssign?.(ticket.id);
        break;
      case 'status': {
        // For demo, just cycle to next status
        const statusOrder: TicketStatus[] = [
          'new',
          'triaged',
          'scheduled',
          'in_progress',
          'waiting_parts',
          'resolved',
          'closed',
        ];
        const currentIndex = statusOrder.indexOf(ticket.status);
        const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
        onStatusChange?.(ticket.id, nextStatus);
        break;
      }
    }
  };

  return (
    <div
      className={cn(
        'bg-obsidian-800 rounded-lg border border-obsidian-700',
        'border-l-4',
        priorityClasses.border,
        'hover:border-obsidian-600 cursor-pointer transition-all duration-200',
        'group relative',
        isDragging && 'opacity-50 shadow-lg scale-105',
        className
      )}
      onClick={handleCardClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('ticketId', ticket.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      {/* Card Content */}
      <div className="p-3">
        {/* Header Row: Ticket ID + Priority Badge */}
        <div className="flex items-start justify-between mb-2">
          <span className="font-mono text-xs text-aurora-cyan">{ticket.id}</span>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'px-2 py-0.5 rounded text-xs font-medium border',
                priorityClasses.badge
              )}
            >
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
            </span>
            {/* Actions Menu Button */}
            <button
              className={cn(
                'p-1 rounded hover:bg-obsidian-700 transition-opacity',
                'opacity-0 group-hover:opacity-100'
              )}
              onClick={(e) => {
                e.stopPropagation();
                setShowActions(!showActions);
              }}
            >
              <MoreVertical className="w-4 h-4 text-text-muted" />
            </button>
          </div>
        </div>

        {/* Title */}
        <p className="text-sm text-text-primary font-medium mb-2 line-clamp-2">
          {ticket.title}
        </p>

        {/* Inverter + Component */}
        <div className="flex items-center gap-2 text-xs text-text-secondary mb-2">
          <span className="font-mono">{ticket.inverterId}</span>
          <span className="text-text-muted">|</span>
          <span className="capitalize">{ticket.component}</span>
        </div>

        {/* SLA Timer */}
        <div
          className={cn(
            'flex items-center gap-1.5 text-xs mb-2',
            slaColors.text
          )}
        >
          <Clock className="w-3.5 h-3.5" />
          <span className="font-medium">{slaStatus.label}</span>
          {slaStatus.status === 'breached' && (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
        </div>

        {/* Footer Row: Icons for linked case, comments, assignee */}
        <div className="flex items-center justify-between pt-2 border-t border-obsidian-700">
          <div className="flex items-center gap-2">
            {/* Linked Case Icon */}
            {ticket.linkedCaseId && (
              <div
                className="flex items-center gap-1 text-xs text-aurora-purple"
                title={`Linked to case ${ticket.linkedCaseId}`}
              >
                <Link2 className="w-3.5 h-3.5" />
              </div>
            )}
            {/* Comments Count */}
            {ticket.comments.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-text-muted">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{ticket.comments.length}</span>
              </div>
            )}
          </div>

          {/* Assignee */}
          <div className="flex items-center gap-1 text-xs text-text-muted">
            <User className="w-3.5 h-3.5" />
            <span className="max-w-20 truncate">
              {ticket.assignee || 'Unassigned'}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions Dropdown */}
      {showActions && (
        <div
          className={cn(
            'absolute right-2 top-8 z-10',
            'bg-obsidian-700 border border-obsidian-600 rounded-lg shadow-lg',
            'py-1 min-w-32'
          )}
        >
          <button
            className="w-full px-3 py-2 text-left text-sm text-text-primary hover:bg-obsidian-600 flex items-center gap-2"
            onClick={(e) => handleQuickAction(e, 'view')}
          >
            <ExternalLink className="w-4 h-4" />
            View Details
          </button>
          <button
            className="w-full px-3 py-2 text-left text-sm text-text-primary hover:bg-obsidian-600 flex items-center gap-2"
            onClick={(e) => handleQuickAction(e, 'assign')}
          >
            <User className="w-4 h-4" />
            Assign
          </button>
          <button
            className="w-full px-3 py-2 text-left text-sm text-text-primary hover:bg-obsidian-600 flex items-center gap-2"
            onClick={(e) => handleQuickAction(e, 'status')}
          >
            <Clock className="w-4 h-4" />
            Change Status
          </button>
        </div>
      )}
    </div>
  );
};
