/**
 * Mock SCADA Timeseries Data for Solar PV Operations
 *
 * Contains 48 hours of 10-minute SCADA data for each inverter.
 * Includes realistic sensor readings with solar daily patterns
 * and some anomalous patterns for predictive maintenance scenarios.
 *
 * Industry-standard refinements:
 * - UAE climate: 27-50°C ambient temperature range
 * - Module temperatures: up to 70°C under extreme conditions
 * - Peak irradiance: 1000-1050 W/m² (UAE max)
 * - Site-specific humidity: coastal (60-90%), inland (10-40%)
 * - Soiling index: 0.92-0.98 typical
 * - NOCT varies by module type: bifacial (42°C), mono (45°C), poly (47°C)
 */

import type { ScadaPoint, ScadaTimeseries, ScadaAggregation } from '@/lib/types/scada';
import type { InverterStatus } from '@/lib/types/inverter';
import { mockInverters } from './inverters';

/**
 * Site-specific environmental parameters
 * Based on UAE geography and climate zones
 */
interface SiteClimateParams {
  /** Coastal proximity affects humidity */
  isCoastal: boolean;
  /** Altitude affects temperature and air mass */
  altitude: number;
  /** NOCT varies by panel type (°C) */
  noct: number;
  /** Base soiling factor for the site */
  baseSoilingIndex: number;
  /** Days since last cleaning affects soiling */
  daysSinceLastCleaning: number;
}

const siteClimateParams: Record<string, SiteClimateParams> = {
  'site-001': { isCoastal: false, altitude: 280, noct: 42, baseSoilingIndex: 0.96, daysSinceLastCleaning: 12 }, // Noor Abu Dhabi - bifacial
  'site-002': { isCoastal: false, altitude: 110, noct: 42, baseSoilingIndex: 0.97, daysSinceLastCleaning: 8 },  // Al Dhafra - bifacial
  'site-003': { isCoastal: false, altitude: 125, noct: 45, baseSoilingIndex: 0.94, daysSinceLastCleaning: 18 }, // MBR - mono
  'site-004': { isCoastal: false, altitude: 450, noct: 45, baseSoilingIndex: 0.98, daysSinceLastCleaning: 5 },  // Hatta - mono (cooler)
  'site-005': { isCoastal: true, altitude: 25, noct: 47, baseSoilingIndex: 0.93, daysSinceLastCleaning: 21 },   // Masdar - poly (coastal)
};

/**
 * Inverter IDs with anomalous patterns for health case correlation
 * Uses new consistent ID format (inv-001, inv-002, etc.)
 */
const anomalousInverters: Record<string, 'igbt_temp' | 'string_imbalance' | 'mppt_loss' | 'soiling_heavy'> = {
  'inv-006': 'igbt_temp',         // Site 1 - IGBT temperature trending high
  'inv-142': 'string_imbalance',  // Site 3 - String voltage imbalance (MBR)
  'inv-198': 'mppt_loss',         // Site 4 - MPPT tracking loss (Hatta)
  'inv-225': 'soiling_heavy',     // Site 5 - Heavy soiling (Masdar urban dust)
};

/**
 * Solar constants for UAE/GCC region
 * Updated with industry-standard values
 */
const SOLAR_CONSTANTS = {
  /** Temperature coefficient for power (%/°C above 25°C) */
  TEMP_COEFFICIENT_MONO: -0.0035,  // -0.35% per degree (mono/bifacial)
  TEMP_COEFFICIENT_POLY: -0.0040,  // -0.40% per degree (polycrystalline)
  /** Reference temperature for STC in Celsius */
  STC_TEMP: 25,
  /** Grid frequency Hz */
  GRID_FREQUENCY: 50,
  /** Nominal AC voltage */
  AC_VOLTAGE_NOMINAL: 690,
  /** Peak irradiance cap for UAE */
  MAX_IRRADIANCE: 1050,
  /** Minimum irradiance for generation */
  MIN_IRRADIANCE_THRESHOLD: 50,
};

/**
 * Get site ID from inverter ID
 */
const getSiteIdFromInverterId = (inverterId: string): string => {
  const inverter = mockInverters.find(inv => inv.id === inverterId);
  return inverter?.siteId || 'site-001';
};

