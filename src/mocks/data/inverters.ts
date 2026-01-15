/**
 * Mock Inverters Data
 *
 * Contains realistic solar inverter data distributed across all sites.
 * Includes central and string inverters from major manufacturers
 * with operational statuses and real-time summary data.
 *
 * IMPORTANT: Inverter IDs (inv-001, inv-002, etc.) are used consistently
 * across all mock data files (health.ts, tickets.ts, scada.ts) for
 * referential integrity.
 *
 * Industry-standard metrics:
 * - Status distribution: 88% generating, 5% limited, 3% standby, 2% offline, 2% maintenance
 * - Efficiency: 98.5-99.2% for modern inverters
 * - Availability target: 99%+
 */

import type {
  Inverter,
  InverterModel,
  InverterStatus,
  InverterSummary,
  MpptStatus,
  GridStatus,
} from '@/lib/types/inverter';

/**
 * Inverter model specifications for reference.
 * Based on real-world specifications from major manufacturers (2024 models).
 */
export const inverterModels: InverterModel[] = [
  {
    id: 'sma-sc-4600up',
    name: 'Sunny Central UP 4600',
    manufacturer: 'SMA',
    ratedPowerKwac: 4600,
    maxDcInputKw: 5750, // 1.25 DC/AC ratio support
    mpptChannels: 3,
    dcVoltageMin: 850,
    dcVoltageMax: 1500,
    mppVoltageMin: 950,
    mppVoltageMax: 1350,
    maxEfficiency: 98.8,
    euroEfficiency: 98.6,
    cecEfficiency: 98.5,
    coolingType: 'liquid',
    maxAmbientTemp: 55,
    deratingTempStart: 50,
    dimensions: { width: 2995, height: 2480, depth: 1530 },
    weight: 4800,
  },
  {
    id: 'huawei-sun2000-330ktl',
    name: 'SUN2000-330KTL-H1',
    manufacturer: 'Huawei',
    ratedPowerKwac: 330,
    maxDcInputKw: 400,
    mpptChannels: 12,
    dcVoltageMin: 200,
    dcVoltageMax: 1500,
    mppVoltageMin: 600,
    mppVoltageMax: 1450,
    maxEfficiency: 99.0,
    euroEfficiency: 98.8,
    cecEfficiency: 98.7,
    coolingType: 'air',
    maxAmbientTemp: 60,
    deratingTempStart: 45,
    dimensions: { width: 1075, height: 605, depth: 310 },
    weight: 98,
  },
  {
    id: 'sungrow-sg5000hv-mv',
    name: 'SG5000HV-MV-30',
    manufacturer: 'Sungrow',
    ratedPowerKwac: 5000,
    maxDcInputKw: 6250,
    mpptChannels: 1,
    dcVoltageMin: 860,
    dcVoltageMax: 1500,
    mppVoltageMin: 1050,
    mppVoltageMax: 1450,
    maxEfficiency: 99.0,
    euroEfficiency: 98.9,
    cecEfficiency: 98.8,
    coolingType: 'liquid',
    maxAmbientTemp: 55,
    deratingTempStart: 50,
    dimensions: { width: 3060, height: 2896, depth: 1706 },
    weight: 5200,
  },
  {
    id: 'abb-pvs980-4400',
    name: 'PVS-980-58-4400kW',
    manufacturer: 'ABB/FIMER',
    ratedPowerKwac: 4400,
    maxDcInputKw: 5500,
    mpptChannels: 2,
    dcVoltageMin: 850,
    dcVoltageMax: 1500,
    mppVoltageMin: 950,
    mppVoltageMax: 1350,
    maxEfficiency: 98.9,
    euroEfficiency: 98.7,
    cecEfficiency: 98.6,
    coolingType: 'liquid',
    maxAmbientTemp: 50,
    deratingTempStart: 45,
    dimensions: { width: 3200, height: 2600, depth: 1550 },
    weight: 5100,
  },
  {
    id: 'huawei-sun2000-215ktl',
    name: 'SUN2000-215KTL-H3',
    manufacturer: 'Huawei',
    ratedPowerKwac: 215,
    maxDcInputKw: 260,
    mpptChannels: 10,
    dcVoltageMin: 200,
    dcVoltageMax: 1500,
    mppVoltageMin: 600,
    mppVoltageMax: 1450,
    maxEfficiency: 99.03,
    euroEfficiency: 98.85,
    cecEfficiency: 98.8,
    coolingType: 'air',
    maxAmbientTemp: 60,
    deratingTempStart: 45,
    dimensions: { width: 1035, height: 700, depth: 365 },
    weight: 105,
  },
];

