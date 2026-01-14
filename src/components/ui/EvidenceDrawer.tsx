import { FC, ReactNode, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EvidenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}

/**
 * EvidenceDrawer - Right-side sliding panel
 * Slides in from right with overlay behind
 * Includes close button and click-outside-to-close functionality
 */
export const EvidenceDrawer: FC<EvidenceDrawerProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className,
}) => {
  /**
   * Handle escape key press to close drawer
   */
  const handleEscapeKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    },
    [isOpen, onClose]
  );

  /**
   * Add/remove escape key listener and prevent body scroll when open
   */
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscapeKey]);

  /**
   * Handle overlay click to close drawer
   */
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay backdrop */}
      <div
        className={cn(
          'absolute inset-0 bg-obsidian-900/80 backdrop-blur-sm',
          'animate-fade-in'
        )}
        onClick={handleOverlayClick}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={cn(
          'absolute right-0 top-0 h-full w-[400px] max-w-full',
          'bg-obsidian-800 border-l border-obsidian-700',
          'shadow-2xl shadow-obsidian-900/50',
          'flex flex-col',
          'animate-slide-in',
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-obsidian-700">
          <h2
            id="drawer-title"
            className="text-lg font-semibold text-text-primary"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'p-2 rounded-lg transition-colors',
              'text-text-secondary hover:text-text-primary',
              'hover:bg-obsidian-700',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan focus:ring-offset-2 focus:ring-offset-obsidian-800'
            )}
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {children}
        </div>
      </aside>
    </div>
  );
};
