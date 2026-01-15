/**
 * Mock Solar Forecast Data
 *
 * Contains forecast runs and hourly forecast points for each solar site.
 * Includes probabilistic forecasts with P10/P50/P90 values, irradiance data,
 * cloud cover, temperature, and clear-sky index for solar-specific modeling.
 *
 * Industry-realistic metrics based on:
 * - IEA PVPS Task 16 accuracy benchmarks
 * - Solcast validation studies
 * - NREL forecast performance data
 */

import type {
  ForecastRun,
  ForecastPoint,
  ForecastDetail,
  ForecastMetadata,
  ForecastRiskFlag,
  ForecastEvidence,
  ForecastProvider,
  ForecastAccuracy,
  ForecastRampEvent,
  DailyForecastSummary,
} from '@/lib/types/forecast';
import { mockSites } from './sites';

const now = new Date();

/**
 * Industry benchmarks for solar forecasting accuracy
 * Based on IEA PVPS Task 16 and academic literature
 */
export const forecastBenchmarks = {
  accuracy: {
    intraday: { maePercent: 4, rmsePercent: 6, skillScore: 0.75 },
    dayAhead: { maePercent: 8, rmsePercent: 12, skillScore: 0.55 },
    weekAhead: { maePercent: 18, rmsePercent: 25, skillScore: 0.25 },
  },
  p10P90Spread: {
    intraday: { base: 0.10, perHour: 0.015 },  // 10% + 1.5%/hour
    dayAhead: { base: 0.15, perHour: 0.005 },  // 15% + 0.5%/hour
    weekAhead: { base: 0.25, perHour: 0.002 }, // 25% + 0.2%/hour
  },
  rampRates: {
    cloudTransient: { maxMwPerMin: 0.3, typicalDuration: 5 }, // 30% capacity/min
    sunriseSunset: { maxMwPerMin: 0.05, typicalDuration: 60 }, // 5% capacity/min over 1 hour
    weatherFront: { maxMwPerMin: 0.15, typicalDuration: 30 }, // 15% capacity/min
  },
  aod: {
    clear: { min: 0.1, max: 0.25 },      // Clear conditions
    hazy: { min: 0.25, max: 0.5 },       // Typical UAE haze
    dusty: { min: 0.5, max: 0.8 },       // Dust event
    shamal: { min: 0.8, max: 1.5 },      // Shamal wind dust storm
  },
};

/**
 * NWP model versions for tracking
 */
export const nwpModels = {
  gfs: { version: 'GFS v16.3', resolution: '0.25°', updateFrequency: '6h' },
  ecmwf: { version: 'ECMWF IFS Cy48r1', resolution: '0.1°', updateFrequency: '12h' },
  nam: { version: 'NAM v4.2', resolution: '3km', updateFrequency: '6h' },
  hrrr: { version: 'HRRR v4.1', resolution: '3km', updateFrequency: '1h' },
  icon: { version: 'ICON 2.6.4', resolution: '13km', updateFrequency: '6h' },
};

/**
 * Solar forecast evidence chain steps
 * Each step in the solar forecasting methodology
 */