const now = new Date().toISOString();

/**
 * Site configuration for inverter generation
 * Matches sites.ts exactly for consistency
 */
interface SiteConfig {
  siteId: string;
  siteName: string;
  inverterCount: number;
  modelId: string;
  baseLatitude: number;
  baseLongitude: number;
  commissionDate: string;
  stringsPerMppt: number;
}

const siteConfigs: SiteConfig[] = [
  {
    siteId: 'site-001',
    siteName: 'Noor Abu Dhabi Solar Park',
    inverterCount: 55,
    modelId: 'sungrow-sg5000hv-mv',
    baseLatitude: 24.4833,
    baseLongitude: 55.3667,
    commissionDate: '2019-06-29T00:00:00Z',
    stringsPerMppt: 28,
  },
  {
    siteId: 'site-002',
    siteName: 'Al Dhafra Solar PV Plant',
    inverterCount: 77,
    modelId: 'sungrow-sg5000hv-mv',
    baseLatitude: 23.8353,
    baseLongitude: 53.6472,
    commissionDate: '2023-04-15T00:00:00Z',
    stringsPerMppt: 32,
  },
  {
    siteId: 'site-003',
    siteName: 'Mohammed bin Rashid Solar Park - Phase 3',
    inverterCount: 48,
    modelId: 'sma-sc-4600up',
    baseLatitude: 24.7522,
    baseLongitude: 55.3694,
    commissionDate: '2020-04-20T00:00:00Z',
    stringsPerMppt: 24,
  },
  {
    siteId: 'site-004',
    siteName: 'DEWA Hatta Mountain Solar',
    inverterCount: 25,
    modelId: 'huawei-sun2000-215ktl',
    baseLatitude: 24.8,
    baseLongitude: 56.1167,
    commissionDate: '2024-09-10T00:00:00Z',
    stringsPerMppt: 3,
  },
  {
    siteId: 'site-005',
    siteName: 'Masdar City Solar Installation',
    inverterCount: 34,
    modelId: 'abb-pvs980-4400',
    baseLatitude: 24.43,
    baseLongitude: 54.62,
    commissionDate: '2018-03-22T00:00:00Z',
    stringsPerMppt: 22,
  },
];

/**
 * Get model by ID
 */
const getModelById = (id: string): InverterModel =>
  inverterModels.find((m) => m.id === id) || inverterModels[0];

/**
 * Generate realistic status distribution
 * Industry standard: 88% generating, 5% limited, 3% standby, 2% offline, 2% maintenance
 */
const generateStatusDistribution = (count: number): InverterStatus[] => {
  const statuses: InverterStatus[] = [];
  const generatingCount = Math.round(count * 0.88);
  const limitedCount = Math.round(count * 0.05);
  const standbyCount = Math.round(count * 0.03);
  const offlineCount = Math.round(count * 0.02);
  const maintenanceCount = count - generatingCount - limitedCount - standbyCount - offlineCount;

  for (let i = 0; i < generatingCount; i++) statuses.push('generating');
  for (let i = 0; i < limitedCount; i++) statuses.push('limited');
  for (let i = 0; i < standbyCount; i++) statuses.push('standby');
  for (let i = 0; i < Math.max(0, offlineCount); i++) statuses.push('offline');
  for (let i = 0; i < Math.max(0, maintenanceCount); i++) statuses.push('maintenance');

  // Ensure we have exactly count items
  while (statuses.length < count) statuses.push('generating');
  while (statuses.length > count) statuses.pop();

  // Shuffle to randomize distribution
  for (let i = statuses.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [statuses[i], statuses[j]] = [statuses[j], statuses[i]];
  }

  return statuses;
};

