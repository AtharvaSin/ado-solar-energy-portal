/**
 * Mock Health Cases Data
 *
 * Contains predictive health cases for solar PV components.
 * Updated with industry-realistic failure modes and severity distribution.
 *
 * Severity Distribution (industry-typical):
 * - Critical: 6% (1-2 cases) - Imminent failure risk
 * - High: 19% (3 cases) - Action required within days
 * - Medium: 50% (8 cases) - Monitor and plan intervention
 * - Low: 25% (4 cases) - Informational tracking
 *
 * Failure Mode References:
 * - IEC 61215/61730 module qualification
 * - NREL PV reliability studies
 * - SunSpec Alliance monitoring standards
 */

import type {
  HealthCase,
  Severity,
  Component,
  CaseStatus,
  HealthCaseSummary,
  FailureMode,
  FinancialImpact,
  ComponentHealthMatrix,
} from '@/lib/types/health';

const now = new Date();

/**
 * Industry benchmarks for PV component reliability
 * Based on NREL/Sandia failure mode studies
 */
export const componentReliabilityBenchmarks = {
  inverter: {
    mtbf: 87600, // 10 years in hours
    annualFailureRate: 0.02, // 2% per year
    commonFailures: ['IGBT module', 'DC capacitor', 'cooling fan', 'control board'],
  },
  module: {
    warrantyYears: 25,
    degradationRate: 0.005, // 0.5% per year
    commonFailures: ['PID', 'hotspots', 'snail trails', 'backsheet delamination', 'cell cracks'],
  },
  tracker: {
    mtbf: 43800, // 5 years
    annualFailureRate: 0.04,
    commonFailures: ['motor', 'gearbox', 'encoder', 'controller'],
  },
  string: {
    mtbf: 175200, // 20 years
    annualFailureRate: 0.01,
    commonFailures: ['connector', 'cable insulation', 'fuse'],
  },
  transformer: {
    mtbf: 262800, // 30 years
    annualFailureRate: 0.008,
    commonFailures: ['winding insulation', 'oil degradation', 'bushing'],
  },
};

/**
 * PV-specific failure signatures for ML detection
 */
export const failureSignatures = {
  pid: {
    name: 'Potential Induced Degradation',
    signals: ['string_voltage_drop', 'el_imaging_dark_cells', 'shunt_resistance_drop'],
    severity: 'medium' as Severity,
    timeToFailure: { min: 30, typical: 180, max: 365 }, // days
  },
  snailTrails: {
    name: 'Snail Trail Formation',
    signals: ['visual_inspection', 'power_loss_trend', 'module_iv_curve'],
    severity: 'low' as Severity,
    timeToFailure: { min: 180, typical: 365, max: 730 },
  },
  hotspot: {
    name: 'Cell Hotspot',
    signals: ['ir_thermography', 'string_voltage_imbalance', 'module_power_loss'],
    severity: 'high' as Severity,
    timeToFailure: { min: 7, typical: 30, max: 90 },
  },
  igbtDegradation: {
    name: 'IGBT Module Degradation',
    signals: ['junction_temp', 'gate_voltage_shift', 'switching_loss_increase'],
    severity: 'critical' as Severity,
    timeToFailure: { min: 1, typical: 7, max: 30 },
  },
  dcCapacitorAging: {
    name: 'DC Link Capacitor Aging',
    signals: ['esr_increase', 'ripple_current', 'capacitance_drop'],
    severity: 'medium' as Severity,
    timeToFailure: { min: 30, typical: 90, max: 180 },
  },
  backsheetCracking: {
    name: 'Backsheet Delamination/Cracking',
    signals: ['visual_inspection', 'isolation_resistance_drop', 'humidity_ingress'],
    severity: 'medium' as Severity,
    timeToFailure: { min: 90, typical: 365, max: 730 },
  },
  bypassDiodeFailure: {
    name: 'Bypass Diode Failure',
    signals: ['junction_box_temp', 'string_voltage_drop', 'iv_curve_anomaly'],
    severity: 'high' as Severity,
    timeToFailure: { min: 3, typical: 14, max: 60 },
  },
  trackerMotorWear: {
    name: 'Tracker Motor Wear',
    signals: ['motor_current', 'position_error', 'slew_time'],
    severity: 'medium' as Severity,
    timeToFailure: { min: 30, typical: 90, max: 180 },
  },
};

/**
 * Helper to create ISO date strings offset from now
 */
