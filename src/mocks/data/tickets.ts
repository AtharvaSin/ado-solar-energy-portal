/**
 * Mock Tickets Data
 *
 * Contains maintenance tickets for solar PV components.
 * Status distribution: New 15%, Triaged 15%, Scheduled 20%, In Progress 25%, Waiting Parts 10%, Resolved/Closed 15%
 * Priority distribution: Urgent 15%, High 35%, Medium 40%, Low 10%
 */

import type {
  Ticket,
  TicketStatus,
  Priority,
  TicketSummary,
} from '@/lib/types/ticket';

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
 * Fictional maintenance personnel names
 */
const assignees = {
  ahmadKhalil: 'Ahmad Khalil',
  fatimaNasser: 'Fatima Al Nasser',
  mohammedAli: 'Mohammed Ali',
  sarahJohnson: 'Sarah Johnson',
  raviKumar: 'Ravi Kumar',
  omarHassan: 'Omar Hassan',
  priyaPatel: 'Priya Patel',
  johnSmith: 'John Smith',
};

/**
 * Mock tickets - 20 total
 * Status distribution:
 * - New: 3 (15%)
 * - Triaged: 3 (15%)
 * - Scheduled: 4 (20%)
 * - In Progress: 5 (25%)
 * - Waiting Parts: 2 (10%)
 * - Resolved/Closed: 3 (15%)
 *
 * Priority distribution:
 * - Urgent: 3 (15%)
 * - High: 7 (35%)
 * - Medium: 8 (40%)
 * - Low: 2 (10%)
 */
