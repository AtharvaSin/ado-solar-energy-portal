/**
 * Forecast Type Definitions
 *
 * This module contains TypeScript interfaces for power production forecasts,
 * including probabilistic forecasts with confidence intervals and risk flags.
 * Updated for solar energy drivers in SolarOps Portal.
 */

/**
 * Status of a forecast run.
 * - 'pending': Forecast is being generated
 * - 'completed': Forecast completed successfully
 * - 'failed': Forecast generation failed
 * - 'superseded': Forecast replaced by a newer run
 */
export type ForecastStatus = 'pending' | 'completed' | 'failed' | 'superseded';

/**
 * Forecast horizon types.
 * - 'intraday': 0-6 hours ahead
 * - 'day_ahead': 24 hours ahead
 * - 'week_ahead': 7 days ahead
 * - 'month_ahead': 30 days ahead
 */
export type ForecastHorizon = 'intraday' | 'day_ahead' | 'week_ahead' | 'month_ahead';

/**
 * Risk flag levels for forecast uncertainty.
 * - 'low': High confidence in forecast
 * - 'medium': Some uncertainty exists
 * - 'high': Significant uncertainty or extreme weather
 */
export type ForecastRiskFlag = 'low' | 'medium' | 'high';

/**
 * Forecast data provider types for solar forecasting.
 */
export type ForecastProvider =
  | 'solcast'           // Commercial solar forecast (Solcast)
  | 'pvgis'             // EU PVGIS database
  | 'nrel'              // US NREL models
  | 'meteocontrol'      // meteocontrol forecast
  | 'internal_ml'       // Custom ML model
  | 'persistence'       // Naive persistence model
  | 'ensemble';         // Ensemble of multiple models

/**
 * Represents a forecast run with metadata.
 * A run contains multiple forecast points for a site.
 */
export interface ForecastRun {
  /**
   * Unique identifier for the forecast run
   */
  id: string;

  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Optional reference to specific inverter (for inverter-level forecasts)
   */
  inverterId?: string;

  /**
   * ISO 8601 timestamp when the forecast was generated
   */
  runTimestamp: string;

  /**
   * Time horizon of the forecast
   */
  horizon: ForecastHorizon;

  /**
   * Forecast model/provider identifier
   */
  provider: ForecastProvider;

  /**
   * Current status of the forecast run
   */
  status: ForecastStatus;

  /**
   * Total expected energy production (P50) in kWh over the forecast period
   */
  totalEnergyP50: number;

  /**
   * Overall confidence score for the forecast (0-100)
   */
  confidenceScore: number;

  /**
   * Accuracy metrics from back-testing (if available)
   */
  accuracy?: ForecastAccuracy;

  /**
   * Evidence chain showing forecast methodology
   */
  evidenceChain: ForecastEvidence[];
}

/**
 * Represents a single forecast data point with probabilistic values.
 * P10/P50/P90 represent different probability percentiles.
 */
export interface ForecastPoint {
  /**
   * ISO 8601 timestamp for the forecast period
   */
  timestamp: string;

  /**
   * Power forecast at 10th percentile (low estimate) in kW
   */
  powerP10: number;

  /**
   * Power forecast at 50th percentile (median/expected) in kW
   */
  powerP50: number;

  /**
   * Power forecast at 90th percentile (high estimate) in kW
   */
  powerP90: number;

  /**
   * Expected POA irradiance in W/m²
   */
  expectedIrradiance: number;

  /**
   * Expected cloud cover (0-1)
   */
  cloudCover: number;

  /**
   * Expected ambient temperature in Celsius
   */
  ambientTemp: number;

  /**
   * Clear-sky index (actual/theoretical, 0-1)
   */
  clearSkyIndex: number;

  /**
   * Confidence level for this specific point (0-100)
   */
  confidence: number;

  /**
   * Risk flag indicating forecast uncertainty level
   */
  riskFlag: ForecastRiskFlag;
}

/**
 * Evidence step in the forecast chain.
 * Shows transparency in the forecasting process.
 */
export interface ForecastEvidence {
  /**
   * Step number in the chain
   */
  step: number;

  /**
   * Name of the processing step
   */
  name: string;

  /**
   * Description of what this step does
   */
  description: string;

  /**
   * Input data used for this step
   */
  input: string;

  /**
   * Output produced by this step
   */
  output: string;

  /**
   * Confidence level for this step (0-1)
   */
  confidence: number;
}

