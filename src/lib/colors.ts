/**
 * Color Mapping Utilities
 *
 * Centralized utilities for mapping severity, priority, confidence,
 * and status values to consistent color classes across the application.
 */

import type { Severity, Priority, TicketStatus } from './types';

/**
 * Color class set for badges and indicators
 */
export interface ColorClasses {
  /** Background color class */
  bg: string;
  /** Text color class */
  text: string;
  /** Border color class */
  border: string;
  /** Dot/indicator color class */
  dot: string;
}

/**
 * Get color classes for severity levels
 * @param severity - Severity level (critical, high, medium, low)
 * @returns ColorClasses object with Tailwind classes
 */
export function getSeverityColors(severity: Severity | null | undefined): ColorClasses {
  switch (severity) {
    case 'critical':
      return {
        bg: 'bg-status-critical/10',
        text: 'text-status-critical',
        border: 'border-status-critical/30',
        dot: 'bg-status-critical',
      };
    case 'high':
      return {
        bg: 'bg-status-high/10',
        text: 'text-status-high',
        border: 'border-status-high/30',
        dot: 'bg-status-high',
      };
    case 'medium':
      return {
        bg: 'bg-status-medium/10',
        text: 'text-status-medium',
        border: 'border-status-medium/30',
        dot: 'bg-status-medium',
      };
    case 'low':
      return {
        bg: 'bg-aurora-cyan/10',
        text: 'text-aurora-cyan',
        border: 'border-aurora-cyan/30',
        dot: 'bg-aurora-cyan',
      };
    default:
      return {
        bg: 'bg-status-success/10',
        text: 'text-status-success',
        border: 'border-status-success/30',
        dot: 'bg-status-success',
      };
  }
}

/**
 * Get hex color for severity (for SVG/charts)
 * @param severity - Severity level
 * @returns Hex color string
 */
export function getSeverityHexColor(severity: Severity | null | undefined): string {
  switch (severity) {
    case 'critical':
      return '#EF4444';
    case 'high':
      return '#EC4899';
    case 'medium':
      return '#F59E0B';
    case 'low':
      return '#00D4FF';
    default:
      return '#22C55E';
  }
}

/**
 * Priority color result for ticket cards
 */
export interface PriorityColors {
  /** Badge classes (bg, text, border) */
  badge: string;
  /** Left border accent class */
  border: string;
}

/**
 * Get color classes for priority levels
 * @param priority - Priority level (urgent, high, medium, low)
 * @returns PriorityColors object with badge and border classes
 */
export function getPriorityColors(priority: Priority): PriorityColors {
  switch (priority) {
    case 'urgent':
      return {
        badge: 'bg-status-critical/10 text-status-critical border-status-critical/20',
        border: 'border-l-status-critical',
      };
    case 'high':
      return {
        badge: 'bg-status-high/10 text-status-high border-status-high/20',
        border: 'border-l-status-high',
      };
    case 'medium':
      return {
        badge: 'bg-status-medium/10 text-status-medium border-status-medium/20',
        border: 'border-l-status-medium',
      };
    case 'low':
      return {
        badge: 'bg-aurora-cyan/10 text-aurora-cyan border-aurora-cyan/20',
        border: 'border-l-aurora-cyan',
      };
  }
}

/**
 * Get confidence bar color class based on percentage
 * Higher confidence = higher severity (more certain of failure)
 * @param confidence - Confidence percentage (0-100)
 * @returns Tailwind background color class
 */
export function getConfidenceColor(confidence: number): string {
  if (confidence >= 90) return 'bg-status-critical';
  if (confidence >= 80) return 'bg-status-high';
  if (confidence >= 70) return 'bg-status-medium';
  return 'bg-aurora-cyan';
}

/**
 * Get confidence text color class based on percentage
 * @param confidence - Confidence percentage (0-100)
 * @returns Tailwind text color class
 */
export function getConfidenceTextColor(confidence: number): string {
  if (confidence >= 90) return 'text-status-critical';
  if (confidence >= 80) return 'text-status-high';
  if (confidence >= 70) return 'text-status-medium';
  return 'text-aurora-cyan';
}

/**
 * SLA status type
 */
export type SlaStatus = 'on_track' | 'at_risk' | 'breached';

/**
 * Get color classes for SLA status
 * @param status - SLA status
 * @returns Tailwind color classes
 */
export function getSlaStatusColors(status: SlaStatus): ColorClasses {
  switch (status) {
    case 'breached':
      return {
        bg: 'bg-status-critical/10',
        text: 'text-status-critical',
        border: 'border-status-critical/30',
        dot: 'bg-status-critical',
      };
    case 'at_risk':
      return {
        bg: 'bg-status-medium/10',
        text: 'text-status-medium',
        border: 'border-status-medium/30',
        dot: 'bg-status-medium',
      };
    case 'on_track':
      return {
        bg: 'bg-status-success/10',
        text: 'text-status-success',
        border: 'border-status-success/30',
        dot: 'bg-status-success',
      };
  }
}

/**
 * Get color classes for ticket status
 * @param status - Ticket status
 * @returns Tailwind color classes
 */
export function getTicketStatusColors(status: TicketStatus): ColorClasses {
  switch (status) {
    case 'new':
      return {
        bg: 'bg-status-medium/10',
        text: 'text-status-medium',
        border: 'border-status-medium/30',
        dot: 'bg-status-medium',
      };
    case 'triaged':
      return {
        bg: 'bg-aurora-purple/10',
        text: 'text-aurora-purple',
        border: 'border-aurora-purple/30',
        dot: 'bg-aurora-purple',
      };
    case 'scheduled':
      return {
        bg: 'bg-aurora-cyan/10',
        text: 'text-aurora-cyan',
        border: 'border-aurora-cyan/30',
        dot: 'bg-aurora-cyan',
      };
    case 'in_progress':
      return {
        bg: 'bg-solar-500/10',
        text: 'text-solar-500',
        border: 'border-solar-500/30',
        dot: 'bg-solar-500',
      };
    case 'waiting_parts':
      return {
        bg: 'bg-status-high/10',
        text: 'text-status-high',
        border: 'border-status-high/30',
        dot: 'bg-status-high',
      };
    case 'resolved':
      return {
        bg: 'bg-status-success/10',
        text: 'text-status-success',
        border: 'border-status-success/30',
        dot: 'bg-status-success',
      };
    case 'closed':
      return {
        bg: 'bg-text-muted/10',
        text: 'text-text-muted',
        border: 'border-text-muted/30',
        dot: 'bg-text-muted',
      };
  }
}