/**
 * Calculate Plane of Array (POA) irradiance based on hour of day
 * Simulates typical clear-sky irradiance in UAE/GCC region
 * Capped at 1050 W/m² for realistic UAE conditions
 */
function calculatePoaIrradiance(hourOfDay: number, minuteOfHour: number, altitude: number): number {
  const timeDecimal = hourOfDay + minuteOfHour / 60;

  // Night hours: no irradiance
  if (timeDecimal < 5.5 || timeDecimal >= 18.5) {
    return 0;
  }

  // Sunrise/sunset ramps (5.5-7h and 17-18.5h)
  if (timeDecimal >= 5.5 && timeDecimal < 7) {
    const rampProgress = (timeDecimal - 5.5) / 1.5;
    return Math.pow(rampProgress, 1.5) * 200;
  }

  if (timeDecimal >= 17 && timeDecimal < 18.5) {
    const rampProgress = 1 - (timeDecimal - 17) / 1.5;
    return Math.pow(rampProgress, 1.5) * 450;
  }

  // Main daylight hours (7-17h)
  const solarNoon = 12.3; // UAE solar noon
  const halfDayLength = 5.0;

  const angleFromNoon = Math.abs(timeDecimal - solarNoon) / halfDayLength * (Math.PI / 2);

  // Peak irradiance: 980-1050 W/m² (capped at realistic UAE max)
  // Higher altitude = slightly more irradiance (less atmospheric absorption)
  const altitudeBonus = Math.min(altitude / 1000, 0.02); // Up to 2% bonus
  let peakIrradiance = 980 + Math.random() * 50 + altitudeBonus * 1000;
  peakIrradiance = Math.min(peakIrradiance, SOLAR_CONSTANTS.MAX_IRRADIANCE);

  let irradiance = peakIrradiance * Math.cos(angleFromNoon);

  // Cloud variability (UAE is mostly clear, but some variation)
  irradiance *= (0.95 + Math.random() * 0.05);

  return Math.max(0, Math.min(irradiance, SOLAR_CONSTANTS.MAX_IRRADIANCE));
}

/**
 * Calculate GHI from POA
 */
function calculateGhiFromPoa(poa: number, trackerType: 'fixed' | 'single_axis'): number {
  // GHI to POA ratio depends on tracking
  const ratio = trackerType === 'single_axis' ? 0.82 + Math.random() * 0.06 : 0.88 + Math.random() * 0.07;
  return poa * ratio;
}

/**
 * Calculate ambient temperature based on hour of day (UAE climate)
 * Updated with more extreme UAE summer temperatures (27-50°C)
 */
function calculateAmbientTemp(hourOfDay: number, isCoastal: boolean, altitude: number): number {
  // Base temperature range
  // UAE inland: min 27°C at dawn, max 48-50°C at 2-3PM
  // Coastal: min 29°C, max 43-45°C (more humidity moderates extremes)
  // Higher altitude: cooler by ~6.5°C per 1000m

  const altitudeCooling = altitude * 0.0065; // 6.5°C per 1000m

  let minTemp = isCoastal ? 29 : 27;
  let maxTemp = isCoastal ? 44 : 50;

  minTemp -= altitudeCooling;
  maxTemp -= altitudeCooling;

  const tempRange = maxTemp - minTemp;
  const peakHour = 14.5;
  const minHour = 5;

  let normalizedHour: number;
  if (hourOfDay >= minHour && hourOfDay <= peakHour) {
    normalizedHour = (hourOfDay - minHour) / (peakHour - minHour);
  } else if (hourOfDay > peakHour) {
    normalizedHour = 1 - (hourOfDay - peakHour) / (24 - peakHour + minHour);
  } else {
    normalizedHour = (24 - minHour + hourOfDay) / (24 - peakHour + minHour);
    normalizedHour = 1 - normalizedHour;
  }

  const temp = minTemp + tempRange * Math.sin(normalizedHour * Math.PI / 2);
  return temp + (Math.random() - 0.5) * 2;
}

/**
 * Calculate module temperature using NOCT model
 * Updated to reach up to 70°C under extreme conditions
 */
