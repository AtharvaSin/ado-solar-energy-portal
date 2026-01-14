/**
 * Mock Inverters Data
 *
 * Contains realistic solar inverter data distributed across all sites.
 * Includes central and string inverters from major manufacturers
 * with operational statuses and real-time summary data.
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
 * Based on real-world specifications from major manufacturers.
 */
export const inverterModels: InverterModel[] = [
  {
    id: 'sma-sc-2500-ev',
    name: 'Sunny Central 2500-EV',
    manufacturer: 'SMA',
    ratedPowerKwac: 2500,
    maxDcInputKw: 2800,
    mpptChannels: 6,
    dcVoltageMin: 570,
    dcVoltageMax: 1500,
    mppVoltageMin: 875,
    mppVoltageMax: 1280,
    maxEfficiency: 98.7,
    euroEfficiency: 98.5,
    cecEfficiency: 98.4,
    coolingType: 'air',
    maxAmbientTemp: 50,
    deratingTempStart: 45,
    dimensions: {
      width: 2430,
      height: 2585,
      depth: 1085,
    },
    weight: 3350,
  },
  {
    id: 'huawei-sun2000-185ktl',
    name: 'SUN2000-185KTL',
    manufacturer: 'Huawei',
    ratedPowerKwac: 185,
    maxDcInputKw: 205,
    mpptChannels: 9,
    dcVoltageMin: 200,
    dcVoltageMax: 1500,
    mppVoltageMin: 600,
    mppVoltageMax: 1450,
    maxEfficiency: 99.0,
    euroEfficiency: 98.7,
    cecEfficiency: 98.6,
    coolingType: 'air',
    maxAmbientTemp: 60,
    deratingTempStart: 45,
    dimensions: {
      width: 1075,
      height: 555,
      depth: 300,
    },
    weight: 85,
  },
  {
    id: 'sungrow-sg3125hv',
    name: 'SG3125HV',
    manufacturer: 'Sungrow',
    ratedPowerKwac: 3125,
    maxDcInputKw: 3400,
    mpptChannels: 1,
    dcVoltageMin: 860,
    dcVoltageMax: 1500,
    mppVoltageMin: 1050,
    mppVoltageMax: 1450,
    maxEfficiency: 99.0,
    euroEfficiency: 98.8,
    cecEfficiency: 98.7,
    coolingType: 'liquid',
    maxAmbientTemp: 55,
    deratingTempStart: 50,
    dimensions: {
      width: 2995,
      height: 2591,
      depth: 1530,
    },
    weight: 4200,
  },
];

const now = new Date().toISOString();

/**
 * Block letters for inverter naming
 */
const blockLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Generate inverters for a site with specified configuration
 */
function generateInverters(
  siteId: string,
  count: number,
  model: InverterModel,
  baseLatitude: number,
  baseLongitude: number,
  commissionDate: string,
  stringsPerMppt: number
): Inverter[] {
  const inverters: Inverter[] = [];

  // Status distribution: 75% generating, 10% limited, 5% standby, 5% offline, 5% maintenance
  const statusDistribution: InverterStatus[] = [];
  const generatingCount = Math.floor(count * 0.75);
  const limitedCount = Math.floor(count * 0.10);
  const standbyCount = Math.floor(count * 0.05);
  const offlineCount = Math.floor(count * 0.05);
  const maintenanceCount = count - generatingCount - limitedCount - standbyCount - offlineCount;

  for (let i = 0; i < generatingCount; i++) statusDistribution.push('generating');
  for (let i = 0; i < limitedCount; i++) statusDistribution.push('limited');
  for (let i = 0; i < standbyCount; i++) statusDistribution.push('standby');
  for (let i = 0; i < offlineCount; i++) statusDistribution.push('offline');
  for (let i = 0; i < maintenanceCount; i++) statusDistribution.push('maintenance');

  // Shuffle status distribution
  for (let i = statusDistribution.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [statusDistribution[i], statusDistribution[j]] = [statusDistribution[j], statusDistribution[i]];
  }

  for (let i = 0; i < count; i++) {
    const blockId = blockLetters[i];
    const inverterId = `inv-${siteId}-${blockId.toLowerCase()}1`;

    inverters.push({
      id: inverterId,
      siteId,
      blockId,
      name: `INV-${blockId}1`,
      model: model.name,
      manufacturer: model.manufacturer,
      ratedPowerKwac: model.ratedPowerKwac,
      maxDcInputKw: model.maxDcInputKw,
      mpptChannels: model.mpptChannels,
      stringsPerMppt,
      dcVoltageRange: {
        min: model.dcVoltageMin,
        max: model.dcVoltageMax,
        mppMin: model.mppVoltageMin,
        mppMax: model.mppVoltageMax,
      },
      efficiency: model.euroEfficiency,
      latitude: baseLatitude + i * 0.0012,
      longitude: baseLongitude + i * 0.0015,
      commissionDate,
      status: statusDistribution[i] || 'generating',
      lastUpdated: now,
    });
  }

  return inverters;
}

