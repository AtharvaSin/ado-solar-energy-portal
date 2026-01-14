/**
 * Solar Calculator Module
 *
 * Contains all solar energy calculation functions including:
 * - Energy output calculations (E = A × r × H × PR)
 * - Performance metrics (PR, Specific Yield, Capacity Factor)
 * - Temperature effects and derating
 * - Solar position calculations
 *
 * Based on IEC 61724 standards and industry best practices.
 */

// ============================================================================
// TYPES
// ============================================================================

export interface EnergyOutputParams {
  /** Total panel area in square meters (A) */
  panelAreaM2: number;
  /** Panel efficiency as decimal, typically 0.15-0.22 (r) */
  panelEfficiency: number;
  /** Solar irradiance in kWh/m² (H) */
  irradianceKwhM2: number;
  /** Performance ratio as decimal, typically 0.75-0.85 (PR) */
  performanceRatio: number;
}

export interface InstantaneousPowerParams {
  /** POA irradiance in W/m² (G) */
  irradianceWm2: number;
  /** Panel area in square meters (A) */
  panelAreaM2: number;
  /** Panel efficiency as decimal (η) */
  panelEfficiency: number;
  /** Current module temperature in Celsius */
  moduleTemp: number;
  /** Temperature coefficient in %/°C, typically -0.4 */
  tempCoefficient?: number;
  /** Reference temperature in Celsius, typically 25 */
  referenceTemp?: number;
}

export interface PerformanceRatioParams {
  /** Measured AC energy output in kWh */
  actualEnergyKwh: number;
  /** Rated DC peak capacity in kWp */
  installedCapacityKwp: number;
  /** Plane of array irradiance in kWh/m² */
  poaIrradianceKwhM2: number;
  /** Reference irradiance in W/m², typically 1000 */
  referenceIrradiance?: number;
}

export interface CapacityFactorParams {
  /** Actual energy produced in kWh */
  actualEnergyKwh: number;
  /** Rated capacity in kW */
  ratedCapacityKw: number;
  /** Number of hours in the period */
  hoursInPeriod: number;
}

export interface TempDeratingParams {
  /** Current module temperature in Celsius */
  moduleTemp: number;
  /** Reference temperature in Celsius, default 25 */
  referenceTemp?: number;
  /** Temperature coefficient in %/°C, default -0.4 */
  tempCoefficient?: number;
}

export interface ModuleTempParams {
  /** Ambient temperature in Celsius */
  ambientTemp: number;
  /** Irradiance in W/m² */
  irradianceWm2: number;
  /** Nominal Operating Cell Temperature in Celsius, default 45 */
  noct?: number;
}

export interface POAIrradianceParams {
  /** Global Horizontal Irradiance in W/m² */
  ghiWm2: number;
  /** Panel tilt angle in degrees */
  tiltAngle: number;
  /** Sun elevation angle in degrees */
  sunElevation: number;
  /** Cloud cover as decimal (0-1) */
  cloudCover?: number;
}

