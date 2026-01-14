/**
 * Mock Solar Forecast Data
 *
 * Contains forecast runs and hourly forecast points for each solar site.
 * Includes probabilistic forecasts with P10/P50/P90 values, irradiance data,
 * cloud cover, temperature, and clear-sky index for solar-specific modeling.
 */

import type {
  ForecastRun,
  ForecastPoint,
  ForecastDetail,
  ForecastMetadata,
  ForecastRiskFlag,
  ForecastEvidence,
  ForecastProvider,
} from '@/lib/types/forecast';
import { mockSites } from './sites';

const now = new Date();

/**
 * Solar forecast evidence chain steps
 * Each step in the solar forecasting methodology
 */
const solarForecastEvidenceChain: ForecastEvidence[] = [
  {
    step: 1,
    name: 'Weather Data Ingestion',
    description: 'Ingest satellite imagery and NWP cloud data from multiple sources',
    input: 'Satellite IR/VIS imagery, GFS/ECMWF NWP forecasts',
    output: 'Cloud cover maps, wind vectors, humidity profiles',
    confidence: 0.95,
  },
  {
    step: 2,
    name: 'Clear-Sky Calculation',
    description: 'Calculate theoretical maximum irradiance based on sun position and atmospheric conditions',
    input: 'Site coordinates, timestamp, elevation, atmospheric parameters',
    output: 'Clear-sky GHI, DNI, DHI values (W/m2)',
    confidence: 0.98,
  },
  {
    step: 3,
    name: 'Cloud Impact Model',
    description: 'Apply cloud cover reduction factors using satellite-derived cloud optical depth',
    input: 'Clear-sky irradiance, cloud cover fraction, cloud type',
    output: 'Reduced GHI accounting for cloud attenuation',
    confidence: 0.88,
  },
  {
    step: 4,
    name: 'POA Conversion',
    description: 'Convert Global Horizontal Irradiance to Plane-of-Array irradiance for tilted modules',
    input: 'GHI, DNI, DHI, panel tilt, azimuth, ground reflectance',
    output: 'POA irradiance (W/m2) on module surface',
    confidence: 0.94,
  },
  {
    step: 5,
    name: 'Temperature Derating',
    description: 'Apply thermal losses based on ambient temperature and wind speed',
    input: 'POA irradiance, ambient temp, wind speed, NOCT parameters',
    output: 'Temperature-adjusted power output',
    confidence: 0.92,
  },
  {
    step: 6,
    name: 'Inverter Clipping',
    description: 'Cap power output at inverter nameplate capacity during high irradiance periods',
    input: 'DC power output, inverter capacity, DC/AC ratio',
    output: 'AC power limited by inverter capacity',
    confidence: 0.99,
  },
  {
    step: 7,
    name: 'Soiling Adjustment',
    description: 'Apply soiling losses based on days since last cleaning and dust conditions',
    input: 'AC power, soiling model, cleaning schedule',
    output: 'Power reduced by soiling factor (2-5% typical)',
    confidence: 0.90,
  },
  {
    step: 8,
    name: 'AI Bias Correction',
    description: 'Apply machine learning corrections based on historical forecast vs actual performance',
    input: 'Model forecast, historical bias patterns, recent actuals',
    output: 'Bias-corrected power forecast',
    confidence: 0.87,
  },
  {
    step: 9,
    name: 'Final Forecast',
    description: 'Aggregate all adjustments and generate probabilistic P10/P50/P90 forecast',
    input: 'Corrected forecast, ensemble spread, historical uncertainty',
    output: 'Final P10/P50/P90 power forecast (kW)',
    confidence: 0.85,
  },
];

/**
 * Calculate solar irradiance based on time of day and cloud cover
 * Returns irradiance in W/m2 (0 at night, 200-1100 during day)
 */
function calculateSolarIrradiance(hourOfDay: number, cloudCover: number): number {
  // Solar hours for UAE (approximately 5:30 sunrise, 18:30 sunset)
  const sunriseHour = 5.5;
  const sunsetHour = 18.5;
  const solarNoon = 12;

  if (hourOfDay < sunriseHour || hourOfDay > sunsetHour) {
    return 0;
  }

  // Calculate solar elevation using a simplified model
  const hoursSinceNoon = Math.abs(hourOfDay - solarNoon);
  const maxHoursFromNoon = (sunsetHour - sunriseHour) / 2;

  // Peak irradiance at solar noon (1000-1100 W/m2 for UAE)
  const peakIrradiance = 1050 + Math.random() * 50;

  // Cosine approximation for daily irradiance curve
  const solarFactor = Math.cos((hoursSinceNoon / maxHoursFromNoon) * (Math.PI / 2));

  // Clear sky irradiance
  const clearSkyIrradiance = peakIrradiance * Math.max(0, solarFactor);

  // Apply cloud cover reduction (clouds reduce irradiance)
  const cloudReduction = 1 - (cloudCover * 0.8); // Max 80% reduction at full cloud

  return Math.round(clearSkyIrradiance * cloudReduction);
}

