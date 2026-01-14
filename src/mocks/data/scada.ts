/**
 * Mock SCADA Timeseries Data for Solar PV Operations
 *
 * Contains 48 hours of 10-minute SCADA data for each inverter.
 * Includes realistic sensor readings with solar daily patterns
 * and some anomalous patterns for predictive maintenance scenarios.
 *
 * Solar-specific considerations:
 * - Daily irradiance cycle (zero at night, peak at solar noon)
 * - Temperature effects on module efficiency
 * - MPPT tracking behavior
 * - Inverter efficiency curves
 */

import type { ScadaPoint, ScadaTimeseries, ScadaAggregation } from '@/lib/types/scada';
import type { InverterStatus } from '@/lib/types/inverter';
import { mockInverters } from './inverters';

/**
 * Inverter IDs with anomalous patterns for health case correlation
 */
const anomalousInverters: Record<string, 'igbt_temp' | 'string_imbalance' | 'mppt_loss'> = {
  'inv-site-001-f1': 'igbt_temp', // Al Dhafra - IGBT temperature trending high (inv-006 equivalent)
  'inv-site-003-c1': 'string_imbalance', // RAK - String voltage imbalance (inv-017 equivalent)
  'inv-site-005-c1': 'mppt_loss', // Sur - MPPT tracking loss (inv-028 equivalent)
};

/**
 * Solar constants for UAE/GCC region
 */
const SOLAR_CONSTANTS = {
  /** Nominal Operating Cell Temperature in Celsius */
  NOCT: 45,
  /** Temperature coefficient for power (%/C above 25C) */
  TEMP_COEFFICIENT: -0.004, // -0.4% per degree
  /** Reference temperature for STC in Celsius */
  STC_TEMP: 25,
  /** Nominal inverter efficiency */
  INVERTER_EFFICIENCY: 0.98,
  /** Grid frequency Hz */
  GRID_FREQUENCY: 50,
  /** Nominal AC voltage */
  AC_VOLTAGE_NOMINAL: 690,
};

/**
 * Calculate Plane of Array (POA) irradiance based on hour of day
 * Simulates typical clear-sky irradiance in UAE/GCC region
 */
function calculatePoaIrradiance(hourOfDay: number, minuteOfHour: number): number {
  const timeDecimal = hourOfDay + minuteOfHour / 60;

  // Night hours: no irradiance
  if (timeDecimal < 5 || timeDecimal >= 19) {
    return 0;
  }

  // Sunrise/sunset ramps (5-7h and 17-19h)
  if (timeDecimal >= 5 && timeDecimal < 7) {
    // Sunrise ramp: 0 to ~200 W/m2
    const rampProgress = (timeDecimal - 5) / 2;
    return Math.pow(rampProgress, 1.5) * 250;
  }

  if (timeDecimal >= 17 && timeDecimal < 19) {
    // Sunset ramp: ~500 to 0 W/m2
    const rampProgress = 1 - (timeDecimal - 17) / 2;
    return Math.pow(rampProgress, 1.5) * 550;
  }

  // Main daylight hours (7-17h)
  // Model as modified sine curve peaking at solar noon (12:30 for UAE)
  const solarNoon = 12.5;
  const halfDayLength = 5.5; // Hours from morning ramp end to solar noon

  // Calculate angle from solar noon (scaled to 0-PI)
  const angleFromNoon = Math.abs(timeDecimal - solarNoon) / halfDayLength * (Math.PI / 2);

  // Peak irradiance varies: 900-1100 W/m2
  const peakIrradiance = 950 + Math.random() * 100;

  // Calculate irradiance using cosine of angle
  let irradiance = peakIrradiance * Math.cos(angleFromNoon);

  // Add small random fluctuations (cloud variability)
  irradiance *= (0.97 + Math.random() * 0.06);

  return Math.max(0, irradiance);
}

/**
 * Calculate GHI from POA (simplified - assumes fixed tilt)
 */
function calculateGhiFromPoa(poa: number): number {
  // GHI is typically 85-95% of POA for fixed-tilt systems in GCC
  return poa * (0.88 + Math.random() * 0.07);
}

/**
 * Calculate ambient temperature based on hour of day (UAE climate)
 */
