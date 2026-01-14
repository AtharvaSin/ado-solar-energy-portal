/**
 * MaintenanceCalendar Component
 *
 * Week view calendar for scheduling maintenance activities.
 * Shows scheduled tickets on dates with backlog list and forecast risk overlay.
 */

import { FC, useState, useMemo, DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Clock,
  Zap,
  GripVertical,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import type { Ticket, Priority } from '@/lib/types';

export interface ForecastRiskWindow {
  start: string;
  end: string;
  severity: 'high' | 'medium';
  energyAtRiskMwh: number;
}

export interface MaintenanceCalendarProps {
  /** Scheduled tickets to display on calendar */
  scheduledTickets: Ticket[];
  /** Backlog tickets (not yet scheduled) */
  backlogTickets: Ticket[];
  /** Forecast risk windows to highlight */
  forecastRisks?: ForecastRiskWindow[];
  /** Callback when a ticket is scheduled to a date */
  onScheduleTicket?: (ticketId: string, date: Date) => void;
  /** Callback when ticket is clicked */
  onTicketClick?: (ticket: Ticket) => void;
  /** Loading state */
  isLoading?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Get priority color classes
 */
function getPriorityColor(priority: Priority): string {
  switch (priority) {
    case 'urgent':
      return 'border-l-status-critical bg-status-critical/10';
    case 'high':
      return 'border-l-status-high bg-status-high/10';
    case 'medium':
      return 'border-l-status-medium bg-status-medium/10';
    case 'low':
      return 'border-l-aurora-cyan bg-aurora-cyan/10';
  }
}

/**
 * Get week dates starting from a given date
 */
function getWeekDates(startDate: Date): Date[] {
  const dates: Date[] = [];
  const start = new Date(startDate);
  // Adjust to Monday
  const day = start.getDay();
  const diff = start.getDate() - day + (day === 0 ? -6 : 1);
  start.setDate(diff);

  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date);
  }

  return dates;
}

/**
 * Check if a date falls within a risk window
 */
function isDateInRiskWindow(
  date: Date,
  hour: number,
  risks: ForecastRiskWindow[]
): ForecastRiskWindow | null {
  const checkTime = new Date(date);
  checkTime.setHours(hour, 0, 0, 0);

  for (const risk of risks) {
    const riskStart = new Date(risk.start);
    const riskEnd = new Date(risk.end);
    if (checkTime >= riskStart && checkTime <= riskEnd) {
      return risk;
    }
  }

  return null;
}

const HOURS = Array.from({ length: 10 }, (_, i) => i + 8); // 8 AM to 5 PM
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface CalendarEventProps {
  ticket: Ticket;
  onClick?: () => void;
}