function calculateModuleTemp(ambientTemp: number, poaIrradiance: number, noct: number, windSpeed: number): number {
  if (poaIrradiance <= 0) {
    return ambientTemp;
  }

  // Standard NOCT formula: Tmod = Tamb + (NOCT - 20) * (G / 800)
  // Wind correction: higher wind = better cooling
  const windCoolingFactor = Math.max(0.8, 1 - windSpeed * 0.02); // Up to 20% cooling with high wind

  const tempRise = (noct - 20) * (poaIrradiance / 800) * windCoolingFactor;
  let moduleTemp = ambientTemp + tempRise;

  // Add random variation for sensor noise
  moduleTemp += (Math.random() - 0.5) * 2;

  // Cap at realistic maximum (modules can reach 70-75°C in UAE summer)
  return Math.min(moduleTemp, 75);
}

/**
 * Calculate humidity based on time and site location
 */
function calculateHumidity(hourOfDay: number, isCoastal: boolean): number {
  // Coastal areas: 60-90% early morning, 40-70% afternoon
  // Inland desert: 10-40% typical, higher at dawn

  const isDawn = hourOfDay >= 4 && hourOfDay <= 8;

  if (isCoastal) {
    return isDawn
      ? 70 + Math.random() * 20  // 70-90% dawn
      : 40 + Math.random() * 25; // 40-65% day
  } else {
    return isDawn
      ? 25 + Math.random() * 20  // 25-45% dawn
      : 10 + Math.random() * 25; // 10-35% day
  }
}

/**
 * Calculate soiling index for a given inverter
 * Soiling increases over time since last cleaning
 */
function calculateSoilingIndex(baseSoilingIndex: number, daysSinceLastCleaning: number, inverterId: string): number {
  // Soiling rate: ~0.3% per day typical in UAE
  const dailySoilingRate = 0.003;
  const soilingLoss = daysSinceLastCleaning * dailySoilingRate;

  let soilingIndex = baseSoilingIndex - soilingLoss;

  // Heavy soiling anomaly
  if (anomalousInverters[inverterId] === 'soiling_heavy') {
    soilingIndex -= 0.08 + Math.random() * 0.04; // Additional 8-12% soiling
  }

  // Add small random variation
  soilingIndex += (Math.random() - 0.5) * 0.01;

  return Math.max(0.85, Math.min(soilingIndex, 1.0));
}

/**
 * Calculate temperature derating factor
 */
function calculateTempDerating(moduleTemp: number, isPoly: boolean): number {
  const tempDelta = moduleTemp - SOLAR_CONSTANTS.STC_TEMP;
  if (tempDelta <= 0) {
    return 1.0;
  }

  const tempCoeff = isPoly ? SOLAR_CONSTANTS.TEMP_COEFFICIENT_POLY : SOLAR_CONSTANTS.TEMP_COEFFICIENT_MONO;
  const derating = 1 + tempCoeff * tempDelta;
  return Math.max(0.65, Math.min(1.0, derating)); // Can derate up to 35%
}

/**
 * Generate MPPT voltages and currents for an inverter
 */
function generateMpptData(
  mpptChannels: number,
  dcPower: number,
  baseVoltage: number,
  inverterId: string,
  hourIndex: number
): { voltages: number[]; currents: number[] } {
  const voltages: number[] = [];
  const currents: number[] = [];
  const isAnomalous = anomalousInverters[inverterId];

  const powerPerChannel = dcPower / mpptChannels;

  for (let i = 0; i < mpptChannels; i++) {
    let voltage = baseVoltage + (Math.random() - 0.5) * 25;
    let current = powerPerChannel > 0 ? (powerPerChannel * 1000) / voltage : 0;

    // String imbalance anomaly
    if (isAnomalous === 'string_imbalance' && (i === 2 || i === 3)) {
      voltage *= 0.82 + Math.random() * 0.05;
      if (hourIndex % 8 === 0) {
        voltage *= 0.72 + Math.random() * 0.1;
      }
    }

    // MPPT tracking loss anomaly
    if (isAnomalous === 'mppt_loss') {
      const oscillation = Math.sin(hourIndex * 0.5) * 0.18;
      voltage *= 1 + oscillation;
      current *= (1 - Math.abs(oscillation) * 0.35);
      if (hourIndex % 18 === 0) {
        current *= 0.35 + Math.random() * 0.2;
      }
    }

    voltages.push(Math.round(voltage * 10) / 10);
    currents.push(Math.round(Math.max(0, current) * 100) / 100);
  }

  return { voltages, currents };
}