/**
 * Generate all inverters with sequential IDs (inv-001, inv-002, etc.)
 * This ensures consistency across all mock data files
 */
let globalInverterIndex = 1;

const generateInvertersForSite = (config: SiteConfig): Inverter[] => {
  const model = getModelById(config.modelId);
  const statuses = generateStatusDistribution(config.inverterCount);
  const inverters: Inverter[] = [];

  // Block naming scheme (A1, A2... B1, B2...)
  const blockLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  for (let i = 0; i < config.inverterCount; i++) {
    const inverterId = `inv-${String(globalInverterIndex).padStart(3, '0')}`;
    const blockIndex = Math.floor(i / 10);
    const blockLetter = blockLetters[blockIndex] || 'Z';
    const blockNumber = (i % 10) + 1;

    inverters.push({
      id: inverterId,
      siteId: config.siteId,
      blockId: blockLetter,
      name: `INV-${blockLetter}${blockNumber}`,
      model: model.name,
      manufacturer: model.manufacturer,
      ratedPowerKwac: model.ratedPowerKwac,
      maxDcInputKw: model.maxDcInputKw,
      mpptChannels: model.mpptChannels,
      stringsPerMppt: config.stringsPerMppt,
      dcVoltageRange: {
        min: model.dcVoltageMin,
        max: model.dcVoltageMax,
        mppMin: model.mppVoltageMin,
        mppMax: model.mppVoltageMax,
      },
      efficiency: model.euroEfficiency,
      latitude: config.baseLatitude + (i % 10) * 0.0008 + Math.floor(i / 10) * 0.002,
      longitude: config.baseLongitude + (i % 10) * 0.001 + Math.floor(i / 10) * 0.0015,
      commissionDate: config.commissionDate,
      status: statuses[i],
      lastUpdated: now,
    });

    globalInverterIndex++;
  }

  return inverters;
};

/**
 * Mock inverters distributed across all sites.
 * Total: 239 inverters (55 + 77 + 48 + 25 + 34)
 *
 * Status distribution (industry standard):
 * - 88% generating (~210 inverters)
 * - 5% limited (~12 inverters)
 * - 3% standby (~7 inverters)
 * - 2% offline (~5 inverters)
 * - 2% maintenance (~5 inverters)
 */
export const mockInverters: Inverter[] = siteConfigs.flatMap(generateInvertersForSite);

/**
 * Inverter ID mapping for cross-reference with health cases and tickets
 * This provides a lookup table for files that reference specific inverters
 */
export const inverterIdBySite: Record<string, string[]> = {};
mockInverters.forEach((inv) => {
  if (!inverterIdBySite[inv.siteId]) {
    inverterIdBySite[inv.siteId] = [];
  }
  inverterIdBySite[inv.siteId].push(inv.id);
});

/**
 * Generate MPPT status array for an inverter
 */
