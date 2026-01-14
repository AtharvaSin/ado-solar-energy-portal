/**
 * InverterDetailHeader Component
 *
 * Header section for inverter detail page with inverter info,
 * status badge, last update, and quick action buttons.
 */

import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Ticket, ArrowLeft } from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { Inverter, InverterStatus } from '@/lib/types';

export interface InverterDetailHeaderProps {
  /** Inverter data */
  inverter: Inverter;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Get status badge configuration
 */
function getStatusConfig(status: InverterStatus): {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
} {
  switch (status) {
    case 'generating':
      return {
        label: 'Generating',
        bgClass: 'bg-status-success/10',
        textClass: 'text-status-success',
        borderClass: 'border-status-success/20',
      };
    case 'limited':
      return {
        label: 'Limited',
        bgClass: 'bg-status-medium/10',
        textClass: 'text-status-medium',
        borderClass: 'border-status-medium/20',
      };
    case 'standby':
      return {
        label: 'Standby',
        bgClass: 'bg-aurora-cyan/10',
        textClass: 'text-aurora-cyan',
        borderClass: 'border-aurora-cyan/20',
      };
    case 'offline':
      return {
        label: 'Offline',
        bgClass: 'bg-status-critical/10',
        textClass: 'text-status-critical',
        borderClass: 'border-status-critical/20',
      };
    case 'fault':
      return {
        label: 'Fault',
        bgClass: 'bg-status-critical/10',
        textClass: 'text-status-critical',
        borderClass: 'border-status-critical/20',
      };
    case 'maintenance':
      return {
        label: 'Maintenance',
        bgClass: 'bg-aurora-purple/10',
        textClass: 'text-aurora-purple',
        borderClass: 'border-aurora-purple/20',
      };
    default:
      return {
        label: status,
        bgClass: 'bg-obsidian-700',
        textClass: 'text-text-secondary',
        borderClass: 'border-obsidian-600',
      };
  }
}

/**
 * InverterDetailHeader - Header with inverter info and actions
 */
export const InverterDetailHeader: FC<InverterDetailHeaderProps> = ({
  inverter,
  className,
}) => {
  const navigate = useNavigate();
  const statusConfig = getStatusConfig(inverter.status);

  /**
   * Handle navigation to Asset Health page
   */
  const handleOpenInAssetHealth = (): void => {
    navigate(`/health/fleet?inverter=${inverter.id}`);
  };

  /**
   * Handle creating a new ticket
   */
  const handleCreateTicket = (): void => {
    navigate(`/tickets/board?create=true&inverterId=${inverter.id}`);
  };

  /**
   * Handle back navigation
   */
  const handleBack = (): void => {
    navigate(-1);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Back button */}
      <button
        onClick={handleBack}
        className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Main header content */}
      <div className="flex items-start justify-between">
        {/* Inverter identification */}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text-primary">
              {inverter.name}
            </h1>
            <span
              className={cn(
                'px-3 py-1 rounded-full text-sm font-medium border',
                statusConfig.bgClass,
                statusConfig.textClass,
                statusConfig.borderClass
              )}
            >
              {statusConfig.label}
            </span>
          </div>
          <p className="text-text-secondary mt-1">
            {inverter.manufacturer} {inverter.model}
          </p>
          <p className="text-text-muted text-sm mt-0.5">
            ID: {inverter.id}
          </p>
        </div>

        {/* Actions and metadata */}
        <div className="flex flex-col items-end gap-3">
          {/* Last update */}
          <span className="text-text-muted text-sm">
            Last update: {formatRelativeTime(inverter.lastUpdated)}
          </span>

          {/* Quick action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenInAssetHealth}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                'bg-obsidian-700 hover:bg-obsidian-600',
                'text-text-primary border border-obsidian-600 hover:border-obsidian-500'
              )}
            >
              <Activity className="w-4 h-4 text-aurora-cyan" />
              <span>Open in Asset Health</span>
            </button>
            <button
              onClick={handleCreateTicket}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                'bg-aurora-purple hover:bg-aurora-purple/90',
                'text-white'
              )}
            >
              <Ticket className="w-4 h-4" />
              <span>Create Ticket</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Legacy alias for backward compatibility
export { InverterDetailHeader as TurbineDetailHeader };
export type { InverterDetailHeaderProps as TurbineDetailHeaderProps };
