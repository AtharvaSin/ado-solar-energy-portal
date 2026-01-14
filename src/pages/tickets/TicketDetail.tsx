/**
 * Module D - Ticket Detail Page
 *
 * Detailed ticket view with tabs for summary, evidence, work plan, timeline, and comments.
 * Includes right rail with forecast impact, generation context, and related tickets.
 */

import { FC, useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Ticket as TicketIcon,
  ArrowLeft,
  User,
  Clock,
  Link2,
  ChevronDown,
  Download,
  RefreshCw,
  Zap,
  AlertTriangle,
  Activity,
  HeartPulse,
  TrendingUp,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import { useTicket, useTickets, useUpdateTicket } from '@/hooks/useTickets';
import { TicketTabs } from '@/components/features/tickets';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import type { TicketStatus, Priority } from '@/lib/types';

// Status options for dropdown
const STATUS_OPTIONS: Array<{ value: TicketStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'triaged', label: 'Triaged' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'waiting_parts', label: 'Waiting Parts' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

// Mock assignees for dropdown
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
 * Get priority severity for StatusBadge
 */
function getPrioritySeverity(priority: Priority): 'critical' | 'high' | 'medium' | 'low' {
  switch (priority) {
    case 'urgent':
      return 'critical';
    case 'high':
      return 'high';
    case 'medium':
      return 'medium';
    case 'low':
      return 'low';
  }
}

/**
 * Get status color class
 */
function getStatusColor(status: TicketStatus): string {
  switch (status) {
    case 'new':
      return 'bg-obsidian-600 text-text-secondary';
    case 'triaged':
      return 'bg-aurora-cyan/20 text-aurora-cyan';
    case 'scheduled':
      return 'bg-aurora-purple/20 text-aurora-purple';
    case 'in_progress':
      return 'bg-solar-500/20 text-solar-400';
    case 'waiting_parts':
      return 'bg-status-medium/20 text-status-medium';
    case 'resolved':
      return 'bg-status-success/20 text-status-success';
    case 'closed':
      return 'bg-obsidian-600 text-text-muted';
  }
}

/**
 * Calculate SLA status
 */
function calculateSlaStatus(dueDate: string, status: TicketStatus): {
  status: 'on_track' | 'at_risk' | 'breached';
  daysRemaining: number;
} {
  // Resolved/closed tickets don't have SLA risk
  if (status === 'resolved' || status === 'closed') {
    return { status: 'on_track', daysRemaining: 0 };
  }

  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { status: 'breached', daysRemaining: diffDays };
  } else if (diffDays <= 2) {
    return { status: 'at_risk', daysRemaining: diffDays };
  } else {
    return { status: 'on_track', daysRemaining: diffDays };
  }
}

export const TicketDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: ticket,
    isLoading,
    isError,
    error,
    refetch,
  } = useTicket(id || '');
  const { data: allTickets } = useTickets();
  const updateTicketMutation = useUpdateTicket();

  // Dropdown states
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);

  // Handle view evidence (navigate to health case)
  const handleViewEvidence = useCallback(() => {
    if (ticket?.linkedCaseId) {
      navigate(`/module-c/case/${ticket.linkedCaseId}`);
    }
  }, [ticket, navigate]);

  // Handle view forecast impact
  const handleViewForecastImpact = useCallback(() => {
    if (ticket) {
      navigate(`/module-b?site=${ticket.siteId}&inverter=${ticket.inverterId}`);
    }
  }, [ticket, navigate]);

  // Get related tickets (same inverter or component)
  const relatedTickets = useMemo(() => {
    if (!ticket || !allTickets) return [];
    return allTickets
      .filter(
        (t) =>
          t.id !== ticket.id &&
          (t.inverterId === ticket.inverterId || t.component === ticket.component) &&
          t.status !== 'closed'
      )
      .slice(0, 3);
  }, [ticket, allTickets]);

  // Handle status change
  const handleStatusChange = useCallback(
    (newStatus: TicketStatus) => {
      if (!ticket) return;
      updateTicketMutation.mutate({
        id: ticket.id,
        status: newStatus,
      });
      setShowStatusDropdown(false);
    },
    [ticket, updateTicketMutation]
  );

  // Handle assignee change
  const handleAssigneeChange = useCallback(
    (assignee: string | null) => {
      if (!ticket) return;
      updateTicketMutation.mutate({
        id: ticket.id,
        assignee: assignee,
      });
      setShowAssigneeDropdown(false);
    },
    [ticket, updateTicketMutation]
  );

  // Handle add comment
  const handleAddComment = useCallback(
    (_content: string) => {
      // In a real app, this would call an API to add the comment
      // For demo, we acknowledge the content parameter is intentionally unused
      if (!ticket) return;
      // The comment would be added via mutation
    },
    [ticket]
  );

  // Handle export
  const handleExport = useCallback(() => {
    // For demo, just log
    // In a real app, this would generate a PDF or export
  }, []);

  if (isError) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <ErrorState
          title="Failed to load ticket"
          message={error?.message || 'An unexpected error occurred'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (isLoading || !ticket) {
    return (
      <div className="p-6 space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-obsidian-700 rounded animate-pulse" />
            <div className="h-4 w-96 bg-obsidian-700 rounded animate-pulse" />
          </div>
          <div className="flex gap-3">
            <div className="h-10 w-24 bg-obsidian-700 rounded animate-pulse" />
            <div className="h-10 w-32 bg-obsidian-700 rounded animate-pulse" />
          </div>
        </div>
        {/* Content Skeleton */}
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <LoadingSkeleton variant="card" count={2} />
          </div>
          <div>
            <LoadingSkeleton variant="card" count={3} />
          </div>
        </div>
      </div>
    );
  }

  const slaStatus = calculateSlaStatus(ticket.dueDate, ticket.status);
  const statusLabel = ticket.status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          {/* Back button */}
          <button
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors mb-2"
            onClick={() => navigate(ROUTES.TICKETS)}
            aria-label="Go back to ticket board"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Board</span>
          </button>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
              <TicketIcon className="w-6 h-6 text-aurora-cyan" />
              {ticket.id}
            </h1>

            {/* Status Badge with Dropdown */}
            <div className="relative">
              <button
                className={cn(
                  'px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1',
                  getStatusColor(ticket.status)
                )}
                onClick={() => setShowStatusDropdown(!showStatusDropdown)}
              >
                {statusLabel}
                <ChevronDown className="w-3 h-3" />
              </button>
              {showStatusDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowStatusDropdown(false)}
                  />
                  <div className="absolute top-full left-0 mt-1 z-20 bg-obsidian-700 border border-obsidian-600 rounded-lg shadow-lg py-1 min-w-40">
                    {STATUS_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        className={cn(
                          'w-full px-3 py-2 text-left text-sm hover:bg-obsidian-600',
                          ticket.status === option.value && 'text-aurora-cyan'
                        )}
                        onClick={() => handleStatusChange(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Priority Badge */}
            <StatusBadge
              severity={getPrioritySeverity(ticket.priority)}
              label={ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
              size="md"
            />
          </div>

          <p className="text-text-secondary mt-1">{ticket.title}</p>
        </div>

        <div className="flex gap-3">
          <button
            className="px-4 py-2 rounded-lg bg-obsidian-700 text-text-secondary hover:bg-obsidian-600 transition-colors flex items-center gap-2"
            onClick={handleExport}
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-solar-500 text-white hover:bg-solar-600 transition-colors flex items-center gap-2"
            onClick={() => refetch()}
          >
            <RefreshCw
              className={cn('w-4 h-4', isLoading && 'animate-spin')}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left: Tabs */}
        <div className="col-span-2">
          <TicketTabs
            ticket={ticket}
            onAddComment={handleAddComment}
          />
        </div>

        {/* Right Rail */}
        <div className="space-y-4">
          {/* Details Card */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
            <h4 className="text-sm font-medium text-text-secondary mb-4">Details</h4>
            <div className="space-y-4">
              {/* Assignee */}
              <div className="relative">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-text-muted" />
                  <span className="text-text-secondary">Assignee:</span>
                </div>
                <button
                  className="mt-1 w-full flex items-center justify-between p-2 rounded-lg bg-obsidian-700/50 hover:bg-obsidian-700 transition-colors"
                  onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)}
                >
                  <span className="text-sm text-text-primary">
                    {ticket.assignee || 'Unassigned'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-text-muted" />
                </button>
                {showAssigneeDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowAssigneeDropdown(false)}
                    />
                    <div className="absolute top-full left-0 right-0 mt-1 z-20 bg-obsidian-700 border border-obsidian-600 rounded-lg shadow-lg py-1 max-h-48 overflow-y-auto">
                      <button
                        className={cn(
                          'w-full px-3 py-2 text-left text-sm hover:bg-obsidian-600',
                          !ticket.assignee && 'text-aurora-cyan'
                        )}
                        onClick={() => handleAssigneeChange(null)}
                      >
                        Unassigned
                      </button>
                      {MOCK_ASSIGNEES.map((assignee) => (
                        <button
                          key={assignee}
                          className={cn(
                            'w-full px-3 py-2 text-left text-sm hover:bg-obsidian-600',
                            ticket.assignee === assignee && 'text-aurora-cyan'
                          )}
                          onClick={() => handleAssigneeChange(assignee)}
                        >
                          {assignee}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Due Date */}
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-text-muted" />
                  <span className="text-text-secondary">Due:</span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span
                    className={cn(
                      'text-sm font-medium',
                      slaStatus.status === 'breached' && 'text-status-critical',
                      slaStatus.status === 'at_risk' && 'text-status-high',
                      slaStatus.status === 'on_track' && 'text-text-primary'
                    )}
                  >
                    {formatDate(ticket.dueDate, 'PPP')}
                  </span>
                  {slaStatus.status !== 'on_track' && (
                    <span
                      className={cn(
                        'text-xs px-2 py-0.5 rounded',
                        slaStatus.status === 'breached' &&
                          'bg-status-critical/10 text-status-critical',
                        slaStatus.status === 'at_risk' &&
                          'bg-status-high/10 text-status-high'
                      )}
                    >
                      {slaStatus.daysRemaining < 0
                        ? `${Math.abs(slaStatus.daysRemaining)}d overdue`
                        : `${slaStatus.daysRemaining}d left`}
                    </span>
                  )}
                </div>
              </div>

              {/* Linked Case */}
              {ticket.linkedCaseId && (
                <div>
                  <div className="flex items-center gap-2 text-sm">
                    <Link2 className="w-4 h-4 text-text-muted" />
                    <span className="text-text-secondary">Linked Case:</span>
                  </div>
                  <button
                    className="mt-1 flex items-center gap-2 text-sm text-aurora-purple hover:underline"
                    onClick={handleViewEvidence}
                    aria-label={`View evidence for case ${ticket.linkedCaseId}`}
                  >
                    <HeartPulse className="w-4 h-4" />
                    {ticket.linkedCaseId}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Forecast Impact Card */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
            <h4 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-aurora-cyan" />
              Forecast Impact
            </h4>
            <div className="p-3 rounded-lg bg-status-high/10 border border-status-high/20">
              <p className="text-sm text-status-high font-medium">
                -{Math.round(Math.random() * 150 + 50)} MWh if delayed
              </p>
              <p className="text-xs text-text-secondary mt-1">
                Based on 48h forecast for {ticket.inverterId}
              </p>
            </div>
            <div className="mt-3 text-xs text-text-muted">
              Current output: {Math.round(Math.random() * 2 + 2)}MW
            </div>
            <button
              onClick={handleViewForecastImpact}
              className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-obsidian-700 text-text-secondary hover:bg-obsidian-600 hover:text-text-primary transition-colors text-sm"
              aria-label="View full forecast impact analysis"
            >
              <TrendingUp className="w-4 h-4" />
              View Full Impact
            </button>
          </div>

          {/* Generation Context */}
          <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
            <h4 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-aurora-cyan" />
              Inverter Status
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Status</span>
                <span className="text-status-success">Running</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Current Output</span>
                <span className="text-text-primary">3.2 MW</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Irradiance</span>
                <span className="text-text-primary">850 W/m2</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Availability</span>
                <span className="text-text-primary">98.5%</span>
              </div>
            </div>
          </div>

          {/* Related Tickets */}
          {relatedTickets.length > 0 && (
            <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
              <h4 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-status-medium" />
                Related Tickets
              </h4>
              <div className="space-y-2">
                {relatedTickets.map((relTicket) => (
                  <button
                    key={relTicket.id}
                    className="w-full p-2 rounded-lg bg-obsidian-700/50 hover:bg-obsidian-700 transition-colors text-left"
                    onClick={() => navigate(`/module-d/tickets/${relTicket.id}`)}
                    aria-label={`View ticket ${relTicket.id}: ${relTicket.title}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-aurora-cyan">
                        {relTicket.id}
                      </span>
                      <StatusBadge
                        severity={getPrioritySeverity(relTicket.priority)}
                        size="sm"
                      />
                    </div>
                    <p className="text-xs text-text-primary mt-1 truncate">
                      {relTicket.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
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