/**
 * Generate a single SCADA point with realistic solar PV values
 */
function generateScadaPoint(
  timestamp: Date,
  inverterId: string,
  ratedPowerKwac: number,
  mpptChannels: number,
  status: InverterStatus,
  hourIndex: number,
  inverterEfficiency: number
): ScadaPoint {
  const isAnomalous = anomalousInverters[inverterId];
  const hourOfDay = timestamp.getUTCHours();
  const minuteOfHour = timestamp.getUTCMinutes();

  const siteId = getSiteIdFromInverterId(inverterId);
  const climate = siteClimateParams[siteId] || siteClimateParams['site-001'];
  const isPoly = siteId === 'site-005'; // Masdar uses poly

  // Calculate environmental conditions
  const poaIrradiance = calculatePoaIrradiance(hourOfDay, minuteOfHour, climate.altitude);
  const ghiIrradiance = calculateGhiFromPoa(poaIrradiance, siteId === 'site-004' ? 'fixed' : 'single_axis');
  const ambientTemp = calculateAmbientTemp(hourOfDay, climate.isCoastal, climate.altitude);
  const windSpeed = 1.5 + Math.random() * 5; // 1.5-6.5 m/s
  const moduleTemp = calculateModuleTemp(ambientTemp, poaIrradiance, climate.noct, windSpeed);
  const tempDerating = calculateTempDerating(moduleTemp, isPoly);
  const humidity = calculateHumidity(hourOfDay, climate.isCoastal);
  const soilingIndex = calculateSoilingIndex(climate.baseSoilingIndex, climate.daysSinceLastCleaning, inverterId);

  // Determine inverter operating status
  let inverterStatus: InverterStatus = status;
  let availability: 0 | 1 = 1;
  let curtailmentActive = false;
  let curtailmentReason: string | undefined;

  if (status === 'offline' || status === 'fault' || status === 'maintenance') {
    availability = 0;
    inverterStatus = status;
  } else if (poaIrradiance < SOLAR_CONSTANTS.MIN_IRRADIANCE_THRESHOLD) {
    inverterStatus = 'standby';
  } else if (status === 'limited') {
    curtailmentActive = true;
    curtailmentReason = 'Grid dispatch limitation';
  }

  // Calculate power output
  let dcPower = 0;
  let acPower = 0;
  let efficiency = 0;
  let performanceRatio = 0;

  if (availability === 1 && poaIrradiance > SOLAR_CONSTANTS.MIN_IRRADIANCE_THRESHOLD && inverterStatus !== 'standby') {
    const dcRatedPower = ratedPowerKwac * 1.25;
    const systemLosses = 0.97 * soilingIndex; // Include soiling

    const irradianceRatio = poaIrradiance / 1000;
    dcPower = dcRatedPower * irradianceRatio * tempDerating * systemLosses;

    if (curtailmentActive) {
      dcPower *= 0.35 + Math.random() * 0.2;
    }

    // Apply anomaly effects
    if (isAnomalous === 'igbt_temp') {
      const anomalyProgress = hourIndex / 288;
      dcPower *= 1 - anomalyProgress * 0.18;
    }

    if (isAnomalous === 'mppt_loss') {
      dcPower *= 0.65 + Math.random() * 0.2;
    }

    if (isAnomalous === 'soiling_heavy') {
      dcPower *= 0.88 + Math.random() * 0.05;
    }

    let effectiveEfficiency = inverterEfficiency;
    const loadRatio = dcPower / dcRatedPower;
    if (loadRatio < 0.1) {
      effectiveEfficiency *= 0.88;
    } else if (loadRatio < 0.3) {
      effectiveEfficiency *= 0.94;
    }

    if (isAnomalous === 'igbt_temp') {
      const anomalyProgress = hourIndex / 288;
      effectiveEfficiency *= 1 - anomalyProgress * 0.10;
    }

    acPower = dcPower * effectiveEfficiency;
    acPower = Math.min(acPower, ratedPowerKwac);
    dcPower = Math.min(dcPower, ratedPowerKwac * 1.30);

    efficiency = dcPower > 0 ? (acPower / dcPower) * 100 : 0;

    const referenceYield = ratedPowerKwac * irradianceRatio;
    performanceRatio = referenceYield > 0 ? acPower / referenceYield : 0;
    performanceRatio = Math.min(performanceRatio, 1.0);
  }

  // DC side calculations
  const baseDcVoltage = dcPower > 0 ? 1050 + Math.random() * 150 : 0;
  const dcVoltage = baseDcVoltage;
  const dcCurrent = dcVoltage > 0 ? (dcPower * 1000) / dcVoltage : 0;

  const mpptData = generateMpptData(mpptChannels, dcPower, baseDcVoltage, inverterId, hourIndex);

  // AC side calculations
  const acVoltageBase = SOLAR_CONSTANTS.AC_VOLTAGE_NOMINAL;
  const acVoltageL1 = acPower > 0 ? acVoltageBase + (Math.random() - 0.5) * 10 : 0;
  const acVoltageL2 = acPower > 0 ? acVoltageBase + (Math.random() - 0.5) * 10 : 0;
  const acVoltageL3 = acPower > 0 ? acVoltageBase + (Math.random() - 0.5) * 10 : 0;

  const powerFactor = acPower > 0 ? 0.985 + Math.random() * 0.015 : 1.0;
  const acCurrentBase = acPower > 0 ? (acPower * 1000) / (Math.sqrt(3) * acVoltageBase * powerFactor) : 0;
  const acCurrentL1 = acCurrentBase * (0.98 + Math.random() * 0.04);
  const acCurrentL2 = acCurrentBase * (0.98 + Math.random() * 0.04);
  const acCurrentL3 = acCurrentBase * (0.98 + Math.random() * 0.04);

  const reactivePower = acPower > 0 ? acPower * Math.tan(Math.acos(powerFactor)) : 0;
  const gridFrequency = acPower > 0 ? SOLAR_CONSTANTS.GRID_FREQUENCY + (Math.random() - 0.5) * 0.08 : 0;

  const effectiveHours = Math.max(0, hourOfDay - 6 + minuteOfHour / 60);
  const specificYield = acPower > 0
    ? (effectiveHours * 0.75 + performanceRatio * 0.5)
    : hourOfDay >= 18 ? 4.8 + Math.random() * 0.6 : 0;

  return {
    timestamp: timestamp.toISOString(),
    dcPower: Math.round(Math.max(0, dcPower) * 10) / 10,
    acPower: Math.round(Math.max(0, acPower) * 10) / 10,
    reactivePower: Math.round(reactivePower * 10) / 10,
    powerFactor: Math.round(powerFactor * 1000) / 1000,
    dcVoltage: Math.round(dcVoltage * 10) / 10,
    dcCurrent: Math.round(dcCurrent * 10) / 10,
    mpptVoltage: mpptData.voltages,
    mpptCurrent: mpptData.currents,
    acVoltageL1: Math.round(acVoltageL1 * 10) / 10,
    acVoltageL2: Math.round(acVoltageL2 * 10) / 10,
    acVoltageL3: Math.round(acVoltageL3 * 10) / 10,
    acCurrentL1: Math.round(acCurrentL1 * 10) / 10,
    acCurrentL2: Math.round(acCurrentL2 * 10) / 10,
    acCurrentL3: Math.round(acCurrentL3 * 10) / 10,
    gridFrequency: Math.round(gridFrequency * 100) / 100,
    poaIrradiance: Math.round(poaIrradiance * 10) / 10,
    ghiIrradiance: Math.round(ghiIrradiance * 10) / 10,
    ambientTemp: Math.round(ambientTemp * 10) / 10,
    moduleTemp: Math.round(moduleTemp * 10) / 10,
    windSpeed: Math.round(windSpeed * 10) / 10,
    humidity: Math.round(humidity),
    efficiency: Math.round(efficiency * 10) / 10,
    performanceRatio: Math.round(performanceRatio * 1000) / 1000,
    specificYield: Math.round(specificYield * 100) / 100,
    inverterStatus,
    availability,
    curtailmentActive,
    curtailmentReason,
  };
}

