import { FC, useMemo, useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Map,
  TrendingUp,
  HeartPulse,
  Ticket,
  ChevronLeft,
  ChevronRight,
  Sun,
  LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAV_SECTIONS } from '@/lib/constants';

/**
 * Icon mapping from string names to Lucide components
 */
const iconMap: Record<string, LucideIcon> = {
  Map,
  TrendingUp,
  HeartPulse,
  Ticket,
};

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  className?: string;
}

/**
 * Navigation sidebar component with collapsible mode
 * Features SolarOps logo, navigation sections, and collapse toggle
 */
export const Sidebar: FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  className,
}) => {
  const location = useLocation();

  /**
   * Check if a navigation item is currently active
   */
  const isActive = useCallback(
    (path: string): boolean => {
      // Handle exact match or nested routes
      if (path === '/') {
        return location.pathname === '/';
      }
      return location.pathname.startsWith(path);
    },
    [location.pathname]
  );

  /**
   * Render navigation sections with their items
   */
  const navSections = useMemo(() => {
    return NAV_SECTIONS.map((section) => (
      <div key={section.title} className="mb-6">
        {/* Section title - hidden when collapsed */}
        {!collapsed && (
          <h3 className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
            {section.title}
          </h3>
        )}
        <nav className="space-y-1">
          {section.items.map((item) => {
            const IconComponent = iconMap[item.icon];
            const active = isActive(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'nav-link',
                  active && 'active',
                  collapsed && 'justify-center px-2'
                )}
                title={collapsed ? item.name : undefined}
              >
                {IconComponent && (
                  <IconComponent
                    className={cn(
                      'h-5 w-5 flex-shrink-0',
                      active ? 'text-solar-400' : 'text-text-secondary'
                    )}
                  />
                )}
                {!collapsed && (
                  <span className="truncate">{item.name}</span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
    ));
  }, [collapsed, isActive]);

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-obsidian-800 border-r border-obsidian-600 transition-all duration-300',
        collapsed ? 'w-16' : 'w-60',
        className
      )}
    >
      {/* Logo section */}
      <div
        className={cn(
          'flex items-center h-16 px-4 border-b border-obsidian-600',
          collapsed ? 'justify-center' : 'gap-3'
        )}
      >
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-solar-500/20">
          <Sun className="w-5 h-5 text-solar-400" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-lg font-bold text-text-primary">
              SolarOps
            </span>
            <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide rounded bg-solar-500/20 text-solar-400 w-fit">
              Demo
            </span>
          </div>
        )}
      </div>

      {/* Navigation sections */}
      <div className="flex-1 overflow-y-auto py-4 px-2">
        {navSections}
      </div>

      {/* Collapse toggle button */}
      <div className="p-2 border-t border-obsidian-600">
        <button
          onClick={onToggleCollapse}
          className={cn(
            'flex items-center justify-center w-full h-10 rounded-lg',
            'text-text-secondary hover:text-text-primary',
            'bg-obsidian-700/50 hover:bg-obsidian-700',
            'transition-colors duration-200'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>
    </aside>
  );
};