export interface SolarPosition {
  /** Sun elevation above horizon in degrees */
  elevation: number;
  /** Sun azimuth from north in degrees */
  azimuth: number;
  /** Zenith angle in degrees */
  zenith: number;
  /** Hour angle in degrees */
  hourAngle: number;
  /** Solar declination in degrees */
  declination: number;
  /** Sunrise time */
  sunrise: Date;
  /** Sunset time */
  sunset: Date;
  /** Solar noon time */
  solarNoon: Date;
  /** Is sun above horizon */
  isDaytime: boolean;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/** Standard Test Conditions (STC) irradiance in W/m² */
export const STC_IRRADIANCE = 1000;

/** Standard Test Conditions (STC) temperature in Celsius */
export const STC_TEMPERATURE = 25;

/** Default temperature coefficient for crystalline silicon (%/°C) */
export const DEFAULT_TEMP_COEFFICIENT = -0.4;

/** Default NOCT (Nominal Operating Cell Temperature) in Celsius */
export const DEFAULT_NOCT = 45;

/** Solar constant in W/m² */
export const SOLAR_CONSTANT = 1361;

/** Typical Performance Ratio range */
export const PR_RANGE = { min: 0.75, max: 0.90 };

/** Typical Capacity Factor range for solar */
export const CF_RANGE = { min: 0.15, max: 0.25 };

/** UAE average annual irradiance in kWh/m²/year */
export const UAE_ANNUAL_IRRADIANCE = 2100;

// ============================================================================
// ENERGY CALCULATIONS
// ============================================================================

/**
 * Calculate energy output using the fundamental solar equation.
 * E = A × r × H × PR
 *
 * @param params - Energy output parameters
 * @returns Energy output in kWh
 */
export function calculateEnergyOutput(params: EnergyOutputParams): number {
  const { panelAreaM2, panelEfficiency, irradianceKwhM2, performanceRatio } = params;

  if (panelAreaM2 <= 0 || panelEfficiency <= 0 || irradianceKwhM2 < 0 || performanceRatio <= 0) {
    return 0;
  }

  return panelAreaM2 * panelEfficiency * irradianceKwhM2 * performanceRatio;
}

/**
 * Calculate instantaneous power output with temperature correction.
 * P = G × A × η × Tf
 *
 * @param params - Power calculation parameters
 * @returns Power output in kW
 */
export function calculateInstantaneousPower(params: InstantaneousPowerParams): number {
  const {
    irradianceWm2,
    panelAreaM2,
    panelEfficiency,
    moduleTemp,
    tempCoefficient = DEFAULT_TEMP_COEFFICIENT,
    referenceTemp = STC_TEMPERATURE,
  } = params;

  if (irradianceWm2 <= 0 || panelAreaM2 <= 0 || panelEfficiency <= 0) {
    return 0;
  }

  // Temperature derating factor
  const tempFactor = 1 + (tempCoefficient / 100) * (moduleTemp - referenceTemp);

  // Power in kW (divide by 1000 to convert W to kW)
  const powerKw = (irradianceWm2 * panelAreaM2 * panelEfficiency * tempFactor) / 1000;

  return Math.max(0, powerKw);
}

/**
 * Calculate Performance Ratio (PR) according to IEC 61724.
 * PR = Yf / Yr = (Actual Energy) / (Reference Energy)
 *
 * @param params - PR calculation parameters
 * @returns Performance ratio as decimal (0-1)
 */
export function calculatePerformanceRatio(params: PerformanceRatioParams): number {
  const {
    actualEnergyKwh,
    installedCapacityKwp,
    poaIrradianceKwhM2,
    referenceIrradiance = STC_IRRADIANCE,
  } = params;

  if (
    installedCapacityKwp <= 0 ||
    poaIrradianceKwhM2 <= 0 ||
    referenceIrradiance <= 0
  ) {
    return 0;
  }

  // Final yield (kWh/kWp)
  const finalYield = actualEnergyKwh / installedCapacityKwp;

  // Reference yield (equivalent sun hours)
  const referenceYield = poaIrradianceKwhM2 / (referenceIrradiance / 1000);

  if (referenceYield <= 0) {
    return 0;
  }

  const pr = finalYield / referenceYield;

  // Clamp to reasonable range
  return Math.max(0, Math.min(1, pr));
}

/**
 * Calculate Specific Yield (kWh/kWp).
 *
 * @param totalEnergyKwh - Total energy produced in kWh
 * @param installedCapacityKwp - Installed DC capacity in kWp
 * @returns Specific yield in kWh/kWp
 */
export function calculateSpecificYield(
  totalEnergyKwh: number,
  installedCapacityKwp: number
): number {
  if (installedCapacityKwp <= 0) {
    return 0;
  }
  return totalEnergyKwh / installedCapacityKwp;
}

/**
 * Calculate Capacity Factor.
 *
 * @param params - Capacity factor parameters
 * @returns Capacity factor as decimal (0-1)
 */
export function calculateCapacityFactor(params: CapacityFactorParams): number {
  const { actualEnergyKwh, ratedCapacityKw, hoursInPeriod } = params;

  if (ratedCapacityKw <= 0 || hoursInPeriod <= 0) {
    return 0;
  }

  const theoreticalMax = ratedCapacityKw * hoursInPeriod;
  const cf = actualEnergyKwh / theoreticalMax;

  return Math.max(0, Math.min(1, cf));
}

/**
 * Calculate Inverter Efficiency.
 *
 * @param acOutputKw - AC power output in kW
 * @param dcInputKw - DC power input in kW
 * @returns Efficiency as decimal (0-1)
 */
export function calculateInverterEfficiency(
  acOutputKw: number,
  dcInputKw: number
): number {
  if (dcInputKw <= 0) {
    return 0;
  }
  const efficiency = acOutputKw / dcInputKw;
  return Math.max(0, Math.min(1, efficiency));
}

// ============================================================================
// TEMPERATURE CALCULATIONS
// ============================================================================

/**
 * Calculate temperature derating factor.
 * Typical crystalline silicon: -0.4%/°C above 25°C
 *
 * @param params - Temperature parameters
 * @returns Derating factor (typically 0.85-1.0)
 */
export function calculateTempDerating(params: TempDeratingParams): number {
  const {
    moduleTemp,
    referenceTemp = STC_TEMPERATURE,
    tempCoefficient = DEFAULT_TEMP_COEFFICIENT,
  } = params;

  const factor = 1 + (tempCoefficient / 100) * (moduleTemp - referenceTemp);

  // Clamp to reasonable range (0.7 to 1.0)
  return Math.max(0.7, Math.min(1.0, factor));
}

/**
 * Estimate module temperature using NOCT method.
 * Tmodule = Tambient + (NOCT - 20) × (G / 800)
 *
 * @param params - Temperature estimation parameters
 * @returns Estimated module temperature in Celsius
 */
export function estimateModuleTemp(params: ModuleTempParams): number {
  const { ambientTemp, irradianceWm2, noct = DEFAULT_NOCT } = params;

  if (irradianceWm2 <= 0) {
    return ambientTemp;
  }

  return ambientTemp + (noct - 20) * (irradianceWm2 / 800);
}

// ============================================================================
// IRRADIANCE CALCULATIONS
// ============================================================================

/**
 * Estimate POA (Plane of Array) irradiance from GHI.
 * Simplified model - full calculation requires solar position algorithms.
 *
 * @param params - Irradiance parameters
 * @returns Estimated POA irradiance in W/m²
 */
export function estimatePOAIrradiance(params: POAIrradianceParams): number {
  const { ghiWm2, tiltAngle, sunElevation, cloudCover = 0 } = params;

  if (ghiWm2 <= 0 || sunElevation <= 0) {
    return 0;
  }

  // Simplified tilt factor
  const tiltRad = Math.abs(tiltAngle - (90 - sunElevation)) * (Math.PI / 180);
  const tiltFactor = Math.cos(tiltRad);

  // Cloud impact (simplified linear model)
  const clearSkyFactor = 1 - cloudCover * 0.8;

  return Math.max(0, ghiWm2 * tiltFactor * clearSkyFactor);
}

/**
 * Calculate air mass for atmospheric calculations.
 *
 * @param zenithAngle - Solar zenith angle in degrees
 * @returns Air mass value
 */
export function calculateAirMass(zenithAngle: number): number {
  if (zenithAngle >= 90) {
    return Infinity;
  }

  const zenithRad = zenithAngle * (Math.PI / 180);
  const cosZenith = Math.cos(zenithRad);

  // Kasten-Young formula
  return 1 / (cosZenith + 0.50572 * Math.pow(96.07995 - zenithAngle, -1.6364));
}

/**
 * Calculate theoretical clear-sky irradiance.
 *
 * @param sunElevation - Sun elevation in degrees
 * @param altitude - Site altitude in meters
 * @returns Clear-sky irradiance in W/m²
 */
export function calculateClearSkyIrradiance(
  sunElevation: number,
  altitude: number = 0
): number {
  if (sunElevation <= 0) {
    return 0;
  }

  const zenithAngle = 90 - sunElevation;
  const airMass = calculateAirMass(zenithAngle);

  if (!isFinite(airMass)) {
    return 0;
  }

  // Altitude correction (roughly 0.1% increase per 100m)
  const altitudeFactor = 1 + altitude / 100000;

  // Atmospheric transmittance (simplified)
  const transmittance = 0.7;

  const elevationRad = sunElevation * (Math.PI / 180);

  return (
    SOLAR_CONSTANT *
    Math.pow(transmittance, airMass) *
    Math.sin(elevationRad) *
    altitudeFactor
  );
}

// ============================================================================
// SOLAR POSITION CALCULATIONS
// ============================================================================

/**
 * Calculate solar position for a given location and time.
 * Uses simplified solar position algorithms.
 *
 * @param latitude - Latitude in degrees
 * @param longitude - Longitude in degrees
 * @param timestamp - Date/time for calculation
 * @returns Solar position data
 */
export function calculateSolarPosition(
  latitude: number,
  longitude: number,
  timestamp: Date
): SolarPosition {
  // Day of year (1-365)
  const startOfYear = new Date(timestamp.getFullYear(), 0, 0);
  const diff = timestamp.getTime() - startOfYear.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  // Solar declination (degrees)
  const declination =
    23.45 * Math.sin(((360 / 365) * (dayOfYear - 81)) * (Math.PI / 180));

  // Time in hours (local time)
  const hours = timestamp.getHours() + timestamp.getMinutes() / 60;

  // Equation of time (minutes)
  const B = ((360 / 365) * (dayOfYear - 81)) * (Math.PI / 180);
  const eot =
    9.87 * Math.sin(2 * B) -
    7.53 * Math.cos(B) -
    1.5 * Math.sin(B);

  // Time correction factor
  const standardMeridian = Math.round(longitude / 15) * 15;
  const timeCorrection = 4 * (longitude - standardMeridian) + eot;

  // Local solar time
  const localSolarTime = hours + timeCorrection / 60;

  // Hour angle (degrees)
  const hourAngle = 15 * (localSolarTime - 12);

  // Convert to radians
  const latRad = latitude * (Math.PI / 180);
  const decRad = declination * (Math.PI / 180);
  const hourRad = hourAngle * (Math.PI / 180);

  // Solar elevation angle
  const sinElevation =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(hourRad);
  const elevation = Math.asin(sinElevation) * (180 / Math.PI);

  // Solar azimuth angle
  const cosAzimuth =
    (Math.sin(decRad) * Math.cos(latRad) -
      Math.cos(decRad) * Math.sin(latRad) * Math.cos(hourRad)) /
    Math.cos(elevation * (Math.PI / 180));
  let azimuth = Math.acos(Math.max(-1, Math.min(1, cosAzimuth))) * (180 / Math.PI);

  if (hourAngle > 0) {
    azimuth = 360 - azimuth;
  }

  // Zenith angle
  const zenith = 90 - elevation;

  // Sunrise/sunset calculation
  const cosHourAngleSunrise =
    -Math.tan(latRad) * Math.tan(decRad);

  let sunriseHour = 12;
  let sunsetHour = 12;

  if (Math.abs(cosHourAngleSunrise) < 1) {
    const hourAngleSunrise =
      Math.acos(cosHourAngleSunrise) * (180 / Math.PI);
    sunriseHour = 12 - hourAngleSunrise / 15 - timeCorrection / 60;
    sunsetHour = 12 + hourAngleSunrise / 15 - timeCorrection / 60;
  }

  const sunrise = new Date(timestamp);
  sunrise.setHours(Math.floor(sunriseHour), (sunriseHour % 1) * 60, 0, 0);

  const sunset = new Date(timestamp);
  sunset.setHours(Math.floor(sunsetHour), (sunsetHour % 1) * 60, 0, 0);

  const solarNoon = new Date(timestamp);
  solarNoon.setHours(12, -timeCorrection, 0, 0);

  return {
    elevation,
    azimuth,
    zenith,
    hourAngle,
    declination,
    sunrise,
    sunset,
    solarNoon,
    isDaytime: elevation > 0,
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Convert energy to equivalent CO2 offset.
 * Uses UAE grid emission factor.
 *
 * @param energyKwh - Energy in kWh
 * @param emissionFactor - CO2 emission factor in kg/kWh (default 0.45 for UAE)
 * @returns CO2 offset in tonnes
 */
export function calculateCO2Offset(
  energyKwh: number,
  emissionFactor: number = 0.45
): number {
  return (energyKwh * emissionFactor) / 1000;
}

/**
 * Convert capacity in different units.
 */
export const capacityConversion = {
  kwToMw: (kw: number): number => kw / 1000,
  mwToKw: (mw: number): number => mw * 1000,
  kwpToKwac: (kwp: number, dcAcRatio: number = 1.2): number => kwp / dcAcRatio,
  kwacToKwp: (kwac: number, dcAcRatio: number = 1.2): number => kwac * dcAcRatio,
};

/**
 * Format power value with appropriate unit.
 *
 * @param powerKw - Power in kW
 * @returns Formatted string with unit
 */
export function formatPower(powerKw: number): string {
  if (powerKw >= 1000) {
    return `${(powerKw / 1000).toFixed(2)} MW`;
  }
  return `${powerKw.toFixed(1)} kW`;
}

/**
 * Format energy value with appropriate unit.
 *
 * @param energyKwh - Energy in kWh
 * @returns Formatted string with unit
 */
export function formatEnergy(energyKwh: number): string {
  if (energyKwh >= 1000000) {
    return `${(energyKwh / 1000000).toFixed(2)} GWh`;
  }
  if (energyKwh >= 1000) {
    return `${(energyKwh / 1000).toFixed(2)} MWh`;
  }
  return `${energyKwh.toFixed(1)} kWh`;
}

/**
 * Format irradiance value.
 *
 * @param irradianceWm2 - Irradiance in W/m²
 * @returns Formatted string
 */
export function formatIrradiance(irradianceWm2: number): string {
  return `${irradianceWm2.toFixed(0)} W/m²`;
}

/**
 * Calculate peak sun hours from irradiance data.
 *
 * @param irradianceReadings - Array of irradiance readings in W/m²
 * @param intervalMinutes - Interval between readings
 * @returns Peak sun hours
 */
export function calculatePeakSunHours(
  irradianceReadings: number[],
  intervalMinutes: number
): number {
  const totalWm2 = irradianceReadings.reduce((sum, val) => sum + val, 0);
  const totalHours = (irradianceReadings.length * intervalMinutes) / 60;

  if (totalHours <= 0) {
    return 0;
  }

  const avgIrradiance = totalWm2 / irradianceReadings.length;
  return (avgIrradiance * totalHours) / STC_IRRADIANCE;
}
