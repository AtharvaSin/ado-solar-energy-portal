/**
 * KanbanBoard Component
 *
 * Drag-and-drop Kanban board for managing ticket workflow.
 * Displays tickets organized by status columns with drag-drop functionality.
 */

import { FC, useState, useMemo, DragEvent } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TicketCard } from './TicketCard';
import type { Ticket, TicketStatus, Priority } from '@/lib/types';

export interface KanbanColumn {
  id: TicketStatus;
  title: string;
  color: string;
  bgColor: string;
}

export interface KanbanBoardProps {
  /** Array of tickets to display */
  tickets: Ticket[];
  /** Callback when a ticket is moved to a new status */
  onTicketMove: (ticketId: string, newStatus: TicketStatus) => void;
  /** Callback when a ticket is clicked */
  onTicketClick?: (ticket: Ticket) => void;
  /** Callback to assign a ticket */
  onTicketAssign?: (ticketId: string) => void;
  /** Whether to show forecast impact indicators */
  showForecastImpact?: boolean;
  /** Loading state */
  isLoading?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Kanban board columns configuration
 */
const COLUMNS: KanbanColumn[] = [
  {
    id: 'new',
    title: 'New',
    color: 'border-obsidian-500',
    bgColor: 'bg-obsidian-600/30',
  },
  {
    id: 'triaged',
    title: 'Triaged',
    color: 'border-aurora-cyan',
    bgColor: 'bg-aurora-cyan/10',
  },
  {
    id: 'scheduled',
    title: 'Scheduled',
    color: 'border-aurora-purple',
    bgColor: 'bg-aurora-purple/10',
  },
  {
    id: 'in_progress',
    title: 'In Progress',
    color: 'border-solar-500',
    bgColor: 'bg-solar-500/10',
  },
  {
    id: 'waiting_parts',
    title: 'Waiting Parts',
    color: 'border-status-medium',
    bgColor: 'bg-status-medium/10',
  },
  {
    id: 'resolved',
    title: 'Resolved',
    color: 'border-status-success',
    bgColor: 'bg-status-success/10',
  },
  {
    id: 'closed',
    title: 'Closed',
    color: 'border-text-muted',
    bgColor: 'bg-obsidian-700/30',
  },
];

interface KanbanColumnProps {
  column: KanbanColumn;
  tickets: Ticket[];
  onTicketMove: (ticketId: string, newStatus: TicketStatus) => void;
  onTicketClick?: (ticket: Ticket) => void;
  onTicketAssign?: (ticketId: string) => void;
  isDragOver: boolean;
  onDragOver: (e: DragEvent<HTMLDivElement>) => void;
  onDragLeave: () => void;
  onDrop: (e: DragEvent<HTMLDivElement>) => void;
}

const KanbanColumnComponent: FC<KanbanColumnProps> = ({
  column,
  tickets,
  onTicketMove,
  onTicketClick,
  onTicketAssign,
  isDragOver,
  onDragOver,
  onDragLeave,
  onDrop,
}) => {
  return (
    <div className="flex-shrink-0 w-72 flex flex-col">
      {/* Column Header */}
      <div
        className={cn(
          'rounded-t-lg p-3 border-t-2',
          column.bgColor,
          column.color
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-primary">{column.title}</span>
            <span className="text-sm text-text-muted bg-obsidian-700/50 px-2 py-0.5 rounded-full">
              {tickets.length}
            </span>
          </div>
          {column.id === 'new' && (
            <button className="p-1 rounded hover:bg-obsidian-700 transition-colors">
              <Plus className="w-4 h-4 text-text-muted" />
            </button>
          )}
        </div>
      </div>

      {/* Column Body - Drop Zone */}
      <div
        className={cn(
          'flex-1 bg-obsidian-800/50 rounded-b-lg p-2 min-h-96',
          'transition-all duration-200',
          isDragOver && 'bg-aurora-cyan/5 ring-2 ring-aurora-cyan/30 ring-inset'
        )}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <div className="space-y-2">
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onClick={() => onTicketClick?.(ticket)}
              onStatusChange={onTicketMove}
              onAssign={onTicketAssign}
            />
          ))}
          {tickets.length === 0 && (
            <div className="py-8 text-center text-text-muted text-sm">
              No tickets
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const KanbanBoard: FC<KanbanBoardProps> = ({
  tickets,
  onTicketMove,
  onTicketClick,
  onTicketAssign,
  showForecastImpact: _showForecastImpact = false,
  isLoading = false,
  className,
}) => {
  // Note: showForecastImpact will be used in future to display impact indicators on cards
  void _showForecastImpact;
  const [dragOverColumn, setDragOverColumn] = useState<TicketStatus | null>(null);

  /**
   * Group tickets by status
   */
  const ticketsByStatus = useMemo(() => {
    const grouped: Record<TicketStatus, Ticket[]> = {
      new: [],
      triaged: [],
      scheduled: [],
      in_progress: [],
      waiting_parts: [],
      resolved: [],
      closed: [],
    };

    tickets.forEach((ticket) => {
      if (grouped[ticket.status]) {
        grouped[ticket.status].push(ticket);
      }
    });

    // Sort tickets within each column by priority then due date
    const priorityOrder: Record<Priority, number> = {
      urgent: 0,
      high: 1,
      medium: 2,
      low: 3,
    };

    Object.keys(grouped).forEach((status) => {
      grouped[status as TicketStatus].sort((a, b) => {
        const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    });

    return grouped;
  }, [tickets]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>, columnId: TicketStatus): void => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(columnId);
  };

  const handleDragLeave = (): void => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, columnId: TicketStatus): void => {
    e.preventDefault();
    const ticketId = e.dataTransfer.getData('ticketId');
    if (ticketId) {
      onTicketMove(ticketId, columnId);
    }
    setDragOverColumn(null);
  };

  if (isLoading) {
    return (
      <div className={cn('flex gap-4 overflow-x-auto pb-4', className)}>
        {COLUMNS.map((column) => (
          <div key={column.id} className="flex-shrink-0 w-72">
            <div className="animate-pulse">
              <div className="h-12 rounded-t-lg bg-obsidian-700 mb-2" />
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-28 rounded-lg bg-obsidian-700" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('flex gap-4 overflow-x-auto pb-4', className)}>
      {COLUMNS.map((column) => (
        <KanbanColumnComponent
          key={column.id}
          column={column}
          tickets={ticketsByStatus[column.id]}
          onTicketMove={onTicketMove}
          onTicketClick={onTicketClick}
          onTicketAssign={onTicketAssign}
          isDragOver={dragOverColumn === column.id}
          onDragOver={(e) => handleDragOver(e, column.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, column.id)}
        />
      ))}
    </div>
  );
};
