/**
 * Module D - Ticket Analytics Page
 *
 * KPI tiles and trend charts for ticket metrics.
 * Shows performance metrics, trends, and top recurring components.
 */

import { FC, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Minus,
  RefreshCw,
} from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';
import { useTickets } from '@/hooks/useTickets';
import { KPICard, TrendDirection } from '@/components/ui/KPICard';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import type { Ticket, TicketStatus, Priority, Component } from '@/lib/types';

/**
 * Calculate analytics data from tickets
 */
function calculateAnalytics(tickets: Ticket[]): {
  openTickets: number;
  openTicketsLastWeek: number;
  resolvedThisWeek: number;
  resolvedLastWeek: number;
  avgResolutionDays: number;
  avgResolutionLastWeek: number;
  slaBreaches: number;
  slaBreachesLastWeek: number;
  createdThisWeek: number;
  createdLastWeek: number;
  ticketsByStatus: Record<TicketStatus, number>;
  ticketsByPriority: Record<Priority, number>;
  ticketsByComponent: Record<Component, number>;
  openTicketsTrend: number[];
  agingDistribution: { label: string; count: number }[];
} {
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const openStatuses: TicketStatus[] = [
    'new',
    'triaged',
    'scheduled',
    'in_progress',
    'waiting_parts',
  ];

  // Open tickets count
  const openTickets = tickets.filter((t) => openStatuses.includes(t.status)).length;

  // Simulated last week open count (for demo, just slightly different)
  const openTicketsLastWeek = Math.max(0, openTickets + Math.floor(Math.random() * 5 - 2));

  // Resolved this week
  const resolvedThisWeek = tickets.filter(
    (t) =>
      t.status === 'resolved' &&
      new Date(t.updatedAt) >= oneWeekAgo
  ).length;

  // Resolved last week (simulated)
  const resolvedLastWeek = Math.max(1, resolvedThisWeek + Math.floor(Math.random() * 4 - 2));

  // Average resolution time (for closed tickets)
  const closedTickets = tickets.filter((t) => t.status === 'closed');
  let totalResolutionHours = 0;
  closedTickets.forEach((t) => {
    const created = new Date(t.createdAt).getTime();
    const updated = new Date(t.updatedAt).getTime();
    totalResolutionHours += (updated - created) / (1000 * 60 * 60);
  });
  const avgResolutionDays = closedTickets.length > 0
    ? totalResolutionHours / closedTickets.length / 24
    : 0;
  const avgResolutionLastWeek = avgResolutionDays * (0.9 + Math.random() * 0.2);

  // SLA breaches
  const slaBreaches = tickets.filter((t) => t.slaBreach).length;
  const slaBreachesLastWeek = Math.max(0, slaBreaches + Math.floor(Math.random() * 3 - 1));

  // Created this week
  const createdThisWeek = tickets.filter(
    (t) => new Date(t.createdAt) >= oneWeekAgo
  ).length;
  const createdLastWeek = Math.max(1, createdThisWeek + Math.floor(Math.random() * 3 - 1));

  // Group by status
  const ticketsByStatus: Record<TicketStatus, number> = {
    new: 0,
    triaged: 0,
    scheduled: 0,
    in_progress: 0,
    waiting_parts: 0,
    resolved: 0,
    closed: 0,
  };
  tickets.forEach((t) => {
    ticketsByStatus[t.status]++;
  });

  // Group by priority
  const ticketsByPriority: Record<Priority, number> = {
    urgent: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  tickets.forEach((t) => {
    ticketsByPriority[t.priority]++;
  });

  // Group by component
  const ticketsByComponent: Record<Component, number> = {
    inverter: 0,
    mppt: 0,
    dc_combiner: 0,
    string: 0,
    module: 0,
    tracker: 0,
    transformer: 0,
    junction_box: 0,
    wiring: 0,
    surge_protection: 0,
    monitoring: 0,
  };
  tickets.forEach((t) => {
    ticketsByComponent[t.component]++;
  });

  // Open tickets trend (last 7 days, simulated)
  const openTicketsTrend: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const baseValue = openTickets + Math.floor(Math.random() * 4 - 2);
    openTicketsTrend.push(Math.max(0, baseValue + (i - 3)));
  }

  // Aging distribution
  const agingDistribution: { label: string; count: number }[] = [];
  const openTicketsList = tickets.filter((t) => openStatuses.includes(t.status));

  const lessThan3Days = openTicketsList.filter((t) => {
    const age = (now.getTime() - new Date(t.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return age < 3;
  }).length;

  const days3To7 = openTicketsList.filter((t) => {
    const age = (now.getTime() - new Date(t.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return age >= 3 && age < 7;
  }).length;

  const days7To14 = openTicketsList.filter((t) => {
    const age = (now.getTime() - new Date(t.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return age >= 7 && age < 14;
  }).length;

  const moreThan14Days = openTicketsList.filter((t) => {
    const age = (now.getTime() - new Date(t.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return age >= 14;
  }).length;

  agingDistribution.push(
    { label: '<3 days', count: lessThan3Days },
    { label: '3-7 days', count: days3To7 },
    { label: '7-14 days', count: days7To14 },
    { label: '>14 days', count: moreThan14Days }
  );

  return {
    openTickets,
    openTicketsLastWeek,
    resolvedThisWeek,
    resolvedLastWeek,
    avgResolutionDays,
    avgResolutionLastWeek,
    slaBreaches,
    slaBreachesLastWeek,
    createdThisWeek,
    createdLastWeek,
    ticketsByStatus,
    ticketsByPriority,
    ticketsByComponent,
    openTicketsTrend,
    agingDistribution,
  };
}

/**
 * Get trend direction based on current vs previous value
 */
function getTrend(current: number, previous: number, invertedBetter = false): TrendDirection {
  const diff = current - previous;
  const threshold = Math.abs(previous) * 0.05;

  if (Math.abs(diff) <= threshold) return 'flat';

  // For metrics where decrease is better (like resolution time, SLA breaches)
  if (invertedBetter) {
    return diff < 0 ? 'up' : 'down';
  }

  return diff > 0 ? 'up' : 'down';
}

/**
 * Calculate percentage change
 */
function getChangePercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

export const TicketAnalytics: FC = () => {
  const { data: tickets, isLoading, isError, error, refetch } = useTickets();

  const analytics = useMemo(() => {
    if (!tickets) return null;
    return calculateAnalytics(tickets);
  }, [tickets]);

  if (isError) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <ErrorState
          title="Failed to load analytics"
          message={error?.message || 'An unexpected error occurred'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (isLoading || !analytics) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-obsidian-700 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <LoadingSkeleton key={i} variant="card" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <LoadingSkeleton variant="chart" />
          <LoadingSkeleton variant="chart" />
        </div>
        <LoadingSkeleton variant="table" count={5} />
      </div>
    );
  }

  // Prepare component data sorted by count
  const componentData = Object.entries(analytics.ticketsByComponent)
    .map(([component, count]) => ({
      component: component as Component,
      count,
      avgResolution: Math.round(analytics.avgResolutionDays * (0.8 + Math.random() * 0.4) * 10) / 10,
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable' as 'up' | 'down' | 'stable',
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const maxAgingCount = Math.max(...analytics.agingDistribution.map((d) => d.count), 1);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-aurora-cyan" />
            Ticket Analytics
          </h1>
          <p className="text-text-secondary mt-1">
            Performance metrics and trends for maintenance operations
          </p>
        </div>
        <button
          className="p-2 rounded-lg bg-obsidian-700 text-text-secondary hover:bg-obsidian-600 transition-colors"
          onClick={() => refetch()}
          title="Refresh"
        >
          <RefreshCw className={cn('w-4 h-4', isLoading && 'animate-spin')} />
        </button>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-4 gap-4">
        {/* Open Tickets */}
        <KPICard
          title="Open Tickets"
          value={analytics.openTickets}
          trend={getTrend(analytics.openTickets, analytics.openTicketsLastWeek, true)}
          trendValue={getChangePercent(analytics.openTickets, analytics.openTicketsLastWeek)}
          sparklineData={analytics.openTicketsTrend}
        />

        {/* Avg Resolution Time */}
        <KPICard
          title="Avg Resolution Time"
          value={analytics.avgResolutionDays.toFixed(1)}
          unit="days"
          trend={getTrend(analytics.avgResolutionDays, analytics.avgResolutionLastWeek, true)}
          trendValue={getChangePercent(analytics.avgResolutionDays, analytics.avgResolutionLastWeek)}
        />

        {/* SLA Breach Rate */}
        <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-secondary font-medium">SLA Breaches</span>
            {analytics.slaBreaches !== analytics.slaBreachesLastWeek && (
              <span
                className={cn(
                  'text-xs font-medium',
                  analytics.slaBreaches < analytics.slaBreachesLastWeek
                    ? 'text-status-success'
                    : 'text-status-critical'
                )}
              >
                {analytics.slaBreaches < analytics.slaBreachesLastWeek ? '' : '+'}
                {analytics.slaBreaches - analytics.slaBreachesLastWeek}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-primary">{analytics.slaBreaches}</span>
            <span className="text-sm text-text-muted">this week</span>
          </div>
          {analytics.slaBreaches > 0 && (
            <div className="mt-2 flex items-center gap-1 text-status-critical text-xs">
              <AlertTriangle className="w-3 h-3" />
              <span>Requires attention</span>
            </div>
          )}
        </div>

        {/* Tickets Created */}
        <KPICard
          title="Created This Week"
          value={analytics.createdThisWeek}
          trend={getTrend(analytics.createdThisWeek, analytics.createdLastWeek)}
          trendValue={getChangePercent(analytics.createdThisWeek, analytics.createdLastWeek)}
          baseline={analytics.createdLastWeek}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Open Tickets Trend */}
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            Open Tickets Trend (7 days)
          </h3>
          <div className="h-48 flex items-end gap-2">
            {analytics.openTicketsTrend.map((value, index) => {
              const maxValue = Math.max(...analytics.openTicketsTrend, 1);
              const height = (value / maxValue) * 100;
              const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col justify-end h-40">
                    <div
                      className="w-full bg-aurora-cyan/70 rounded-t transition-all hover:bg-aurora-cyan"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="text-xs text-text-muted">{dayLabels[index]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aging Distribution */}
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            Aging Distribution
          </h3>
          <div className="h-48 flex items-end gap-4">
            {analytics.agingDistribution.map((item, index) => {
              const height = (item.count / maxAgingCount) * 100;
              const colors = [
                'bg-status-success',
                'bg-aurora-cyan',
                'bg-status-medium',
                'bg-status-critical',
              ];

              return (
                <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-sm font-medium text-text-primary">{item.count}</span>
                  <div className="w-full flex flex-col justify-end h-32">
                    <div
                      className={cn('w-full rounded-t transition-all', colors[index])}
                      style={{ height: `${Math.max(height, 5)}%` }}
                    />
                  </div>
                  <span className="text-xs text-text-muted text-center">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Tickets by Priority
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {(['urgent', 'high', 'medium', 'low'] as Priority[]).map((priority) => {
            const count = analytics.ticketsByPriority[priority];
            const total = Object.values(analytics.ticketsByPriority).reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? (count / total) * 100 : 0;

            const colors: Record<Priority, { bg: string; text: string; bar: string }> = {
              urgent: { bg: 'bg-status-critical/10', text: 'text-status-critical', bar: 'bg-status-critical' },
              high: { bg: 'bg-status-high/10', text: 'text-status-high', bar: 'bg-status-high' },
              medium: { bg: 'bg-status-medium/10', text: 'text-status-medium', bar: 'bg-status-medium' },
              low: { bg: 'bg-aurora-cyan/10', text: 'text-aurora-cyan', bar: 'bg-aurora-cyan' },
            };

            return (
              <div
                key={priority}
                className={cn('p-4 rounded-lg border', colors[priority].bg, 'border-obsidian-600')}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={cn('text-sm font-medium capitalize', colors[priority].text)}>
                    {priority}
                  </span>
                  <span className="text-lg font-bold text-text-primary">{count}</span>
                </div>
                <div className="h-2 bg-obsidian-700 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full', colors[priority].bar)}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-xs text-text-muted mt-1 block">
                  {formatNumber(percentage, 0)}% of total
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Recurring Components */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Top Recurring Components
        </h3>
        <table className="w-full">
          <thead>
            <tr className="border-b border-obsidian-700">
              <th className="text-left p-3 text-text-secondary text-sm font-medium">Component</th>
              <th className="text-left p-3 text-text-secondary text-sm font-medium">Tickets (30d)</th>
              <th className="text-left p-3 text-text-secondary text-sm font-medium">Avg Resolution</th>
              <th className="text-left p-3 text-text-secondary text-sm font-medium">Trend</th>
            </tr>
          </thead>
          <tbody>
            {componentData.map((row) => (
              <tr key={row.component} className="border-b border-obsidian-700 hover:bg-obsidian-700/30">
                <td className="p-3">
                  <span className="text-text-primary capitalize font-medium">{row.component}</span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-text-primary font-medium">{row.count}</span>
                    <div className="flex-1 max-w-24 h-2 bg-obsidian-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-aurora-cyan rounded-full"
                        style={{
                          width: `${(row.count / Math.max(...componentData.map((c) => c.count), 1)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </td>
                <td className="p-3 text-text-secondary">{row.avgResolution} days</td>
                <td className="p-3">
                  {row.trend === 'up' && (
                    <div className="flex items-center gap-1 text-status-critical">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-xs">Increasing</span>
                    </div>
                  )}
                  {row.trend === 'down' && (
                    <div className="flex items-center gap-1 text-status-success">
                      <TrendingDown className="w-4 h-4" />
                      <span className="text-xs">Decreasing</span>
                    </div>
                  )}
                  {row.trend === 'stable' && (
                    <div className="flex items-center gap-1 text-text-muted">
                      <Minus className="w-4 h-4" />
                      <span className="text-xs">Stable</span>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
