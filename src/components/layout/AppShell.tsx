import { FC, ReactNode, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface AppShellProps {
  /** Page content to render within the shell */
  children: ReactNode;
  /** Optional className for customization */
  className?: string;
}

/**
 * Main application shell component
 * Wraps page content with Sidebar and Topbar, manages sidebar collapsed state
 * Provides full-height layout with proper spacing
 */
export const AppShell: FC<AppShellProps> = ({ children, className }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  /**
   * Toggle sidebar collapsed state
   */
  const handleToggleSidebar = useCallback((): void => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  return (
    <div className={cn('flex h-screen bg-obsidian-900 overflow-hidden', className)}>
      {/* Sidebar navigation */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Top navigation bar */}
        <Topbar />

        {/* Page content */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
};