export const mockTickets: Ticket[] = [
  // URGENT PRIORITY (3)
  {
    id: 'tkt-001',
    title: 'Critical inverter IGBT thermal stress - INV-06',
    description:
      'IGBT module temperature trending 15-20C above baseline with periodic thermal cycling. Gate driver voltage showing abnormal fluctuations. Immediate inspection and potential IGBT replacement required.',
    inverterId: 'inv-006',
    siteId: 'site-001',
    component: 'inverter',
    priority: 'urgent',
    status: 'in_progress',
    assignee: assignees.ahmadKhalil,
    dueDate: dateOffset(2),
    slaBreach: false,
    linkedCaseId: 'hc-001',
    createdAt: datePast(2, 12),
    updatedAt: datePast(0, 4),
    evidence: [
      {
        signal: 'igbt_junction_temp',
        description:
          'IGBT junction temperature trending 15-20C above baseline with periodic thermal cycling',
        value: 95,
        threshold: 75,
        unit: '°C',
        trend: 'increasing',
        correlation: 0.92,
        timestamp: datePast(1, 6),
      },
      {
        signal: 'gate_driver_voltage',
        description: 'Gate driver voltage showing abnormal fluctuations indicating IGBT degradation',
        value: 14.2,
        threshold: 15.0,
        unit: 'V',
        trend: 'decreasing',
        correlation: 0.85,
        timestamp: datePast(2, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-001',
        author: assignees.ahmadKhalil,
        content: 'On-site inspection scheduled for tomorrow. Coordinating with SMA tech support.',
        timestamp: datePast(0, 8),
      },
      {
        id: 'cmt-002',
        author: assignees.fatimaNasser,
        content: 'Spare IGBT module confirmed available in Dubai warehouse. Expedited shipping arranged.',
        timestamp: datePast(0, 4),
      },
    ],
  },
  {
    id: 'tkt-002',
    title: 'String arc fault detection - RAK-03',
    description:
      'Arc fault signature detected on String 12. DC current showing intermittent spikes with characteristic arc waveform. String isolated to prevent fire hazard. Immediate connector inspection required.',
    inverterId: 'inv-017',
    siteId: 'site-003',
    component: 'string',
    priority: 'urgent',
    status: 'waiting_parts',
    assignee: assignees.sarahJohnson,
    dueDate: dateOffset(3),
    slaBreach: false,
    linkedCaseId: 'hc-002',
    createdAt: datePast(1, 18),
    updatedAt: datePast(0, 2),
    evidence: [
      {
        signal: 'arc_fault_current',
        description:
          'Arc fault signature detected with characteristic high-frequency current oscillations',
        value: 2.8,
        threshold: 1.5,
        unit: 'A',
        trend: 'increasing',
        correlation: 0.94,
        timestamp: datePast(0, 8),
      },
    ],
    comments: [
      {
        id: 'cmt-003',
        author: assignees.sarahJohnson,
        content: 'Initial inspection completed. Confirmed damaged MC4 connector on module 8. Replacement connectors ordered.',
        timestamp: datePast(0, 6),
      },
      {
        id: 'cmt-004',
        author: assignees.omarHassan,
        content: 'Parts ETA: 5 business days. Escalating to management for potential expedited air freight.',
        timestamp: datePast(0, 2),
      },
    ],
  },
  {
    id: 'tkt-003',
    title: 'Tracker motor failure causing power loss - SUR-03',
    description:
      'Single-axis tracker Row 5 stuck at 15-degree angle. Motor drawing excessive current with grinding noise. Causing 25% power loss for affected string during peak hours.',
    inverterId: 'inv-028',
    siteId: 'site-005',
    component: 'tracker',
    priority: 'urgent',
    status: 'scheduled',
    assignee: assignees.raviKumar,
    dueDate: dateOffset(4),
    slaBreach: false,
    linkedCaseId: 'hc-003',
    createdAt: datePast(3, 0),
    updatedAt: datePast(0, 12),
    evidence: [
      {
        signal: 'tracker_motor_current',
        description:
          'Tracker motor drawing 40% higher current with intermittent stalling',
        value: 5.6,
        threshold: 4.0,
        unit: 'A',
        trend: 'increasing',
        correlation: 0.86,
        timestamp: datePast(1, 12),
      },
    ],
    comments: [
      {
        id: 'cmt-005',
        author: assignees.raviKumar,
        content: 'Inspection visit scheduled for day after tomorrow. Will bring replacement slew drive and motor.',
        timestamp: datePast(0, 12),
      },
    ],
  },

  // HIGH PRIORITY (7)
  {
    id: 'tkt-004',
    title: 'DC combiner box fuse failure - DAJ-03',
    description:
      'Combiner box CB-12 showing two blown fuses. String voltage imbalance detected. Schedule inspection to identify root cause and replace fuses.',
    inverterId: 'inv-009',
    siteId: 'site-002',
    component: 'dc_combiner',
    priority: 'high',
    status: 'triaged',
    assignee: assignees.mohammedAli,
    dueDate: dateOffset(7),
    slaBreach: false,
    linkedCaseId: 'hc-004',
    createdAt: datePast(4, 0),
    updatedAt: datePast(1, 0),
    evidence: [
      {
        signal: 'combiner_string_voltage',
        description:
          'String voltage imbalance detected across combiner box inputs',
        value: 12.5,
        threshold: 5.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.84,
        timestamp: datePast(2, 6),
      },
    ],
    comments: [
      {
        id: 'cmt-006',
        author: assignees.mohammedAli,
        content: 'Reviewed monitoring data. Recommend IV curve testing on affected strings before fuse replacement.',
        timestamp: datePast(1, 0),
      },
    ],
  },
  {
    id: 'tkt-005',
    title: 'MPPT tracking efficiency degradation - KWT-02',
    description:
      'MPPT channel 3 tracking efficiency dropped to 92% vs 98% baseline. DC link voltage showing increased ripple indicating potential capacitor degradation.',
    inverterId: 'inv-022',
    siteId: 'site-004',
    component: 'mppt',
    priority: 'high',
    status: 'new',
    assignee: null,
    dueDate: dateOffset(10),
    slaBreach: false,
    linkedCaseId: 'hc-005',
    createdAt: datePast(1, 0),
    updatedAt: datePast(0, 6),
    evidence: [
      {
        signal: 'mppt_efficiency',
        description:
          'MPPT tracking efficiency consistently 6% below baseline on channel 3',
        value: 92.0,
        threshold: 98.0,
        unit: '%',
        trend: 'decreasing',
        correlation: 0.86,
        timestamp: datePast(0, 4),
      },
    ],
    comments: [],
  },
  {
    id: 'tkt-006',
    title: 'Scheduled thermal imaging survey - INV-04',
    description:
      'Annual thermal imaging survey due per O&M schedule. Infrared inspection required for all modules, junction boxes, and combiner boxes to detect hotspots.',
    inverterId: 'inv-004',
    siteId: 'site-001',
    component: 'module',
    priority: 'high',
    status: 'scheduled',
    assignee: assignees.priyaPatel,
    dueDate: dateOffset(14),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(10, 0),
    updatedAt: datePast(2, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-007',
        author: assignees.priyaPatel,
        content: 'Thermal camera equipment reserved. Coordinating with drone team for aerial survey week of the 20th.',
        timestamp: datePast(2, 0),
      },
    ],
  },
  {
    id: 'tkt-007',
    title: 'String IV curve anomaly detected - RAK-01',
    description:
      'IV curve testing shows early degradation signature on String 8. Series resistance 15% higher than baseline indicating potential cell microcracks or connection issues.',
    inverterId: 'inv-015',
    siteId: 'site-003',
    component: 'string',
    priority: 'high',
    status: 'triaged',
    assignee: assignees.johnSmith,
    dueDate: dateOffset(21),
    slaBreach: false,
    linkedCaseId: 'hc-008',
    createdAt: datePast(2, 6),
    updatedAt: datePast(0, 18),
    evidence: [
      {
        signal: 'iv_curve_series_resistance',
        description: 'Series resistance 15% higher than baseline in IV curve analysis',
        value: 0.46,
        threshold: 0.40,
        unit: 'Ω',
        trend: 'increasing',
        correlation: 0.73,
        timestamp: datePast(2, 12),
      },
    ],
    comments: [
      {
        id: 'cmt-008',
        author: assignees.johnSmith,
        content: 'IV curve analysis confirms early degradation. Recommend EL imaging to identify affected modules within 30 days.',
        timestamp: datePast(0, 18),
      },
    ],
  },
  {
    id: 'tkt-008',
    title: 'Module hotspot replacement - DAJ-05',
    description:
      'Thermal imaging identified 3 modules with significant hotspots exceeding 20C differential. Bypass diode failure suspected. Module replacement required.',
    inverterId: 'inv-011',
    siteId: 'site-002',
    component: 'module',
    priority: 'high',
    status: 'in_progress',
    assignee: assignees.ahmadKhalil,
    dueDate: dateOffset(7),
    slaBreach: false,
    linkedCaseId: 'hc-007',
    createdAt: datePast(8, 0),
    updatedAt: datePast(0, 6),
    evidence: [
      {
        signal: 'module_thermal_delta',
        description: 'Module hotspot temperature 22C above surrounding cells',
        value: 22,
        threshold: 10,
        unit: '°C',
        trend: 'stable',
        correlation: 0.75,
        timestamp: datePast(5, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-009',
        author: assignees.ahmadKhalil,
        content: 'Module inspection completed. Confirmed bypass diode failure on 3 modules. Replacement modules staged on-site.',
        timestamp: datePast(0, 6),
      },
    ],
  },
  {
    id: 'tkt-009',
    title: 'Ground fault detection system calibration - KWT-04',
    description:
      'GFI system showing nuisance trips during morning dew conditions. Calibration required to maintain protection while reducing false alarms.',
    inverterId: 'inv-024',
    siteId: 'site-004',
    component: 'inverter',
    priority: 'high',
    status: 'in_progress',
    assignee: assignees.omarHassan,
    dueDate: dateOffset(5),
    slaBreach: false,
    linkedCaseId: 'hc-010',
    createdAt: datePast(6, 0),
    updatedAt: datePast(0, 8),
    evidence: [
      {
        signal: 'gfi_leakage_current',
        description: 'Ground fault leakage current elevated during morning hours',
        value: 85,
        threshold: 50,
        unit: 'mA',
        trend: 'increasing',
        correlation: 0.76,
        timestamp: datePast(4, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-010',
        author: assignees.omarHassan,
        content: 'GFI threshold adjustment in progress. Monitoring for nuisance trips over next 48 hours.',
        timestamp: datePast(0, 8),
      },
    ],
  },
  {
    id: 'tkt-010',
    title: 'Transformer oil analysis due - DAJ-02',
    description:
      'Pad-mount transformer oil analysis due per quarterly schedule. Dissolved gas analysis required to monitor insulation health.',
    inverterId: 'inv-008',
    siteId: 'site-002',
    component: 'transformer',
    priority: 'high',
    status: 'new',
    assignee: null,
    dueDate: dateOffset(14),
    slaBreach: false,
    linkedCaseId: 'hc-011',
    createdAt: datePast(3, 0),
    updatedAt: datePast(0, 12),
    evidence: [
      {
        signal: 'transformer_oil_temp',
        description: 'Transformer oil temperature slightly elevated under load',
        value: 72,
        threshold: 65,
        unit: '°C',
        trend: 'increasing',
        correlation: 0.74,
        timestamp: datePast(3, 6),
      },
    ],
    comments: [],
  },

  // MEDIUM PRIORITY (8)
  {
    id: 'tkt-011',
    title: 'Module cleaning - soiling removal - INV-02',
    description:
      'Soiling ratio trending at 8% power loss. Schedule robotic cleaning cycle for affected arrays.',
    inverterId: 'inv-002',
    siteId: 'site-001',
    component: 'module',
    priority: 'medium',
    status: 'scheduled',
    assignee: assignees.fatimaNasser,
    dueDate: dateOffset(21),
    slaBreach: false,
    linkedCaseId: 'hc-006',
    createdAt: datePast(5, 0),
    updatedAt: datePast(1, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-011',
        author: assignees.fatimaNasser,
        content: 'Scheduled for combined cleaning visit with INV-03 arrays. Robotic cleaner reserved.',
        timestamp: datePast(1, 0),
      },
    ],
  },
  {
    id: 'tkt-012',
    title: 'Transformer thermal monitoring - SUR-01',
    description:
      'Pad-mount transformer oil temperature slightly elevated under peak load. Schedule thermography inspection to verify cooling system operation.',
    inverterId: 'inv-026',
    siteId: 'site-005',
    component: 'transformer',
    priority: 'medium',
    status: 'triaged',
    assignee: assignees.raviKumar,
    dueDate: dateOffset(30),
    slaBreach: false,
    linkedCaseId: 'hc-009',
    createdAt: datePast(12, 0),
    updatedAt: datePast(5, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-012',
        author: assignees.raviKumar,
        content: 'Added to next thermal imaging survey schedule.',
        timestamp: datePast(5, 0),
      },
    ],
  },
  {
    id: 'tkt-013',
    title: 'Annual preventive maintenance - DAJ-01',
    description:
      'Scheduled annual preventive maintenance per O&M guidelines. Includes torque checks on all connections, combiner box inspection, and inverter filter cleaning.',
    inverterId: 'inv-007',
    siteId: 'site-002',
    component: 'inverter',
    priority: 'medium',
    status: 'scheduled',
    assignee: assignees.mohammedAli,
    dueDate: dateOffset(28),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(14, 0),
    updatedAt: datePast(3, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-013',
        author: assignees.mohammedAli,
        content: 'Coordinating with SMA service team for annual service visit.',
        timestamp: datePast(3, 0),
      },
    ],
  },
  {
    id: 'tkt-014',
    title: 'Post-maintenance string commissioning - RAK-04',
    description:
      'Post-maintenance inspection required after module replacement. Verify string Voc/Isc and confirm proper polarity.',
    inverterId: 'inv-018',
    siteId: 'site-003',
    component: 'string',
    priority: 'medium',
    status: 'in_progress',
    assignee: assignees.priyaPatel,
    dueDate: dateOffset(1),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(7, 0),
    updatedAt: datePast(0, 3),
    evidence: [],
    comments: [
      {
        id: 'cmt-014',
        author: assignees.priyaPatel,
        content: 'Module replacement completed. Conducting final electrical testing before returning string to service.',
        timestamp: datePast(0, 3),
      },
    ],
  },
  {
    id: 'tkt-015',
    title: 'Inverter cooling system cleaning - KWT-01',
    description:
      'Scheduled cleaning of inverter cabinet cooling system. Dust accumulation in desert environment requires quarterly filter replacement and heat sink cleaning.',
    inverterId: 'inv-021',
    siteId: 'site-004',
    component: 'inverter',
    priority: 'medium',
    status: 'new',
    assignee: null,
    dueDate: dateOffset(14),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(2, 0),
    updatedAt: datePast(0, 12),
    evidence: [],
    comments: [],
  },
  {
    id: 'tkt-016',
    title: 'MPPT calibration verification - SUR-02',
    description:
      'Routine MPPT algorithm verification. Check tracking accuracy and response time to irradiance changes.',
    inverterId: 'inv-027',
    siteId: 'site-005',
    component: 'mppt',
    priority: 'medium',
    status: 'resolved',
    assignee: assignees.johnSmith,
    dueDate: datePast(2),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(14, 0),
    updatedAt: datePast(2, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-015',
        author: assignees.johnSmith,
        content: 'MPPT verification completed. All channels tracking within 0.5% of theoretical maximum.',
        timestamp: datePast(2, 0),
      },
    ],
  },
  {
    id: 'tkt-017',
    title: 'Tracker motor lubrication - INV-03',
    description:
      'Scheduled tracker slew drive lubrication per maintenance interval. Include limit switch inspection and motor current baseline.',
    inverterId: 'inv-003',
    siteId: 'site-001',
    component: 'tracker',
    priority: 'medium',
    status: 'in_progress',
    assignee: assignees.ahmadKhalil,
    dueDate: dateOffset(3),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(5, 0),
    updatedAt: datePast(0, 6),
    evidence: [],
    comments: [
      {
        id: 'cmt-016',
        author: assignees.ahmadKhalil,
        content: 'On-site today. Tracker row 1-5 lubrication 50% complete.',
        timestamp: datePast(0, 6),
      },
    ],
  },
  {
    id: 'tkt-018',
    title: 'String IV curve testing - DAJ-04',
    description:
      'Annual string IV curve testing per O&M schedule. Verify string performance against baseline and identify degraded modules.',
    inverterId: 'inv-010',
    siteId: 'site-002',
    component: 'string',
    priority: 'medium',
    status: 'closed',
    assignee: assignees.mohammedAli,
    dueDate: datePast(5),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(21, 0),
    updatedAt: datePast(5, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-017',
        author: assignees.mohammedAli,
        content: 'IV curve testing completed. All strings performing within 2% of expected output.',
        timestamp: datePast(5, 0),
      },
    ],
  },

  // LOW PRIORITY (2)
  {
    id: 'tkt-019',
    title: 'Module degradation monitoring review - DAJ-07',
    description:
      'Review long-term module degradation data trending. Annual degradation rate slightly higher than warranted 0.5% but within acceptable limits.',
    inverterId: 'inv-013',
    siteId: 'site-002',
    component: 'module',
    priority: 'low',
    status: 'waiting_parts',
    assignee: assignees.fatimaNasser,
    dueDate: dateOffset(60),
    slaBreach: false,
    linkedCaseId: 'hc-012',
    createdAt: datePast(10, 0),
    updatedAt: datePast(4, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-018',
        author: assignees.fatimaNasser,
        content: 'Requested additional reference modules from manufacturer for enhanced degradation comparison. Awaiting delivery.',
        timestamp: datePast(4, 0),
      },
    ],
  },
  {
    id: 'tkt-020',
    title: 'Inverter air filter replacement - SUR-04',
    description:
      'Scheduled inverter cabinet air filter replacement. Filter differential pressure trending up per normal dust accumulation pattern.',
    inverterId: 'inv-029',
    siteId: 'site-005',
    component: 'inverter',
    priority: 'low',
    status: 'closed',
    assignee: assignees.raviKumar,
    dueDate: datePast(3),
    slaBreach: false,
    linkedCaseId: 'hc-014',
    createdAt: datePast(12, 0),
    updatedAt: datePast(3, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-019',
        author: assignees.raviKumar,
        content: 'Air filters replaced. Cabinet interior cleaned. Thermal baseline recorded.',
        timestamp: datePast(3, 0),
      },
    ],
  },
];