const generateMpptStatus = (
  channelCount: number,
  stringsPerMppt: number,
  status: InverterStatus,
  baseDcVoltage: number
): MpptStatus[] => {
  const mpptStatuses: MpptStatus[] = [];

  for (let channel = 1; channel <= channelCount; channel++) {
    let dcVoltage: number;
    let dcCurrent: number;
    let trackingEfficiency: number;
    let isTracking: boolean;

    switch (status) {
      case 'generating':
        dcVoltage = baseDcVoltage + (Math.random() - 0.5) * 20;
        dcCurrent = 180 + Math.random() * 120; // 180-300A typical per MPPT
        trackingEfficiency = 98.5 + Math.random() * 1.5; // 98.5-100%
        isTracking = true;
        break;
      case 'limited':
        dcVoltage = baseDcVoltage - 30 + (Math.random() - 0.5) * 15;
        dcCurrent = 80 + Math.random() * 80; // 80-160A reduced
        trackingEfficiency = 96 + Math.random() * 2;
        isTracking = true;
        break;
      case 'standby':
        dcVoltage = 450 + Math.random() * 100;
        dcCurrent = 2 + Math.random() * 8;
        trackingEfficiency = 0;
        isTracking = false;
        break;
      default:
        dcVoltage = 0;
        dcCurrent = 0;
        trackingEfficiency = 0;
        isTracking = false;
    }

    mpptStatuses.push({
      channel,
      dcVoltage: Math.round(dcVoltage * 10) / 10,
      dcCurrent: Math.round(dcCurrent * 10) / 10,
      dcPowerKw: Math.round((dcVoltage * dcCurrent) / 100) / 10,
      stringsConnected: stringsPerMppt,
      trackingEfficiency: Math.round(trackingEfficiency * 10) / 10,
      isTracking,
    });
  }

  return mpptStatuses;
};

/**
 * Generate inverter summary based on status
 */
