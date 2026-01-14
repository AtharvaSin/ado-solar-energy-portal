import { FC, useState, useMemo, ReactNode } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LoadingSkeleton } from './LoadingSkeleton';
import { EmptyState } from './EmptyState';

export interface DataTableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: T, index: number) => ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  pageSize?: number;
  onRowClick?: (row: T, index: number) => void;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  rowKeyField?: keyof T;
}

type SortDirection = 'asc' | 'desc' | null;

interface SortState {
  key: string | null;
  direction: SortDirection;
}

/**
 * DataTable - Generic sortable, filterable table with pagination
 * Supports column definitions with custom renderers
 */
export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  pageSize = 10,
  onRowClick,
  isLoading = false,
  emptyTitle = 'No data available',
  emptyDescription = 'There are no records to display.',
  className,
  rowKeyField,
}: DataTableProps<T>): JSX.Element {
  const [sortState, setSortState] = useState<SortState>({
    key: null,
    direction: null,
  });
  const [currentPage, setCurrentPage] = useState(1);

  /**
   * Handle column header click for sorting
   */
  const handleSort = (columnKey: string, sortable?: boolean): void => {
    if (!sortable) return;

    setSortState(prev => {
      if (prev.key !== columnKey) {
        return { key: columnKey, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { key: columnKey, direction: 'desc' };
      }
      return { key: null, direction: null };
    });
    setCurrentPage(1);
  };

  /**
   * Sort and paginate data
   */
  const processedData = useMemo(() => {
    const result = [...data];

    // Apply sorting
    if (sortState.key && sortState.direction) {
      result.sort((a, b) => {
        const aValue = a[sortState.key as keyof T];
        const bValue = b[sortState.key as keyof T];

        if (aValue === bValue) return 0;
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        const comparison = aValue < bValue ? -1 : 1;
        return sortState.direction === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [data, sortState]);

  /**
   * Calculate pagination
   */
  const totalPages = Math.ceil(processedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = processedData.slice(startIndex, endIndex);

  /**
   * Get row key for React list rendering
   */
  const getRowKey = (row: T, index: number): string => {
    if (rowKeyField && row[rowKeyField] !== undefined) {
      return String(row[rowKeyField]);
    }
    return `row-${index}`;
  };

  /**
   * Get cell value from row
   */
  const getCellValue = (row: T, columnKey: string): unknown => {
    return row[columnKey as keyof T];
  };

  /**
   * Render sort indicator
   */
  const renderSortIndicator = (columnKey: string): JSX.Element | null => {
    if (sortState.key !== columnKey) {
      return (
        <span className="ml-1 text-text-muted opacity-0 group-hover:opacity-50">
          <ChevronUp className="w-3 h-3" />
        </span>
      );
    }

    return (
      <span className="ml-1 text-aurora-cyan">
        {sortState.direction === 'asc' ? (
          <ChevronUp className="w-3 h-3" />
        ) : (
          <ChevronDown className="w-3 h-3" />
        )}
      </span>
    );
  };

  /**
   * Render pagination controls
   */
  const renderPagination = (): JSX.Element | null => {
    if (totalPages <= 1) return null;

    const pageNumbers: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pageNumbers.push(1, 2, 3, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1, '...', totalPages - 2, totalPages - 1, totalPages);
      } else {
        pageNumbers.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }

    return (
      <div className="flex items-center justify-between px-4 py-3 border-t border-obsidian-700">
        <div className="text-sm text-text-secondary">
          Showing {startIndex + 1} to {Math.min(endIndex, processedData.length)} of{' '}
          {processedData.length} results
        </div>

        <div className="flex items-center gap-1">
          {/* First page */}
          <button
            type="button"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
            )}
            aria-label="First page"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          {/* Previous page */}
          <button
            type="button"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
            )}
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Page numbers */}
          {pageNumbers.map((page, index) =>
            typeof page === 'string' ? (
              <span key={`ellipsis-${index}`} className="px-2 text-text-muted">
                {page}
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={cn(
                  'min-w-[32px] h-8 px-2 rounded-lg text-sm font-medium transition-colors',
                  page === currentPage
                    ? 'bg-aurora-cyan/20 text-aurora-cyan'
                    : 'text-text-secondary hover:text-text-primary hover:bg-obsidian-700'
                )}
                aria-label={`Page ${page}`}
                aria-current={page === currentPage ? 'page' : undefined}
              >
                {page}
              </button>
            )
          )}

          {/* Next page */}
          <button
            type="button"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
            )}
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Last page */}
          <button
            type="button"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              'text-text-secondary hover:text-text-primary hover:bg-obsidian-700',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'
            )}
            aria-label="Last page"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={cn('bg-obsidian-800 border border-obsidian-700 rounded-lg', className)}>
        <LoadingSkeleton variant="table" count={pageSize} />
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className={cn('bg-obsidian-800 border border-obsidian-700 rounded-lg p-8', className)}>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg overflow-hidden',
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-obsidian-700 bg-obsidian-900/50">
              {columns.map(column => (
                <th
                  key={column.key}
                  className={cn(
                    'px-4 py-3 text-xs font-semibold uppercase tracking-wider',
                    'text-text-secondary',
                    column.sortable && 'cursor-pointer select-none group',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                    !column.align && 'text-left'
                  )}
                  style={{ width: column.width }}
                  onClick={() => handleSort(column.key, column.sortable)}
                  aria-sort={
                    sortState.key === column.key
                      ? sortState.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  <span className="inline-flex items-center">
                    {column.label}
                    {column.sortable && renderSortIndicator(column.key)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-obsidian-700">
            {paginatedData.map((row, rowIndex) => (
              <tr
                key={getRowKey(row, startIndex + rowIndex)}
                className={cn(
                  'transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-obsidian-700/50',
                  !onRowClick && 'hover:bg-obsidian-700/30'
                )}
                onClick={() => onRowClick?.(row, startIndex + rowIndex)}
              >
                {columns.map(column => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-4 py-3 text-sm text-text-primary',
                      column.align === 'center' && 'text-center',
                      column.align === 'right' && 'text-right'
                    )}
                  >
                    {column.render
                      ? column.render(getCellValue(row, column.key), row, startIndex + rowIndex)
                      : String(getCellValue(row, column.key) ?? '-')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {renderPagination()}
    </div>
  );
}

// Also export as a named constant for consistency with other components
export const DataTableComponent: FC<DataTableProps<Record<string, unknown>>> = DataTable;