const dateOffset = (days: number, hours = 0): string =>
  new Date(now.getTime() + (days * 24 + hours) * 60 * 60 * 1000).toISOString();

/**
 * Helper to create past date strings
 */
const datePast = (days: number, hours = 0): string =>
  new Date(now.getTime() - (days * 24 + hours) * 60 * 60 * 1000).toISOString();

/**
 * Calculate financial impact for a health case
 */
function calculateFinancialImpact(
  capacityKw: number,
  lossPercent: number,
  downtimeHours: number,
  ppaRate: number // USD/kWh
): FinancialImpact {
  const dailyProduction = capacityKw * 5.5; // ~5.5 peak sun hours in UAE
  const lostProductionKwh = dailyProduction * (downtimeHours / 24) + (dailyProduction * lossPercent / 100 * 30);
  const revenueImpact = lostProductionKwh * ppaRate;
  const repairCost = capacityKw * 10; // Rough estimate: $10/kW for typical repairs

  return {
    lostProductionKwh: Math.round(lostProductionKwh),
    revenueImpact: Math.round(revenueImpact * 100) / 100,
    currency: 'USD',
    repairCost: Math.round(repairCost),
    downtimeHours,
  };
}

/**
 * Mock health cases - 16 total
 * Distribution: Critical 6%, High 19%, Medium 50%, Low 25%
 *
 * Using consistent inverter IDs from inverters.ts:
 * - site-001 (Noor Abu Dhabi): inv-001 to inv-055
 * - site-002 (Al Dhafra): inv-056 to inv-132
 * - site-003 (MBR Phase 3): inv-133 to inv-180
 * - site-004 (Hatta Mountain): inv-181 to inv-205
 * - site-005 (Masdar City): inv-206 to inv-239
 */
