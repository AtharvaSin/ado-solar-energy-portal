/**
 * Calculator Feature Components
 *
 * Components for the solar energy calculator module including
 * inverter comparison, scenario management, and analysis tools.
 */

// Map markers
export { InverterMarker, TurbineMarker } from './InverterMarker';
export type { InverterMarkerProps, TurbineMarkerProps } from './InverterMarker';

export { SiteMarker } from './SiteMarker';
export type { SiteMarkerProps } from './SiteMarker';

// Calculator panel
export { CalculatorPanel } from './CalculatorPanel';
export type {
  CalculatorPanelProps,
  CalculationResult,
  IrradianceSource,
  WindSource,
} from './CalculatorPanel';

// Map controls
export { MapLayerControl } from './MapLayerControl';
export type { MapLayerControlProps, LayerVisibility } from './MapLayerControl';

// Power calculation utilities
export {
  STC_IRRADIANCE,
  PERFORMANCE_RATIO,
  PEAK_SUN_HOURS,
  HOURS_PER_DAY,
  calculateTempDerating,
  calculateTheoreticalPower,
  calculateActualPower,
  calculateSolarPower,
  calculateInverterPower,
  calculateAggregatePower,
  getSimulatedIrradiance,
  // Legacy aliases for backward compatibility
  AIR_DENSITY,
  POWER_COEFFICIENT,
  calculateSweptArea,
  calculateWindPower,
  calculateTurbinePower,
  getSimulatedWindSpeed,
} from './solarPowerCalculator';
export type {
  PowerCalculationInput,
  PowerCalculationResult,
} from './solarPowerCalculator';

// Multi-select component
export { InverterMultiSelect, TurbineMultiSelect } from './InverterMultiSelect';
export type { InverterMultiSelectProps, TurbineMultiSelectProps } from './InverterMultiSelect';

export { InverterKPITile, InverterKPIRow, TurbineKPITile, TurbineKPIRow } from './InverterKPITile';
export type { InverterKPITileProps, InverterKPIRowProps, TurbineKPITileProps, TurbineKPIRowProps } from './InverterKPITile';

export {
  ComparisonChart,
  generateComparisonData,
  INVERTER_COLORS,
  TURBINE_COLORS,
} from './ComparisonChart';
export type {
  ComparisonChartProps,
  ComparisonDataPoint,
  InverterSeries,
  TurbineSeries,
} from './ComparisonChart';

export { WhyDifferentDrawer } from './WhyDifferentDrawer';
export type { WhyDifferentDrawerProps, DifferenceFactorData } from './WhyDifferentDrawer';

export { ScenarioCard } from './ScenarioCard';
export type { ScenarioCardProps, Scenario } from './ScenarioCard';

export { PowerCurveChart } from './PowerCurveChart';
export type { PowerCurveChartProps } from './PowerCurveChart';

export { DualAxisTimeSeriesChart } from './DualAxisTimeSeriesChart';
export type { DualAxisTimeSeriesChartProps } from './DualAxisTimeSeriesChart';

export { InverterAssumptionsCard, TurbineAssumptionsCard } from './InverterAssumptionsCard';
export type { InverterAssumptionsCardProps, TurbineAssumptionsCardProps } from './InverterAssumptionsCard';

export { DataQualityCard } from './DataQualityCard';
export type { DataQualityCardProps } from './DataQualityCard';

export { InverterDetailHeader, TurbineDetailHeader } from './InverterDetailHeader';
export type { InverterDetailHeaderProps, TurbineDetailHeaderProps } from './InverterDetailHeader';