/**
 * Generate 48 hours of SCADA timeseries data for an inverter
 */
function generateInverterScadaData(
  inverterId: string,
  ratedPowerKwac: number,
  mpptChannels: number,
  status: InverterStatus,
  efficiency: number
): ScadaTimeseries {
  const points: ScadaPoint[] = [];
  const now = new Date();
  const startTime = new Date(now.getTime() - 48 * 60 * 60 * 1000);
  const intervalMs = 10 * 60 * 1000;
  const numPoints = 288;

  for (let i = 0; i < numPoints; i++) {
    const timestamp = new Date(startTime.getTime() + i * intervalMs);
    points.push(
      generateScadaPoint(
        timestamp,
        inverterId,
        ratedPowerKwac,
        mpptChannels,
        status,
        i,
        efficiency / 100
      )
    );
  }

  return {
    inverterId,
    points,
    startTime: points[0].timestamp,
    endTime: points[points.length - 1].timestamp,
    resolution: '10min',
  };
}

/**
 * Mock SCADA data for all inverters
 */
export const mockScadaData: Record<string, ScadaTimeseries> = {};

mockInverters.forEach((inverter) => {
  mockScadaData[inverter.id] = generateInverterScadaData(
    inverter.id,
    inverter.ratedPowerKwac,
    inverter.mpptChannels,
    inverter.status,
    inverter.efficiency
  );
});

