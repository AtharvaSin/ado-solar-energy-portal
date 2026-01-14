/**
 * Solar Power Calculator Utilities
 *
 * Provides functions to calculate expected power output from solar PV systems
 * using the standard solar power equation:
 *
 * P = G * A * eta * PR
 *
 * Where:
 * - P = Power output (W)
 * - G = Irradiance (W/m2), typically 1000 at STC
 * - A = Panel area (m2)
 * - eta = Panel efficiency (0.15-0.22 for modern panels)
 * - PR = Performance Ratio (0.75-0.90, accounts for losses)
 */

import type { Inverter } from '@/lib/types';

/**
 * Standard Test Conditions irradiance (W/m2)
 */
export const STC_IRRADIANCE = 1000;

/**
 * Typical Performance Ratio for well-maintained systems
 */
export const PERFORMANCE_RATIO = 0.82;

/**
 * Hours of peak sun equivalent for daily energy calculation
 */
export const PEAK_SUN_HOURS = 5.5;

/**
 * Hours in a day for energy projection
 */
export const HOURS_PER_DAY = 24;

export interface PowerCalculationInput {
  ratedPowerKwac: number; // kW AC (max output from inverter)
  ratedPowerKwp?: number; // kW DC peak (panel capacity)
  irradianceWm2: number; // W/m2
  efficiency?: number; // Inverter efficiency (0.95-0.98)
  performanceRatio?: number; // PR (0.75-0.90)
  moduleTemp?: number; // Module temperature in C
}

export interface PowerCalculationResult {
  /**
   * Expected power output in kW
   */
  expectedPowerKw: number;

  /**
   * Expected energy production in kWh (daily projection)
   */
  expectedEnergyKwh: number;

  /**
   * Capacity factor as percentage (0-100)
   */
  capacityFactor: number;

  /**
   * Irradiance used for calculation in W/m2
   */
  irradianceWm2: number;

  /**
   * Theoretical power available from irradiance (before losses)
   */
  theoreticalPowerKw: number;

  /**
   * Whether inverter is operating within normal range
   */
  operatingStatus: 'night' | 'low_irradiance' | 'operating' | 'peak' | 'clipping';
}

/**
 * Calculate temperature derating factor
 * Panels lose ~0.4% efficiency per degree above 25C
 * @param moduleTemp - Module temperature in Celsius
 * @returns Temperature derating factor (0.8-1.0)
 */
export function calculateTempDerating(moduleTemp: number = 25): number {
  const tempCoefficient = -0.004; // -0.4% per degree
  const stcTemp = 25;
  const tempDelta = moduleTemp - stcTemp;
  return Math.max(0.8, 1 + tempCoefficient * tempDelta);
}

/**
 * Calculate theoretical power available from irradiance
 * @param ratedPowerKwp - DC peak power rating in kW
 * @param irradianceWm2 - Current irradiance in W/m2
 * @returns Theoretical power in kW
 */
export function calculateTheoreticalPower(
  ratedPowerKwp: number,
  irradianceWm2: number
): number {
  // Power scales linearly with irradiance
  return ratedPowerKwp * (irradianceWm2 / STC_IRRADIANCE);
}

/**
 * Calculate actual power output considering inverter efficiency and losses
 * @param theoreticalPowerKw - Theoretical DC power in kW
 * @param efficiency - Inverter efficiency (default 0.97)
 * @param performanceRatio - System performance ratio (default 0.82)
 * @returns Actual AC power output in kW
 */
export function calculateActualPower(
  theoreticalPowerKw: number,
  efficiency: number = 0.97,
  performanceRatio: number = PERFORMANCE_RATIO
): number {
  return theoreticalPowerKw * efficiency * performanceRatio;
}

/**
 * Determine operating status based on irradiance level
 */
export function getOperatingStatus(
  irradianceWm2: number,
  capacityFactor: number
): PowerCalculationResult['operatingStatus'] {
  if (irradianceWm2 < 10) return 'night';
  if (irradianceWm2 < 100) return 'low_irradiance';
  if (capacityFactor >= 95) return 'clipping';
  if (irradianceWm2 >= 900) return 'peak';
  return 'operating';
}

/**
 * Calculate expected power output from a solar PV system
 *
 * This is the main calculation function that combines all factors:
 * - Rated capacity
 * - Current irradiance
 * - Inverter efficiency
 * - Performance ratio (accounts for soiling, shading, mismatch, etc.)
 * - Temperature derating
 * - AC power clipping at inverter limit
 *
 * @param input - Calculation input parameters
 * @returns Complete power calculation result
 */
