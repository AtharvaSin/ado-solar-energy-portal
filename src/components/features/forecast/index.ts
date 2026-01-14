/**
 * Forecast Feature Components
 *
 * Components for the What-If Simulator, Forecast Overview, and forecast-related features.
 */

// What-If Simulator Components
export { ConstraintSelector } from './ConstraintSelector';
export type { ConstraintSelectorProps } from './ConstraintSelector';

export { TimeControls } from './TimeControls';
export type { TimeControlsProps } from './TimeControls';

export { ScopeToggle } from './ScopeToggle';
export type { ScopeToggleProps, SimulationScope } from './ScopeToggle';

export { BeforeAfterChart } from './BeforeAfterChart';
export type { BeforeAfterChartProps, ModifiedForecastPoint } from './BeforeAfterChart';

export { ImpactSummary } from './ImpactSummary';
export type {
  ImpactSummaryProps,
  ImpactMetrics,
  RecommendedAction,
} from './ImpactSummary';

// Forecast Overview Components
export { ForecastKPIStrip } from './ForecastKPIStrip';
export type { ForecastKPIStripProps } from './ForecastKPIStrip';

export { ForecastChart, ForecastChartLegend } from './ForecastChart';
export type { ForecastChartProps, ForecastChartLegendProps } from './ForecastChart';

export { ForecastEvidenceDrawer } from './ForecastEvidenceDrawer';
export type { ForecastEvidenceDrawerProps } from './ForecastEvidenceDrawer';

export { ForecastControls, ForecastRunSelector } from './ForecastControls';
export type { ForecastControlsProps, ForecastRunSelectorProps } from './ForecastControls';
