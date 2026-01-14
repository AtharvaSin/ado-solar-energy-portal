import { FC, ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

/**
 * Breadcrumb item structure
 */
interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface PageLayoutProps {
  /** Page title displayed at the top */
  title: string;
  /** Optional subtitle or description */
  subtitle?: string;
  /** Optional breadcrumb navigation items */
  breadcrumbs?: BreadcrumbItem[];
  /** Content to render in the right utility area (for drawer mount point) */
  rightContent?: ReactNode;
  /** Main page content */
  children: ReactNode;
  /** Optional className for customization */
  className?: string;
}

/**
 * Page wrapper component providing consistent layout structure
 * Includes page title, optional breadcrumbs, and right-side utility area
 */
export const PageLayout: FC<PageLayoutProps> = ({
  title,
  subtitle,
  breadcrumbs,
  rightContent,
  children,
  className,
}) => {
  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Page header */}
      <header className="flex-shrink-0 px-6 py-4 border-b border-obsidian-600">
        <div className="flex items-start justify-between">
          {/* Left section: breadcrumbs and title */}
          <div className="flex flex-col">
            {/* Breadcrumbs */}
            {breadcrumbs && breadcrumbs.length > 0 && (
              <nav className="flex items-center gap-1 mb-2" aria-label="Breadcrumb">
                {breadcrumbs.map((item, index) => (
                  <div key={index} className="flex items-center">
                    {index > 0 && (
                      <ChevronRight className="w-4 h-4 mx-1 text-text-muted" />
                    )}
                    {item.path ? (
                      <Link
                        to={item.path}
                        className="text-sm text-text-secondary hover:text-text-primary transition-colors"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className="text-sm text-text-primary font-medium">
                        {item.label}
                      </span>
                    )}
                  </div>
                ))}
              </nav>
            )}

            {/* Title and subtitle */}
            <div>
              <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
              {subtitle && (
                <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
              )}
            </div>
          </div>

          {/* Right utility area */}
          {rightContent && (
            <div className="flex items-center gap-3">{rightContent}</div>
          )}
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
};