/**
 * Get ticket by ID
 */
export const getTicketById = (id: string): Ticket | undefined =>
  mockTickets.find((t) => t.id === id);

/**
 * Get tickets by site ID
 */
export const getTicketsBySiteId = (siteId: string): Ticket[] =>
  mockTickets.filter((t) => t.siteId === siteId);

/**
 * Get tickets by inverter ID
 */
export const getTicketsByInverterId = (inverterId: string): Ticket[] =>
  mockTickets.filter((t) => t.inverterId === inverterId);

/**
 * Get tickets by status
 */
export const getTicketsByStatus = (status: TicketStatus): Ticket[] =>
  mockTickets.filter((t) => t.status === status);

/**
 * Get tickets by priority
 */
export const getTicketsByPriority = (priority: Priority): Ticket[] =>
  mockTickets.filter((t) => t.priority === priority);

/**
 * Get tickets by assignee
 */
export const getTicketsByAssignee = (assignee: string): Ticket[] =>
  mockTickets.filter((t) => t.assignee === assignee);

/**
 * Get open tickets (not resolved or closed)
 */
export const getOpenTickets = (): Ticket[] =>
  mockTickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed');

/**
 * Get tickets with SLA breach
 */
export const getSlaBreachedTickets = (): Ticket[] =>
  mockTickets.filter((t) => t.slaBreach);