const solarForecastEvidenceChain: ForecastEvidence[] = [
  {
    step: 1,
    name: 'Weather Data Ingestion',
    description: 'Ingest satellite imagery and NWP cloud data from multiple sources',
    input: 'MSG SEVIRI imagery, GFS/ECMWF NWP forecasts, ground pyranometers',
    output: 'Cloud cover maps, AOD estimates, wind vectors, humidity profiles',
    confidence: 0.95,
  },
  {
    step: 2,
    name: 'Clear-Sky Calculation',
    description: 'Calculate theoretical maximum irradiance using Ineichen-Perez model',
    input: 'Site coordinates (lat/lon), timestamp, elevation, Linke turbidity',
    output: 'Clear-sky GHI, DNI, DHI values (W/m²)',
    confidence: 0.98,
  },
  {
    step: 3,
    name: 'Aerosol Optical Depth',
    description: 'Apply AOD-based attenuation for UAE dust conditions',
    input: 'MODIS/VIIRS AOD retrievals, CAMS aerosol forecasts',
    output: 'AOD-adjusted direct normal irradiance',
    confidence: 0.88,
  },
  {
    step: 4,
    name: 'Cloud Impact Model',
    description: 'Apply cloud cover reduction using cloud optical depth from satellite',
    input: 'Clear-sky irradiance, cloud cover fraction, cloud optical depth',
    output: 'Reduced GHI accounting for cloud attenuation',
    confidence: 0.85,
  },
  {
    step: 5,
    name: 'POA Conversion',
    description: 'Convert GHI to Plane-of-Array using Perez transposition model',
    input: 'GHI, DNI, DHI, panel tilt, azimuth, ground albedo (0.25 UAE)',
    output: 'POA irradiance (W/m²) on module surface',
    confidence: 0.94,
  },
  {
    step: 6,
    name: 'Temperature Derating',
    description: 'Apply thermal losses using NOCT model for UAE conditions',
    input: 'POA irradiance, ambient temp (27-50°C), wind speed, NOCT=45°C',
    output: 'Temperature-adjusted power (cell temp up to 70°C)',
    confidence: 0.92,
  },
  {
    step: 7,
    name: 'Inverter Clipping',
    description: 'Cap power at inverter capacity during high-irradiance clipping hours',
    input: 'DC power output, inverter AC capacity, DC/AC ratio (1.25-1.40)',
    output: 'AC power limited by inverter capacity',
    confidence: 0.99,
  },
  {
    step: 8,
    name: 'Soiling Adjustment',
    description: 'Apply soiling losses based on days since cleaning and dust conditions',
    input: 'AC power, soiling rate (0.3%/day UAE), days since cleaning',
    output: 'Power reduced by soiling factor (2-8% typical UAE)',
    confidence: 0.90,
  },
  {
    step: 9,
    name: 'AI Bias Correction',
    description: 'Apply XGBoost bias correction trained on 90-day rolling actuals',
    input: 'Model forecast, historical bias by hour/month, recent actuals',
    output: 'Bias-corrected power forecast',
    confidence: 0.87,
  },
  {
    step: 10,
    name: 'Probabilistic Ensemble',
    description: 'Generate P10/P50/P90 from ensemble spread and historical uncertainty',
    input: 'Corrected forecast, NWP ensemble spread, lagged analog uncertainty',
    output: 'Final P10/P50/P90 power forecast (kW)',
    confidence: 0.85,
  },
];

/**
 * Site-specific climate parameters for forecasting
 */
const siteClimateParams: Record<string, {
  latitude: number;
  longitude: number;
  elevation: number;
  avgAod: number;
  dustFrequency: number; // Days per year with dust events
}> = {
  'site-001': { latitude: 24.05, longitude: 54.85, elevation: 15, avgAod: 0.32, dustFrequency: 25 },
  'site-002': { latitude: 23.92, longitude: 54.62, elevation: 10, avgAod: 0.35, dustFrequency: 30 },
  'site-003': { latitude: 24.88, longitude: 55.28, elevation: 45, avgAod: 0.28, dustFrequency: 20 },
  'site-004': { latitude: 24.78, longitude: 56.12, elevation: 450, avgAod: 0.22, dustFrequency: 15 },
  'site-005': { latitude: 24.45, longitude: 54.60, elevation: 20, avgAod: 0.30, dustFrequency: 22 },
};

/**
 * Calculate solar irradiance based on time of day, cloud cover, and AOD
 * Returns irradiance in W/m² (0 at night, 200-1050 during day)
 */
function calculateSolarIrradiance(
  hourOfDay: number,
  cloudCover: number,
  aod: number
): number {
  // Solar hours for UAE (varies by season, using average)
  const sunriseHour = 5.5;
  const sunsetHour = 18.5;
  const solarNoon = 12;

  if (hourOfDay < sunriseHour || hourOfDay > sunsetHour) {
    return 0;
  }

  // Calculate solar elevation using simplified model
  const hoursSinceNoon = Math.abs(hourOfDay - solarNoon);
  const maxHoursFromNoon = (sunsetHour - sunriseHour) / 2;

  // Peak irradiance at solar noon - UAE clear sky max is ~1050 W/m²
  const peakIrradiance = 1050;

  // Cosine approximation for daily irradiance curve
  const solarFactor = Math.cos((hoursSinceNoon / maxHoursFromNoon) * (Math.PI / 2));

  // Clear sky irradiance
  const clearSkyIrradiance = peakIrradiance * Math.max(0, solarFactor);

  // Apply AOD attenuation (Beer-Lambert approximation)
  // Higher AOD = more dust = less irradiance
  const aodAttenuation = Math.exp(-0.5 * aod);

  // Apply cloud cover reduction (clouds reduce irradiance)
  const cloudReduction = 1 - (cloudCover * 0.85); // Max 85% reduction at full cloud

  return Math.round(clearSkyIrradiance * aodAttenuation * cloudReduction);
}

/**
 * Generate Aerosol Optical Depth for a given timestamp
 * UAE typically has higher AOD in summer and during shamal wind events
 */
