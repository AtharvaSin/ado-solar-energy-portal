/**
 * Ticket Type Definitions
 *
 * This module contains TypeScript interfaces for maintenance tickets,
 * including work orders, priority levels, and workflow status tracking.
 */

import type { Component, Evidence } from './health';

/**
 * Priority level of a maintenance ticket.
 * - 'urgent': Immediate attention required
 * - 'high': Should be addressed within 24-48 hours
 * - 'medium': Should be addressed within 1 week
 * - 'low': Can be scheduled for next maintenance window
 */
export type Priority = 'urgent' | 'high' | 'medium' | 'low';

/**
 * Status of a ticket in the maintenance workflow.
 * - 'new': Newly created, not yet triaged
 * - 'triaged': Reviewed and prioritized
 * - 'scheduled': Maintenance visit scheduled
 * - 'in_progress': Work actively being performed
 * - 'waiting_parts': Paused pending parts/materials
 * - 'resolved': Work completed, pending verification
 * - 'closed': Ticket fully closed
 */
export type TicketStatus =
  | 'new'
  | 'triaged'
  | 'scheduled'
  | 'in_progress'
  | 'waiting_parts'
  | 'resolved'
  | 'closed';

/**
 * Represents a comment on a ticket.
 */
export interface Comment {
  /**
   * Unique identifier for the comment
   */
  id: string;

  /**
   * Username or ID of the comment author
   */
  author: string;

  /**
   * Content of the comment
   */
  content: string;

  /**
   * ISO 8601 timestamp when the comment was created
   */
  timestamp: string;
}

/**
 * Represents a maintenance ticket (work order).
 * Can be created manually or converted from a health case.
 */
export interface Ticket {
  /**
   * Unique identifier for the ticket
   */
  id: string;

  /**
   * Brief title describing the issue
   */
  title: string;

  /**
   * Detailed description of the issue and required work
   */
  description: string;

  /**
   * Reference to the inverter ID (primary monitored asset)
   */
  inverterId: string;

  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Affected component
   */
  component: Component;

  /**
   * Priority level of the ticket
   */
  priority: Priority;

  /**
   * Current status in the maintenance workflow
   */
  status: TicketStatus;

  /**
   * Username or ID of the assigned technician/engineer
   */
  assignee: string | null;

  /**
   * ISO 8601 date when the ticket is due
   */
  dueDate: string;

  /**
   * Whether the SLA has been breached
   */
  slaBreach: boolean;

  /**
   * Reference to the originating health case ID (if converted)
   */
  linkedCaseId: string | null;

  /**
   * ISO 8601 timestamp when the ticket was created
   */
  createdAt: string;

  /**
   * ISO 8601 timestamp when the ticket was last updated
   */
  updatedAt: string;

  /**
   * Array of evidence items (inherited from health case or manually added)
   */
  evidence: Evidence[];

  /**
   * Array of comments on the ticket
   */
  comments: Comment[];
}

/**
 * Summary statistics for tickets
 */
export interface TicketSummary {
  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Total number of open tickets
   */
  totalOpen: number;

  /**
   * Number of urgent priority tickets
   */
  urgentCount: number;

  /**
   * Number of high priority tickets
   */
  highCount: number;

  /**
   * Number of tickets with SLA breach
   */
  slaBreachCount: number;

  /**
   * Number of tickets waiting for parts
   */
  waitingPartsCount: number;

  /**
   * Average time to resolution in hours
   */
  avgResolutionHours: number;
}

/**
 * Ticket action log entry for audit trail
 */
export interface TicketAction {
  /**
   * Unique identifier for the action
   */
  id: string;

  /**
   * Reference to the ticket ID
   */
  ticketId: string;

  /**
   * Type of action performed
   */
  action:
    | 'created'
    | 'triaged'
    | 'assigned'
    | 'scheduled'
    | 'started'
    | 'paused'
    | 'resolved'
    | 'closed'
    | 'reopened'
    | 'commented';

  /**
   * User who performed the action
   */
  performedBy: string;

  /**
   * Previous status before the action (if status change)
   */
  previousStatus: TicketStatus | null;

  /**
   * New status after the action (if status change)
   */
  newStatus: TicketStatus | null;

  /**
   * Optional notes about the action
   */
  notes: string | null;

  /**
   * ISO 8601 timestamp of the action
   */
  timestamp: string;
}

/**
 * Ticket filter options for querying
 */
export interface TicketFilter {
  /**
   * Filter by site ID
   */
  siteId?: string;

  /**
   * Filter by inverter ID
   */
  inverterId?: string;

  /**
   * Filter by component type
   */
  component?: Component;

  /**
   * Filter by priority levels
   */
  priority?: Priority[];

  /**
   * Filter by status values
   */
  status?: TicketStatus[];

  /**
   * Filter by assignee
   */
  assignee?: string;

  /**
   * Filter by SLA breach status
   */
  slaBreach?: boolean;

  /**
   * Filter by linked case ID presence
   */
  hasLinkedCase?: boolean;
}

/**
 * Ticket creation payload
 */
export interface CreateTicketPayload {
  /**
   * Brief title describing the issue
   */
  title: string;

  /**
   * Detailed description of the issue
   */
  description: string;

  /**
   * Reference to the inverter ID (primary monitored asset)
   */
  inverterId: string;

  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Affected component
   */
  component: Component;

  /**
   * Priority level
   */
  priority: Priority;

  /**
   * Optional assignee
   */
  assignee?: string;

  /**
   * Due date (ISO 8601)
   */
  dueDate: string;

  /**
   * Optional linked health case ID
   */
  linkedCaseId?: string;

  /**
   * Optional evidence items
   */
  evidence?: Evidence[];
}
