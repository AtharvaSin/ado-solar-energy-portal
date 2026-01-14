import { FC } from 'react';
import { cn } from '@/lib/utils';

export type StatusSeverity = 'critical' | 'high' | 'medium' | 'low' | 'success' | 'info';
export type InverterStatus = 'generating' | 'limited' | 'offline' | 'fault' | 'maintenance';
export type StatusSize = 'sm' | 'md' | 'lg';

export interface StatusBadgeProps {
  severity: StatusSeverity;
  label?: string;
  size?: StatusSize;
  className?: string;
}

export interface InverterStatusBadgeProps {
  status: InverterStatus;
  label?: string;
  size?: StatusSize;
  className?: string;
}

/**
 * StatusBadge - Severity indicator with shape + text + color
 * Includes shape indicator (circle/diamond/square) for accessibility
 * Updated for Solar theme
 */
export const StatusBadge: FC<StatusBadgeProps> = ({
  severity,
  label,
  size = 'md',
  className,
}) => {
  const sizeClasses: Record<StatusSize, string> = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-sm gap-1.5',
    lg: 'px-3 py-1.5 text-base gap-2',
  };

  const badgeClasses: Record<StatusSeverity, string> = {
    critical: 'badge-critical',
    high: 'badge-high',
    medium: 'badge-medium',
    low: 'badge-low',
    success: 'badge-success',
    info: 'bg-status-info/10 text-status-info border border-status-info/20',
  };

  const shapeIconSizes: Record<StatusSize, string> = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
  };

  const defaultLabels: Record<StatusSeverity, string> = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    success: 'Success',
    info: 'Info',
  };

  /**
   * Render shape indicator for accessibility
   * - Critical: Diamond (rotated square) - highest urgency
   * - High: Triangle (upward pointing) - elevated urgency
   * - Medium: Square - moderate urgency
   * - Low: Circle - low urgency (green for solar theme)
   * - Success: Checkmark circle - positive state
   * - Info: Circle outline - informational
   */
  const renderShapeIndicator = (): JSX.Element => {
    const iconSize = shapeIconSizes[size];

    switch (severity) {
      case 'critical':
        // Diamond shape (rotated square)
        return (
          <span
            className={cn(iconSize, 'bg-status-critical rotate-45 inline-block')}
            aria-hidden="true"
          />
        );
      case 'high':
        // Triangle pointing up
        return (
          <svg
            className={cn(iconSize, 'fill-status-high')}
            viewBox="0 0 10 10"
            aria-hidden="true"
          >
            <polygon points="5,0 10,10 0,10" />
          </svg>
        );
      case 'medium':
        // Square shape
        return (
          <span
            className={cn(iconSize, 'bg-status-medium inline-block')}
            aria-hidden="true"
          />
        );
      case 'low':
        // Circle shape - green for solar theme (healthy/good)
        return (
          <span
            className={cn(iconSize, 'bg-sustain-500 rounded-full inline-block')}
            aria-hidden="true"
          />
        );
      case 'success':
        // Filled circle with checkmark appearance
        return (
          <span
            className={cn(iconSize, 'bg-status-success rounded-full inline-block')}
            aria-hidden="true"
          />
        );
      case 'info':
        // Circle outline
        return (
          <span
            className={cn(
              iconSize,
              'border-2 border-status-info rounded-full inline-block'
            )}
            aria-hidden="true"
          />
        );
      default:
        return (
          <span
            className={cn(iconSize, 'bg-text-muted rounded-full inline-block')}
            aria-hidden="true"
          />
        );
    }
  };

  const displayLabel = label ?? defaultLabels[severity];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        sizeClasses[size],
        badgeClasses[severity],
        className
      )}
      role="status"
      aria-label={`Status: ${displayLabel}`}
    >
      {renderShapeIndicator()}
      <span>{displayLabel}</span>
    </span>
  );
};

/**
 * InverterStatusBadge - Solar-specific status badge for inverter states
 */
export const InverterStatusBadge: FC<InverterStatusBadgeProps> = ({
  status,
  label,
  size = 'md',
  className,
}) => {
  const sizeClasses: Record<StatusSize, string> = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-sm gap-1.5',
    lg: 'px-3 py-1.5 text-base gap-2',
  };

  const badgeClasses: Record<InverterStatus, string> = {
    generating: 'badge-generating',
    limited: 'badge-limited',
    offline: 'badge-offline',
    fault: 'badge-critical',
    maintenance: 'badge-maintenance',
  };

  const shapeIconSizes: Record<StatusSize, string> = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
  };

  const defaultLabels: Record<InverterStatus, string> = {
    generating: 'Generating',
    limited: 'Limited',
    offline: 'Offline',
    fault: 'Fault',
    maintenance: 'Maintenance',
  };

  const renderStatusIndicator = (): JSX.Element => {
    const iconSize = shapeIconSizes[size];

    switch (status) {
      case 'generating':
        // Pulsing green circle for active generation
        return (
          <span
            className={cn(iconSize, 'bg-sustain-500 rounded-full inline-block animate-pulse')}
            aria-hidden="true"
          />
        );
      case 'limited':
        // Amber square for curtailed/limited
        return (
          <span
            className={cn(iconSize, 'bg-solar-500 inline-block')}
            aria-hidden="true"
          />
        );
      case 'offline':
        // Gray circle for offline
        return (
          <span
            className={cn(iconSize, 'bg-gray-500 rounded-full inline-block')}
            aria-hidden="true"
          />
        );
      case 'fault':
        // Red diamond for fault
        return (
          <span
            className={cn(iconSize, 'bg-ember-500 rotate-45 inline-block')}
            aria-hidden="true"
          />
        );
      case 'maintenance':
        // Blue circle outline for maintenance
        return (
          <span
            className={cn(iconSize, 'border-2 border-blue-400 rounded-full inline-block')}
            aria-hidden="true"
          />
        );
      default:
        return (
          <span
            className={cn(iconSize, 'bg-text-muted rounded-full inline-block')}
            aria-hidden="true"
          />
        );
    }
  };

  const displayLabel = label ?? defaultLabels[status];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        sizeClasses[size],
        badgeClasses[status],
        className
      )}
      role="status"
      aria-label={`Inverter status: ${displayLabel}`}
    >
      {renderStatusIndicator()}
      <span>{displayLabel}</span>
    </span>
  );
};
