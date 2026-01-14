/**
 * TimeControls Component
 *
 * Outage start time picker, return to service time picker,
 * and duration display for the What-If Simulator.
 */

import { FC, useMemo } from 'react';
import { Clock, ArrowRight, Calendar } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { differenceInHours, differenceInMinutes, format, addHours } from 'date-fns';

export interface TimeControlsProps {
  /** Outage start time (ISO string or Date) */
  startTime: Date;
  /** Return to service time (ISO string or Date) */
  endTime: Date;
  /** Callback when start time changes */
  onStartTimeChange: (time: Date) => void;
  /** Callback when end time changes */
  onEndTimeChange: (time: Date) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Format duration in a human-readable way
 */
function formatDuration(hours: number, minutes: number): string {
  const h = Math.floor(hours);
  const m = minutes % 60;

  if (h === 0) {
    return `${m} min`;
  }
  if (m === 0) {
    return `${h} hr${h !== 1 ? 's' : ''}`;
  }
  return `${h} hr${h !== 1 ? 's' : ''} ${m} min`;
}

/**
 * TimeControls - Start/end time pickers with duration display
 */
export const TimeControls: FC<TimeControlsProps> = ({
  startTime,
  endTime,
  onStartTimeChange,
  onEndTimeChange,
  className,
}) => {
  // Calculate duration
  const duration = useMemo(() => {
    const hours = differenceInHours(endTime, startTime);
    const totalMinutes = differenceInMinutes(endTime, startTime);
    return {
      hours,
      minutes: totalMinutes,
      formatted: formatDuration(hours, totalMinutes),
      isValid: totalMinutes > 0,
    };
  }, [startTime, endTime]);

  // Format datetime-local value
  const formatForInput = (date: Date): string => {
    return format(date, "yyyy-MM-dd'T'HH:mm");
  };

  // Parse datetime-local value
  const parseFromInput = (value: string): Date => {
    return new Date(value);
  };

  // Quick duration presets
  const durationPresets = [
    { label: '4h', hours: 4 },
    { label: '8h', hours: 8 },
    { label: '12h', hours: 12 },
    { label: '24h', hours: 24 },
    { label: '48h', hours: 48 },
  ];

  const handlePresetClick = (hours: number): void => {
    onEndTimeChange(addHours(startTime, hours));
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Start Time */}
      <div>
        <label className="text-sm font-medium text-text-secondary mb-2 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-aurora-cyan" />
          Outage Start
        </label>
        <input
          type="datetime-local"
          value={formatForInput(startTime)}
          onChange={(e) => onStartTimeChange(parseFromInput(e.target.value))}
          className={cn(
            'w-full px-3 py-2.5 rounded-lg',
            'bg-obsidian-700 border border-obsidian-600',
            'text-text-primary text-sm',
            'hover:border-obsidian-500 focus:border-aurora-cyan focus:outline-none',
            'transition-colors'
          )}
        />
        <p className="mt-1 text-xs text-text-muted">
          {formatDate(startTime, 'EEEE, MMM d, yyyy h:mm a')}
        </p>
      </div>

      {/* Duration Arrow */}
      <div className="flex items-center justify-center gap-2 py-2">
        <div className="h-px flex-1 bg-obsidian-600" />
        <div
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-full',
            duration.isValid
              ? 'bg-aurora-cyan/10 text-aurora-cyan'
              : 'bg-status-critical/10 text-status-critical'
          )}
        >
          <Clock className="w-4 h-4" />
          <span className="text-sm font-medium">
            {duration.isValid ? duration.formatted : 'Invalid duration'}
          </span>
        </div>
        <div className="h-px flex-1 bg-obsidian-600" />
      </div>

      {/* End Time */}
      <div>
        <label className="text-sm font-medium text-text-secondary mb-2 flex items-center gap-2">
          <ArrowRight className="w-4 h-4 text-status-success" />
          Return to Service
        </label>
        <input
          type="datetime-local"
          value={formatForInput(endTime)}
          onChange={(e) => onEndTimeChange(parseFromInput(e.target.value))}
          min={formatForInput(startTime)}
          className={cn(
            'w-full px-3 py-2.5 rounded-lg',
            'bg-obsidian-700 border border-obsidian-600',
            'text-text-primary text-sm',
            'hover:border-obsidian-500 focus:border-aurora-cyan focus:outline-none',
            'transition-colors',
            !duration.isValid && 'border-status-critical'
          )}
        />
        <p className="mt-1 text-xs text-text-muted">
          {formatDate(endTime, 'EEEE, MMM d, yyyy h:mm a')}
        </p>
      </div>

      {/* Duration Presets */}
      <div>
        <label className="text-xs text-text-muted mb-2 block">Quick Duration</label>
        <div className="flex flex-wrap gap-2">
          {durationPresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset.hours)}
              className={cn(
                'px-3 py-1.5 rounded text-xs font-medium',
                'bg-obsidian-700 border border-obsidian-600',
                'text-text-secondary hover:text-text-primary',
                'hover:border-aurora-cyan/50 transition-colors',
                duration.hours === preset.hours &&
                  duration.minutes === preset.hours * 60 &&
                  'border-aurora-cyan bg-aurora-cyan/10 text-aurora-cyan'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Duration Summary */}
      {duration.isValid && (
        <div className="p-3 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Total Outage Duration</span>
            <span className="text-text-primary font-medium">{duration.formatted}</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-text-secondary">Forecast Hours Affected</span>
            <span className="text-aurora-cyan font-mono">
              {Math.min(48, duration.hours)} of 48h
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
