import { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ActionBarProps {
  children: ReactNode;
  className?: string;
}

/**
 * ActionBar - Sticky bottom action bar with glass effect
 * Positioned fixed at bottom for action buttons
 */
export const ActionBar: FC<ActionBarProps> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40',
        'glass',
        'px-6 py-4',
        'border-t border-obsidian-700',
        'shadow-lg shadow-obsidian-900/50',
        className
      )}
      role="toolbar"
      aria-label="Action bar"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-end gap-3">
        {children}
      </div>
    </div>
  );
};