/**
 * Get model by ID
 */
function getModelById(id: string): InverterModel {
  return inverterModels.find((m) => m.id === id) || inverterModels[0];
}

const smaModel = getModelById('sma-sc-2500-ev');
const huaweiModel = getModelById('huawei-sun2000-185ktl');
const sungrowModel = getModelById('sungrow-sg3125hv');

/**
 * Mock inverters distributed across all sites.
 * Total: 43 inverters with distribution:
 * - 75% generating (32 inverters)
 * - 10% limited (4 inverters)
 * - 5% standby (2 inverters)
 * - 5% offline (2 inverters)
 * - 5% maintenance (3 inverters)
 */
export const mockInverters: Inverter[] = [
  // Al Dhafra Solar Park (site-001) - 10 central inverters (SMA Sunny Central 2500-EV)
  ...generateInverters(
    'site-001',
    10,
    smaModel,
    23.8353,
    53.6472,
    '2023-06-15T00:00:00Z',
    24
  ),

  // Dumat Al Jandal Solar Farm (site-002) - 15 central inverters (Sungrow SG3125HV)
  ...generateInverters(
    'site-002',
    15,
    sungrowModel,
    29.8117,
    39.8694,
    '2022-08-22T00:00:00Z',
    32
  ),

  // Ras Al Khaimah Solar Park (site-003) - 8 string inverters (Huawei SUN2000-185KTL)
  ...generateInverters(
    'site-003',
    8,
    huaweiModel,
    25.7617,
    55.9523,
    '2024-03-10T00:00:00Z',
    3
  ),

  // Kuwait Al Shagaya Solar Farm (site-004) - 4 central inverters (SMA Sunny Central 2500-EV)
  ...generateInverters(
    'site-004',
    4,
    smaModel,
    29.2036,
    47.3475,
    '2021-11-30T00:00:00Z',
    24
  ),

  // Sur Solar Energy Project (site-005) - 6 central inverters (Sungrow SG3125HV)
  ...generateInverters(
    'site-005',
    6,
    sungrowModel,
    22.5667,
    59.5289,
    '2024-09-05T00:00:00Z',
    28
  ),
];

/**
 * Generate MPPT status array for an inverter
 */
function generateMpptStatus(
  channelCount: number,
  stringsPerMppt: number,
  status: InverterStatus,
  baseDcVoltage: number
): MpptStatus[] {
  const mpptStatuses: MpptStatus[] = [];

  for (let channel = 1; channel <= channelCount; channel++) {
    let dcVoltage: number;
    let dcCurrent: number;
    let trackingEfficiency: number;
    let isTracking: boolean;

    switch (status) {
      case 'generating':
        // Full operation with slight variation per channel
        dcVoltage = baseDcVoltage + (Math.random() - 0.5) * 20;
        dcCurrent = 200 + Math.random() * 150; // 200-350A typical
        trackingEfficiency = 98 + Math.random() * 2; // 98-100%
        isTracking = true;
        break;
      case 'limited':
        // Curtailed - reduced output
        dcVoltage = baseDcVoltage + (Math.random() - 0.5) * 15;
        dcCurrent = 100 + Math.random() * 100; // 100-200A
        trackingEfficiency = 95 + Math.random() * 3;
        isTracking = true;
        break;
      case 'standby':
        // Low irradiance - minimal power
        dcVoltage = 400 + Math.random() * 100; // Low voltage
        dcCurrent = 5 + Math.random() * 15; // 5-20A
        trackingEfficiency = 80 + Math.random() * 10;
        isTracking = false;
        break;
      case 'offline':
      case 'fault':
      case 'maintenance':
        // No power generation
        dcVoltage = 0;
        dcCurrent = 0;
        trackingEfficiency = 0;
        isTracking = false;
        break;
      default:
        dcVoltage = baseDcVoltage;
        dcCurrent = 250;
        trackingEfficiency = 98;
        isTracking = true;
    }

    const dcPowerKw = (dcVoltage * dcCurrent) / 1000;

    mpptStatuses.push({
      channel,
      dcVoltage: Math.round(dcVoltage * 10) / 10,
      dcCurrent: Math.round(dcCurrent * 10) / 10,
      dcPowerKw: Math.round(dcPowerKw * 10) / 10,
      stringsConnected: stringsPerMppt,
      trackingEfficiency: Math.round(trackingEfficiency * 10) / 10,
      isTracking,
    });
  }

  return mpptStatuses;
}

