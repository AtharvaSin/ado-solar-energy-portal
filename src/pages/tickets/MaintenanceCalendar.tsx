/**
 * Module D - Maintenance Calendar
 *
 * Calendar view for scheduling maintenance activities.
 * Shows scheduled tickets on dates with backlog list and forecast risk overlay.
 */

import { FC, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTickets, useUpdateTicket } from '@/hooks/useTickets';
import {
  MaintenanceCalendar as MaintenanceCalendarComponent,
  ForecastRiskWindow,
} from '@/components/features/tickets';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import type { Ticket, TicketStatus } from '@/lib/types';

// Generate mock forecast risk windows for demo
function generateMockForecastRisks(): ForecastRiskWindow[] {
  const now = new Date();
  const risks: ForecastRiskWindow[] = [];

  // Add a high risk window 2 days from now
  const highRiskStart = new Date(now);
  highRiskStart.setDate(highRiskStart.getDate() + 2);
  highRiskStart.setHours(14, 0, 0, 0);

  const highRiskEnd = new Date(highRiskStart);
  highRiskEnd.setHours(18, 0, 0, 0);

  risks.push({
    start: highRiskStart.toISOString(),
    end: highRiskEnd.toISOString(),
    severity: 'high',
    energyAtRiskMwh: 120,
  });

  // Add a medium risk window 4 days from now
  const mediumRiskStart = new Date(now);
  mediumRiskStart.setDate(mediumRiskStart.getDate() + 4);
  mediumRiskStart.setHours(10, 0, 0, 0);

  const mediumRiskEnd = new Date(mediumRiskStart);
  mediumRiskEnd.setHours(14, 0, 0, 0);

  risks.push({
    start: mediumRiskStart.toISOString(),
    end: mediumRiskEnd.toISOString(),
    severity: 'medium',
    energyAtRiskMwh: 85,
  });

  return risks;
}

export const MaintenanceCalendar: FC = () => {
  const navigate = useNavigate();
  const { data: tickets, isLoading, isError, error, refetch } = useTickets();
  const updateTicketMutation = useUpdateTicket();

  // Separate tickets into scheduled and backlog
  const { scheduledTickets, backlogTickets } = useMemo(() => {
    if (!tickets) {
      return { scheduledTickets: [], backlogTickets: [] };
    }

    const scheduled: Ticket[] = [];
    const backlog: Ticket[] = [];

    tickets.forEach((ticket) => {
      // Tickets with status 'scheduled' or later are shown on calendar
      // Tickets with 'new' or 'triaged' status are in backlog
      if (ticket.status === 'new' || ticket.status === 'triaged') {
        backlog.push(ticket);
      } else if (
        ticket.status === 'scheduled' ||
        ticket.status === 'in_progress' ||
        ticket.status === 'waiting_parts'
      ) {
        scheduled.push(ticket);
      }
      // Resolved and closed tickets are not shown
    });

    // Sort backlog by priority and due date
    const priorityOrder: Record<string, number> = {
      urgent: 0,
      high: 1,
      medium: 2,
      low: 3,
    };

    backlog.sort((a, b) => {
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    return { scheduledTickets: scheduled, backlogTickets: backlog };
  }, [tickets]);

  // Mock forecast risks
  const forecastRisks = useMemo(() => generateMockForecastRisks(), []);

  // Handle scheduling a ticket to a date
  const handleScheduleTicket = useCallback(
    (ticketId: string, date: Date) => {
      updateTicketMutation.mutate({
        id: ticketId,
        status: 'scheduled' as TicketStatus,
        dueDate: date.toISOString(),
      });
    },
    [updateTicketMutation]
  );

  // Handle ticket click
  const handleTicketClick = useCallback(
    (ticket: Ticket) => {
      navigate(`/module-d/tickets/${ticket.id}`);
    },
    [navigate]
  );

  if (isError) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <ErrorState
          title="Failed to load tickets"
          message={error?.message || 'An unexpected error occurred'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <Calendar className="w-7 h-7 text-aurora-purple" />
            Maintenance Calendar
          </h1>
          <p className="text-text-secondary mt-1">
            Schedule and plan maintenance activities
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Stats */}
          <div className="flex items-center gap-4 mr-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-text-muted">Scheduled:</span>
              <span className="font-medium text-text-primary">
                {scheduledTickets.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-text-muted">Backlog:</span>
              <span className="font-medium text-text-primary">
                {backlogTickets.length}
              </span>
            </div>
          </div>

          {/* Actions */}
          <button
            className="p-2 rounded-lg bg-obsidian-700 text-text-secondary hover:bg-obsidian-600 transition-colors"
            onClick={() => refetch()}
            title="Refresh"
          >
            <RefreshCw
              className={cn('w-4 h-4', isLoading && 'animate-spin')}
            />
          </button>
          <select
            className="px-3 py-2 rounded-lg bg-obsidian-700 border border-obsidian-600 text-text-primary cursor-pointer"
            defaultValue="week"
          >
            <option value="week">Week View</option>
            <option value="day">Day View</option>
            <option value="month">Month View</option>
          </select>
        </div>
      </div>

      {/* Calendar */}
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="flex gap-4 h-full">
            <div className="flex-1">
              <LoadingSkeleton variant="chart" />
            </div>
            <div className="w-64">
              <LoadingSkeleton variant="card" count={5} />
            </div>
          </div>
        ) : (
          <MaintenanceCalendarComponent
            scheduledTickets={scheduledTickets}
            backlogTickets={backlogTickets}
            forecastRisks={forecastRisks}
            onScheduleTicket={handleScheduleTicket}
            onTicketClick={handleTicketClick}
          />
        )}
      </div>

      {/* Update Mutation Status */}
      {updateTicketMutation.isPending && (
        <div className="fixed bottom-4 right-4 px-4 py-2 rounded-lg bg-obsidian-700 text-text-secondary text-sm flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Scheduling ticket...
        </div>
      )}
    </div>
  );
};