export const mockHealthCases: HealthCase[] = [
  // CRITICAL CASES (1 - 6%)
  {
    id: 'hc-001',
    inverterId: 'inv-006', // Noor Abu Dhabi
    siteId: 'site-001',
    component: 'inverter',
    failureMode: 'thermal_stress',
    severity: 'critical',
    confidence: 94,
    predictedFailureWindow: {
      earliest: dateOffset(2),
      mostLikely: dateOffset(5),
      latest: dateOffset(10),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'inverter_igbt_temp',
        description:
          'IGBT module junction temperature trending 28°C above baseline with thermal cycling stress. Gate-emitter threshold voltage shifted 0.4V indicating bond wire lift-off progression.',
        value: 118,
        threshold: 90,
        unit: '°C',
        trend: 'increasing',
        correlation: 0.94,
        timestamp: datePast(1, 6),
      },
      {
        signal: 'dc_capacitor_esr',
        description:
          'DC link capacitor ESR increased 45%, indicating electrolyte degradation from thermal stress. Capacitance dropped 12% from nameplate.',
        value: 0.044,
        threshold: 0.03,
        unit: 'Ω',
        trend: 'increasing',
        correlation: 0.91,
        timestamp: datePast(0, 12),
      },
      {
        signal: 'grid_voltage_thd',
        description:
          'Output THD increased to 4.9% (limit 5%), IGBT switching degradation causing harmonic distortion. 5th harmonic particularly elevated.',
        value: 4.9,
        threshold: 3.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.87,
        timestamp: datePast(2, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(4600, 15, 72, 0.029),
    recommendedAction: 'Schedule immediate IGBT module replacement. Prepare backup inverter for hot swap to minimize production loss.',
    createdAt: datePast(3, 4),
    updatedAt: datePast(0, 2),
  },

  // HIGH SEVERITY CASES (3 - 19%)
  {
    id: 'hc-002',
    inverterId: 'inv-142', // MBR Phase 3
    siteId: 'site-003',
    component: 'string',
    failureMode: 'electrical_fault',
    severity: 'high',
    confidence: 92,
    predictedFailureWindow: {
      earliest: dateOffset(1),
      mostLikely: dateOffset(4),
      latest: dateOffset(8),
    },
    status: 'converted',
    evidence: [
      {
        signal: 'string_voltage_imbalance',
        description:
          'String 4 voltage 18% below parallel strings. Arc fault signature detected in I-V curve analysis with characteristic negative slope inflection.',
        value: 492,
        threshold: 600,
        unit: 'V',
        trend: 'decreasing',
        correlation: 0.93,
        timestamp: datePast(0, 8),
      },
      {
        signal: 'isolation_resistance',
        description:
          'Ground fault isolation resistance dropped to 0.75 MΩ, below 1 MΩ NEC safety threshold. Likely connector or junction box water ingress.',
        value: 0.75,
        threshold: 1.0,
        unit: 'MΩ',
        trend: 'decreasing',
        correlation: 0.91,
        timestamp: datePast(0, 6),
      },
    ],
    financialImpact: calculateFinancialImpact(5000, 8, 24, 0.024),
    recommendedAction: 'Isolate affected string immediately. Perform IR thermography and connector inspection. Replace damaged connectors.',
    createdAt: datePast(2, 0),
    updatedAt: datePast(0, 1),
  },
  {
    id: 'hc-003',
    inverterId: 'inv-198', // Hatta Mountain
    siteId: 'site-004',
    component: 'module',
    failureMode: 'thermal_stress',
    severity: 'high',
    confidence: 89,
    predictedFailureWindow: {
      earliest: dateOffset(3),
      mostLikely: dateOffset(10),
      latest: dateOffset(21),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'module_hotspot_delta',
        description:
          'IR scan detected 48°C hotspot delta on modules B3-12 through B3-15. Bypass diode partial failure causing cell-level reverse bias heating.',
        value: 48,
        threshold: 20,
        unit: '°C',
        trend: 'increasing',
        correlation: 0.90,
        timestamp: datePast(1, 6),
      },
      {
        signal: 'string_voltage_imbalance',
        description:
          'String 3 Voc 4.1% below expected due to hotspot cells entering bypass mode. Power loss ~280W per affected module.',
        value: 575,
        threshold: 600,
        unit: 'V',
        trend: 'decreasing',
        correlation: 0.85,
        timestamp: datePast(1, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(2400, 5, 16, 0.045),
    recommendedAction: 'Replace affected modules. Inspect junction boxes for thermal damage. Consider warranty claim for manufacturing defect.',
    createdAt: datePast(3, 0),
    updatedAt: datePast(0, 8),
  },
  {
    id: 'hc-004',
    inverterId: 'inv-225', // Masdar City
    siteId: 'site-005',
    component: 'tracker',
    failureMode: 'mechanical_failure',
    severity: 'high',
    confidence: 86,
    predictedFailureWindow: {
      earliest: dateOffset(7),
      mostLikely: dateOffset(14),
      latest: dateOffset(28),
    },
    status: 'new',
    evidence: [
      {
        signal: 'tracker_motor_current',
        description:
          'Tracker row 12 motor current 62% higher than fleet average during morning slew. Gearbox bearing wear or sand ingress suspected.',
        value: 5.2,
        threshold: 3.2,
        unit: 'A',
        trend: 'increasing',
        correlation: 0.87,
        timestamp: datePast(0, 4),
      },
      {
        signal: 'tracker_position_error',
        description:
          'Position error averaging 4.1° from setpoint, causing 6.2% energy loss vs adjacent rows. Encoder or controller calibration drift.',
        value: 4.1,
        threshold: 1.0,
        unit: '°',
        trend: 'increasing',
        correlation: 0.82,
        timestamp: datePast(0, 12),
      },
    ],
    financialImpact: calculateFinancialImpact(3000, 6, 8, 0.058),
    recommendedAction: 'Schedule gearbox inspection. Clean sand from motor housing. Recalibrate encoder if mechanical check passes.',
    createdAt: datePast(1, 6),
    updatedAt: datePast(0, 4),
  },

  // MEDIUM SEVERITY CASES (8 - 50%)
  {
    id: 'hc-005',
    inverterId: 'inv-002', // Noor Abu Dhabi
    siteId: 'site-001',
    component: 'dc_combiner',
    failureMode: 'electrical_fault',
    severity: 'medium',
    confidence: 78,
    predictedFailureWindow: {
      earliest: dateOffset(30),
      mostLikely: dateOffset(60),
      latest: dateOffset(90),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'combiner_contact_resistance',
        description:
          'Combiner box 4 fuse holder showing 18% higher contact resistance than baseline. Early stage oxidation or loose connection.',
        value: 0.24,
        threshold: 0.2,
        unit: 'Ω',
        trend: 'increasing',
        correlation: 0.76,
        timestamp: datePast(3, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(4600, 2, 4, 0.029),
    recommendedAction: 'Schedule preventive retorque of connections. Replace fuse holders showing resistance increase.',
    createdAt: datePast(7, 0),
    updatedAt: datePast(2, 0),
  },
  {
    id: 'hc-006',
    inverterId: 'inv-078', // Al Dhafra
    siteId: 'site-002',
    component: 'module',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 81,
    predictedFailureWindow: {
      earliest: dateOffset(45),
      mostLikely: dateOffset(90),
      latest: dateOffset(180),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'el_imaging_dark_cells',
        description:
          'EL imaging shows PID progression in 12 modules from row 18. Sodium ion migration visible as dark cell clusters. Shunt resistance dropped 40%.',
        value: 12,
        threshold: 3,
        unit: 'modules',
        trend: 'increasing',
        correlation: 0.80,
        timestamp: datePast(5, 0),
      },
      {
        signal: 'string_power_degradation',
        description:
          'String 18 power degradation rate 2.1%/year, significantly above fleet average of 0.5%/year. PID-induced efficiency loss.',
        value: 2.1,
        threshold: 0.7,
        unit: '%/year',
        trend: 'stable',
        correlation: 0.77,
        timestamp: datePast(4, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(5000, 4, 8, 0.0135),
    recommendedAction: 'Apply PID recovery via overnight negative voltage. Consider anti-PID solution for affected string.',
    createdAt: datePast(10, 0),
    updatedAt: datePast(3, 0),
  },
  {
    id: 'hc-007',
    inverterId: 'inv-155', // MBR Phase 3
    siteId: 'site-003',
    component: 'junction_box',
    failureMode: 'thermal_stress',
    severity: 'medium',
    confidence: 76,
    predictedFailureWindow: {
      earliest: dateOffset(25),
      mostLikely: dateOffset(50),
      latest: dateOffset(75),
    },
    status: 'new',
    evidence: [
      {
        signal: 'junction_box_temp',
        description:
          'Junction box on module C2-08 showing 32°C temperature rise. Bypass diode degradation causing increased forward voltage drop.',
        value: 32,
        threshold: 15,
        unit: '°C',
        trend: 'increasing',
        correlation: 0.77,
        timestamp: datePast(2, 12),
      },
    ],
    financialImpact: calculateFinancialImpact(5000, 1.5, 4, 0.024),
    recommendedAction: 'Replace affected junction box. Check adjacent modules for similar thermal signature.',
    createdAt: datePast(3, 0),
    updatedAt: datePast(0, 8),
  },
  {
    id: 'hc-008',
    inverterId: 'inv-212', // Masdar City
    siteId: 'site-005',
    component: 'transformer',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 74,
    predictedFailureWindow: {
      earliest: dateOffset(60),
      mostLikely: dateOffset(120),
      latest: dateOffset(180),
    },
    status: 'snoozed',
    evidence: [
      {
        signal: 'transformer_dga',
        description:
          'MV transformer DGA showing elevated dissolved gas levels: H2 195ppm, C2H2 15ppm. Oil degradation trending toward warning threshold.',
        value: 195,
        threshold: 150,
        unit: 'ppm H2',
        trend: 'increasing',
        correlation: 0.73,
        timestamp: datePast(6, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(3000, 0.5, 48, 0.058),
    recommendedAction: 'Increase DGA monitoring frequency to monthly. Plan oil filtration during next maintenance window.',
    createdAt: datePast(14, 0),
    updatedAt: datePast(7, 0),
  },
  {
    id: 'hc-009',
    inverterId: 'inv-185', // Hatta Mountain
    siteId: 'site-004',
    component: 'wiring',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 77,
    predictedFailureWindow: {
      earliest: dateOffset(30),
      mostLikely: dateOffset(60),
      latest: dateOffset(90),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'cable_insulation_resistance',
        description:
          'DC cable insulation resistance trending down on string 8. UV degradation suspected on exposed cable runs. Current 1.7 MΩ.',
        value: 1.7,
        threshold: 2.0,
        unit: 'MΩ',
        trend: 'decreasing',
        correlation: 0.76,
        timestamp: datePast(4, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(2400, 1, 6, 0.045),
    recommendedAction: 'Install UV-protective conduit on exposed cable sections. Monitor insulation resistance weekly.',
    createdAt: datePast(8, 0),
    updatedAt: datePast(4, 0),
  },
  {
    id: 'hc-010',
    inverterId: 'inv-065', // Al Dhafra
    siteId: 'site-002',
    component: 'surge_protection',
    failureMode: 'electrical_fault',
    severity: 'medium',
    confidence: 78,
    predictedFailureWindow: {
      earliest: dateOffset(35),
      mostLikely: dateOffset(70),
      latest: dateOffset(100),
    },
    status: 'new',
    evidence: [
      {
        signal: 'spd_leakage_current',
        description:
          'SPD status indicator showing partial degradation. Leakage current elevated to 2.8mA, approaching end-of-life threshold.',
        value: 2.8,
        threshold: 1.0,
        unit: 'mA',
        trend: 'increasing',
        correlation: 0.77,
        timestamp: datePast(3, 6),
      },
    ],
    financialImpact: calculateFinancialImpact(5000, 0.2, 2, 0.0135),
    recommendedAction: 'Replace degraded SPD before monsoon season. Verify SPD ratings match system voltage.',
    createdAt: datePast(4, 0),
    updatedAt: datePast(0, 12),
  },
  {
    id: 'hc-011',
    inverterId: 'inv-038', // Noor Abu Dhabi
    siteId: 'site-001',
    component: 'mppt',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 79,
    predictedFailureWindow: {
      earliest: dateOffset(20),
      mostLikely: dateOffset(45),
      latest: dateOffset(75),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'mppt_tracking_efficiency',
        description:
          'MPPT 3 tracking efficiency degraded to 93.8%. P&O algorithm showing 6.2% power loss during cloud transients compared to adjacent trackers.',
        value: 93.8,
        threshold: 98.0,
        unit: '%',
        trend: 'decreasing',
        correlation: 0.80,
        timestamp: datePast(2, 12),
      },
      {
        signal: 'mppt_voltage_oscillation',
        description:
          'Persistent voltage oscillations of ±18V during irradiance ramps. MPPT controller firmware may need update.',
        value: 18,
        threshold: 8,
        unit: 'V',
        trend: 'increasing',
        correlation: 0.75,
        timestamp: datePast(1, 6),
      },
    ],
    financialImpact: calculateFinancialImpact(4600, 3, 2, 0.029),
    recommendedAction: 'Update MPPT firmware to latest version. If issue persists, replace MPPT controller board.',
    createdAt: datePast(5, 0),
    updatedAt: datePast(1, 0),
  },
  {
    id: 'hc-012',
    inverterId: 'inv-168', // MBR Phase 3
    siteId: 'site-003',
    component: 'module',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 75,
    predictedFailureWindow: {
      earliest: dateOffset(60),
      mostLikely: dateOffset(120),
      latest: dateOffset(240),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'visual_snail_trails',
        description:
          'Visual inspection detected snail trail formation on 8 modules in row 24. Silver finger oxidation from moisture ingress through microcracks.',
        value: 8,
        threshold: 2,
        unit: 'modules',
        trend: 'increasing',
        correlation: 0.74,
        timestamp: datePast(8, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(5000, 1.5, 4, 0.024),
    recommendedAction: 'Monitor affected modules. Consider warranty claim if degradation exceeds 3% within first 5 years.',
    createdAt: datePast(12, 0),
    updatedAt: datePast(6, 0),
  },

  // LOW SEVERITY CASES (4 - 25%)
  {
    id: 'hc-013',
    inverterId: 'inv-095', // Al Dhafra
    siteId: 'site-002',
    component: 'monitoring',
    failureMode: 'communication_loss',
    severity: 'low',
    confidence: 70,
    predictedFailureWindow: {
      earliest: dateOffset(90),
      mostLikely: dateOffset(180),
      latest: dateOffset(365),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'smu_communication_quality',
        description:
          'String monitoring unit communication showing 78% reliability (target 99%). RS485 signal degradation from cable aging.',
        value: 78,
        threshold: 95,
        unit: '%',
        trend: 'decreasing',
        correlation: 0.68,
        timestamp: datePast(10, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(5000, 0.1, 2, 0.0135),
    recommendedAction: 'Schedule communication cable replacement during next maintenance. Install RS485 repeater if cable length exceeds 1200m.',
    createdAt: datePast(15, 0),
    updatedAt: datePast(10, 0),
  },
  {
    id: 'hc-014',
    inverterId: 'inv-172', // MBR Phase 3
    siteId: 'site-003',
    component: 'module',
    failureMode: 'soiling',
    severity: 'low',
    confidence: 73,
    predictedFailureWindow: {
      earliest: dateOffset(120),
      mostLikely: dateOffset(240),
      latest: dateOffset(365),
    },
    status: 'snoozed',
    evidence: [
      {
        signal: 'soiling_ratio',
        description:
          'Soiling ratio degraded to 0.92 on rows 15-18. Bird dropping accumulation detected. Cleaning scheduled in 2 weeks.',
        value: 0.92,
        threshold: 0.97,
        unit: 'ratio',
        trend: 'decreasing',
        correlation: 0.71,
        timestamp: datePast(8, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(5000, 8, 0, 0.024),
    recommendedAction: 'Include in next scheduled cleaning cycle. Consider bird deterrent installation for affected rows.',
    createdAt: datePast(12, 0),
    updatedAt: datePast(6, 0),
  },
  {
    id: 'hc-015',
    inverterId: 'inv-218', // Masdar City
    siteId: 'site-005',
    component: 'inverter',
    failureMode: 'degradation',
    severity: 'low',
    confidence: 69,
    predictedFailureWindow: {
      earliest: dateOffset(150),
      mostLikely: dateOffset(300),
      latest: dateOffset(500),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'dc_capacitor_esr',
        description:
          'DC link capacitor ESR trending 10% above baseline. Early stage electrolyte aging, years from failure but worth monitoring.',
        value: 0.033,
        threshold: 0.03,
        unit: 'Ω',
        trend: 'increasing',
        correlation: 0.66,
        timestamp: datePast(5, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(3000, 0.5, 4, 0.058),
    recommendedAction: 'Add to annual capacitor health check schedule. No immediate action required.',
    createdAt: datePast(9, 0),
    updatedAt: datePast(4, 0),
  },
  {
    id: 'hc-016',
    inverterId: 'inv-022', // Noor Abu Dhabi
    siteId: 'site-001',
    component: 'module',
    failureMode: 'shading',
    severity: 'low',
    confidence: 72,
    predictedFailureWindow: {
      earliest: dateOffset(180),
      mostLikely: dateOffset(365),
      latest: dateOffset(730),
    },
    status: 'new',
    evidence: [
      {
        signal: 'partial_shading_loss',
        description:
          'Partial shading detected on row 7 during morning hours from new equipment shed. 2.3% energy loss during affected period.',
        value: 2.3,
        threshold: 1.0,
        unit: '%',
        trend: 'stable',
        correlation: 0.70,
        timestamp: datePast(14, 0),
      },
    ],
    financialImpact: calculateFinancialImpact(4600, 2.3, 0, 0.029),
    recommendedAction: 'Evaluate equipment shed relocation or row reorientation. Calculate ROI for optimization.',
    createdAt: datePast(18, 0),
    updatedAt: datePast(12, 0),
  },
];

/**
 * Get health case by ID
 */
export const getHealthCaseById = (id: string): HealthCase | undefined =>
  mockHealthCases.find((hc) => hc.id === id);

/**
 * Get health cases by inverter ID
 */
export const getHealthCasesByInverterId = (inverterId: string): HealthCase[] =>
  mockHealthCases.filter((hc) => hc.inverterId === inverterId);

/**
 * Get health cases by site ID
 */
export const getHealthCasesBySiteId = (siteId: string): HealthCase[] =>
  mockHealthCases.filter((hc) => hc.siteId === siteId);

/**
 * Get health cases by severity
 */
export const getHealthCasesBySeverity = (severity: Severity): HealthCase[] =>
  mockHealthCases.filter((hc) => hc.severity === severity);

/**
 * Get health cases by status
 */
export const getHealthCasesByStatus = (status: CaseStatus): HealthCase[] =>
  mockHealthCases.filter((hc) => hc.status === status);

/**
 * Get health cases by failure mode
 */
export const getHealthCasesByFailureMode = (failureMode: FailureMode): HealthCase[] =>
  mockHealthCases.filter((hc) => hc.failureMode === failureMode);

/**
 * Get health case summary for a site
 */
export const getHealthCaseSummaryBySite = (siteId: string): HealthCaseSummary => {
  const cases = getHealthCasesBySiteId(siteId);
  const activeCases = cases.filter((c) => c.status !== 'snoozed' && c.status !== 'converted');

  // Find most common component
  const componentCounts: Record<string, number> = {};
  activeCases.forEach((c) => {
    componentCounts[c.component] = (componentCounts[c.component] || 0) + 1;
  });

  let topComponent: Component | null = null;
  let maxComponentCount = 0;
  Object.entries(componentCounts).forEach(([comp, count]) => {
    if (count > maxComponentCount) {
      maxComponentCount = count;
      topComponent = comp as Component;
    }
  });

  // Find most common failure mode
  const failureModeCounts: Record<string, number> = {};
  activeCases.forEach((c) => {
    if (c.failureMode) {
      failureModeCounts[c.failureMode] = (failureModeCounts[c.failureMode] || 0) + 1;
    }
  });

  let topFailureMode: FailureMode | null = null;
  let maxFailureModeCount = 0;
  Object.entries(failureModeCounts).forEach(([mode, count]) => {
    if (count > maxFailureModeCount) {
      maxFailureModeCount = count;
      topFailureMode = mode as FailureMode;
    }
  });

  // Calculate total financial impact
  const totalFinancialImpact = activeCases.reduce((sum, c) => {
    return sum + (c.financialImpact?.revenueImpact || 0);
  }, 0);

  return {
    entityId: siteId,
    entityType: 'site',
    totalCases: activeCases.length,
    criticalCount: activeCases.filter((c) => c.severity === 'critical').length,
    highCount: activeCases.filter((c) => c.severity === 'high').length,
    mediumCount: activeCases.filter((c) => c.severity === 'medium').length,
    lowCount: activeCases.filter((c) => c.severity === 'low').length,
    newCount: activeCases.filter((c) => c.status === 'new').length,
    topComponent,
    topFailureMode,
    totalFinancialImpact: Math.round(totalFinancialImpact * 100) / 100,
  };
};

/**
 * Get all new (unreviewed) health cases
 */
export const getNewHealthCases = (): HealthCase[] =>
  mockHealthCases.filter((hc) => hc.status === 'new');

/**
 * Get critical and high severity cases requiring attention
 */
export const getUrgentHealthCases = (): HealthCase[] =>
  mockHealthCases.filter(
    (hc) =>
      (hc.severity === 'critical' || hc.severity === 'high') &&
      hc.status !== 'converted' &&
      hc.status !== 'snoozed'
  );

/**
 * Get health cases by component type
 */
export const getHealthCasesByComponent = (component: Component): HealthCase[] =>
  mockHealthCases.filter((hc) => hc.component === component);

/**
 * Get component health matrix for fleet overview
 */
export const getComponentHealthMatrix = (): ComponentHealthMatrix[] => {
  const components: Component[] = [
    'inverter', 'module', 'string', 'mppt', 'tracker',
    'dc_combiner', 'junction_box', 'transformer', 'wiring',
    'surge_protection', 'monitoring'
  ];

  return components.map(component => {
    const cases = getHealthCasesByComponent(component);
    const criticalCount = cases.filter(c => c.severity === 'critical').length;
    const highCount = cases.filter(c => c.severity === 'high').length;
    const mediumCount = cases.filter(c => c.severity === 'medium').length;
    const lowCount = cases.filter(c => c.severity === 'low').length;

    // Calculate health score (100 = perfect, reduced by severity)
    const healthScore = Math.max(0, 100 - (criticalCount * 25) - (highCount * 15) - (mediumCount * 5) - (lowCount * 2));

    // Get common failure modes
    const failureModes = new Set(cases.map(c => c.failureMode).filter(Boolean));

    return {
      component,
      healthyCount: 239 - cases.length, // Total inverters minus cases
      atRiskCount: mediumCount + lowCount,
      criticalCount: criticalCount + highCount,
      healthScore,
      commonFailureModes: Array.from(failureModes) as FailureMode[],
    };
  });
};

/**
 * Get portfolio-level health metrics
 */
export const getPortfolioHealthMetrics = (): {
  totalCases: number;
  criticalCount: number;
  avgConfidence: number;
  totalFinancialRisk: number;
  casesRequiringAction: number;
} => {
  const activeCases = mockHealthCases.filter(c => c.status !== 'snoozed');

  return {
    totalCases: activeCases.length,
    criticalCount: activeCases.filter(c => c.severity === 'critical').length,
    avgConfidence: Math.round(activeCases.reduce((sum, c) => sum + c.confidence, 0) / activeCases.length),
    totalFinancialRisk: activeCases.reduce((sum, c) => sum + (c.financialImpact?.revenueImpact || 0), 0),
    casesRequiringAction: activeCases.filter(c => c.status === 'new' || c.status === 'acknowledged').length,
  };
};