/**
 * Generate forecast points for a solar site
 */
function generateForecastPoints(
  siteId: string,
  totalCapacityKw: number,
  runTimestamp: Date,
  horizonHours: number
): ForecastPoint[] {
  const points: ForecastPoint[] = [];

  for (let hour = 0; hour < horizonHours; hour++) {
    const forecastTime = new Date(runTimestamp.getTime() + hour * 60 * 60 * 1000);
    // Use UAE timezone (UTC+4)
    const hourOfDay = (forecastTime.getUTCHours() + 4) % 24;

    // Cloud cover varies throughout the day (typically clearer mornings in UAE)
    let baseCloudCover: number;
    if (hourOfDay >= 5 && hourOfDay < 10) {
      baseCloudCover = 0.05 + Math.random() * 0.15; // 5-20% morning
    } else if (hourOfDay >= 10 && hourOfDay < 14) {
      baseCloudCover = 0.1 + Math.random() * 0.2; // 10-30% midday
    } else if (hourOfDay >= 14 && hourOfDay < 18) {
      baseCloudCover = 0.15 + Math.random() * 0.25; // 15-40% afternoon
    } else {
      baseCloudCover = 0.2 + Math.random() * 0.3; // Higher at night (irrelevant but realistic)
    }

    // Add forecast uncertainty that increases with horizon
    const cloudCover = Math.min(1, baseCloudCover * (1 + (hour / horizonHours) * 0.3));

    // UAE ambient temperature (25-45C, hottest afternoon)
    let ambientTemp: number;
    if (hourOfDay >= 6 && hourOfDay < 10) {
      ambientTemp = 28 + Math.random() * 5; // Morning: 28-33C
    } else if (hourOfDay >= 10 && hourOfDay < 14) {
      ambientTemp = 38 + Math.random() * 7; // Midday: 38-45C
    } else if (hourOfDay >= 14 && hourOfDay < 18) {
      ambientTemp = 35 + Math.random() * 8; // Afternoon: 35-43C
    } else if (hourOfDay >= 18 && hourOfDay < 22) {
      ambientTemp = 30 + Math.random() * 5; // Evening: 30-35C
    } else {
      ambientTemp = 25 + Math.random() * 5; // Night: 25-30C
    }

    // Calculate expected irradiance based on time and cloud cover
    const expectedIrradiance = calculateSolarIrradiance(hourOfDay, cloudCover);

    // Clear sky index (actual/theoretical, typically 0.7-1.0)
    const theoreticalIrradiance = calculateSolarIrradiance(hourOfDay, 0);
    const clearSkyIndex =
      theoreticalIrradiance > 0
        ? Math.min(1, Math.max(0.5, expectedIrradiance / theoreticalIrradiance + Math.random() * 0.1))
        : 1;

    // Calculate capacity factor from irradiance and temperature
    let capacityFactor: number;
    if (expectedIrradiance === 0) {
      capacityFactor = 0;
    } else {
      // Base performance ratio (typically 80-85% for modern plants)
      const basePerformanceRatio = 0.82 + Math.random() * 0.03;

      // Temperature derating (-0.4%/C above 25C)
      const tempCoefficient = -0.004;
      const tempDerating = 1 + tempCoefficient * (ambientTemp - 25);

      // Soiling factor (95-98% in UAE)
      const soilingFactor = 0.95 + Math.random() * 0.03;

      // Calculate capacity factor
      capacityFactor =
        (expectedIrradiance / 1000) * basePerformanceRatio * tempDerating * soilingFactor * 100;
    }

    // P50 (median) power
    const powerP50 = Math.round(totalCapacityKw * (Math.min(100, capacityFactor) / 100));

    // P10 and P90 spread increases with forecast horizon
    const spread = 0.1 + (hour / horizonHours) * 0.2; // 10-30% spread
    const powerP10 = Math.round(powerP50 * (1 - spread));
    const powerP90 = Math.round(Math.min(powerP50 * (1 + spread), totalCapacityKw));

    // Confidence decreases with horizon and increases with clear skies
    const baseConfidence = 95;
    const horizonPenalty = (hour / horizonHours) * 30;
    const cloudPenalty = cloudCover * 15;
    const confidence = Math.max(55, baseConfidence - horizonPenalty - cloudPenalty);

    // Risk flag based on confidence and forecast conditions
    let riskFlag: ForecastRiskFlag;
    if (confidence >= 85 && cloudCover < 0.3) {
      riskFlag = 'low';
    } else if (confidence >= 70 || cloudCover < 0.5) {
      riskFlag = 'medium';
    } else {
      riskFlag = 'high';
    }

    // Add some high-risk periods for extreme weather scenarios
    if (hour >= 24 && hour <= 30 && siteId === 'site-002') {
      riskFlag = 'high'; // Sandstorm warning for specific site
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
  // Energy = sum of hourly power values (since points are hourly, each represents 1 hour)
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
 * Mock forecast runs - 25 runs with proper solar provider names
 */
export const mockForecastRuns: ForecastRun[] = [
  // Latest intraday forecast (generated 1 hour ago)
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
  // Day-ahead forecast (generated 12 hours ago)
  {
    id: 'fcst-run-002',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Previous day-ahead forecast (superseded)
  {
    id: 'fcst-run-003',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 36 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'internal_ml',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  // Week-ahead forecast (generated 24 hours ago)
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
  // Additional historical runs for pagination
  {
    id: 'fcst-run-005',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'solcast',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-006',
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
    id: 'fcst-run-007',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'ensemble',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-008',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 84 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'internal_ml',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-009',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 96 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'pvgis',
    status: 'failed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-010',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 108 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'solcast',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-011',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 120 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'ensemble',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-012',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 132 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-013',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 144 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'meteocontrol',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-014',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 156 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-015',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 168 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'solcast',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-016',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 180 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'ensemble',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-017',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 192 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'nrel',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-018',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 204 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-019',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 216 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'solcast',
    status: 'failed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-020',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 228 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-021',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 240 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'pvgis',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-022',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 252 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'internal_ml',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-023',
    siteId: 'site-003',
    runTimestamp: new Date(now.getTime() - 264 * 60 * 60 * 1000).toISOString(),
    horizon: 'intraday',
    provider: 'ensemble',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-024',
    siteId: 'site-001',
    runTimestamp: new Date(now.getTime() - 276 * 60 * 60 * 1000).toISOString(),
    horizon: 'week_ahead',
    provider: 'meteocontrol',
    status: 'superseded',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
  {
    id: 'fcst-run-025',
    siteId: 'site-002',
    runTimestamp: new Date(now.getTime() - 288 * 60 * 60 * 1000).toISOString(),
    horizon: 'day_ahead',
    provider: 'persistence',
    status: 'completed',
    totalEnergyP50: 0,
    confidenceScore: 0,
    evidenceChain: solarForecastEvidenceChain,
  },
];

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
 * Mock forecast points keyed by run ID and site ID
 * Structure: { [runId]: { [siteId]: ForecastPoint[] } }
 */
export const mockForecastPoints: Record<string, Record<string, ForecastPoint[]>> = {};

// Generate forecast points for each run and site
mockForecastRuns.forEach((run) => {
  mockForecastPoints[run.id] = {};

  const runTime = new Date(run.runTimestamp);
  const hours = horizonHours[run.horizon] || 48;

  let totalEnergy = 0;
  let totalConfidence = 0;
  let siteCount = 0;

  mockSites.forEach((site) => {
    const points = generateForecastPoints(site.id, site.totalCapacityKwp, runTime, hours);
    mockForecastPoints[run.id][site.id] = points;

    totalEnergy += calculateTotalEnergyP50(points);
    totalConfidence += calculateOverallConfidence(points);
    siteCount++;
  });

  // Update run totals
  run.totalEnergyP50 = totalEnergy;
  run.confidenceScore = Math.round(totalConfidence / siteCount);
});

/**
 * Generate metadata for a forecast run based on its properties
 */
function generateForecastMetadata(run: ForecastRun): ForecastMetadata {
  const runTime = new Date(run.runTimestamp);
  const weatherTimestamp = new Date(runTime.getTime() - 60 * 60 * 1000).toISOString();

  let weatherModel: string;
  let algorithmVersion: string;
  let clearSkyModel: string;
  // Temperature coefficient for crystalline silicon (-0.4%/C typical)
  const tempCoefficient = -0.4;
  // Soiling assumption varies by provider/region (95-98% for UAE)
  const soilingAssumption = 0.95 + Math.random() * 0.03;
  const notes: string[] = [];

  // Determine weather model based on provider
  switch (run.provider) {
    case 'solcast':
      weatherModel = 'Solcast Satellite + NWP Blend';
      clearSkyModel = 'Ineichen';
      break;
    case 'pvgis':
      weatherModel = 'PVGIS ERA5 Reanalysis';
      clearSkyModel = 'Haurwitz';
      break;
    case 'nrel':
      weatherModel = 'NSRDB TMY3';
      clearSkyModel = 'Ineichen';
      break;
    case 'meteocontrol':
      weatherModel = 'meteocontrol Satellite';
      clearSkyModel = 'Ineichen';
      break;
    case 'ensemble':
      weatherModel = 'Multi-Model Ensemble (GFS + ECMWF + Satellite)';
      clearSkyModel = 'Ineichen';
      break;
    case 'persistence':
      weatherModel = 'Recent Actuals (Persistence)';
      clearSkyModel = 'Ineichen';
      break;
    default:
      weatherModel = 'SolarOps Proprietary Blend';
      clearSkyModel = 'Ineichen';
  }

  // Determine algorithm version based on provider
  switch (run.provider) {
    case 'internal_ml':
      algorithmVersion = '2.1.0';
      break;
    case 'solcast':
      algorithmVersion = 'Solcast v4.2';
      break;
    case 'pvgis':
      algorithmVersion = 'PVGIS 5.2';
      break;
    case 'nrel':
      algorithmVersion = 'SAM 2023.12';
      break;
    case 'meteocontrol':
      algorithmVersion = 'mc-Predict v3.1';
      break;
    case 'ensemble':
      algorithmVersion = '2.1.0-ensemble';
      break;
    case 'persistence':
      algorithmVersion = '1.0.0-naive';
      break;
    default:
      algorithmVersion = '2.0.5';
  }

  // Add notes based on status and horizon
  if (run.status === 'completed') {
    if (run.horizon === 'intraday') {
      notes.push('High confidence short-term forecast');
      notes.push('Satellite imagery updated every 15 minutes');
      notes.push('Clear-sky conditions expected, minimal cloud impact');
    } else if (run.horizon === 'day_ahead') {
      notes.push('Day-ahead forecast with ensemble weighting');
      notes.push('Model agreement good for first 24 hours');
      notes.push('Afternoon cloud buildup possible (15-25% coverage)');
    } else if (run.horizon === 'week_ahead') {
      notes.push('Extended range forecast');
      notes.push('Confidence decreases significantly after day 3');
      notes.push('Large-scale weather patterns stable');
    }
  } else if (run.status === 'superseded') {
    notes.push('Superseded by newer forecast run');
  } else if (run.status === 'failed') {
    notes.push('Forecast generation failed');
    notes.push('Satellite data ingestion error');
  }

  return {
    weatherModel,
    algorithmVersion:
      run.horizon === 'week_ahead' ? `${algorithmVersion}-extended` : algorithmVersion,
    resolutionMinutes: 60,
    weatherDataTimestamp: weatherTimestamp,
    clearSkyModel,
    tempCoefficient,
    soilingAssumption: Math.round(soilingAssumption * 1000) / 1000,
    notes,
  };
}

/**
 * Mock forecast metadata for detailed views - dynamically generated
 */
export const mockForecastMetadata: Record<string, ForecastMetadata> = {};

// Generate metadata for all runs
mockForecastRuns.forEach((run) => {
  mockForecastMetadata[run.id] = generateForecastMetadata(run);
});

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
 * Get the latest completed forecast run for a horizon
 */
export const getLatestForecastRun = (horizon: string): ForecastRun | undefined =>
  mockForecastRuns.find((run) => run.horizon === horizon && run.status === 'completed');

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
 * Get all forecast runs for display
 */
export const getAllForecastRuns = (): ForecastRun[] => mockForecastRuns;

/**
 * Get active (non-superseded) forecast runs
 */
export const getActiveForecastRuns = (): ForecastRun[] =>
  mockForecastRuns.filter((run) => run.status !== 'superseded' && run.status !== 'failed');

/**
 * Get the previous run of the same horizon for comparison
 * Returns the run with the next oldest timestamp that matches the horizon
 */
export const getPreviousRunByHorizon = (
  runId: string,
  horizon: string
): ForecastRun | undefined => {
  const currentRun = getForecastRunById(runId);
  if (!currentRun) return undefined;

  const currentTimestamp = new Date(currentRun.runTimestamp).getTime();

  // Find runs with same horizon that are older than current run
  const olderRuns = mockForecastRuns.filter(
    (run) =>
      run.horizon === horizon &&
      run.id !== runId &&
      new Date(run.runTimestamp).getTime() < currentTimestamp
  );

  // Sort by timestamp descending and return the most recent older run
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