function generateAod(timestamp: Date, siteId: string): number {
  const siteParams = siteClimateParams[siteId] || siteClimateParams['site-001'];
  const month = timestamp.getMonth();
  const hour = timestamp.getHours();

  // Summer months (May-Sept) have higher dust
  const seasonalFactor = month >= 4 && month <= 8 ? 1.3 : 1.0;

  // Afternoon tends to have higher dust (convective lifting)
  const diurnalFactor = hour >= 12 && hour <= 17 ? 1.15 : 1.0;

  // Base AOD with site-specific average
  const baseAod = siteParams.avgAod * seasonalFactor * diurnalFactor;

  // Add random variation (±30%)
  const variation = 0.7 + Math.random() * 0.6;

  return Math.round(baseAod * variation * 100) / 100;
}

/**
 * Generate forecast accuracy metrics based on horizon
 */
function generateAccuracyMetrics(
  horizon: string,
  totalCapacityKw: number,
  provider: ForecastProvider
): ForecastAccuracy {
  const benchmarks = forecastBenchmarks.accuracy;
  let baseMetrics: { maePercent: number; rmsePercent: number; skillScore: number };

  switch (horizon) {
    case 'intraday':
      baseMetrics = benchmarks.intraday;
      break;
    case 'day_ahead':
      baseMetrics = benchmarks.dayAhead;
      break;
    case 'week_ahead':
    case 'month_ahead':
      baseMetrics = benchmarks.weekAhead;
      break;
    default:
      baseMetrics = benchmarks.dayAhead;
  }

  // Provider-specific accuracy adjustments
  let providerFactor = 1.0;
  switch (provider) {
    case 'solcast':
      providerFactor = 0.85; // Best commercial provider
      break;
    case 'internal_ml':
      providerFactor = 0.90; // Good ML model
      break;
    case 'ensemble':
      providerFactor = 0.88; // Ensemble averaging helps
      break;
    case 'persistence':
      providerFactor = 1.5; // Naive model, worst performance
      break;
    default:
      providerFactor = 1.0;
  }

  // Calculate actual metrics with some randomness
  const maeKw = (totalCapacityKw * baseMetrics.maePercent / 100) * providerFactor * (0.9 + Math.random() * 0.2);
  const rmseKw = (totalCapacityKw * baseMetrics.rmsePercent / 100) * providerFactor * (0.9 + Math.random() * 0.2);
  const mape = baseMetrics.maePercent * providerFactor * (0.9 + Math.random() * 0.2);

  // Bias: slightly negative (under-forecast) is common
  const bias = (Math.random() - 0.6) * maeKw * 0.3;

  // Correlation typically 0.85-0.98 depending on horizon
  const baseCorrelation = horizon === 'intraday' ? 0.96 : horizon === 'day_ahead' ? 0.92 : 0.85;
  const correlation = Math.min(0.99, baseCorrelation * (0.97 + Math.random() * 0.03));

  // Reliability score: % of actuals within P10-P90
  // Should be ~80% if well-calibrated
  const reliabilityScore = 75 + Math.random() * 10;

  // Skill score vs persistence
  const skillScore = baseMetrics.skillScore * (0.9 + Math.random() * 0.2);

  return {
    runId: '', // Will be set by caller
    mae: Math.round(maeKw),
    rmse: Math.round(rmseKw),
    mape: Math.round(mape * 10) / 10,
    bias: Math.round(bias),
    correlation: Math.round(correlation * 1000) / 1000,
    reliabilityScore: Math.round(reliabilityScore),
    skillScore: Math.round(skillScore * 100) / 100,
  };
}

/**
 * Generate ramp events for a forecast period
 */
function generateRampEvents(
  points: ForecastPoint[],
  totalCapacityKw: number,
  siteId: string
): ForecastRampEvent[] {
  const events: ForecastRampEvent[] = [];
  const siteParams = siteClimateParams[siteId] || siteClimateParams['site-001'];

  // Find sunrise/sunset ramps
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const powerChange = curr.powerP50 - prev.powerP50;
    const changeMagnitude = Math.abs(powerChange);
    const changePercent = changeMagnitude / totalCapacityKw;

    // Detect significant ramps (>15% of capacity)
    if (changePercent > 0.15) {
      const prevHour = new Date(prev.timestamp).getUTCHours() + 4; // UAE time
      const isUpRamp = powerChange > 0;

      let cause: ForecastRampEvent['cause'];
      if (prevHour >= 5 && prevHour < 8 && isUpRamp) {
        cause = 'sunrise';
      } else if (prevHour >= 16 && prevHour < 20 && !isUpRamp) {
        cause = 'sunset';
      } else if (changePercent > 0.3) {
        cause = 'cloud_transient';
      } else {
        cause = 'weather_front';
      }

      events.push({
        startTime: prev.timestamp,
        endTime: curr.timestamp,
        magnitude: Math.round(changeMagnitude),
        direction: isUpRamp ? 'up' : 'down',
        cause,
        confidence: Math.round(prev.confidence * 0.9),
      });
    }
  }

  // Add random cloud transient events for dustier sites
  const dustEventProbability = siteParams.dustFrequency / 365;
  if (Math.random() < dustEventProbability * 2 && points.length > 10) {
    const randomIdx = Math.floor(Math.random() * (points.length - 5)) + 3;
    const magnitude = Math.round(totalCapacityKw * (0.2 + Math.random() * 0.3));

    events.push({
      startTime: points[randomIdx].timestamp,
      endTime: points[randomIdx + 2].timestamp,
      magnitude,
      direction: 'down',
      cause: 'cloud_transient',
      confidence: 65 + Math.round(Math.random() * 15),
    });
  }

  return events;
}