/**
 * Solar-specific forecast evidence chain steps:
 * 1. "Weather Data Ingestion" - Satellite + NWP cloud data
 * 2. "Clear-Sky Calculation" - Theoretical max from sun position
 * 3. "Cloud Impact Model" - Apply cloud cover reduction
 * 4. "POA Conversion" - Convert GHI to plane-of-array
 * 5. "Temperature Derating" - Apply thermal losses
 * 6. "Inverter Clipping" - Cap at inverter capacity
 * 7. "Soiling Adjustment" - Apply soiling losses
 * 8. "AI Bias Correction" - ML model adjustments
 * 9. "Final Forecast" - Aggregated output
 */

/**
 * Metadata about the forecast generation.
 */
export interface ForecastMetadata {
  /**
   * Weather model used for forecast input (e.g., 'GFS', 'ECMWF', 'Satellite')
   */
  weatherModel: string;

  /**
   * Version of the forecast algorithm
   */
  algorithmVersion: string;

  /**
   * Resolution of forecast points in minutes
   */
  resolutionMinutes: number;

  /**
   * ISO 8601 timestamp of weather data used
   */
  weatherDataTimestamp: string;

  /**
   * Clear-sky model used (e.g., 'Ineichen', 'Haurwitz')
   */
  clearSkyModel: string;

  /**
   * Temperature derating coefficient used (%/°C)
   */
  tempCoefficient: number;

  /**
   * Soiling loss assumption (0-1)
   */
  soilingAssumption: number;

  /**
   * Notes or warnings about the forecast
   */
  notes: string[];
}

/**
 * Detailed forecast data for a specific site and run.
 * Contains all forecast points and associated metadata.
 */
export interface ForecastDetail {
  /**
   * Reference to the forecast run ID
   */
  runId: string;

  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Array of forecast points, ordered by timestamp
   */
  points: ForecastPoint[];

  /**
   * Additional metadata about the forecast
   */
  metadata: ForecastMetadata;
}

/**
 * Forecast accuracy metrics for model evaluation.
 */
export interface ForecastAccuracy {
  /**
   * Reference to the forecast run ID
   */
  runId: string;

  /**
   * Mean Absolute Error in kW
   */
  mae: number;

  /**
   * Root Mean Square Error in kW
   */
  rmse: number;

  /**
   * Mean Absolute Percentage Error (0-100)
   */
  mape: number;

  /**
   * Bias (positive = over-forecast, negative = under-forecast) in kW
   */
  bias: number;

  /**
   * Correlation coefficient (0-1)
   */
  correlation: number;

  /**
   * Percentage of actual values within P10-P90 range (0-100)
   */
  reliabilityScore: number;

  /**
   * Skill score vs persistence model (higher = better)
   */
  skillScore: number;
}

/**
 * Ramp event in the forecast (rapid production changes).
 */
export interface ForecastRampEvent {
  /**
   * ISO 8601 timestamp when the ramp starts
   */
  startTime: string;

  /**
   * ISO 8601 timestamp when the ramp ends
   */
  endTime: string;

  /**
   * Magnitude of the ramp in kW
   */
  magnitude: number;

  /**
   * Direction of the ramp
   */
  direction: 'up' | 'down';

  /**
   * Primary cause of the ramp
   */
  cause: 'cloud_transient' | 'sunrise' | 'sunset' | 'weather_front' | 'curtailment';

  /**
   * Confidence in the ramp prediction (0-100)
   */
  confidence: number;
}

/**
 * Daily forecast summary for a site.
 */
export interface DailyForecastSummary {
  /**
   * Date of the forecast (YYYY-MM-DD)
   */
  date: string;

  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Expected total energy production in kWh
   */
  expectedEnergyKwh: number;

  /**
   * P10 (low) energy estimate in kWh
   */
  energyP10: number;

  /**
   * P90 (high) energy estimate in kWh
   */
  energyP90: number;

  /**
   * Expected peak power in kW
   */
  peakPowerKw: number;

  /**
   * Expected peak power time (ISO 8601)
   */
  peakPowerTime: string;

  /**
   * Average cloud cover for the day (0-1)
   */
  avgCloudCover: number;

  /**
   * Overall risk level for the day
   */
  riskLevel: ForecastRiskFlag;

  /**
   * Ramp events expected during the day
   */
  rampEvents: ForecastRampEvent[];
}