function calculateAmbientTemp(hourOfDay: number): number {
  // UAE daily temperature cycle: min ~28C at 5AM, max ~45C at 2PM
  const minTemp = 28;
  const maxTemp = 45;
  const tempRange = maxTemp - minTemp;

  // Temperature peaks around 14:00 (2 PM), min around 5:00 AM
  const peakHour = 14;
  const minHour = 5;

  // Calculate normalized position in cycle
  let normalizedHour: number;
  if (hourOfDay >= minHour && hourOfDay <= peakHour) {
    normalizedHour = (hourOfDay - minHour) / (peakHour - minHour);
  } else if (hourOfDay > peakHour) {
    normalizedHour = 1 - (hourOfDay - peakHour) / (24 - peakHour + minHour);
  } else {
    normalizedHour = (24 - minHour + hourOfDay) / (24 - peakHour + minHour);
    normalizedHour = 1 - normalizedHour;
  }

  // Use sine curve for temperature
  const temp = minTemp + tempRange * Math.sin(normalizedHour * Math.PI / 2);

  // Add random variation
  return temp + (Math.random() - 0.5) * 3;
}

/**
 * Calculate module temperature using NOCT model
 * Module temp = Ambient + (NOCT - 20) * (Irradiance / 800)
 */
function calculateModuleTemp(ambientTemp: number, poaIrradiance: number): number {
  if (poaIrradiance <= 0) {
    return ambientTemp;
  }

  const tempRise = (SOLAR_CONSTANTS.NOCT - 20) * (poaIrradiance / 800);
  return ambientTemp + tempRise + (Math.random() - 0.5) * 2;
}

/**
 * Calculate temperature derating factor
 * Returns a value 0-1 representing power output relative to STC
 */