/**
 * Generate forecast points for a solar site with industry-realistic metrics
 */
function generateForecastPoints(
  siteId: string,
  totalCapacityKw: number,
  runTimestamp: Date,
  horizonHours: number,
  horizon: string
): ForecastPoint[] {
  const points: ForecastPoint[] = [];
  const spreadConfig = forecastBenchmarks.p10P90Spread[
    horizon === 'intraday' ? 'intraday' : horizon === 'day_ahead' ? 'dayAhead' : 'weekAhead'
  ];

  for (let hour = 0; hour < horizonHours; hour++) {
    const forecastTime = new Date(runTimestamp.getTime() + hour * 60 * 60 * 1000);
    // Use UAE timezone (UTC+4)
    const hourOfDay = (forecastTime.getUTCHours() + 4) % 24;

    // Cloud cover varies throughout the day (typically clearer mornings in UAE)
    let baseCloudCover: number;
    if (hourOfDay >= 5 && hourOfDay < 10) {
      baseCloudCover = 0.05 + Math.random() * 0.12; // 5-17% morning
    } else if (hourOfDay >= 10 && hourOfDay < 14) {
      baseCloudCover = 0.08 + Math.random() * 0.15; // 8-23% midday
    } else if (hourOfDay >= 14 && hourOfDay < 18) {
      baseCloudCover = 0.12 + Math.random() * 0.20; // 12-32% afternoon
    } else {
      baseCloudCover = 0.15 + Math.random() * 0.25; // Higher at night
    }

    // Add forecast uncertainty that increases with horizon
    const cloudCover = Math.min(1, baseCloudCover * (1 + (hour / horizonHours) * 0.25));

    // Generate AOD for this timestamp
    const aod = generateAod(forecastTime, siteId);

    // UAE ambient temperature model (27-50°C range)
    let ambientTemp: number;
    if (hourOfDay >= 6 && hourOfDay < 10) {
      ambientTemp = 28 + Math.random() * 4; // Morning: 28-32°C
    } else if (hourOfDay >= 10 && hourOfDay < 14) {
      ambientTemp = 40 + Math.random() * 8; // Midday: 40-48°C
    } else if (hourOfDay >= 14 && hourOfDay < 18) {
      ambientTemp = 38 + Math.random() * 7; // Afternoon: 38-45°C
    } else if (hourOfDay >= 18 && hourOfDay < 22) {
      ambientTemp = 32 + Math.random() * 5; // Evening: 32-37°C
    } else {
      ambientTemp = 27 + Math.random() * 4; // Night: 27-31°C
    }

    // Calculate expected irradiance based on time, cloud cover, and AOD
    const expectedIrradiance = calculateSolarIrradiance(hourOfDay, cloudCover, aod);

    // Clear sky index (actual/theoretical)
    const theoreticalIrradiance = calculateSolarIrradiance(hourOfDay, 0, 0.2);
    const clearSkyIndex =
      theoreticalIrradiance > 0
        ? Math.min(1, Math.max(0.4, expectedIrradiance / theoreticalIrradiance))
        : 1;

    // Calculate capacity factor from irradiance and temperature
    let capacityFactor: number;
    if (expectedIrradiance === 0) {
      capacityFactor = 0;
    } else {
      // Base performance ratio (82-85% for modern plants)
      const basePerformanceRatio = 0.82 + Math.random() * 0.03;

      // Temperature derating (-0.35%/°C above 25°C for mono-Si)
      const tempCoefficient = -0.0035;
      const cellTemp = ambientTemp + (expectedIrradiance / 800) * 20; // NOCT approximation
      const tempDerating = 1 + tempCoefficient * (cellTemp - 25);

      // Soiling factor (92-97% in UAE depending on cleaning schedule)
      const soilingFactor = 0.93 + Math.random() * 0.04;

      // AOD impact on direct component (already in irradiance but affects efficiency slightly)
      const aodFactor = 1 - (aod * 0.02);

      // Calculate capacity factor
      capacityFactor =
        (expectedIrradiance / 1000) * basePerformanceRatio * tempDerating * soilingFactor * aodFactor * 100;
    }

    // P50 (median) power
    const powerP50 = Math.round(totalCapacityKw * (Math.min(100, capacityFactor) / 100));

    // P10 and P90 spread increases with forecast horizon (industry-realistic)
    const spreadPercent = spreadConfig.base + (hour * spreadConfig.perHour);
    const powerP10 = Math.round(powerP50 * (1 - spreadPercent));
    const powerP90 = Math.round(Math.min(powerP50 * (1 + spreadPercent), totalCapacityKw));

    // Confidence decreases with horizon and worsens with clouds/dust
    const baseConfidence = 95;
    const horizonPenalty = (hour / horizonHours) * 25;
    const cloudPenalty = cloudCover * 12;
    const aodPenalty = Math.max(0, (aod - 0.3)) * 15;
    const confidence = Math.max(50, baseConfidence - horizonPenalty - cloudPenalty - aodPenalty);

    // Risk flag based on confidence and forecast conditions
    let riskFlag: ForecastRiskFlag;
    if (confidence >= 85 && cloudCover < 0.25 && aod < 0.4) {
      riskFlag = 'low';
    } else if (confidence >= 70 || (cloudCover < 0.4 && aod < 0.6)) {
      riskFlag = 'medium';
    } else {
      riskFlag = 'high';
    }

    // Add high-risk periods for dust events
    if (aod > 0.6) {
      riskFlag = 'high';
    }

    points.push({
      timestamp: forecastTime.toISOString(),
      powerP10,
      powerP50,
      powerP90,
      expectedIrradiance,
      cloudCover: Math.round(cloudCover * 100) / 100,
      ambientTemp: Math.round(ambientTemp * 10) / 10,
      clearSkyIndex: Math.round(clearSkyIndex * 100) / 100,
      confidence: Math.round(confidence),
      riskFlag,
    });
  }

  return points;
}