export function calculateSolarPower(
  input: PowerCalculationInput
): PowerCalculationResult {
  const {
    ratedPowerKwac,
    ratedPowerKwp = ratedPowerKwac * 1.2, // Typical DC/AC ratio
    irradianceWm2,
    efficiency = 0.97,
    performanceRatio = PERFORMANCE_RATIO,
    moduleTemp = 35,
  } = input;

  // Calculate temperature derating
  const tempDerating = calculateTempDerating(moduleTemp);

  // Calculate theoretical DC power
  const theoreticalPowerKw = calculateTheoreticalPower(ratedPowerKwp, irradianceWm2);

  // Calculate actual AC power with all losses
  let expectedPowerKw = calculateActualPower(
    theoreticalPowerKw * tempDerating,
    efficiency,
    performanceRatio
  );

  // Clip at inverter AC limit
  expectedPowerKw = Math.min(expectedPowerKw, ratedPowerKwac);

  // Calculate capacity factor
  const capacityFactor = (expectedPowerKw / ratedPowerKwac) * 100;

  // Determine operating status
  const operatingStatus = getOperatingStatus(irradianceWm2, capacityFactor);

  // Handle night/low irradiance
  if (operatingStatus === 'night') {
    expectedPowerKw = 0;
  }

  // Calculate expected daily energy (using peak sun hours equivalent)
  const expectedEnergyKwh = expectedPowerKw * PEAK_SUN_HOURS;

  return {
    expectedPowerKw: Math.round(expectedPowerKw * 10) / 10,
    expectedEnergyKwh: Math.round(expectedEnergyKwh),
    capacityFactor: Math.round(capacityFactor * 10) / 10,
    irradianceWm2: Math.round(irradianceWm2),
    theoreticalPowerKw: Math.round(theoreticalPowerKw * 10) / 10,
    operatingStatus,
  };
}

/**
 * Calculate power for a specific inverter with given irradiance
 *
 * @param inverter - Inverter object with specifications
 * @param irradianceWm2 - Current irradiance in W/m2
 * @returns Power calculation result
 */
export function calculateInverterPower(
  inverter: Inverter,
  irradianceWm2: number
): PowerCalculationResult {
  return calculateSolarPower({
    ratedPowerKwac: inverter.ratedPowerKwac,
    ratedPowerKwp: inverter.maxDcInputKw,
    irradianceWm2,
    efficiency: inverter.efficiency / 100, // Convert from percentage
  });
}

/**
 * Calculate aggregate power for multiple inverters
 *
 * @param inverters - Array of inverters
 * @param irradianceWm2 - Current irradiance in W/m2
 * @returns Aggregate calculation result
 */
export function calculateAggregatePower(
  inverters: Inverter[],
  irradianceWm2: number
): PowerCalculationResult {
  if (inverters.length === 0) {
    return {
      expectedPowerKw: 0,
      expectedEnergyKwh: 0,
      capacityFactor: 0,
      irradianceWm2: irradianceWm2,
      theoreticalPowerKw: 0,
      operatingStatus: 'night',
    };
  }

  // Calculate power for each generating inverter
  const generatingInverters = inverters.filter(
    (i) => i.status === 'generating' || i.status === 'limited'
  );

  const results = generatingInverters.map((i) => calculateInverterPower(i, irradianceWm2));

  const totalExpectedPowerKw = results.reduce(
    (sum, r) => sum + r.expectedPowerKw,
    0
  );
  const totalTheoreticalPowerKw = results.reduce(
    (sum, r) => sum + r.theoreticalPowerKw,
    0
  );
  const totalRatedPowerKwac = generatingInverters.reduce(
    (sum, i) => sum + i.ratedPowerKwac,
    0
  );

  const capacityFactor =
    totalRatedPowerKwac > 0 ? (totalExpectedPowerKw / totalRatedPowerKwac) * 100 : 0;

  // Determine overall operating status
  let operatingStatus: PowerCalculationResult['operatingStatus'] = 'operating';
  if (irradianceWm2 < 10) operatingStatus = 'night';
  else if (irradianceWm2 < 100) operatingStatus = 'low_irradiance';
  else if (capacityFactor >= 95) operatingStatus = 'clipping';
  else if (irradianceWm2 >= 900) operatingStatus = 'peak';

  return {
    expectedPowerKw: Math.round(totalExpectedPowerKw),
    expectedEnergyKwh: Math.round(totalExpectedPowerKw * PEAK_SUN_HOURS),
    capacityFactor: Math.round(capacityFactor * 10) / 10,
    irradianceWm2: Math.round(irradianceWm2),
    theoreticalPowerKw: Math.round(totalTheoreticalPowerKw),
    operatingStatus,
  };
}

/**
 * Generate simulated irradiance based on time of day
 * For demo purposes - in production, this would come from weather API
 *
 * @param baseIrradiance - Base irradiance to vary around
 * @returns Simulated irradiance in W/m2
 */
export function getSimulatedIrradiance(baseIrradiance: number = 800): number {
  // Add some randomness (+-100 W/m2)
  const variation = (Math.random() - 0.5) * 200;
  return Math.max(0, baseIrradiance + variation);
}

// Legacy aliases for backward compatibility
export const AIR_DENSITY = STC_IRRADIANCE;
export const POWER_COEFFICIENT = PERFORMANCE_RATIO;
export const calculateSweptArea = calculateTempDerating;
export const calculateWindPower = calculateSolarPower;
export const calculateTurbinePower = calculateInverterPower;
export const getSimulatedWindSpeed = getSimulatedIrradiance;
