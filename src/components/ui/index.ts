/**
 * UI Components Barrel Export
 * Phase 2.3 - Shared UI Components for WindOps SaaS Demo
 */

// StatusBadge - Severity indicator with shape + text + color
export { StatusBadge } from './StatusBadge';
export type { StatusBadgeProps, StatusSeverity, StatusSize } from './StatusBadge';

// KPICard - Value display with baseline comparison + optional sparkline
export { KPICard } from './KPICard';
export type { KPICardProps, TrendDirection } from './KPICard';

// EvidenceDrawer - Right-side sliding panel
export { EvidenceDrawer } from './EvidenceDrawer';
export type { EvidenceDrawerProps } from './EvidenceDrawer';

// ActionBar - Sticky bottom action bar
export { ActionBar } from './ActionBar';
export type { ActionBarProps } from './ActionBar';

// DataTable - Sortable, filterable table with pagination
export { DataTable, DataTableComponent } from './DataTable';
export type { DataTableProps, DataTableColumn } from './DataTable';

// LoadingSkeleton - Animated loading placeholders
export { LoadingSkeleton } from './LoadingSkeleton';
export type { LoadingSkeletonProps, SkeletonVariant } from './LoadingSkeleton';

// EmptyState - No data placeholder
export { EmptyState } from './EmptyState';
export type { EmptyStateProps, EmptyStateAction } from './EmptyState';

// ErrorState - Error display with retry
export { ErrorState } from './ErrorState';
export type { ErrorStateProps } from './ErrorState';

// ChartWrapper - Recharts container with theme
export { ChartWrapper, ChartEmptyState, chartTheme, tooltipStyles } from './ChartWrapper';
export type { ChartWrapperProps, ChartEmptyStateProps } from './ChartWrapper';

// TimeSeriesChart - Multi-series time chart
export { TimeSeriesChart } from './TimeSeriesChart';
export type { TimeSeriesChartProps, ChartSeries, TimeSeriesDataPoint } from './TimeSeriesChart';

// UncertaintyChart - Confidence band visualization
export { UncertaintyChart, UncertaintyLegend } from './UncertaintyChart';
export type { UncertaintyChartProps, UncertaintyDataPoint, UncertaintyLegendProps } from './UncertaintyChart';

// Sparkline - Inline mini charts
export { Sparkline, SparklineBar } from './Sparkline';
export type { SparklineProps, SparklineBarProps } from './Sparkline';

// HeatmapGrid - Grid heatmap visualization
export { HeatmapGrid, FleetHealthHeatmap } from './HeatmapGrid';
export type { HeatmapGridProps, HeatmapRow, HeatmapColumn, HeatmapCellData, FleetHealthHeatmapProps } from './HeatmapGrid';