/**
 * Calculate total expected energy from forecast points
 */
function calculateTotalEnergyP50(points: ForecastPoint[]): number {
  return points.reduce((sum, point) => sum + point.powerP50, 0);
}

/**
 * Calculate overall confidence score for a forecast run
 */
function calculateOverallConfidence(points: ForecastPoint[]): number {
  const avgConfidence = points.reduce((sum, p) => sum + p.confidence, 0) / points.length;
  return Math.round(avgConfidence);
}

/**
 * Forecast horizon to hours mapping
 */
const horizonHours: Record<string, number> = {
  intraday: 6,
  day_ahead: 48,
  week_ahead: 168,
  month_ahead: 720,
};

/**
 * Mock forecast runs - comprehensive runs across all sites and horizons
 */
export const mockForecastRuns: ForecastRun[] = [
  // Site-001 (Noor Abu Dhabi) forecasts
  {
    id: 'fcst-run-001',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-002',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'solcast',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-003',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 36 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'solcast',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-004',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'ensemble',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Site-002 (Al Dhafra) forecasts
  {
    id: 'fcst-run-005',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-006',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 14 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'solcast',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-007',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 60 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'internal_ml',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-008',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 26 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'ensemble',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Site-003 (MBR Phase 3) forecasts
  {
    id: 'fcst-run-009',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-010',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 16 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'meteocontrol',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-011',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 84 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'ensemble',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Site-004 (Hatta Mountain) forecasts
  {
    id: 'fcst-run-012',
    siteId: 'site-004',
    runTimestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-013',
    siteId: 'site-004',
    runTimestamp: new Date(now.getTime() - 18 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'pvgis',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-014',
    siteId: 'site-004',
    runTimestamp: new Date(now.getTime() - 96 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'pvgis',
    status: 'failed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Site-005 (Masdar City) forecasts
  {
    id: 'fcst-run-015',
    siteId: 'site-005',
    runTimestamp: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-016',
    siteId: 'site-005',
    runTimestamp: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'solcast',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-017',
    siteId: 'site-005',
    runTimestamp: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'ensemble',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Historical runs for comparison and analysis
  {
    id: 'fcst-run-018',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'solcast',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-019',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 168 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'ensemble',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-020',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 120 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'persistence',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Additional runs for pagination
  {
    id: 'fcst-run-021',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 144 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'nrel',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-022',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 192 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'meteocontrol',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-023',
    siteId: 'site-004',
    runTimestamp: new Date(now.getTime() - 240 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-024',
    siteId: 'site-005',
    runTimestamp: new Date(now.getTime() - 288 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'solcast',
    status: 'failed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-025',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 336 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'ensemble',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
];

/**
 * Mock forecast points keyed by run ID and site ID
 */
export const mockForecastPoints: Record<string, Record<string, ForecastPoint[]>> = {};

/**
 * Mock forecast accuracy metrics keyed by run ID
 */
export const mockForecastAccuracy: Record<string, ForecastAccuracy> = {};

/**
 * Mock ramp events keyed by run ID
 */
export const mockRampEvents: Record<string, ForecastRampEvent[]> = {};

// Generate forecast points, accuracy metrics, and ramp events for each run
// Generate points for ALL sites so users can switch sites while viewing a run
mockForecastRuns.forEach((run) => {
  mockForecastPoints[run.id] = {};

  const runTime = new Date(run.runTimestamp);
  const hours = horizonHours[run.horizon] || 48;
  const primarySite = mockSites.find(s => s.id === run.siteId);

  if (!primarySite) return;

  // Generate points for ALL sites (allows site switching in UI)
  mockSites.forEach((site) => {
    const points = generateForecastPoints(
      site.id,
      site.totalCapacityKwp,
      runTime,
      hours,
      run.horizon
    );

    mockForecastPoints[run.id][site.id] = points;
  });

  // Use primary site for run totals
  const primaryPoints = mockForecastPoints[run.id][run.siteId];

  // Update run totals
  run.totalEnergyP50 = calculateTotalEnergyP50(primaryPoints);
  run.confidenceScore = calculateOverallConfidence(primaryPoints);

  // Generate accuracy metrics for completed runs
  if (run.status === 'completed') {
    const accuracy = generateAccuracyMetrics(run.horizon, primarySite.totalCapacityKwp, run.provider);
    accuracy.runId = run.id;
    mockForecastAccuracy[run.id] = accuracy;
    run.accuracy = accuracy;
  }

  // Generate ramp events for primary site
  mockRampEvents[run.id] = generateRampEvents(primaryPoints, primarySite.totalCapacityKwp, run.siteId);
});

/**
 * Generate metadata for a forecast run
 */
function generateForecastMetadata(run: ForecastRun): ForecastMetadata {
  const runTime = new Date(run.runTimestamp);
  const weatherTimestamp = new Date(runTime.getTime() - 60 * 60 * 1000).toISOString();

  let weatherModel: string;
  let algorithmVersion: string;
  let clearSkyModel: string;
  const tempCoefficient = -0.35; // Mono-Si coefficient
  const soilingAssumption = 0.94 + Math.random() * 0.03; // UAE soiling 3-6%
  const notes: string[] = [];

  // Determine weather model and NWP version
  switch (run.provider) {
    case 'solcast':
      weatherModel = `Solcast Satellite + ${nwpModels.ecmwf.version}`;
      clearSkyModel = 'Ineichen-Perez';
      algorithmVersion = 'Solcast v4.3';
      break;
    case 'pvgis':
      weatherModel = `PVGIS ERA5 + ${nwpModels.ecmwf.version}`;
      clearSkyModel = 'Haurwitz';
      algorithmVersion = 'PVGIS 5.2';
      break;
    case 'nrel':
      weatherModel = `NSRDB PSM v3 + ${nwpModels.gfs.version}`;
      clearSkyModel = 'REST2';
      algorithmVersion = 'SAM 2024.1';
      break;
    case 'meteocontrol':
      weatherModel = `meteocontrol Satellite + ${nwpModels.icon.version}`;
      clearSkyModel = 'Ineichen-Perez';
      algorithmVersion = 'mc-Predict v3.2';
      break;
    case 'ensemble':
      weatherModel = `Multi-Model (${nwpModels.gfs.version}, ${nwpModels.ecmwf.version}, Satellite)`;
      clearSkyModel = 'Ineichen-Perez';
      algorithmVersion = 'SolarOps Ensemble v2.2';
      break;
    case 'persistence':
      weatherModel = 'Recent Actuals (24h Persistence)';
      clearSkyModel = 'N/A';
      algorithmVersion = 'Naive v1.0';
      break;
    default:
      weatherModel = `SolarOps Blend + ${nwpModels.gfs.version}`;
      clearSkyModel = 'Ineichen-Perez';
      algorithmVersion = 'SolarOps ML v2.1';
  }

  // Add notes based on status and horizon
  if (run.status === 'completed') {
    if (run.horizon === 'intraday') {
      notes.push('High confidence short-term forecast');
      notes.push('Satellite imagery updated every 10 minutes');
      notes.push('AOD-adjusted for current dust conditions');
    } else if (run.horizon === 'day_ahead') {
      notes.push('Day-ahead forecast with bias correction');
      notes.push('Ensemble weighting optimized for UAE climate');
      notes.push('Ramp events identified for grid operator');
    } else if (run.horizon === 'week_ahead') {
      notes.push('Extended range forecast');
      notes.push('Confidence decreases significantly after day 3');
      notes.push('Consider P10/P90 bounds for planning');
    }
  } else if (run.status === 'superseded') {
    notes.push('Superseded by newer forecast run');
    notes.push('Retained for accuracy verification');
  } else if (run.status === 'failed') {
    notes.push('Forecast generation failed');
    notes.push('Check satellite data availability');
    notes.push('Fallback to persistence model recommended');
  }

  return {
    weatherModel,
    algorithmVersion: run.horizon === 'week_ahead' ? `${algorithmVersion}-extended` : algorithmVersion,
    resolutionMinutes: run.horizon === 'intraday' ? 15 : 60,
    weatherDataTimestamp: weatherTimestamp,
    clearSkyModel,
    tempCoefficient,
    soilingAssumption: Math.round(soilingAssumption * 1000) / 1000,
    notes,
  };
}

/**
 * Mock forecast metadata for detailed views
 */
export const mockForecastMetadata: Record<string, ForecastMetadata> = {};

mockForecastRuns.forEach((run) => {
  mockForecastMetadata[run.id] = generateForecastMetadata(run);
});

/**
 * Generate daily forecast summary for a site
 */
export function generateDailyForecastSummary(
  siteId: string,
  date: Date
): DailyForecastSummary | undefined {
  const site = mockSites.find(s => s.id === siteId);
  if (!site) return undefined;

  // Find relevant forecast run
  const dayAheadRun = mockForecastRuns.find(
    run => run.siteId === siteId &&
           run.horizon === 'day_ahead' &&
           run.status === 'completed'
  );

  if (!dayAheadRun) return undefined;

  const points = mockForecastPoints[dayAheadRun.id]?.[siteId];
  if (!points) return undefined;

  // Filter points for the requested date
  const dateStr = date.toISOString().split('T')[0];
  const dayPoints = points.filter(p => p.timestamp.startsWith(dateStr));

  if (dayPoints.length === 0) {
    // Generate synthetic data for the date
    const syntheticPoints = generateForecastPoints(
      siteId,
      site.totalCapacityKwp,
      date,
      24,
      'day_ahead'
    );

    const totalEnergy = syntheticPoints.reduce((sum, p) => sum + p.powerP50, 0);
    const energyP10 = syntheticPoints.reduce((sum, p) => sum + p.powerP10, 0);
    const energyP90 = syntheticPoints.reduce((sum, p) => sum + p.powerP90, 0);
    const peakPoint = syntheticPoints.reduce((max, p) => p.powerP50 > max.powerP50 ? p : max);
    const avgCloud = syntheticPoints.reduce((sum, p) => sum + p.cloudCover, 0) / syntheticPoints.length;

    const avgConfidence = syntheticPoints.reduce((sum, p) => sum + p.confidence, 0) / syntheticPoints.length;
    let riskLevel: ForecastRiskFlag = 'low';
    if (avgConfidence < 70) riskLevel = 'high';
    else if (avgConfidence < 85) riskLevel = 'medium';

    return {
      date: dateStr,
      siteId,
      expectedEnergyKwh: totalEnergy,
      energyP10,
      energyP90,
      peakPowerKw: peakPoint.powerP50,
      peakPowerTime: peakPoint.timestamp,
      avgCloudCover: Math.round(avgCloud * 100) / 100,
      riskLevel,
      rampEvents: generateRampEvents(syntheticPoints, site.totalCapacityKwp, siteId),
    };
  }

  const totalEnergy = dayPoints.reduce((sum, p) => sum + p.powerP50, 0);
  const energyP10 = dayPoints.reduce((sum, p) => sum + p.powerP10, 0);
  const energyP90 = dayPoints.reduce((sum, p) => sum + p.powerP90, 0);
  const peakPoint = dayPoints.reduce((max, p) => p.powerP50 > max.powerP50 ? p : max);
  const avgCloud = dayPoints.reduce((sum, p) => sum + p.cloudCover, 0) / dayPoints.length;

  const avgConfidence = dayPoints.reduce((sum, p) => sum + p.confidence, 0) / dayPoints.length;
  let riskLevel: ForecastRiskFlag = 'low';
  if (avgConfidence < 70) riskLevel = 'high';
  else if (avgConfidence < 85) riskLevel = 'medium';

  return {
    date: dateStr,
    siteId,
    expectedEnergyKwh: totalEnergy,
    energyP10,
    energyP90,
    peakPowerKw: peakPoint.powerP50,
    peakPowerTime: peakPoint.timestamp,
    avgCloudCover: Math.round(avgCloud * 100) / 100,
    riskLevel,
    rampEvents: mockRampEvents[dayAheadRun.id] || [],
  };
}

/**
 * Get provider display name
 */
export const getProviderDisplayName = (provider: ForecastProvider): string => {
  const providerNames: Record<ForecastProvider, string> = {
    solcast: 'Solcast API',
    pvgis: 'PVGIS Database',
    nrel: 'NREL SAM Model',
    meteocontrol: 'Meteocontrol Solar',
    internal_ml: 'SolarOps AI Engine v2.1',
    persistence: 'Persistence Model',
    ensemble: 'Ensemble Forecast',
  };
  return providerNames[provider] || provider;
};

/**
 * Get forecast run by ID
 */
export const getForecastRunById = (id: string): ForecastRun | undefined =>
  mockForecastRuns.find((run) => run.id === id);

/**
 * Get forecast points for a specific run and site
 */
export const getForecastPoints = (
  runId: string,
  siteId: string
): ForecastPoint[] | undefined => mockForecastPoints[runId]?.[siteId];

/**
 * Get forecast accuracy metrics for a run
 */
export const getForecastAccuracy = (runId: string): ForecastAccuracy | undefined =>
  mockForecastAccuracy[runId];

/**
 * Get ramp events for a run
 */
export const getRampEvents = (runId: string): ForecastRampEvent[] =>
  mockRampEvents[runId] || [];

/**
 * Get the latest completed forecast run for a site and horizon
 */
export const getLatestForecastRun = (
  siteId: string,
  horizon: string
): ForecastRun | undefined =>
  mockForecastRuns.find(
    (run) => run.siteId === siteId && run.horizon === horizon && run.status === 'completed'
  );

/**
 * Get detailed forecast for a run and site
 */
export const getForecastDetail = (runId: string, siteId: string): ForecastDetail | undefined => {
  const run = getForecastRunById(runId);
  const points = getForecastPoints(runId, siteId);
  const metadata = mockForecastMetadata[runId];

  if (!run || !points || !metadata) {
    return undefined;
  }

  return {
    runId,
    siteId,
    points,
    metadata,
  };
};

/**
 * Get all forecast runs
 */
export const getAllForecastRuns = (): ForecastRun[] => mockForecastRuns;

/**
 * Get forecast runs for a specific site
 */
export const getForecastRunsBySite = (siteId: string): ForecastRun[] =>
  mockForecastRuns.filter((run) => run.siteId === siteId);

/**
 * Get active (non-superseded) forecast runs
 */
export const getActiveForecastRuns = (): ForecastRun[] =>
  mockForecastRuns.filter((run) => run.status !== 'superseded' && run.status !== 'failed');

/**
 * Get the previous run of the same horizon for comparison
 */
export const getPreviousRunByHorizon = (
  runId: string,
  horizon: string
): ForecastRun | undefined => {
  const currentRun = getForecastRunById(runId);
  if (!currentRun) return undefined;

  const currentTimestamp = new Date(currentRun.runTimestamp).getTime();

  const olderRuns = mockForecastRuns.filter(
    (run) =>
      run.horizon === horizon &&
      run.siteId === currentRun.siteId &&
      run.id !== runId &&
      new Date(run.runTimestamp).getTime() < currentTimestamp
  );

  olderRuns.sort(
    (a, b) =>
      new Date(b.runTimestamp).getTime() - new Date(a.runTimestamp).getTime()
  );

  return olderRuns[0];
};

/**
 * Get unique providers from all runs
 */
export const getUniqueProviders = (): ForecastProvider[] => {
  const providers = new Set(mockForecastRuns.map((run) => run.provider));
  return Array.from(providers).sort();
};

/**
 * Get forecast evidence chain
 */
export const getForecastEvidenceChain = (): ForecastEvidence[] => solarForecastEvidenceChain;

/**
 * Calculate portfolio-level forecast metrics
 */
export const getPortfolioForecastMetrics = (): {
  totalEnergyP50Today: number;
  avgConfidence: number;
  runsWithHighRisk: number;
  avgSkillScore: number;
} => {
  const todayRuns = mockForecastRuns.filter(
    run => run.status === 'completed' && run.horizon === 'day_ahead'
  );

  const totalEnergy = todayRuns.reduce((sum, run) => sum + run.totalEnergyP50, 0);
  const avgConfidence = todayRuns.reduce((sum, run) => sum + run.confidenceScore, 0) / todayRuns.length;

  let highRiskCount = 0;
  let totalSkillScore = 0;
  let skillScoreCount = 0;

  todayRuns.forEach(run => {
    const accuracy = mockForecastAccuracy[run.id];
    if (accuracy) {
      totalSkillScore += accuracy.skillScore;
      skillScoreCount++;
    }

    const points = mockForecastPoints[run.id]?.[run.siteId];
    if (points?.some(p => p.riskFlag === 'high')) {
      highRiskCount++;
    }
  });

  return {
    totalEnergyP50Today: totalEnergy,
    avgConfidence: Math.round(avgConfidence),
    runsWithHighRisk: highRiskCount,
    avgSkillScore: skillScoreCount > 0 ? Math.round((totalSkillScore / skillScoreCount) * 100) / 100 : 0,
  };
};
