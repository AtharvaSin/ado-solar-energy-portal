/**
 * Mock Solar PV Plant Sites Data
 *
 * Contains realistic UAE solar farm sites based on actual projects
 * with authentic coordinates, capacities, and operational statuses.
 * Scaled down for demo purposes.
 */

import type { Site, SiteSummary } from '@/lib/types/site';

/**
 * Mock solar PV plant sites across the UAE.
 * Based on real UAE solar projects with scaled-down capacities for demo.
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
    totalCapacityKwp: 350000, // 350 MWp (scaled from 1,177 MW)
    totalCapacityKwac: 315000, // ~90% DC/AC ratio
    totalPanelAreaM2: 1750000, // ~5 m²/kWp for bifacial
    panelCount: 656250, // ~533W bifacial panels
    inverterCount: 70, // Central inverters ~5MW each
    inverterType: 'central',
    panelType: 'bifacial',
    trackerType: 'single_axis',
    tiltAngle: 0, // Single-axis tracker default
    azimuthAngle: 180, // South-facing
    annualDegradationRate: 0.004, // 0.4%/year - bifacial lower degradation
    commissionDate: '2019-06-29T00:00:00Z',
    status: 'operational',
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
    totalCapacityKwp: 500000, // 500 MWp (scaled from 2,000 MW)
    totalCapacityKwac: 450000, // ~90% DC/AC ratio
    totalPanelAreaM2: 2500000, // ~5 m²/kWp
    panelCount: 937500, // ~533W bifacial panels
    inverterCount: 90, // Central inverters
    inverterType: 'central',
    panelType: 'bifacial',
    trackerType: 'single_axis',
    tiltAngle: 0,
    azimuthAngle: 180,
    annualDegradationRate: 0.004,
    commissionDate: '2023-04-15T00:00:00Z',
    status: 'operational',
  },
  {
    id: 'site-003',
    name: 'Mohammed bin Rashid Solar Park',
    region: 'Dubai - Seih Al Dahal',
    country: 'AE',
    latitude: 24.7522,
    longitude: 55.3694,
    altitude: 125,
    timezone: 'Asia/Dubai',
    totalCapacityKwp: 300000, // 300 MWp (scaled from 900 MW)
    totalCapacityKwac: 270000,
    totalPanelAreaM2: 1600000,
    panelCount: 600000, // Mixed panel types
    inverterCount: 150, // Mix of central and string
    inverterType: 'string', // Primary type for this phase
    panelType: 'monocrystalline',
    trackerType: 'single_axis',
    tiltAngle: 0,
    azimuthAngle: 180,
    annualDegradationRate: 0.005, // 0.5%/year
    commissionDate: '2020-04-20T00:00:00Z',
    status: 'partial_outage', // Some inverters under maintenance
  },
  {
    id: 'site-004',
    name: 'DEWA Hatta Solar Project',
    region: 'Dubai - Hatta',
    country: 'AE',
    latitude: 24.8000,
    longitude: 56.1167,
    altitude: 450, // Higher elevation in Hajar Mountains
    timezone: 'Asia/Dubai',
    totalCapacityKwp: 100000, // 100 MWp (scaled from 60 MW - slightly larger for demo)
    totalCapacityKwac: 90000,
    totalPanelAreaM2: 530000,
    panelCount: 200000,
    inverterCount: 40,
    inverterType: 'string',
    panelType: 'monocrystalline',
    trackerType: 'single_axis',
    tiltAngle: 0,
    azimuthAngle: 180,
    annualDegradationRate: 0.005,
    commissionDate: '2024-09-10T00:00:00Z',
    status: 'operational',
  },
  {
    id: 'site-005',
    name: 'Masdar City Solar Installation',
    region: 'Abu Dhabi - Masdar City',
    country: 'AE',
    latitude: 24.4300,
    longitude: 54.6200,
    altitude: 25,
    timezone: 'Asia/Dubai',
    totalCapacityKwp: 150000, // 150 MWp (scaled from 100 MW)
    totalCapacityKwac: 135000,
    totalPanelAreaM2: 850000,
    panelCount: 312500,
    inverterCount: 60,
    inverterType: 'central',
    panelType: 'polycrystalline',
    trackerType: 'fixed', // Fixed tilt installation
    tiltAngle: 25, // Optimal for Abu Dhabi latitude
    azimuthAngle: 180,
    annualDegradationRate: 0.006, // 0.6%/year - older polycrystalline
    commissionDate: '2018-03-22T00:00:00Z',
    status: 'operational',
  },
];

/**
 * Generate current timestamp for summaries
 */
const now = new Date().toISOString();

/**
 * Calculate realistic energy values based on capacity and time factors.
 * Prefixed with underscore to indicate intentionally unused (kept for future use).
 */
const _calculateEnergyValues = (
  capacityKwp: number,
  specificYieldAnnual: number,
  monthDay: number = 15
): { today: number; mtd: number; ytd: number } => {
  const dailyAvgYield = specificYieldAnnual / 365;
  const currentMonth = new Date().getMonth(); // 0-11

  return {
    today: Math.round(capacityKwp * dailyAvgYield * (0.8 + Math.random() * 0.4)),
    mtd: Math.round(capacityKwp * dailyAvgYield * monthDay * (0.9 + Math.random() * 0.1)),
    ytd: Math.round(capacityKwp * (specificYieldAnnual / 12) * (currentMonth + 0.5)),
  };
};

// Export to prevent unused variable warning (kept for potential future use)
export { _calculateEnergyValues };

/**
 * Mock site summaries with real-time operational statistics.
 * These values represent typical midday operational conditions in UAE.
 */
