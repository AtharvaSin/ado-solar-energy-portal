/**
 * Mock Health Cases Data
 *
 * Contains predictive health cases for solar PV components.
 * Distribution: 14% critical (2), 21% high (3), 43% medium (6), 21% low (3)
 * Includes evidence from monitoring systems and predicted failure windows.
 */

import type {
  HealthCase,
  Severity,
  Component,
  CaseStatus,
  HealthCaseSummary,
  FailureMode,
} from '@/lib/types/health';

const now = new Date();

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
 * Mock health cases - 14 total
 * Distribution:
 * - Critical: 2 (14%)
 * - High: 3 (21%)
 * - Medium: 6 (43%)
 * - Low: 3 (21%)
 */
export const mockHealthCases: HealthCase[] = [
  // CRITICAL CASES (2)
  {
    id: 'hc-001',
    inverterId: 'inv-006', // Al Dhafra INV-06 (offline)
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
          'IGBT module junction temperature trending 25-30C above baseline with thermal cycling stress',
        value: 115,
        threshold: 90,
        unit: '\u00B0C',
        trend: 'increasing',
        correlation: 0.94,
        timestamp: datePast(1, 6),
      },
      {
        signal: 'dc_capacitor_esr',
        description:
          'DC link capacitor ESR increased 40%, indicating electrolyte degradation from thermal stress',
        value: 0.042,
        threshold: 0.03,
        unit: '\u03A9',
        trend: 'increasing',
        correlation: 0.89,
        timestamp: datePast(0, 12),
      },
      {
        signal: 'grid_voltage_thd',
        description:
          'Output THD increased to 4.8%, suggesting IGBT switching degradation',
        value: 4.8,
        threshold: 3.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.85,
        timestamp: datePast(2, 0),
      },
    ],
    createdAt: datePast(3, 4),
    updatedAt: datePast(0, 2),
  },
  {
    id: 'hc-002',
    inverterId: 'inv-017', // RAK INV-03 (offline)
    siteId: 'site-003',
    component: 'string',
    failureMode: 'electrical_fault',
    severity: 'critical',
    confidence: 92,
    predictedFailureWindow: {
      earliest: dateOffset(1),
      mostLikely: dateOffset(3),
      latest: dateOffset(7),
    },
    status: 'converted', // Converted to maintenance ticket
    evidence: [
      {
        signal: 'string_voltage_imbalance',
        description:
          'String 4 voltage 18% below parallel strings, arc fault signature detected in I-V curve',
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
          'Ground fault isolation resistance dropped to 0.8 MOhm, below 1 MOhm safety threshold',
        value: 0.8,
        threshold: 1.0,
        unit: 'M\u03A9',
        trend: 'decreasing',
        correlation: 0.91,
        timestamp: datePast(0, 6),
      },
    ],
    createdAt: datePast(2, 0),
    updatedAt: datePast(0, 1),
  },

  // HIGH SEVERITY CASES (3)
  {
    id: 'hc-003',
    inverterId: 'inv-028', // Sur INV-03 (offline)
    siteId: 'site-005',
    component: 'mppt',
    failureMode: 'degradation',
    severity: 'high',
    confidence: 87,
    predictedFailureWindow: {
      earliest: dateOffset(5),
      mostLikely: dateOffset(12),
      latest: dateOffset(20),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'mppt_tracking_efficiency',
        description:
          'MPPT 2 tracking efficiency degraded to 94.2%, algorithm drift causing 5.8% power loss',
        value: 94.2,
        threshold: 98.0,
        unit: '%',
        trend: 'decreasing',
        correlation: 0.88,
        timestamp: datePast(1, 12),
      },
      {
        signal: 'string_voltage_imbalance',
        description:
          'Persistent voltage oscillations during cloud transients, P&O algorithm instability',
        value: 15.2,
        threshold: 5.0,
        unit: 'V',
        trend: 'increasing',
        correlation: 0.82,
        timestamp: datePast(0, 18),
      },
      {
        signal: 'inverter_igbt_temp',
        description:
          'Increased switching losses from suboptimal operating point selection',
        value: 82,
        threshold: 75,
        unit: '\u00B0C',
        trend: 'increasing',
        correlation: 0.76,
        timestamp: datePast(0, 6),
      },
    ],
    createdAt: datePast(4, 8),
    updatedAt: datePast(0, 6),
  },
  {
    id: 'hc-004',
    inverterId: 'inv-009', // Dumat Al Jandal INV-03
    siteId: 'site-002',
    component: 'module',
    failureMode: 'thermal_stress',
    severity: 'high',
    confidence: 85,
    predictedFailureWindow: {
      earliest: dateOffset(7),
      mostLikely: dateOffset(15),
      latest: dateOffset(25),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'module_hotspot_delta',
        description:
          'IR scan detected 42C hotspot delta on modules B3-12 through B3-15, cell-level failure',
        value: 42,
        threshold: 20,
        unit: '\u00B0C',
        trend: 'increasing',
        correlation: 0.87,
        timestamp: datePast(2, 6),
      },
      {
        signal: 'string_voltage_imbalance',
        description:
          'String 3 Voc 3.2% below expected, hotspot causing cell bypass activation',
        value: 580,
        threshold: 600,
        unit: 'V',
        trend: 'decreasing',
        correlation: 0.81,
        timestamp: datePast(1, 0),
      },
    ],
    createdAt: datePast(5, 0),
    updatedAt: datePast(1, 12),
  },
  {
    id: 'hc-005',
    inverterId: 'inv-022', // Kuwait INV-02
    siteId: 'site-004',
    component: 'tracker',
    failureMode: 'mechanical_failure',
    severity: 'high',
    confidence: 84,
    predictedFailureWindow: {
      earliest: dateOffset(10),
      mostLikely: dateOffset(18),
      latest: dateOffset(30),
    },
    status: 'new',
    evidence: [
      {
        signal: 'mppt_tracking_efficiency',
        description:
          'Tracker row 7 motor current 55% higher than fleet average during slew operations',
        value: 4.65,
        threshold: 3.0,
        unit: 'A',
        trend: 'increasing',
        correlation: 0.85,
        timestamp: datePast(0, 4),
      },
      {
        signal: 'string_voltage_imbalance',
        description:
          'Tracker position error averaging 3.2 degrees, causing 4.5% energy loss vs adjacent rows',
        value: 3.2,
        threshold: 1.0,
        unit: '\u00B0',
        trend: 'stable',
        correlation: 0.80,
        timestamp: datePast(0, 12),
      },
    ],
    createdAt: datePast(1, 6),
    updatedAt: datePast(0, 4),
  },

  // MEDIUM SEVERITY CASES (6)
  {
    id: 'hc-006',
    inverterId: 'inv-002', // Al Dhafra INV-02
    siteId: 'site-001',
    component: 'dc_combiner',
    failureMode: 'electrical_fault',
    severity: 'medium',
    confidence: 76,
    predictedFailureWindow: {
      earliest: dateOffset(30),
      mostLikely: dateOffset(60),
      latest: dateOffset(90),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'isolation_resistance',
        description:
          'Combiner box 4 fuse holder showing 15% higher contact resistance than baseline',
        value: 0.23,
        threshold: 0.2,
        unit: '\u03A9',
        trend: 'increasing',
        correlation: 0.74,
        timestamp: datePast(3, 0),
      },
    ],
    createdAt: datePast(7, 0),
    updatedAt: datePast(2, 0),
  },
  {
    id: 'hc-007',
    inverterId: 'inv-011', // Dumat Al Jandal INV-05
    siteId: 'site-002',
    component: 'module',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 78,
    predictedFailureWindow: {
      earliest: dateOffset(45),
      mostLikely: dateOffset(90),
      latest: dateOffset(180),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'module_hotspot_delta',
        description:
          'EL imaging shows microcracks in 8 modules from row 12, PID progression detected',
        value: 8,
        threshold: 2,
        unit: 'modules',
        trend: 'increasing',
        correlation: 0.77,
        timestamp: datePast(5, 0),
      },
      {
        signal: 'string_voltage_imbalance',
        description:
          'String 12 power degradation rate 1.2%/year above fleet average',
        value: 1.7,
        threshold: 0.5,
        unit: '%/year',
        trend: 'stable',
        correlation: 0.72,
        timestamp: datePast(4, 0),
      },
    ],
    createdAt: datePast(10, 0),
    updatedAt: datePast(3, 0),
  },
  {
    id: 'hc-008',
    inverterId: 'inv-015', // RAK INV-01
    siteId: 'site-003',
    component: 'junction_box',
    failureMode: 'thermal_stress',
    severity: 'medium',
    confidence: 74,
    predictedFailureWindow: {
      earliest: dateOffset(25),
      mostLikely: dateOffset(50),
      latest: dateOffset(75),
    },
    status: 'new',
    evidence: [
      {
        signal: 'module_hotspot_delta',
        description:
          'Junction box on module C2-08 showing 28C temperature rise, bypass diode degradation',
        value: 28,
        threshold: 15,
        unit: '\u00B0C',
        trend: 'increasing',
        correlation: 0.75,
        timestamp: datePast(2, 12),
      },
    ],
    createdAt: datePast(3, 0),
    updatedAt: datePast(0, 8),
  },
  {
    id: 'hc-009',
    inverterId: 'inv-026', // Sur INV-01
    siteId: 'site-005',
    component: 'transformer',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 73,
    predictedFailureWindow: {
      earliest: dateOffset(40),
      mostLikely: dateOffset(80),
      latest: dateOffset(120),
    },
    status: 'snoozed', // Determined to be acceptable for now
    evidence: [
      {
        signal: 'grid_voltage_thd',
        description:
          'MV transformer DGA showing elevated dissolved gas levels, oil degradation trending',
        value: 185,
        threshold: 150,
        unit: 'ppm',
        trend: 'increasing',
        correlation: 0.71,
        timestamp: datePast(6, 0),
      },
    ],
    createdAt: datePast(14, 0),
    updatedAt: datePast(7, 0),
  },
  {
    id: 'hc-010',
    inverterId: 'inv-024', // Kuwait INV-04
    siteId: 'site-004',
    component: 'wiring',
    failureMode: 'degradation',
    severity: 'medium',
    confidence: 75,
    predictedFailureWindow: {
      earliest: dateOffset(20),
      mostLikely: dateOffset(40),
      latest: dateOffset(60),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'isolation_resistance',
        description:
          'DC cable insulation resistance trending down on string 8, UV degradation suspected',
        value: 1.8,
        threshold: 2.0,
        unit: 'M\u03A9',
        trend: 'decreasing',
        correlation: 0.74,
        timestamp: datePast(4, 0),
      },
    ],
    createdAt: datePast(8, 0),
    updatedAt: datePast(4, 0),
  },
  {
    id: 'hc-011',
    inverterId: 'inv-008', // Dumat Al Jandal INV-02
    siteId: 'site-002',
    component: 'surge_protection',
    failureMode: 'electrical_fault',
    severity: 'medium',
    confidence: 76,
    predictedFailureWindow: {
      earliest: dateOffset(35),
      mostLikely: dateOffset(70),
      latest: dateOffset(100),
    },
    status: 'new',
    evidence: [
      {
        signal: 'isolation_resistance',
        description:
          'SPD status indicator showing partial degradation, leakage current elevated',
        value: 2.5,
        threshold: 1.0,
        unit: 'mA',
        trend: 'increasing',
        correlation: 0.75,
        timestamp: datePast(3, 6),
      },
    ],
    createdAt: datePast(4, 0),
    updatedAt: datePast(0, 12),
  },

  // LOW SEVERITY CASES (3)
  {
    id: 'hc-012',
    inverterId: 'inv-013', // Dumat Al Jandal INV-07
    siteId: 'site-002',
    component: 'monitoring',
    failureMode: 'communication_loss',
    severity: 'low',
    confidence: 68,
    predictedFailureWindow: {
      earliest: dateOffset(90),
      mostLikely: dateOffset(180),
      latest: dateOffset(365),
    },
    status: 'reviewed',
    evidence: [
      {
        signal: 'mppt_tracking_efficiency',
        description:
          'String monitoring unit communication intermittent, RS485 signal degradation',
        value: 78,
        threshold: 95,
        unit: '%',
        trend: 'decreasing',
        correlation: 0.65,
        timestamp: datePast(10, 0),
      },
    ],
    createdAt: datePast(15, 0),
    updatedAt: datePast(10, 0),
  },
  {
    id: 'hc-013',
    inverterId: 'inv-019', // RAK INV-05
    siteId: 'site-003',
    component: 'module',
    failureMode: 'soiling',
    severity: 'low',
    confidence: 71,
    predictedFailureWindow: {
      earliest: dateOffset(120),
      mostLikely: dateOffset(240),
      latest: dateOffset(365),
    },
    status: 'snoozed',
    evidence: [
      {
        signal: 'mppt_tracking_efficiency',
        description:
          'Soiling ratio degraded to 0.94, bird dropping accumulation on rows 15-18',
        value: 0.94,
        threshold: 0.98,
        unit: 'ratio',
        trend: 'decreasing',
        correlation: 0.68,
        timestamp: datePast(8, 0),
      },
    ],
    createdAt: datePast(12, 0),
    updatedAt: datePast(6, 0),
  },
  {
    id: 'hc-014',
    inverterId: 'inv-029', // Sur INV-04
    siteId: 'site-005',
    component: 'inverter',
    failureMode: 'degradation',
    severity: 'low',
    confidence: 67,
    predictedFailureWindow: {
      earliest: dateOffset(100),
      mostLikely: dateOffset(200),
      latest: dateOffset(400),
    },
    status: 'acknowledged',
    evidence: [
      {
        signal: 'dc_capacitor_esr',
        description:
          'DC link capacitor ESR trending 8% above baseline, early stage electrolyte aging',
        value: 0.0324,
        threshold: 0.03,
        unit: '\u03A9',
        trend: 'increasing',
        correlation: 0.64,
        timestamp: datePast(5, 0),
      },
    ],
    createdAt: datePast(9, 0),
    updatedAt: datePast(4, 0),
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
export const getHealthCasesByFailureMode = (failureMode: string): HealthCase[] =>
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