/**
 * Get tickets linked to health cases
 */
export const getTicketsLinkedToCases = (): Ticket[] =>
  mockTickets.filter((t) => t.linkedCaseId !== null);

/**
 * Get ticket summary for a site
 */
export const getTicketSummaryBySite = (siteId: string): TicketSummary => {
  const siteTickets = getTicketsBySiteId(siteId);
  const openTickets = siteTickets.filter(
    (t) => t.status !== 'resolved' && t.status !== 'closed'
  );

  // Calculate average resolution time for closed tickets
  const closedTickets = siteTickets.filter((t) => t.status === 'closed');
  let avgResolutionHours = 0;
  if (closedTickets.length > 0) {
    const totalHours = closedTickets.reduce((sum, t) => {
      const created = new Date(t.createdAt).getTime();
      const updated = new Date(t.updatedAt).getTime();
      return sum + (updated - created) / (1000 * 60 * 60);
    }, 0);
    avgResolutionHours = totalHours / closedTickets.length;
  }

  return {
    siteId,
    totalOpen: openTickets.length,
    urgentCount: openTickets.filter((t) => t.priority === 'urgent').length,
    highCount: openTickets.filter((t) => t.priority === 'high').length,
    slaBreachCount: openTickets.filter((t) => t.slaBreach).length,
    waitingPartsCount: openTickets.filter((t) => t.status === 'waiting_parts').length,
    avgResolutionHours: Math.round(avgResolutionHours),
  };
};

/**
 * Get all unique assignees
 */
export const getAllAssignees = (): string[] =>
  [...new Set(mockTickets.map((t) => t.assignee).filter((a): a is string => a !== null))];
