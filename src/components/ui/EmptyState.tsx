import { FC, ReactNode } from 'react';
import { LucideIcon, Inbox, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  children?: ReactNode;
  className?: string;
}

/**
 * EmptyState - No data placeholder with centered muted styling
 * Supports custom icon, title, description, and optional action button
 * Updated for Solar theme
 */
export const EmptyState: FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-6 text-center',
        className
      )}
      role="status"
      aria-label={title}
    >
      {/* Icon */}
      <div
        className={cn(
          'w-16 h-16 rounded-full flex items-center justify-center mb-4',
          'bg-obsidian-700/50'
        )}
      >
        <Icon className="w-8 h-8 text-text-muted" aria-hidden="true" />
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>

      {/* Description */}
      {description && (
        <p className="text-sm text-text-secondary max-w-sm mb-6">{description}</p>
      )}

      {/* Custom children */}
      {children && <div className="mb-6">{children}</div>}

      {/* Action button - updated colors for solar theme */}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={cn(
            'px-4 py-2 rounded-lg font-medium text-sm transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-obsidian-800',
            action.variant === 'secondary'
              ? 'bg-obsidian-700 text-text-primary hover:bg-obsidian-600 focus:ring-obsidian-500'
              : 'bg-solar-500 text-obsidian-900 hover:bg-solar-400 focus:ring-solar-500'
          )}
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

/**
 * SolarEmptyState - Solar-specific empty state with sun icon
 * Use for solar-specific contexts like no generation data
 */
export const SolarEmptyState: FC<Omit<EmptyStateProps, 'icon'>> = (props) => {
  return <EmptyState {...props} icon={Sun} />;
};