/**
 * Mock inverter summaries with real-time operational data
 */
export const mockInverterSummaries: InverterSummary[] = mockInverters.map((inverter) => {
  // Generate realistic values based on status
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

  // Base DC voltage varies by inverter size
  const baseDcVoltage = inverter.ratedPowerKwac > 500 ? 1050 + Math.random() * 150 : 900 + Math.random() * 100;

  switch (inverter.status) {
    case 'generating':
      // Full operation - typical solar generation
      dcVoltage = baseDcVoltage;
      dcCurrent = 1800 + Math.random() * 600; // 1800-2400A for central inverters
      efficiency = 96.5 + Math.random() * 1.5; // 96.5-98%
      currentPowerKw = (dcVoltage * dcCurrent / 1000) * (efficiency / 100);
      // Cap at rated power
      currentPowerKw = Math.min(currentPowerKw, inverter.ratedPowerKwac * 0.95);
      acVoltage = 690 + Math.random() * 20; // 690-710V typical for MV
      acFrequency = 49.95 + Math.random() * 0.1; // 49.95-50.05 Hz
      inverterTemp = 38 + Math.random() * 12; // 38-50°C
      powerFactor = 0.98 + Math.random() * 0.02; // 0.98-1.0
      gridStatus = 'connected';
      activeAlarms = Math.random() > 0.9 ? 1 : 0; // 10% chance of minor alarm
      availability = 97 + Math.random() * 3; // 97-100%
      isCurtailed = false;
      break;

    case 'limited':
      // Curtailed operation
      dcVoltage = baseDcVoltage - 50;
      dcCurrent = 800 + Math.random() * 400; // Reduced current
      efficiency = 95 + Math.random() * 2;
      currentPowerKw = (dcVoltage * dcCurrent / 1000) * (efficiency / 100);
      currentPowerKw = Math.min(currentPowerKw, inverter.ratedPowerKwac * 0.4);
      acVoltage = 695 + Math.random() * 15;
      acFrequency = 49.98 + Math.random() * 0.04;
      inverterTemp = 42 + Math.random() * 8;
      powerFactor = 0.95 + Math.random() * 0.03;
      gridStatus = 'connected';
      activeAlarms = 1;
      availability = 100;
      isCurtailed = true;
      curtailmentReason = Math.random() > 0.5 ? 'Grid frequency regulation' : 'Grid operator dispatch';
      break;

    case 'standby':
      // Night mode or very low irradiance
      dcVoltage = 450 + Math.random() * 100;
      dcCurrent = 10 + Math.random() * 20;
      efficiency = 0;
      currentPowerKw = 0;
      acVoltage = 690;
      acFrequency = 50.0;
      inverterTemp = 32 + Math.random() * 5; // Cooler when not generating
      powerFactor = 1.0;
      gridStatus = 'connected';
      activeAlarms = 0;
      availability = 100;
      isCurtailed = false;
      break;

    case 'offline':
      // Communication lost or disconnected
      dcVoltage = 0;
      dcCurrent = 0;
      efficiency = 0;
      currentPowerKw = 0;
      acVoltage = 0;
      acFrequency = 0;
      inverterTemp = 35 + Math.random() * 5;
      powerFactor = 0;
      gridStatus = 'disconnected';
      activeAlarms = 2 + Math.floor(Math.random() * 3); // 2-4 alarms
      availability = 0;
      isCurtailed = false;
      break;

    case 'fault':
      // Fault condition
      dcVoltage = 0;
      dcCurrent = 0;
      efficiency = 0;
      currentPowerKw = 0;
      acVoltage = 0;
      acFrequency = 0;
      inverterTemp = 55 + Math.random() * 10; // May be overheated
      powerFactor = 0;
      gridStatus = 'disconnected';
      activeAlarms = 3 + Math.floor(Math.random() * 4); // 3-6 alarms
      availability = 0;
      isCurtailed = false;
      break;

    case 'maintenance':
      // Scheduled maintenance
      dcVoltage = 0;
      dcCurrent = 0;
      efficiency = 0;
      currentPowerKw = 0;
      acVoltage = 0;
      acFrequency = 0;
      inverterTemp = 30 + Math.random() * 5;
      powerFactor = 0;
      gridStatus = 'disconnected';
      activeAlarms = 0; // Maintenance, no fault alarms
      availability = 0;
      isCurtailed = false;
      break;

    default:
      dcVoltage = baseDcVoltage;
      dcCurrent = 2000;
      efficiency = 97;
      currentPowerKw = inverter.ratedPowerKwac * 0.75;
      acVoltage = 700;
      acFrequency = 50.0;
      inverterTemp = 45;
      powerFactor = 0.99;
      gridStatus = 'connected';
      activeAlarms = 0;
      availability = 98;
      isCurtailed = false;
  }

  // Calculate DC power
  const dcPowerKw = (dcVoltage * dcCurrent) / 1000;

  // Calculate AC current from power
  const acCurrent = acVoltage > 0 ? (currentPowerKw * 1000) / (Math.sqrt(3) * acVoltage * powerFactor) : 0;

  // Calculate reactive power
  const apparentPower = Math.sqrt(3) * acVoltage * acCurrent / 1000;
  const reactivePowerKvar = Math.sqrt(Math.max(0, apparentPower * apparentPower - currentPowerKw * currentPowerKw));

  // Generate MPPT status
  const mpptStatus = generateMpptStatus(
    inverter.mpptChannels,
    inverter.stringsPerMppt,
    inverter.status,
    dcVoltage
  );

  // Calculate energy production (realistic values)
  const hoursOfOperation = new Date().getHours() - 6; // Assume generation starts at 6 AM
  const effectiveHours = Math.max(0, Math.min(hoursOfOperation, 10));
  const avgPowerFactor = inverter.status === 'generating' ? 0.7 : 0;
  const energyTodayKwh = inverter.ratedPowerKwac * effectiveHours * avgPowerFactor;

  // Lifetime energy based on commission date
  const commissionDate = new Date(inverter.commissionDate);
  const daysSinceCommission = Math.floor((Date.now() - commissionDate.getTime()) / (1000 * 60 * 60 * 24));
  const avgDailyProduction = inverter.ratedPowerKwac * 5.5; // ~5.5 peak sun hours in GCC
  const lifetimeEnergyMwh = (daysSinceCommission * avgDailyProduction * 0.85) / 1000; // 85% performance ratio

  const summary: InverterSummary = {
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

  return summary;
});

/**
 * Helper to get inverter by ID
 */
export const getInverterById = (id: string): Inverter | undefined =>
  mockInverters.find((inverter) => inverter.id === id);

/**
 * Helper to get inverters by site ID
 */
export const getInvertersBySiteId = (siteId: string): Inverter[] =>
  mockInverters.filter((inverter) => inverter.siteId === siteId);

/**
 * Helper to get inverter summary by inverter ID
 */
export const getInverterSummaryById = (inverterId: string): InverterSummary | undefined =>
  mockInverterSummaries.find((summary) => summary.inverterId === inverterId);

/**
 * Helper to get inverter summaries by site ID
 */
export const getInverterSummariesBySiteId = (siteId: string): InverterSummary[] => {
  const siteInverterIds = mockInverters
    .filter((inv) => inv.siteId === siteId)
    .map((inv) => inv.id);
  return mockInverterSummaries.filter((summary) => siteInverterIds.includes(summary.inverterId));
};

/**
 * Helper to get inverter model by ID
 */
export const getInverterModelById = (modelId: string): InverterModel | undefined =>
  inverterModels.find((model) => model.id === modelId);

/**
 * Helper to get inverters by status
 */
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
    mockInverterSummaries.reduce((sum, summary) => sum + summary.currentPowerKw, 0) / 1000;

  return {
    total: mockInverters.length,
    byStatus,
    totalRatedPowerMw: Math.round(totalRatedPowerMw * 10) / 10,
    currentGenerationMw: Math.round(currentGenerationMw * 10) / 10,
  };
};