function calculateTempDerating(moduleTemp: number): number {
  const tempDelta = moduleTemp - SOLAR_CONSTANTS.STC_TEMP;
  if (tempDelta <= 0) {
    return 1.0; // No derating below STC temperature
  }

  // Apply temperature coefficient
  const derating = 1 + SOLAR_CONSTANTS.TEMP_COEFFICIENT * tempDelta;
  return Math.max(0.7, Math.min(1.0, derating)); // Clamp between 70-100%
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
    let voltage = baseVoltage + (Math.random() - 0.5) * 30;
    let current = powerPerChannel > 0 ? (powerPerChannel * 1000) / voltage : 0;

    // Apply string imbalance anomaly for specific inverter and channels
    if (isAnomalous === 'string_imbalance' && (i === 2 || i === 3)) {
      // Channels 3 and 4 have lower voltage (simulating shaded or degraded strings)
      voltage *= 0.85 + Math.random() * 0.05; // 15-20% voltage drop
      // Add periodic voltage dips
      if (hourIndex % 8 === 0) {
        voltage *= 0.75 + Math.random() * 0.1;
      }
    }

    // Apply MPPT tracking loss for specific inverter
    if (isAnomalous === 'mppt_loss') {
      // MPPT oscillates instead of tracking smoothly
      const oscillation = Math.sin(hourIndex * 0.5) * 0.15;
      voltage *= 1 + oscillation;
      current *= (1 - Math.abs(oscillation) * 0.3);

      // Periodic complete tracking failures
      if (hourIndex % 18 === 0) {
        current *= 0.4 + Math.random() * 0.2;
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

  // Calculate environmental conditions
  const poaIrradiance = calculatePoaIrradiance(hourOfDay, minuteOfHour);
  const ghiIrradiance = calculateGhiFromPoa(poaIrradiance);
  const ambientTemp = calculateAmbientTemp(hourOfDay);
  const moduleTemp = calculateModuleTemp(ambientTemp, poaIrradiance);
  const tempDerating = calculateTempDerating(moduleTemp);

  // Wind speed (affects module cooling - typically low in UAE)
  const windSpeed = 1 + Math.random() * 4; // 1-5 m/s typical

  // Humidity (varies by time of day)
  const humidity = hourOfDay >= 4 && hourOfDay <= 8
    ? 60 + Math.random() * 25 // Higher humidity early morning
    : 20 + Math.random() * 30; // Lower during day

  // Determine inverter operating status based on irradiance and status
  let inverterStatus: InverterStatus = status;
  let availability: 0 | 1 = 1;
  let curtailmentActive = false;
  let curtailmentReason: string | undefined;

  // Override status based on conditions
  if (status === 'offline' || status === 'fault' || status === 'maintenance') {
    availability = 0;
    inverterStatus = status;
  } else if (poaIrradiance < 50) {
    // Night or very low light - standby mode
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

  if (availability === 1 && poaIrradiance > 50 && inverterStatus !== 'standby') {
    // Estimate DC power based on irradiance
    // Simplified: assume 1 kWp array per 1 kW AC capacity with DC/AC ratio ~1.2
    const dcRatedPower = ratedPowerKwac * 1.2;
    // Panel efficiency is implicit in the DC/AC ratio sizing
    const systemLosses = 0.97; // 3% system losses (wiring, mismatch)

    // DC power = Irradiance * Array area * Panel efficiency * Temp derating * Losses
    // Simplified: DC power proportional to irradiance ratio
    const irradianceRatio = poaIrradiance / 1000; // Reference to STC 1000 W/m2
    dcPower = dcRatedPower * irradianceRatio * tempDerating * systemLosses;

    // Apply curtailment
    if (curtailmentActive) {
      dcPower *= 0.4 + Math.random() * 0.2; // 40-60% of normal
    }

    // Apply anomaly effects
    if (isAnomalous === 'igbt_temp') {
      // IGBT temperature trending - causes efficiency drop
      const anomalyProgress = hourIndex / 288; // 0 to 1 over 48 hours
      dcPower *= 1 - anomalyProgress * 0.15; // Up to 15% power loss
    }

    if (isAnomalous === 'mppt_loss') {
      // MPPT tracking loss causes power reduction
      dcPower *= 0.7 + Math.random() * 0.2; // 70-90% of expected
    }

    // Calculate AC power with inverter efficiency
    let effectiveEfficiency = inverterEfficiency;

    // Efficiency varies with load - lower at partial load
    const loadRatio = dcPower / dcRatedPower;
    if (loadRatio < 0.1) {
      effectiveEfficiency *= 0.90; // Lower efficiency at very low load
    } else if (loadRatio < 0.3) {
      effectiveEfficiency *= 0.95;
    }

    // IGBT temperature anomaly affects efficiency
    if (isAnomalous === 'igbt_temp') {
      const anomalyProgress = hourIndex / 288;
      effectiveEfficiency *= 1 - anomalyProgress * 0.08; // Up to 8% efficiency loss
    }

    acPower = dcPower * effectiveEfficiency;

    // Cap at rated AC power
    acPower = Math.min(acPower, ratedPowerKwac);
    dcPower = Math.min(dcPower, ratedPowerKwac * 1.25); // DC can slightly exceed AC rating

    // Calculate efficiency
    efficiency = dcPower > 0 ? (acPower / dcPower) * 100 : 0;

    // Calculate performance ratio
    // PR = Actual yield / Reference yield
    const referenceYield = ratedPowerKwac * irradianceRatio;
    performanceRatio = referenceYield > 0 ? acPower / referenceYield : 0;
    performanceRatio = Math.min(performanceRatio, 1.0);
  }

  // DC side calculations
  const baseDcVoltage = dcPower > 0 ? 900 + Math.random() * 200 : 0; // 900-1100V typical
  const dcVoltage = baseDcVoltage;
  const dcCurrent = dcVoltage > 0 ? (dcPower * 1000) / dcVoltage : 0;

  // Generate MPPT data
  const mpptData = generateMpptData(mpptChannels, dcPower, baseDcVoltage, inverterId, hourIndex);

  // AC side calculations
  const acVoltageBase = SOLAR_CONSTANTS.AC_VOLTAGE_NOMINAL;
  const acVoltageL1 = acPower > 0 ? acVoltageBase + (Math.random() - 0.5) * 10 : 0;
  const acVoltageL2 = acPower > 0 ? acVoltageBase + (Math.random() - 0.5) * 10 : 0;
  const acVoltageL3 = acPower > 0 ? acVoltageBase + (Math.random() - 0.5) * 10 : 0;

  const powerFactor = acPower > 0 ? 0.98 + Math.random() * 0.02 : 1.0;
  const acCurrentBase = acPower > 0 ? (acPower * 1000) / (Math.sqrt(3) * acVoltageBase * powerFactor) : 0;
  const acCurrentL1 = acCurrentBase * (0.98 + Math.random() * 0.04);
  const acCurrentL2 = acCurrentBase * (0.98 + Math.random() * 0.04);
  const acCurrentL3 = acCurrentBase * (0.98 + Math.random() * 0.04);

  // Reactive power
  const reactivePower = acPower > 0 ? acPower * Math.tan(Math.acos(powerFactor)) : 0;

  // Grid frequency
  const gridFrequency = acPower > 0 ? SOLAR_CONSTANTS.GRID_FREQUENCY + (Math.random() - 0.5) * 0.1 : 0;

  // Specific yield (cumulative for the day)
  const effectiveHours = Math.max(0, hourOfDay - 6 + minuteOfHour / 60);
  const specificYield = acPower > 0
    ? (effectiveHours * 0.8 + performanceRatio * 0.5) // Simplified cumulative
    : hourOfDay >= 18 ? 5.2 + Math.random() * 0.8 : 0; // Full day yield if past sunset

  return {
    timestamp: timestamp.toISOString(),

    // Power metrics
    dcPower: Math.round(Math.max(0, dcPower) * 10) / 10,
    acPower: Math.round(Math.max(0, acPower) * 10) / 10,
    reactivePower: Math.round(reactivePower * 10) / 10,
    powerFactor: Math.round(powerFactor * 1000) / 1000,

    // DC side
    dcVoltage: Math.round(dcVoltage * 10) / 10,
    dcCurrent: Math.round(dcCurrent * 10) / 10,
    mpptVoltage: mpptData.voltages,
    mpptCurrent: mpptData.currents,

    // AC side
    acVoltageL1: Math.round(acVoltageL1 * 10) / 10,
    acVoltageL2: Math.round(acVoltageL2 * 10) / 10,
    acVoltageL3: Math.round(acVoltageL3 * 10) / 10,
    acCurrentL1: Math.round(acCurrentL1 * 10) / 10,
    acCurrentL2: Math.round(acCurrentL2 * 10) / 10,
    acCurrentL3: Math.round(acCurrentL3 * 10) / 10,
    gridFrequency: Math.round(gridFrequency * 100) / 100,

    // Environmental
    poaIrradiance: Math.round(poaIrradiance * 10) / 10,
    ghiIrradiance: Math.round(ghiIrradiance * 10) / 10,
    ambientTemp: Math.round(ambientTemp * 10) / 10,
    moduleTemp: Math.round(moduleTemp * 10) / 10,
    windSpeed: Math.round(windSpeed * 10) / 10,
    humidity: Math.round(humidity),

    // Performance
    efficiency: Math.round(efficiency * 10) / 10,
    performanceRatio: Math.round(performanceRatio * 1000) / 1000,
    specificYield: Math.round(specificYield * 100) / 100,

    // Status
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
  const startTime = new Date(now.getTime() - 48 * 60 * 60 * 1000); // 48 hours ago

  // 10-minute intervals for 48 hours = 288 points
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
        efficiency / 100 // Convert percentage to decimal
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
 * Mock SCADA data for all inverters.
 * Key is inverter ID, value is ScadaTimeseries.
 */
export const mockScadaData: Record<string, ScadaTimeseries> = {};

// Generate SCADA data for all inverters
mockInverters.forEach((inverter) => {
  mockScadaData[inverter.id] = generateInverterScadaData(
    inverter.id,
    inverter.ratedPowerKwac,
    inverter.mpptChannels,
    inverter.status,
    inverter.efficiency
  );
});

/**
 * Get SCADA timeseries for a specific inverter
 */
export const getScadaByInverterId = (inverterId: string): ScadaTimeseries | undefined =>
  mockScadaData[inverterId];

/**
 * Get the latest SCADA point for an inverter
 */
export const getLatestScadaPoint = (inverterId: string): ScadaPoint | undefined => {
  const timeseries = mockScadaData[inverterId];
  if (!timeseries || timeseries.points.length === 0) {
    return undefined;
  }
  return timeseries.points[timeseries.points.length - 1];
};

/**
 * Get SCADA data within a time range
 */
export const getScadaInRange = (
  inverterId: string,
  startTime: Date,
  endTime: Date
): ScadaPoint[] => {
  const timeseries = mockScadaData[inverterId];
  if (!timeseries) {
    return [];
  }

  return timeseries.points.filter((point) => {
    const pointTime = new Date(point.timestamp);
    return pointTime >= startTime && pointTime <= endTime;
  });
};

/**
 * Get aggregated SCADA statistics for an inverter
 */
export const getScadaAggregation = (
  inverterId: string,
  periodStart?: Date,
  periodEnd?: Date
): ScadaAggregation | undefined => {
  const timeseries = mockScadaData[inverterId];
  if (!timeseries || timeseries.points.length === 0) {
    return undefined;
  }

  // Filter points by time range if provided
  let points = timeseries.points;
  if (periodStart && periodEnd) {
    points = points.filter((p) => {
      const time = new Date(p.timestamp);
      return time >= periodStart && time <= periodEnd;
    });
  }

  if (points.length === 0) {
    return undefined;
  }

  const n = points.length;
  const intervalHours = 10 / 60; // 10 minutes in hours

  // Calculate aggregations
  const avgPowerKw = points.reduce((sum, p) => sum + p.acPower, 0) / n;
  const maxPowerKw = Math.max(...points.map((p) => p.acPower));
  const energyKwh = points.reduce((sum, p) => sum + p.acPower * intervalHours, 0);

  const avgIrradiance = points.reduce((sum, p) => sum + p.poaIrradiance, 0) / n;
  const maxIrradiance = Math.max(...points.map((p) => p.poaIrradiance));

  // Peak Sun Hours = Total irradiance (W/m2 * hours) / 1000
  const peakSunHours = points.reduce((sum, p) => sum + p.poaIrradiance * intervalHours, 0) / 1000;

  const avgModuleTemp = points.reduce((sum, p) => sum + p.moduleTemp, 0) / n;
  const maxModuleTemp = Math.max(...points.map((p) => p.moduleTemp));

  // Performance metrics (only for generating points)
  const generatingPoints = points.filter((p) => p.acPower > 0);
  const avgPerformanceRatio = generatingPoints.length > 0
    ? generatingPoints.reduce((sum, p) => sum + p.performanceRatio, 0) / generatingPoints.length
    : 0;
  const avgEfficiency = generatingPoints.length > 0
    ? generatingPoints.reduce((sum, p) => sum + p.efficiency, 0) / generatingPoints.length
    : 0;

  // Availability and capacity factor
  const availablePoints = points.filter((p) => p.availability === 1).length;
  const availability = (availablePoints / n) * 100;

  // Find inverter rated power for capacity factor
  const inverter = mockInverters.find((inv) => inv.id === inverterId);
  const ratedPowerKw = inverter?.ratedPowerKwac || 1000;
  const capacityFactor = (avgPowerKw / ratedPowerKw) * 100;

  // Specific yield
  const specificYield = energyKwh / (ratedPowerKw / 1000); // kWh/kWp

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

/**
 * Get daily production summary for an inverter
 */
export const getDailyProduction = (
  inverterId: string,
  date: Date
): {
  date: string;
  energyKwh: number;
  peakPowerKw: number;
  peakSunHours: number;
  avgPerformanceRatio: number;
} | undefined => {
  const startOfDay = new Date(date);
  startOfDay.setUTCHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setUTCHours(23, 59, 59, 999);

  const points = getScadaInRange(inverterId, startOfDay, endOfDay);
  if (points.length === 0) {
    return undefined;
  }

  const intervalHours = 10 / 60;
  const energyKwh = points.reduce((sum, p) => sum + p.acPower * intervalHours, 0);
  const peakPowerKw = Math.max(...points.map((p) => p.acPower));
  const peakSunHours = points.reduce((sum, p) => sum + p.poaIrradiance * intervalHours, 0) / 1000;

  const generatingPoints = points.filter((p) => p.acPower > 0);
  const avgPerformanceRatio = generatingPoints.length > 0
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

/**
 * Get anomaly indicators for an inverter
 */
export const getAnomalyIndicators = (
  inverterId: string
): {
  hasAnomaly: boolean;
  anomalyType?: string;
  severity?: 'low' | 'medium' | 'high';
  description?: string;
} => {
  const anomalyType = anomalousInverters[inverterId];

  if (!anomalyType) {
    return { hasAnomaly: false };
  }

  switch (anomalyType) {
    case 'igbt_temp':
      return {
        hasAnomaly: true,
        anomalyType: 'IGBT Temperature Trending',
        severity: 'high',
        description: 'IGBT module temperature showing progressive increase over 48 hours, indicating potential thermal management degradation or cooling system issue.',
      };
    case 'string_imbalance':
      return {
        hasAnomaly: true,
        anomalyType: 'String Voltage Imbalance',
        severity: 'medium',
        description: 'MPPT channels 3-4 showing 15-20% lower voltage compared to other channels, suggesting potential string shading, soiling, or module degradation.',
      };
    case 'mppt_loss':
      return {
        hasAnomaly: true,
        anomalyType: 'MPPT Tracking Loss',
        severity: 'high',
        description: 'MPPT controller exhibiting oscillating behavior and periodic tracking failures, resulting in 10-30% power loss during daylight hours.',
      };
    default:
      return { hasAnomaly: false };
  }
};

/**
 * Get all inverters with active anomalies
 */
export const getAnomalousInverters = (): string[] => Object.keys(anomalousInverters);