const generateInverterSummary = (inverter: Inverter): InverterSummary => {
  const baseDcVoltage = inverter.ratedPowerKwac > 1000 ? 1150 + Math.random() * 100 : 1050 + Math.random() * 80;

  let currentPowerKw: number;
  let dcVoltage: number;
  let dcCurrent: number;
  let acVoltage: number;
  let acFrequency: number;
  let efficiency: number;
  let inverterTemp: number;
  let powerFactor: number;
  let gridStatus: GridStatus;
  let activeAlarms: number;
  let availability: number;
  let isCurtailed: boolean;
  let curtailmentReason: string | undefined;

  switch (inverter.status) {
    case 'generating': {
      const loadFactor = 0.75 + Math.random() * 0.20; // 75-95% load
      currentPowerKw = inverter.ratedPowerKwac * loadFactor;
      efficiency = inverter.efficiency + (Math.random() - 0.5) * 0.4;
      dcVoltage = baseDcVoltage;
      dcCurrent = (currentPowerKw * 1000) / (dcVoltage * efficiency / 100);
      acVoltage = 690 + Math.random() * 15;
      acFrequency = 49.97 + Math.random() * 0.06;
      inverterTemp = 42 + Math.random() * 10;
      powerFactor = 0.985 + Math.random() * 0.015;
      gridStatus = 'connected';
      activeAlarms = Math.random() > 0.95 ? 1 : 0;
      availability = 99 + Math.random();
      isCurtailed = false;
      break;
    }
    case 'limited': {
      const curtailPercent = 0.3 + Math.random() * 0.25; // 30-55% of capacity
      currentPowerKw = inverter.ratedPowerKwac * curtailPercent;
      efficiency = inverter.efficiency - 0.3;
      dcVoltage = baseDcVoltage - 50;
      dcCurrent = (currentPowerKw * 1000) / (dcVoltage * efficiency / 100);
      acVoltage = 692 + Math.random() * 12;
      acFrequency = 49.98 + Math.random() * 0.04;
      inverterTemp = 45 + Math.random() * 8;
      powerFactor = 0.96 + Math.random() * 0.03;
      gridStatus = 'connected';
      activeAlarms = 1;
      availability = 100;
      isCurtailed = true;
      curtailmentReason = Math.random() > 0.5
        ? 'Grid frequency regulation'
        : 'Grid operator dispatch instruction';
      break;
    }
    case 'standby':
      currentPowerKw = 0;
      dcVoltage = 500 + Math.random() * 100;
      dcCurrent = 5 + Math.random() * 10;
      efficiency = 0;
      acVoltage = 690;
      acFrequency = 50.0;
      inverterTemp = 35 + Math.random() * 5;
      powerFactor = 1.0;
      gridStatus = 'connected';
      activeAlarms = 0;
      availability = 100;
      isCurtailed = false;
      break;
    case 'offline':
      currentPowerKw = 0;
      dcVoltage = 0;
      dcCurrent = 0;
      efficiency = 0;
      acVoltage = 0;
      acFrequency = 0;
      inverterTemp = 38 + Math.random() * 5;
      powerFactor = 0;
      gridStatus = 'disconnected';
      activeAlarms = 2 + Math.floor(Math.random() * 2);
      availability = 0;
      isCurtailed = false;
      break;
    case 'fault':
      currentPowerKw = 0;
      dcVoltage = 0;
      dcCurrent = 0;
      efficiency = 0;
      acVoltage = 0;
      acFrequency = 0;
      inverterTemp = 58 + Math.random() * 12;
      powerFactor = 0;
      gridStatus = 'disconnected';
      activeAlarms = 3 + Math.floor(Math.random() * 4);
      availability = 0;
      isCurtailed = false;
      break;
    case 'maintenance':
    default:
      currentPowerKw = 0;
      dcVoltage = 0;
      dcCurrent = 0;
      efficiency = 0;
      acVoltage = 0;
      acFrequency = 0;
      inverterTemp = 32 + Math.random() * 4;
      powerFactor = 0;
      gridStatus = 'disconnected';
      activeAlarms = 0;
      availability = 0;
      isCurtailed = false;
  }

  const dcPowerKw = (dcVoltage * dcCurrent) / 1000;
  const acCurrent = acVoltage > 0 ? (currentPowerKw * 1000) / (Math.sqrt(3) * acVoltage * powerFactor) : 0;
  const apparentPower = Math.sqrt(3) * acVoltage * acCurrent / 1000;
  const reactivePowerKvar = Math.sqrt(Math.max(0, apparentPower ** 2 - currentPowerKw ** 2));

  const mpptStatus = generateMpptStatus(
    inverter.mpptChannels,
    inverter.stringsPerMppt,
    inverter.status,
    dcVoltage
  );

  // Energy calculations
  const hoursOfOperation = Math.max(0, new Date().getHours() - 6);
  const effectiveHours = Math.min(hoursOfOperation, 10);
  const avgPowerFactor = inverter.status === 'generating' ? 0.72 : 0;
  const energyTodayKwh = inverter.ratedPowerKwac * effectiveHours * avgPowerFactor;

  const commissionDate = new Date(inverter.commissionDate);
  const daysSinceCommission = Math.floor(
    (Date.now() - commissionDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const avgDailyProduction = inverter.ratedPowerKwac * 5.2; // ~5.2 peak sun hours
  const lifetimeEnergyMwh = (daysSinceCommission * avgDailyProduction * 0.82) / 1000;

  return {
    inverterId: inverter.id,
    currentPowerKw: Math.round(currentPowerKw * 10) / 10,
    currentPowerPercent: Math.round((currentPowerKw / inverter.ratedPowerKwac) * 1000) / 10,
    dcVoltage: Math.round(dcVoltage * 10) / 10,
    dcCurrent: Math.round(dcCurrent * 10) / 10,
    dcPowerKw: Math.round(dcPowerKw * 10) / 10,
    acVoltage: Math.round(acVoltage * 10) / 10,
    acCurrent: Math.round(acCurrent * 10) / 10,
    acFrequency: Math.round(acFrequency * 100) / 100,
    efficiency: Math.round(efficiency * 10) / 10,
    powerFactor: Math.round(powerFactor * 1000) / 1000,
    reactivePowerKvar: Math.round(reactivePowerKvar * 10) / 10,
    inverterTemp: Math.round(inverterTemp * 10) / 10,
    mpptStatus,
    gridStatus,
    activeAlarms,
    energyTodayKwh: Math.round(energyTodayKwh),
    lifetimeEnergyMwh: Math.round(lifetimeEnergyMwh * 10) / 10,
    availability: Math.round(availability * 10) / 10,
    isCurtailed,
    curtailmentReason,
    lastUpdated: now,
  };
};

/**
 * Mock inverter summaries with real-time operational data
 */
export const mockInverterSummaries: InverterSummary[] = mockInverters.map(generateInverterSummary);

// Helper functions

export const getInverterById = (id: string): Inverter | undefined =>
  mockInverters.find((inverter) => inverter.id === id);

export const getInvertersBySiteId = (siteId: string): Inverter[] =>
  mockInverters.filter((inverter) => inverter.siteId === siteId);

export const getInverterSummaryById = (inverterId: string): InverterSummary | undefined =>
  mockInverterSummaries.find((summary) => summary.inverterId === inverterId);

export const getInverterSummariesBySiteId = (siteId: string): InverterSummary[] => {
  const siteInverterIds = new Set(
    mockInverters.filter((inv) => inv.siteId === siteId).map((inv) => inv.id)
  );
  return mockInverterSummaries.filter((summary) => siteInverterIds.has(summary.inverterId));
};

export const getInverterModelById = (modelId: string): InverterModel | undefined =>
  inverterModels.find((model) => model.id === modelId);

export const getInvertersByStatus = (status: InverterStatus): Inverter[] =>
  mockInverters.filter((inverter) => inverter.status === status);

/**
 * Get aggregate statistics for all inverters
 */
export const getInverterStatistics = (): {
  total: number;
  byStatus: Record<InverterStatus, number>;
  totalRatedPowerMw: number;
  currentGenerationMw: number;
  fleetAvailability: number;
  avgEfficiency: number;
} => {
  const byStatus: Record<InverterStatus, number> = {
    generating: 0,
    limited: 0,
    standby: 0,
    offline: 0,
    fault: 0,
    maintenance: 0,
  };

  mockInverters.forEach((inv) => {
    byStatus[inv.status]++;
  });

  const totalRatedPowerMw = mockInverters.reduce((sum, inv) => sum + inv.ratedPowerKwac, 0) / 1000;
  const currentGenerationMw =
    mockInverterSummaries.reduce((sum, s) => sum + s.currentPowerKw, 0) / 1000;
  const fleetAvailability =
    mockInverterSummaries.reduce((sum, s) => sum + s.availability, 0) / mockInverterSummaries.length;
  const generatingSummaries = mockInverterSummaries.filter((s) => s.efficiency > 0);
  const avgEfficiency =
    generatingSummaries.reduce((sum, s) => sum + s.efficiency, 0) /
    (generatingSummaries.length || 1);

  return {
    total: mockInverters.length,
    byStatus,
    totalRatedPowerMw: Math.round(totalRatedPowerMw * 10) / 10,
    currentGenerationMw: Math.round(currentGenerationMw * 10) / 10,
    fleetAvailability: Math.round(fleetAvailability * 10) / 10,
    avgEfficiency: Math.round(avgEfficiency * 10) / 10,
  };
};

/**
 * Get inverters that need attention (offline, fault, or limited)
 */
export const getInvertersNeedingAttention = (): Inverter[] =>
  mockInverters.filter(
    (inv) => inv.status === 'offline' || inv.status === 'fault' || inv.status === 'limited'
  );

/**
 * Industry benchmarks for inverter performance
 */
export const inverterBenchmarks = {
  availability: { target: 99.5, minimum: 98.5, unit: '%' },
  efficiency: { central: 98.8, string: 99.0, unit: '%' },
  uptime: { target: 99.0, unit: '%' },
  mtbf: { central: 50000, string: 100000, unit: 'hours' },
  mttr: { target: 8, maximum: 24, unit: 'hours' },
  maxTemperature: { operating: 55, derating: 45, unit: '°C' },
};