// Helper functions

export const getScadaByInverterId = (inverterId: string): ScadaTimeseries | undefined =>
  mockScadaData[inverterId];

export const getLatestScadaPoint = (inverterId: string): ScadaPoint | undefined => {
  const timeseries = mockScadaData[inverterId];
  return timeseries?.points[timeseries.points.length - 1];
};

export const getScadaInRange = (inverterId: string, startTime: Date, endTime: Date): ScadaPoint[] => {
  const timeseries = mockScadaData[inverterId];
  if (!timeseries) return [];
  return timeseries.points.filter((p) => {
    const time = new Date(p.timestamp);
    return time >= startTime && time <= endTime;
  });
};

export const getScadaAggregation = (
  inverterId: string,
  periodStart?: Date,
  periodEnd?: Date
): ScadaAggregation | undefined => {
  const timeseries = mockScadaData[inverterId];
  if (!timeseries?.points.length) return undefined;

  let points = timeseries.points;
  if (periodStart && periodEnd) {
    points = points.filter((p) => {
      const time = new Date(p.timestamp);
      return time >= periodStart && time <= periodEnd;
    });
  }

  if (!points.length) return undefined;

  const n = points.length;
  const intervalHours = 10 / 60;

  const avgPowerKw = points.reduce((sum, p) => sum + p.acPower, 0) / n;
  const maxPowerKw = Math.max(...points.map((p) => p.acPower));
  const energyKwh = points.reduce((sum, p) => sum + p.acPower * intervalHours, 0);
  const avgIrradiance = points.reduce((sum, p) => sum + p.poaIrradiance, 0) / n;
  const maxIrradiance = Math.max(...points.map((p) => p.poaIrradiance));
  const peakSunHours = points.reduce((sum, p) => sum + p.poaIrradiance * intervalHours, 0) / 1000;
  const avgModuleTemp = points.reduce((sum, p) => sum + p.moduleTemp, 0) / n;
  const maxModuleTemp = Math.max(...points.map((p) => p.moduleTemp));

  const generatingPoints = points.filter((p) => p.acPower > 0);
  const avgPerformanceRatio = generatingPoints.length
    ? generatingPoints.reduce((sum, p) => sum + p.performanceRatio, 0) / generatingPoints.length
    : 0;
  const avgEfficiency = generatingPoints.length
    ? generatingPoints.reduce((sum, p) => sum + p.efficiency, 0) / generatingPoints.length
    : 0;

  const availablePoints = points.filter((p) => p.availability === 1).length;
  const availability = (availablePoints / n) * 100;

  const inverter = mockInverters.find((inv) => inv.id === inverterId);
  const ratedPowerKw = inverter?.ratedPowerKwac || 1000;
  const capacityFactor = (avgPowerKw / ratedPowerKw) * 100;
  const specificYield = energyKwh / (ratedPowerKw / 1000);

  return {
    inverterId,
    periodStart: points[0].timestamp,
    periodEnd: points[points.length - 1].timestamp,
    avgPowerKw: Math.round(avgPowerKw * 10) / 10,
    maxPowerKw: Math.round(maxPowerKw * 10) / 10,
    energyKwh: Math.round(energyKwh * 10) / 10,
    avgIrradiance: Math.round(avgIrradiance * 10) / 10,
    maxIrradiance: Math.round(maxIrradiance * 10) / 10,
    peakSunHours: Math.round(peakSunHours * 100) / 100,
    avgModuleTemp: Math.round(avgModuleTemp * 10) / 10,
    maxModuleTemp: Math.round(maxModuleTemp * 10) / 10,
    avgPerformanceRatio: Math.round(avgPerformanceRatio * 1000) / 1000,
    avgEfficiency: Math.round(avgEfficiency * 10) / 10,
    availability: Math.round(availability * 10) / 10,
    capacityFactor: Math.round(capacityFactor * 10) / 10,
    specificYield: Math.round(specificYield * 100) / 100,
  };
};

