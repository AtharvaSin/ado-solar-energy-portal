/**
 * Module D - Ticket Board (Kanban)
 *
 * Fully functional Kanban board for ticket lifecycle management.
 * Features drag-and-drop, filters, and real-time status updates.
 */

import { FC, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Kanban, Plus, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import { useTickets, useUpdateTicket } from '@/hooks/useTickets';
import { KanbanBoard, TicketFilters } from '@/components/features/tickets';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import type { Ticket, TicketStatus, Priority, Component } from '@/lib/types';

// Mock sites data - in a real app, this would come from useSites hook
const MOCK_SITES = [
  { id: 'site-001', name: 'Al Dhafra Wind Farm' },
  { id: 'site-002', name: 'Dumat Al Jandal Wind Farm' },
  { id: 'site-003', name: 'Ras Al Khaimah Wind Park' },
  { id: 'site-004', name: 'Kuwait Al Shagaya Wind Farm' },
  { id: 'site-005', name: 'Sur Wind Energy Project' },
];

// Mock assignees - in a real app, this would come from API
const MOCK_ASSIGNEES = [
  'Ahmad Khalil',
  'Fatima Al Nasser',
  'Mohammed Ali',
  'Sarah Johnson',
  'Ravi Kumar',
  'Omar Hassan',
  'Priya Patel',
  'John Smith',
];

/**
 * Filter tickets based on selected filters
 */
function filterTickets(
  tickets: Ticket[],
  filters: {
    site: string | null;
    component: Component | null;
    assignee: string | null;
    priority: Priority | null;
    dueDate: 'overdue' | 'today' | 'week' | 'month' | null;
  }
): Ticket[] {
  let filtered = [...tickets];

  if (filters.site) {
    filtered = filtered.filter((t) => t.siteId === filters.site);
  }

  if (filters.component) {
    filtered = filtered.filter((t) => t.component === filters.component);
  }

  if (filters.assignee) {
    filtered = filtered.filter((t) => t.assignee === filters.assignee);
  }

  if (filters.priority) {
    filtered = filtered.filter((t) => t.priority === filters.priority);
  }

  if (filters.dueDate) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    filtered = filtered.filter((t) => {
      const dueDate = new Date(t.dueDate);

      switch (filters.dueDate) {
        case 'overdue':
          return dueDate < today;
        case 'today':
          return dueDate.toDateString() === today.toDateString();
        case 'week': {
          const weekFromNow = new Date(today);
          weekFromNow.setDate(weekFromNow.getDate() + 7);
          return dueDate >= today && dueDate <= weekFromNow;
        }
        case 'month': {
          const monthFromNow = new Date(today);
          monthFromNow.setMonth(monthFromNow.getMonth() + 1);
          return dueDate >= today && dueDate <= monthFromNow;
        }
        default:
          return true;
      }
    });
  }

  return filtered;
}

export const TicketBoard: FC = () => {
  const navigate = useNavigate();
  const { data: tickets, isLoading, isError, error, refetch } = useTickets();
  const updateTicketMutation = useUpdateTicket();

  // Filter state
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null);
  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<Priority | null>(null);
  const [selectedDueDateRange, setSelectedDueDateRange] = useState<
    'overdue' | 'today' | 'week' | 'month' | null
  >(null);
  const [showForecastImpact, setShowForecastImpact] = useState(false);

  // Filtered tickets
  const filteredTickets = useMemo(() => {
    if (!tickets) return [];
    return filterTickets(tickets, {
      site: selectedSite,
      component: selectedComponent,
      assignee: selectedAssignee,
      priority: selectedPriority,
      dueDate: selectedDueDateRange,
    });
  }, [
    tickets,
    selectedSite,
    selectedComponent,
    selectedAssignee,
    selectedPriority,
    selectedDueDateRange,
  ]);

  // Handle ticket status change (drag-drop or menu action)
  const handleTicketMove = useCallback(
    (ticketId: string, newStatus: TicketStatus) => {
      updateTicketMutation.mutate({
        id: ticketId,
        status: newStatus,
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

  // Handle assign action
  const handleTicketAssign = useCallback(
    (ticketId: string) => {
      // For demo, assign to first available assignee
      // In real app, this would open an assignment modal
      const ticket = tickets?.find((t) => t.id === ticketId);
      if (ticket && !ticket.assignee) {
        updateTicketMutation.mutate({
          id: ticketId,
          assignee: MOCK_ASSIGNEES[0],
        });
      }
    },
    [tickets, updateTicketMutation]
  );

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setSelectedSite(null);
    setSelectedComponent(null);
    setSelectedAssignee(null);
    setSelectedPriority(null);
    setSelectedDueDateRange(null);
  }, []);

  // Summary stats
  const stats = useMemo(() => {
    if (!tickets) {
      return { total: 0, open: 0, urgent: 0, breached: 0 };
    }
    const openStatuses: TicketStatus[] = [
      'new',
      'triaged',
      'scheduled',
      'in_progress',
      'waiting_parts',
    ];
    return {
      total: tickets.length,
      open: tickets.filter((t) => openStatuses.includes(t.status)).length,
      urgent: tickets.filter((t) => t.priority === 'urgent').length,
      breached: tickets.filter((t) => t.slaBreach).length,
    };
  }, [tickets]);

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
            <Kanban className="w-7 h-7 text-aurora-cyan" />
            Ticket Board
          </h1>
          <p className="text-text-secondary mt-1">
            Manage maintenance tickets across lifecycle stages
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Stats Summary */}
          <div className="flex items-center gap-4 mr-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-text-muted">Open:</span>
              <span className="font-medium text-text-primary">{stats.open}</span>
            </div>
            {stats.urgent > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-text-muted">Urgent:</span>
                <span className="font-medium text-status-critical">{stats.urgent}</span>
              </div>
            )}
            {stats.breached > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-text-muted">SLA Breach:</span>
                <span className="font-medium text-status-critical">{stats.breached}</span>
              </div>
            )}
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
          <button
            className="px-4 py-2 rounded-lg bg-solar-500 text-white hover:bg-solar-600 transition-colors flex items-center gap-2"
            onClick={() => navigate(`${ROUTES.TICKETS}/new`)}
          >
            <Plus className="w-4 h-4" />
            New Ticket
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mb-6">
        <TicketFilters
          sites={MOCK_SITES}
          assignees={MOCK_ASSIGNEES}
          selectedSite={selectedSite}
          selectedComponent={selectedComponent}
          selectedAssignee={selectedAssignee}
          selectedPriority={selectedPriority}
          selectedDueDateRange={selectedDueDateRange}
          showForecastImpact={showForecastImpact}
          onSiteChange={setSelectedSite}
          onComponentChange={setSelectedComponent}
          onAssigneeChange={setSelectedAssignee}
          onPriorityChange={setSelectedPriority}
          onDueDateChange={setSelectedDueDateRange}
          onForecastImpactToggle={setShowForecastImpact}
          onClearAll={handleClearFilters}
        />
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex-shrink-0 w-72">
                <LoadingSkeleton variant="card" count={3} />
              </div>
            ))}
          </div>
        ) : (
          <KanbanBoard
            tickets={filteredTickets}
            onTicketMove={handleTicketMove}
            onTicketClick={handleTicketClick}
            onTicketAssign={handleTicketAssign}
            showForecastImpact={showForecastImpact}
          />
        )}
      </div>

      {/* Update Mutation Status */}
      {updateTicketMutation.isPending && (
        <div className="fixed bottom-4 right-4 px-4 py-2 rounded-lg bg-obsidian-700 text-text-secondary text-sm flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Updating ticket...
        </div>
      )}
    </div>
  );
};