export const mockSiteSummaries: SiteSummary[] = [
  // Noor Abu Dhabi - high performance bifacial tracker site
  {
    siteId: 'site-001',
    currentPowerKw: 297500, // ~85% of AC capacity during peak
    currentPowerPercent: 94.4,
    avgIrradiance: 920, // W/m² - strong UAE sun
    avgModuleTemp: 52, // Celsius - typical midday temp
    performanceRatio: 0.86,
    capacityFactor: 0.23, // 23% annual average
    availabilityPercent: 98.5,
    invertersGenerating: 68,
    invertersOffline: 1,
    invertersMaintenance: 1,
    energyTodayKwh: 1925000,
    energyMtdKwh: 28875000,
    energyYtdKwh: 280000000,
    specificYield: 1850, // kWh/kWp/year - excellent for trackers
    co2OffsetTonnes: 168000, // ~0.6 kg CO2/kWh UAE grid
    activeAlarms: 3,
    lastUpdated: now,
  },
  // Al Dhafra - newest and largest, excellent performance
  {
    siteId: 'site-002',
    currentPowerKw: 425000, // ~94% of AC capacity
    currentPowerPercent: 94.4,
    avgIrradiance: 950, // W/m²
    avgModuleTemp: 48, // Slightly cooler - bifacial backside ventilation
    performanceRatio: 0.88,
    capacityFactor: 0.24,
    availabilityPercent: 99.2,
    invertersGenerating: 88,
    invertersOffline: 1,
    invertersMaintenance: 1,
    energyTodayKwh: 2750000,
    energyMtdKwh: 41250000,
    energyYtdKwh: 420000000,
    specificYield: 1920, // kWh/kWp/year - world-class
    co2OffsetTonnes: 252000,
    activeAlarms: 2,
    lastUpdated: now,
  },
  // MBR Solar Park - partial outage, reduced performance
  {
    siteId: 'site-003',
    currentPowerKw: 195000, // ~72% of AC capacity due to outage
    currentPowerPercent: 72.2,
    avgIrradiance: 880, // W/m²
    avgModuleTemp: 58, // Higher - desert conditions
    performanceRatio: 0.79,
    capacityFactor: 0.19, // Lower due to partial outage
    availabilityPercent: 85.3,
    invertersGenerating: 128,
    invertersOffline: 12,
    invertersMaintenance: 10,
    energyTodayKwh: 1350000,
    energyMtdKwh: 20250000,
    energyYtdKwh: 198000000,
    specificYield: 1680, // kWh/kWp/year - affected by outages
    co2OffsetTonnes: 118800,
    activeAlarms: 15,
    lastUpdated: now,
  },
  // Hatta - mountain location, good ventilation
  {
    siteId: 'site-004',
    currentPowerKw: 82800, // ~92% of AC capacity
    currentPowerPercent: 92.0,
    avgIrradiance: 870, // W/m² - slightly less due to mountain terrain
    avgModuleTemp: 42, // Cooler at altitude
    performanceRatio: 0.84,
    capacityFactor: 0.21,
    availabilityPercent: 97.5,
    invertersGenerating: 39,
    invertersOffline: 0,
    invertersMaintenance: 1,
    energyTodayKwh: 540000,
    energyMtdKwh: 8100000,
    energyYtdKwh: 76000000,
    specificYield: 1780, // kWh/kWp/year - good mountain performance
    co2OffsetTonnes: 45600,
    activeAlarms: 1,
    lastUpdated: now,
  },
  // Masdar City - fixed tilt, older installation
  {
    siteId: 'site-005',
    currentPowerKw: 108000, // ~80% of AC capacity - fixed tilt lower
    currentPowerPercent: 80.0,
    avgIrradiance: 780, // W/m² - fixed tilt captures less at this hour
    avgModuleTemp: 62, // Higher - polycrystalline runs hotter
    performanceRatio: 0.76,
    capacityFactor: 0.17, // Lower - fixed tilt and degradation
    availabilityPercent: 96.7,
    invertersGenerating: 58,
    invertersOffline: 1,
    invertersMaintenance: 1,
    energyTodayKwh: 680000,
    energyMtdKwh: 10200000,
    energyYtdKwh: 92000000,
    specificYield: 1520, // kWh/kWp/year - fixed tilt + degradation
    co2OffsetTonnes: 55200,
    activeAlarms: 5,
    lastUpdated: now,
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
export const getSitesWithSummaries = (): Array<Site & { summary: SiteSummary | undefined }> =>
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
} => {
  const totalCapacityKwp = mockSites.reduce((sum, site) => sum + site.totalCapacityKwp, 0);
  const totalCapacityKwac = mockSites.reduce((sum, site) => sum + site.totalCapacityKwac, 0);
  const totalCurrentPowerKw = mockSiteSummaries.reduce((sum, s) => sum + s.currentPowerKw, 0);
  const totalInverters = mockSites.reduce((sum, site) => sum + site.inverterCount, 0);
  const avgPerformanceRatio =
    mockSiteSummaries.reduce((sum, s) => sum + s.performanceRatio, 0) / mockSiteSummaries.length;
  const totalCo2OffsetTonnes = mockSiteSummaries.reduce((sum, s) => sum + s.co2OffsetTonnes, 0);

  return {
    totalCapacityKwp,
    totalCapacityKwac,
    totalCurrentPowerKw,
    totalSites: mockSites.length,
    operationalSites: mockSites.filter((s) => s.status === 'operational').length,
    totalInverters,
    avgPerformanceRatio: Math.round(avgPerformanceRatio * 100) / 100,
    totalCo2OffsetTonnes,
  };
};