const CalendarEvent: FC<CalendarEventProps> = ({ ticket, onClick }) => {
  return (
    <div
      className={cn(
        'absolute inset-x-1 rounded p-1.5 cursor-pointer',
        'border-l-2 transition-colors hover:opacity-80',
        getPriorityColor(ticket.priority)
      )}
      style={{ height: '48px', top: '2px' }}
      onClick={onClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('ticketId', ticket.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      <p className="text-xs text-text-primary truncate font-medium">
        {ticket.title.substring(0, 25)}...
      </p>
      <p className="text-xs text-text-muted truncate mt-0.5">
        {ticket.inverterId}
      </p>
    </div>
  );
};

interface BacklogItemProps {
  ticket: Ticket;
  onClick?: () => void;
}

const BacklogItem: FC<BacklogItemProps> = ({ ticket, onClick }) => {
  return (
    <div
      className={cn(
        'p-3 rounded-lg border-l-2 cursor-move transition-colors',
        'bg-obsidian-700/50 hover:bg-obsidian-700',
        getPriorityColor(ticket.priority)
      )}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('ticketId', ticket.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <GripVertical className="w-4 h-4 text-text-muted flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary truncate">{ticket.title}</p>
          <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
            <span className="font-mono">{ticket.inverterId}</span>
            <span>|</span>
            <span className="capitalize">{ticket.component}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MaintenanceCalendar: FC<MaintenanceCalendarProps> = ({
  scheduledTickets,
  backlogTickets,
  forecastRisks = [],
  onScheduleTicket,
  onTicketClick,
  isLoading = false,
  className,
}) => {
  const navigate = useNavigate();
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [dragOverCell, setDragOverCell] = useState<string | null>(null);

  const weekDates = useMemo(() => getWeekDates(currentWeekStart), [currentWeekStart]);

  const handlePrevWeek = (): void => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    setCurrentWeekStart(newStart);
  };

  const handleNextWeek = (): void => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    setCurrentWeekStart(newStart);
  };

  const handleDragOver = (e: DragEvent, cellId: string): void => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCell(cellId);
  };

  const handleDrop = (e: DragEvent, date: Date, hour: number): void => {
    e.preventDefault();
    const ticketId = e.dataTransfer.getData('ticketId');
    if (ticketId) {
      const scheduleDate = new Date(date);
      scheduleDate.setHours(hour, 0, 0, 0);
      onScheduleTicket?.(ticketId, scheduleDate);
    }
    setDragOverCell(null);
  };

  /**
   * Get tickets for a specific day
   */
  const getTicketsForDay = (date: Date): Ticket[] => {
    return scheduledTickets.filter((ticket) => {
      const ticketDate = new Date(ticket.dueDate);
      return (
        ticketDate.getFullYear() === date.getFullYear() &&
        ticketDate.getMonth() === date.getMonth() &&
        ticketDate.getDate() === date.getDate()
      );
    });
  };

  const handleTicketClick = (ticket: Ticket): void => {
    if (onTicketClick) {
      onTicketClick(ticket);
    } else {
      navigate(`/module-d/tickets/${ticket.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className={cn('flex gap-4 h-full animate-pulse', className)}>
        <div className="flex-1 bg-obsidian-800 rounded-lg" />
        <div className="w-64 bg-obsidian-800 rounded-lg" />
      </div>
    );
  }

  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];
  const monthYear = formatDate(weekStart, 'MMMM yyyy');

  return (
    <div className={cn('flex gap-4 h-full', className)}>
      {/* Calendar Grid */}
      <div className="flex-1 bg-obsidian-800 rounded-lg border border-obsidian-700 overflow-hidden flex flex-col">
        {/* Header with navigation */}
        <div className="flex items-center justify-between p-4 border-b border-obsidian-700">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                className="p-2 rounded-lg bg-obsidian-700 hover:bg-obsidian-600 transition-colors"
                onClick={handlePrevWeek}
              >
                <ChevronLeft className="w-4 h-4 text-text-secondary" />
              </button>
              <button
                className="p-2 rounded-lg bg-obsidian-700 hover:bg-obsidian-600 transition-colors"
                onClick={handleNextWeek}
              >
                <ChevronRight className="w-4 h-4 text-text-secondary" />
              </button>
            </div>
            <span className="text-text-primary font-medium">{monthYear}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span>{formatDate(weekStart, 'MMM d')}</span>
            <span>-</span>
            <span>{formatDate(weekEnd, 'MMM d')}</span>
          </div>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-8 border-b border-obsidian-700">
          <div className="p-3 text-center text-text-muted text-sm">Time</div>
          {weekDates.map((date, i) => {
            const isToday =
              date.toDateString() === new Date().toDateString();
            return (
              <div
                key={i}
                className={cn(
                  'p-3 text-center border-l border-obsidian-700',
                  isToday && 'bg-aurora-cyan/10'
                )}
              >
                <p className="text-text-secondary text-sm">{DAY_NAMES[i]}</p>
                <p
                  className={cn(
                    'font-semibold',
                    isToday ? 'text-aurora-cyan' : 'text-text-primary'
                  )}
                >
                  {date.getDate()}
                </p>
              </div>
            );
          })}
        </div>

        {/* Time Grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-8">
            {/* Time Column */}
            <div className="border-r border-obsidian-700">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="h-14 border-b border-obsidian-700 flex items-center justify-center"
                >
                  <span className="text-xs text-text-muted">{hour}:00</span>
                </div>
              ))}
            </div>

            {/* Day Columns */}
            {weekDates.map((date, dayIndex) => {
              const dayTickets = getTicketsForDay(date);

              return (
                <div
                  key={dayIndex}
                  className="border-l border-obsidian-700 relative"
                >
                  {HOURS.map((hour) => {
                    const cellId = `${dayIndex}-${hour}`;
                    const risk = isDateInRiskWindow(date, hour, forecastRisks);
                    const isOver = dragOverCell === cellId;

                    return (
                      <div
                        key={hour}
                        className={cn(
                          'h-14 border-b border-obsidian-700 relative',
                          risk?.severity === 'high' && 'bg-status-critical/5',
                          risk?.severity === 'medium' && 'bg-status-medium/5',
                          isOver && 'bg-aurora-cyan/10 ring-1 ring-aurora-cyan/30 ring-inset'
                        )}
                        onDragOver={(e) => handleDragOver(e, cellId)}
                        onDragLeave={() => setDragOverCell(null)}
                        onDrop={(e) => handleDrop(e, date, hour)}
                      >
                        {/* Risk indicator */}
                        {risk && (
                          <div
                            className={cn(
                              'absolute top-1 right-1',
                              risk.severity === 'high'
                                ? 'text-status-critical'
                                : 'text-status-medium'
                            )}
                          >
                            <AlertTriangle className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Render tickets for this day */}
                  {dayTickets.slice(0, 3).map((ticket, idx) => (
                    <div
                      key={ticket.id}
                      style={{
                        position: 'absolute',
                        top: `${56 * (idx + 1)}px`,
                        left: '4px',
                        right: '4px',
                      }}
                    >
                      <CalendarEvent
                        ticket={ticket}
                        onClick={() => handleTicketClick(ticket)}
                      />
                    </div>
                  ))}
                  {dayTickets.length > 3 && (
                    <div
                      className="absolute bottom-2 left-2 text-xs text-text-muted"
                    >
                      +{dayTickets.length - 3} more
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Backlog Sidebar */}
      <div className="w-72 bg-obsidian-800 rounded-lg border border-obsidian-700 flex flex-col">
        <div className="p-4 border-b border-obsidian-700">
          <h3 className="font-semibold text-text-primary flex items-center gap-2">
            <Clock className="w-4 h-4 text-aurora-cyan" />
            Backlog
          </h3>
          <p className="text-xs text-text-muted mt-1">
            Drag tickets to schedule
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {backlogTickets.length === 0 ? (
            <div className="text-center py-8 text-text-muted text-sm">
              No tickets in backlog
            </div>
          ) : (
            backlogTickets.map((ticket) => (
              <BacklogItem
                key={ticket.id}
                ticket={ticket}
                onClick={() => handleTicketClick(ticket)}
              />
            ))
          )}
        </div>

        {/* Forecast Risk Summary */}
        {forecastRisks.length > 0 && (
          <div className="p-4 border-t border-obsidian-700">
            <div className="p-3 rounded-lg bg-status-high/10 border border-status-high/20">
              <div className="flex items-center gap-2 text-status-high text-sm font-medium">
                <Zap className="w-4 h-4" />
                Forecast Risk Windows
              </div>
              <div className="mt-2 space-y-1">
                {forecastRisks.slice(0, 2).map((risk, idx) => (
                  <div key={idx} className="text-xs text-text-secondary">
                    <span>
                      {formatDate(risk.start, 'EEE HH:mm')} -{' '}
                      {formatDate(risk.end, 'HH:mm')}
                    </span>
                    <span
                      className={cn(
                        'ml-2',
                        risk.severity === 'high'
                          ? 'text-status-critical'
                          : 'text-status-medium'
                      )}
                    >
                      -{risk.energyAtRiskMwh} MWh
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