export const getDailyProduction = (
  inverterId: string,
  date: Date
): { date: string; energyKwh: number; peakPowerKw: number; peakSunHours: number; avgPerformanceRatio: number } | undefined => {
  const startOfDay = new Date(date);
  startOfDay.setUTCHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setUTCHours(23, 59, 59, 999);

  const points = getScadaInRange(inverterId, startOfDay, endOfDay);
  if (!points.length) return undefined;

  const intervalHours = 10 / 60;
  const energyKwh = points.reduce((sum, p) => sum + p.acPower * intervalHours, 0);
  const peakPowerKw = Math.max(...points.map((p) => p.acPower));
  const peakSunHours = points.reduce((sum, p) => sum + p.poaIrradiance * intervalHours, 0) / 1000;
  const generatingPoints = points.filter((p) => p.acPower > 0);
  const avgPerformanceRatio = generatingPoints.length
    ? generatingPoints.reduce((sum, p) => sum + p.performanceRatio, 0) / generatingPoints.length
    : 0;

  return {
    date: startOfDay.toISOString().split('T')[0],
    energyKwh: Math.round(energyKwh * 10) / 10,
    peakPowerKw: Math.round(peakPowerKw * 10) / 10,
    peakSunHours: Math.round(peakSunHours * 100) / 100,
    avgPerformanceRatio: Math.round(avgPerformanceRatio * 1000) / 1000,
  };
};

export const getAnomalyIndicators = (inverterId: string): {
  hasAnomaly: boolean;
  anomalyType?: string;
  severity?: 'low' | 'medium' | 'high';
  description?: string;
} => {
  const anomalyType = anomalousInverters[inverterId];
  if (!anomalyType) return { hasAnomaly: false };

  const anomalyDetails: Record<string, { type: string; severity: 'low' | 'medium' | 'high'; description: string }> = {
    igbt_temp: {
      type: 'IGBT Temperature Trending',
      severity: 'high',
      description: 'IGBT module temperature showing progressive increase, indicating potential thermal management degradation.',
    },
    string_imbalance: {
      type: 'String Voltage Imbalance',
      severity: 'medium',
      description: 'MPPT channels 3-4 showing 15-20% lower voltage, suggesting potential string degradation or PID.',
    },
    mppt_loss: {
      type: 'MPPT Tracking Loss',
      severity: 'high',
      description: 'MPPT controller exhibiting oscillating behavior, resulting in 15-35% power loss.',
    },
    soiling_heavy: {
      type: 'Heavy Soiling Detected',
      severity: 'medium',
      description: 'Soiling index dropped below 0.90, causing 10-15% power loss. Cleaning recommended.',
    },
  };

  const details = anomalyDetails[anomalyType];
  return {
    hasAnomaly: true,
    anomalyType: details.type,
    severity: details.severity,
    description: details.description,
  };
};

export const getAnomalousInverters = (): string[] => Object.keys(anomalousInverters);

/**
 * Industry benchmarks for SCADA metrics
 */
export const scadaBenchmarks = {
  uae: {
    peakIrradiance: { typical: 1000, max: 1050, unit: 'W/m²' },
    ambientTemp: { summer: { min: 27, max: 50 }, winter: { min: 15, max: 35 }, unit: '°C' },
    moduleTemp: { typical: 55, max: 70, unit: '°C' },
    humidity: { coastal: { min: 40, max: 90 }, inland: { min: 10, max: 40 }, unit: '%' },
    soilingRate: { typical: 0.3, dustStorm: 2.0, unit: '%/day' },
    peakSunHours: { summer: 6.5, winter: 5.0, annual: 5.5, unit: 'hours' },
  },
};
