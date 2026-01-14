/**
 * SCADA Timeseries Type Definitions
 *
 * This module contains TypeScript interfaces for SCADA (Supervisory Control
 * and Data Acquisition) data, including real-time sensor readings and
 * timeseries data structures for solar PV operations.
 * Updated for SolarOps Portal.
 */

import type { InverterStatus } from './inverter';

/**
 * Represents a single SCADA data point with all sensor readings.
 * These readings are typically captured at 1-10 second intervals.
 */
export interface ScadaPoint {
  /**
   * ISO 8601 timestamp of the measurement
   */
  timestamp: string;

  // ----- Power Metrics -----

  /**
   * DC power input in kilowatts
   */
  dcPower: number;

  /**
   * AC power output in kilowatts
   */
  acPower: number;

  /**
   * Reactive power in kVAR
   */
  reactivePower: number;

  /**
   * Power factor (-1 to 1, typically 0.95-1.0)
   */
  powerFactor: number;

  // ----- DC Side -----

  /**
   * Combined DC voltage in volts
   */
  dcVoltage: number;

  /**
   * Combined DC current in amps
   */
  dcCurrent: number;

  /**
   * Per-channel MPPT voltages in volts
   */
  mpptVoltage: number[];

  /**
   * Per-channel MPPT currents in amps
   */
  mpptCurrent: number[];

  // ----- AC Side -----

  /**
   * Phase L1 voltage in volts
   */
  acVoltageL1: number;

  /**
   * Phase L2 voltage in volts
   */
  acVoltageL2: number;

  /**
   * Phase L3 voltage in volts
   */
  acVoltageL3: number;

  /**
   * Phase L1 current in amps
   */
  acCurrentL1: number;

  /**
   * Phase L2 current in amps
   */
  acCurrentL2: number;

  /**
   * Phase L3 current in amps
   */
  acCurrentL3: number;

  /**
   * Grid frequency in Hz
   */
  gridFrequency: number;

  // ----- Environmental -----

  /**
   * Plane of Array irradiance in W/m²
   */
  poaIrradiance: number;

  /**
   * Global Horizontal Irradiance in W/m²
   */
  ghiIrradiance: number;

  /**
   * Ambient air temperature in degrees Celsius
   */
  ambientTemp: number;

  /**
   * Module/panel temperature in degrees Celsius
   */
  moduleTemp: number;

  /**
   * Wind speed in m/s (affects module cooling)
   */
  windSpeed: number;

  /**
   * Relative humidity percentage (0-100)
   */
  humidity: number;

  // ----- Performance -----

  /**
   * Inverter conversion efficiency (AC/DC, 0-100%)
   */
  efficiency: number;

  /**
   * Performance ratio (0-1, typically 0.75-0.90)
   */
  performanceRatio: number;

  /**
   * Cumulative specific yield (kWh/kWp)
   */
  specificYield: number;

  // ----- Status -----

  /**
   * Current inverter status
   */
  inverterStatus: InverterStatus;

  /**
   * Availability flag (0 = unavailable, 1 = available)
   */
  availability: 0 | 1;

  /**
   * Whether curtailment is currently active
   */
  curtailmentActive: boolean;

  /**
   * Reason for curtailment if active
   */
  curtailmentReason?: string;
}

/**
 * Represents the resolution of timeseries data.
 * - 'raw': Original sensor resolution (1-10 seconds)
 * - '1min': 1-minute aggregated data
 * - '10min': 10-minute aggregated data (industry standard)
 * - '1hour': Hourly aggregated data
 * - '1day': Daily aggregated data
 */
export type ScadaResolution = 'raw' | '1min' | '10min' | '1hour' | '1day';

/**
 * Represents a collection of SCADA data points for an inverter.
 * Used for historical analysis and trend visualization.
 */
export interface ScadaTimeseries {
  /**
   * Reference to the inverter ID
   */
  inverterId: string;

  /**
   * Array of SCADA data points, ordered by timestamp
   */
  points: ScadaPoint[];

  /**
   * ISO 8601 timestamp of the first data point
   */
  startTime: string;

  /**
   * ISO 8601 timestamp of the last data point
   */
  endTime: string;

  /**
   * Time resolution of the data points
   */
  resolution: ScadaResolution;
}

/**
 * Aggregated SCADA statistics for a time period.
 */
export interface ScadaAggregation {
  /**
   * Reference to the inverter ID
   */
  inverterId: string;

  /**
   * Start of the aggregation period (ISO 8601)
   */
  periodStart: string;

  /**
   * End of the aggregation period (ISO 8601)
   */
  periodEnd: string;

  /**
   * Average AC power output in kilowatts
   */
  avgPowerKw: number;

  /**
   * Maximum AC power output in kilowatts
   */
  maxPowerKw: number;

  /**
   * Total energy produced in kilowatt-hours
   */
  energyKwh: number;

  /**
   * Average POA irradiance in W/m²
   */
  avgIrradiance: number;

  /**
   * Maximum POA irradiance in W/m²
   */
  maxIrradiance: number;

  /**
   * Peak sun hours (PSH) for the period
   */
  peakSunHours: number;

  /**
   * Average module temperature in Celsius
   */
  avgModuleTemp: number;

  /**
   * Maximum module temperature in Celsius
   */
  maxModuleTemp: number;

  /**
   * Average performance ratio (0-1)
   */
  avgPerformanceRatio: number;

  /**
   * Average conversion efficiency (0-100%)
   */
  avgEfficiency: number;

  /**
   * Availability percentage (0-100)
   */
  availability: number;

  /**
   * Capacity factor percentage (0-100)
   */
  capacityFactor: number;

  /**
   * Specific yield (kWh/kWp)
   */
  specificYield: number;
}

/**
 * Real-time SCADA snapshot for dashboard displays.
 */
export interface ScadaSnapshot {
  /**
   * Reference to the inverter ID
   */
  inverterId: string;

  /**
   * Current SCADA readings
   */
  current: ScadaPoint;

  /**
   * Previous reading for trend calculation
   */
  previous: ScadaPoint;

  /**
   * Timestamp when the snapshot was captured (ISO 8601)
   */
  capturedAt: string;
}

/**
 * Weather station data point.
 */
export interface WeatherStationPoint {
  /**
   * ISO 8601 timestamp of the measurement
   */
  timestamp: string;

  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Global Horizontal Irradiance in W/m²
   */
  ghiIrradiance: number;

  /**
   * Direct Normal Irradiance in W/m²
   */
  dniIrradiance: number;

  /**
   * Diffuse Horizontal Irradiance in W/m²
   */
  dhiIrradiance: number;

  /**
   * Plane of Array Irradiance in W/m²
   */
  poaIrradiance: number;

  /**
   * Ambient air temperature in Celsius
   */
  ambientTemp: number;

  /**
   * Module temperature in Celsius (from reference cell)
   */
  moduleTemp: number;

  /**
   * Wind speed in m/s
   */
  windSpeed: number;

  /**
   * Wind direction in degrees (0-360)
   */
  windDirection: number;

  /**
   * Relative humidity percentage (0-100)
   */
  humidity: number;

  /**
   * Atmospheric pressure in hPa
   */
  pressure: number;

  /**
   * Rainfall in mm (cumulative since last reading)
   */
  rainfall: number;

  /**
   * Soiling index (0-1, where 1 = clean)
   */
  soilingIndex: number;

  /**
   * Clear-sky index (actual irradiance / theoretical clear-sky irradiance)
   */
  clearSkyIndex: number;
}

// Legacy alias for backward compatibility
export type TurbineId = string;
