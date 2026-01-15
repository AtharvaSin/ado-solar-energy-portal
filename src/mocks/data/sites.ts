/**
 * Mock Solar PV Plant Sites Data
 *
 * Contains realistic UAE/GCC solar farm sites based on actual projects
 * with authentic coordinates, capacities, and operational statuses.
 *
 * Industry-standard metrics based on:
 * - MENA region solar performance benchmarks
 * - IEC 61724-1 performance ratio standards
 * - DEWA/ADWEA grid code requirements
 * - Typical O&M contract structures
 */

import type { Site, SiteSummary } from '@/lib/types/site';

/**
 * Calculate cumulative degradation factor based on commission date
 * Uses compound degradation formula: (1 - annual_rate)^years
 */
const calculateCumulativeDegradation = (
  commissionDate: string,
  annualRate: number
): number => {
  const commission = new Date(commissionDate);
  const now = new Date();
  const yearsInOperation =
    (now.getTime() - commission.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.pow(1 - annualRate, Math.max(0, yearsInOperation));
};

/**
 * Mock solar PV plant sites across the UAE/GCC.
 * Based on real projects with industry-standard metrics.
 *
 * Inverter ID naming convention: inv-XXX where XXX is sequential
 * This matches the inverters.ts file for cross-reference consistency.
 */
export const mockSites: Site[] = [
  {
    id: 'site-001',
    name: 'Noor Abu Dhabi Solar Park',
    region: 'Abu Dhabi - Sweihan',
    country: 'AE',
    latitude: 24.4833,
    longitude: 55.3667,
    altitude: 280,
    timezone: 'Asia/Dubai',
    // 350 MWp DC capacity (scaled from actual 1,177 MW)
    totalCapacityKwp: 350000,
    // DC/AC ratio of 1.27 (industry standard for desert climate)
    totalCapacityKwac: 275000,
    totalPanelAreaM2: 1400000, // ~4 m²/kWp for bifacial with trackers
    panelCount: 583333, // 600W bifacial panels
    inverterCount: 55, // Central inverters ~5MW each
    inverterType: 'central',
    panelType: 'bifacial',
    trackerType: 'single_axis',
    tiltAngle: 0, // Single-axis tracker default
    azimuthAngle: 180, // South-facing
    annualDegradationRate: 0.004, // 0.4%/year - bifacial lower degradation
    commissionDate: '2019-06-29T00:00:00Z',
    status: 'operational',
    // Extended attributes
    dcAcRatio: 1.27,
    panelWattage: 600,
    bifacialGain: 0.08, // 8% bifacial gain with trackers
    landAreaHa: 780, // ~780 hectares
    groundCoverageRatio: 0.18, // 18% GCR typical for trackers
    gridConnectionKv: 132, // 132kV grid connection
    ppaRateUsdKwh: 0.0242, // ~2.42 cents/kWh (competitive UAE rate)
    gridCo2FactorKgKwh: 0.48, // UAE grid emission factor
    omCostUsdKwYear: 10.5, // $10.5/kW/year O&M
    warrantyExpiry: '2044-06-29T00:00:00Z', // 25-year warranty
    gridCodeCompliance: 'uae_adwea',
    cumulativeDegradationFactor: calculateCumulativeDegradation(
      '2019-06-29T00:00:00Z',
      0.004
    ),
  },
  {
    id: 'site-002',
    name: 'Al Dhafra Solar PV Plant',
    region: 'Abu Dhabi - Al Dhafra',
    country: 'AE',
    latitude: 23.8353,
    longitude: 53.6472,
    altitude: 110,
    timezone: 'Asia/Dubai',
    // 500 MWp DC capacity (scaled from actual 2,000 MW)
    totalCapacityKwp: 500000,
    totalCapacityKwac: 385000, // DC/AC ratio 1.30
    totalPanelAreaM2: 1875000,
    panelCount: 781250, // 640W bifacial panels (latest technology)
    inverterCount: 77, // Central inverters ~5MW each
    inverterType: 'central',
    panelType: 'bifacial',
    trackerType: 'single_axis',
    tiltAngle: 0,
    azimuthAngle: 180,
    annualDegradationRate: 0.0035, // 0.35%/year - newest panels
    commissionDate: '2023-04-15T00:00:00Z',
    status: 'operational',
    dcAcRatio: 1.30,
    panelWattage: 640,
    bifacialGain: 0.10, // 10% bifacial gain - optimized ground albedo
    landAreaHa: 1050,
    groundCoverageRatio: 0.18,
    gridConnectionKv: 132,
    ppaRateUsdKwh: 0.0135, // World-record low: 1.35 cents/kWh
    gridCo2FactorKgKwh: 0.48,
    omCostUsdKwYear: 8.5, // Lower O&M due to scale
    warrantyExpiry: '2048-04-15T00:00:00Z',
    gridCodeCompliance: 'uae_adwea',
    cumulativeDegradationFactor: calculateCumulativeDegradation(
      '2023-04-15T00:00:00Z',
      0.0035
    ),
  },
  {
    id: 'site-003',
    name: 'Mohammed bin Rashid Solar Park - Phase 3',
    region: 'Dubai - Seih Al Dahal',
    country: 'AE',
    latitude: 24.7522,
    longitude: 55.3694,
    altitude: 125,
    timezone: 'Asia/Dubai',
    // 300 MWp DC capacity
    totalCapacityKwp: 300000,
    totalCapacityKwac: 240000, // DC/AC ratio 1.25
    totalPanelAreaM2: 1280000,
    panelCount: 545455, // 550W mono PERC panels
    inverterCount: 48, // Mix of central inverters
    inverterType: 'central',
    panelType: 'monocrystalline',
    trackerType: 'single_axis',
    tiltAngle: 0,
    azimuthAngle: 180,
    annualDegradationRate: 0.005, // 0.5%/year - mono PERC
    commissionDate: '2020-04-20T00:00:00Z',
    status: 'partial_outage', // Some inverters under maintenance
    dcAcRatio: 1.25,
    panelWattage: 550,
    bifacialGain: 0.0, // Monofacial panels
    landAreaHa: 620,
    groundCoverageRatio: 0.21,
    gridConnectionKv: 132,
    ppaRateUsdKwh: 0.0299, // 2.99 cents/kWh (DEWA rate)
    gridCo2FactorKgKwh: 0.50, // Dubai grid slightly higher
    omCostUsdKwYear: 11.0,
    warrantyExpiry: '2045-04-20T00:00:00Z',
    gridCodeCompliance: 'uae_dewa',
    cumulativeDegradationFactor: calculateCumulativeDegradation(
      '2020-04-20T00:00:00Z',
      0.005
    ),
  },
  {
    id: 'site-004',
    name: 'DEWA Hatta Mountain Solar',
    region: 'Dubai - Hatta',
    country: 'AE',
    latitude: 24.8,
    longitude: 56.1167,
    altitude: 450, // Higher elevation in Hajar Mountains
    timezone: 'Asia/Dubai',
    // 60 MWp DC capacity (actual project size)
    totalCapacityKwp: 60000,
    totalCapacityKwac: 50000, // DC/AC ratio 1.20
    totalPanelAreaM2: 256000,
    panelCount: 109091, // 550W mono panels
    inverterCount: 25, // String inverters for terrain flexibility
    inverterType: 'string',
    panelType: 'monocrystalline',
    trackerType: 'fixed', // Fixed tilt due to mountain terrain
    tiltAngle: 22, // Optimized for Hatta latitude
    azimuthAngle: 180,
    annualDegradationRate: 0.0045, // 0.45%/year - cooler mountain climate
    commissionDate: '2024-09-10T00:00:00Z',
    status: 'operational',
    dcAcRatio: 1.2,
    panelWattage: 550,
    bifacialGain: 0.0,
    landAreaHa: 85,
    groundCoverageRatio: 0.30, // Higher GCR for fixed tilt
    gridConnectionKv: 33, // Medium voltage connection
    ppaRateUsdKwh: 0.035, // 3.5 cents/kWh (premium for location)
    gridCo2FactorKgKwh: 0.50,
    omCostUsdKwYear: 14.0, // Higher due to remote location
    warrantyExpiry: '2049-09-10T00:00:00Z',
    gridCodeCompliance: 'uae_dewa',
    cumulativeDegradationFactor: calculateCumulativeDegradation(
      '2024-09-10T00:00:00Z',
      0.0045
    ),
  },
  {
    id: 'site-005',
    name: 'Masdar City Solar Installation',
    region: 'Abu Dhabi - Masdar City',
    country: 'AE',
    latitude: 24.43,
    longitude: 54.62,
    altitude: 25,
    timezone: 'Asia/Dubai',
    // 100 MWp DC capacity
    totalCapacityKwp: 100000,
    totalCapacityKwac: 85000, // DC/AC ratio 1.18 (older design)
    totalPanelAreaM2: 500000,
    panelCount: 303030, // 330W polycrystalline (older technology)
    inverterCount: 34, // Central inverters
    inverterType: 'central',
    panelType: 'polycrystalline',
    trackerType: 'fixed',
    tiltAngle: 25, // Optimal for Abu Dhabi latitude
    azimuthAngle: 180,
    annualDegradationRate: 0.006, // 0.6%/year - older polycrystalline
    commissionDate: '2018-03-22T00:00:00Z',
    status: 'operational',
    dcAcRatio: 1.18,
    panelWattage: 330,
    bifacialGain: 0.0,
    landAreaHa: 180,
    groundCoverageRatio: 0.28,
    gridConnectionKv: 33,
    ppaRateUsdKwh: 0.058, // 5.8 cents/kWh (older PPA)
    gridCo2FactorKgKwh: 0.48,
    omCostUsdKwYear: 12.5, // Higher due to older equipment
    warrantyExpiry: '2043-03-22T00:00:00Z',
    gridCodeCompliance: 'uae_adwea',
    cumulativeDegradationFactor: calculateCumulativeDegradation(
      '2018-03-22T00:00:00Z',
      0.006
    ),
  },
];

/**
 * Generate current timestamp for summaries
 */
const now = new Date().toISOString();

/**
 * Calculate realistic energy and revenue values based on capacity
 */
const calculateDailyEnergy = (
  capacityKwp: number,
  specificYield: number,
  degradationFactor: number
): number => {
  const dailyYield = specificYield / 365;
  return Math.round(capacityKwp * dailyYield * degradationFactor);
};

/**
 * Mock site summaries with real-time operational statistics.
 * These values represent typical midday operational conditions in UAE.
 *
 * Industry benchmarks for UAE/MENA:
 * - Specific Yield: 1,650-1,850 kWh/kWp/year (trackers: 1,800-1,900)
 * - Performance Ratio: 78-86% (desert conditions)
 * - Capacity Factor: 18-25% (varies by technology)
 * - Availability: 97-99% (well-maintained plants)
 */
export const mockSiteSummaries: SiteSummary[] = [
  // Noor Abu Dhabi - high performance bifacial tracker site
  {
    siteId: 'site-001',
    currentPowerKw: 233750, // ~85% of AC capacity during peak
    currentPowerPercent: 85.0,
    avgIrradiance: 920, // W/m² - strong UAE sun
    avgModuleTemp: 54, // Celsius - typical midday temp
    performanceRatio: 0.82,
    capacityFactor: 0.22, // 22% annual average for trackers
    availabilityPercent: 98.2,
    invertersGenerating: 53,
    invertersOffline: 1,
    invertersMaintenance: 1,
    energyTodayKwh: calculateDailyEnergy(350000, 1820, 0.978),
    energyMtdKwh: 28500000,
    energyYtdKwh: 275000000,
    specificYield: 1820, // kWh/kWp/year - excellent for trackers
    co2OffsetTonnes: 132000, // Using 0.48 kg CO2/kWh
    activeAlarms: 3,
    lastUpdated: now,
    // Extended metrics
    soilingIndex: 0.96, // 4% soiling loss
    daysSinceLastCleaning: 12,
    clippingLossKwh: 45000, // ~2% clipping during peak
    soilingLossKwh: 25200, // ~4% soiling loss
    curtailmentKwh: 0,
    revenueTodayUsd: Math.round(calculateDailyEnergy(350000, 1820, 0.978) * 0.0242),
    revenueMtdUsd: Math.round(28500000 * 0.0242),
  },
  // Al Dhafra - newest and largest, world-class performance
  {
    siteId: 'site-002',
    currentPowerKw: 346500, // ~90% of AC capacity
    currentPowerPercent: 90.0,
    avgIrradiance: 950, // W/m²
    avgModuleTemp: 52, // Slightly cooler - bifacial backside ventilation
    performanceRatio: 0.84,
    capacityFactor: 0.24, // 24% - excellent for new plant
    availabilityPercent: 99.1,
    invertersGenerating: 75,
    invertersOffline: 1,
    invertersMaintenance: 1,
    energyTodayKwh: calculateDailyEnergy(500000, 1850, 0.996),
    energyMtdKwh: 40500000,
    energyYtdKwh: 410000000,
    specificYield: 1850, // kWh/kWp/year - top-tier
    co2OffsetTonnes: 196800,
    activeAlarms: 2,
    lastUpdated: now,
    soilingIndex: 0.97,
    daysSinceLastCleaning: 8,
    clippingLossKwh: 72000, // ~3% clipping (high DC/AC ratio)
    soilingLossKwh: 30000,
    curtailmentKwh: 0,
    revenueTodayUsd: Math.round(calculateDailyEnergy(500000, 1850, 0.996) * 0.0135),
    revenueMtdUsd: Math.round(40500000 * 0.0135),
  },
  // MBR Solar Park - partial outage, reduced performance
  {
    siteId: 'site-003',
    currentPowerKw: 180000, // ~75% of AC capacity due to outage
    currentPowerPercent: 75.0,
    avgIrradiance: 880, // W/m²
    avgModuleTemp: 58, // Higher - monofacial runs hotter
    performanceRatio: 0.78,
    capacityFactor: 0.19, // Lower due to partial outage
    availabilityPercent: 94.5, // Reduced due to inverter issues
    invertersGenerating: 42,
    invertersOffline: 4,
    invertersMaintenance: 2,
    energyTodayKwh: calculateDailyEnergy(300000, 1720, 0.975) * 0.85,
    energyMtdKwh: 19800000,
    energyYtdKwh: 192000000,
    specificYield: 1720, // kWh/kWp/year - affected by outages
    co2OffsetTonnes: 96000,
    activeAlarms: 12,
    lastUpdated: now,
    soilingIndex: 0.94, // 6% soiling - needs cleaning
    daysSinceLastCleaning: 18,
    clippingLossKwh: 28000,
    soilingLossKwh: 38000,
    curtailmentKwh: 15000, // Some grid curtailment
    revenueTodayUsd: Math.round(
      calculateDailyEnergy(300000, 1720, 0.975) * 0.85 * 0.0299
    ),
    revenueMtdUsd: Math.round(19800000 * 0.0299),
  },
  // Hatta Mountain - fixed tilt but cooler temperatures
  {
    siteId: 'site-004',
    currentPowerKw: 42500, // ~85% of AC capacity
    currentPowerPercent: 85.0,
    avgIrradiance: 870, // W/m² - slightly less due to mountain terrain
    avgModuleTemp: 46, // Cooler at altitude - major advantage
    performanceRatio: 0.81,
    capacityFactor: 0.19, // Fixed tilt reduces capacity factor
    availabilityPercent: 98.8,
    invertersGenerating: 24,
    invertersOffline: 0,
    invertersMaintenance: 1,
    energyTodayKwh: calculateDailyEnergy(60000, 1700, 0.999),
    energyMtdKwh: 4800000,
    energyYtdKwh: 38000000,
    specificYield: 1700, // kWh/kWp/year - good for fixed tilt
    co2OffsetTonnes: 19000,
    activeAlarms: 1,
    lastUpdated: now,
    soilingIndex: 0.98, // Less dust at altitude
    daysSinceLastCleaning: 5,
    clippingLossKwh: 8500,
    soilingLossKwh: 3400,
    curtailmentKwh: 0,
    revenueTodayUsd: Math.round(calculateDailyEnergy(60000, 1700, 0.999) * 0.035),
    revenueMtdUsd: Math.round(4800000 * 0.035),
  },
  // Masdar City - fixed tilt, older installation with degradation
  {
    siteId: 'site-005',
    currentPowerKw: 63750, // ~75% of AC capacity - fixed tilt + degradation
    currentPowerPercent: 75.0,
    avgIrradiance: 780, // W/m² - fixed tilt captures less at off-peak hours
    avgModuleTemp: 62, // Higher - polycrystalline runs hotter
    performanceRatio: 0.76, // Lower due to age and technology
    capacityFactor: 0.17, // 17% - fixed tilt + older tech
    availabilityPercent: 97.1,
    invertersGenerating: 32,
    invertersOffline: 1,
    invertersMaintenance: 1,
    energyTodayKwh: calculateDailyEnergy(100000, 1580, 0.962),
    energyMtdKwh: 7200000,
    energyYtdKwh: 68000000,
    specificYield: 1580, // kWh/kWp/year - fixed tilt + degradation
    co2OffsetTonnes: 32640,
    activeAlarms: 4,
    lastUpdated: now,
    soilingIndex: 0.93, // 7% soiling - urban dust
    daysSinceLastCleaning: 21,
    clippingLossKwh: 12000,
    soilingLossKwh: 11000,
    curtailmentKwh: 0,
    revenueTodayUsd: Math.round(calculateDailyEnergy(100000, 1580, 0.962) * 0.058),
    revenueMtdUsd: Math.round(7200000 * 0.058),
  },
];

/**
 * Helper to get site by ID
 */
export const getSiteById = (id: string): Site | undefined =>
  mockSites.find((site) => site.id === id);

/**
 * Helper to get site summary by site ID
 */
export const getSiteSummaryById = (siteId: string): SiteSummary | undefined =>
  mockSiteSummaries.find((summary) => summary.siteId === siteId);

/**
 * Get all sites with their summaries combined
 */
export const getSitesWithSummaries = (): Array<
  Site & { summary: SiteSummary | undefined }
> =>
  mockSites.map((site) => ({
    ...site,
    summary: getSiteSummaryById(site.id),
  }));

/**
 * Get total portfolio statistics
 */
export const getPortfolioStats = (): {
  totalCapacityKwp: number;
  totalCapacityKwac: number;
  totalCurrentPowerKw: number;
  totalSites: number;
  operationalSites: number;
  totalInverters: number;
  avgPerformanceRatio: number;
  totalCo2OffsetTonnes: number;
  totalRevenueTodayUsd: number;
  avgSoilingIndex: number;
  fleetAvailability: number;
} => {
  const totalCapacityKwp = mockSites.reduce(
    (sum, site) => sum + site.totalCapacityKwp,
    0
  );
  const totalCapacityKwac = mockSites.reduce(
    (sum, site) => sum + site.totalCapacityKwac,
    0
  );
  const totalCurrentPowerKw = mockSiteSummaries.reduce(
    (sum, s) => sum + s.currentPowerKw,
    0
  );
  const totalInverters = mockSites.reduce(
    (sum, site) => sum + site.inverterCount,
    0
  );
  const avgPerformanceRatio =
    mockSiteSummaries.reduce((sum, s) => sum + s.performanceRatio, 0) /
    mockSiteSummaries.length;
  const totalCo2OffsetTonnes = mockSiteSummaries.reduce(
    (sum, s) => sum + s.co2OffsetTonnes,
    0
  );
  const totalRevenueTodayUsd = mockSiteSummaries.reduce(
    (sum, s) => sum + s.revenueTodayUsd,
    0
  );
  const avgSoilingIndex =
    mockSiteSummaries.reduce((sum, s) => sum + s.soilingIndex, 0) /
    mockSiteSummaries.length;
  const fleetAvailability =
    mockSiteSummaries.reduce((sum, s) => sum + s.availabilityPercent, 0) /
    mockSiteSummaries.length;

  return {
    totalCapacityKwp,
    totalCapacityKwac,
    totalCurrentPowerKw,
    totalSites: mockSites.length,
    operationalSites: mockSites.filter((s) => s.status === 'operational').length,
    totalInverters,
    avgPerformanceRatio: Math.round(avgPerformanceRatio * 100) / 100,
    totalCo2OffsetTonnes,
    totalRevenueTodayUsd,
    avgSoilingIndex: Math.round(avgSoilingIndex * 100) / 100,
    fleetAvailability: Math.round(fleetAvailability * 10) / 10,
  };
};

/**
 * Industry benchmark comparison
 */
export const industryBenchmarks = {
  mena: {
    specificYieldTracker: { min: 1750, max: 1900, unit: 'kWh/kWp/year' },
    specificYieldFixed: { min: 1550, max: 1700, unit: 'kWh/kWp/year' },
    performanceRatio: { min: 0.78, max: 0.86 },
    capacityFactorTracker: { min: 0.20, max: 0.26 },
    capacityFactorFixed: { min: 0.16, max: 0.20 },
    availability: { target: 0.98, minimum: 0.97 },
    soilingLoss: { typical: 0.04, withCleaning: 0.02 },
    clippingLoss: { dcAcRatio1_2: 0.02, dcAcRatio1_3: 0.04 },
  },
  degradation: {
    bifacial: { rate: 0.004, warranty: 0.45 }, // 0.4%/year, 45% power after 25 years
    monoPERC: { rate: 0.005, warranty: 0.50 },
    polycrystalline: { rate: 0.006, warranty: 0.55 },
  },
  financials: {
    ppaRates2024: { low: 0.013, median: 0.025, high: 0.045, unit: 'USD/kWh' },
    omCosts: { utility: 10, commercial: 15, rooftop: 25, unit: 'USD/kW/year' },
    gridCo2UAE: 0.48, // kg CO2/kWh
    gridCo2Saudi: 0.52,
    gridCo2Dubai: 0.50,
  },
};
