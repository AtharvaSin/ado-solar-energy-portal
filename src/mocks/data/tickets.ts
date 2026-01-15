/**
 * Mock Tickets Data
 *
 * Contains maintenance tickets for solar PV components.
 * Aligned with industry O&M benchmarks and realistic UAE solar operations.
 *
 * Status distribution: New 15%, Triaged 15%, Scheduled 20%, In Progress 25%, Waiting Parts 10%, Resolved/Closed 15%
 * Priority distribution: Urgent 15%, High 35%, Medium 40%, Low 10%
 *
 * Inverter ID mapping by site:
 * - site-001 (Noor Abu Dhabi): inv-001 to inv-055
 * - site-002 (Al Dhafra): inv-056 to inv-132
 * - site-003 (MBR Phase 3): inv-133 to inv-180
 * - site-004 (Hatta Mountain): inv-181 to inv-205
 * - site-005 (Masdar City): inv-206 to inv-239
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
 * Maintenance personnel - realistic UAE O&M team structure
 * Mix of local and expatriate technical staff typical of UAE solar industry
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
  carlosRodriguez: 'Carlos Rodriguez',
  liWei: 'Li Wei',
};

/**
 * Industry SLA benchmarks for solar O&M (source: IEC 62446, SunSpec Alliance)
 * Response times vary by priority and issue severity
 */
export const slaBenchmarks = {
  urgent: {
    responseHours: 4,
    resolutionHours: 24,
    description: 'Safety-critical or major production loss (>25% capacity)',
  },
  high: {
    responseHours: 24,
    resolutionHours: 72,
    description: 'Significant production impact (10-25% capacity) or trending failure',
  },
  medium: {
    responseHours: 72,
    resolutionHours: 168, // 7 days
    description: 'Minor production impact (<10%) or preventive maintenance',
  },
  low: {
    responseHours: 168, // 7 days
    resolutionHours: 720, // 30 days
    description: 'Informational, optimization, or long-term monitoring',
  },
};

/**
 * Ticket category benchmarks for solar O&M
 * Based on NREL O&M Best Practices Guide and industry averages
 */
export const ticketCategoryBenchmarks = {
  corrective: {
    percentOfTotal: 35, // 35% corrective maintenance
    avgResolutionHours: 48,
    costPerKw: 8.5, // $/kW annual
  },
  preventive: {
    percentOfTotal: 45, // 45% scheduled preventive
    avgResolutionHours: 24,
    costPerKw: 5.2,
  },
  conditionBased: {
    percentOfTotal: 15, // 15% condition-based
    avgResolutionHours: 36,
    costPerKw: 3.8,
  },
  emergency: {
    percentOfTotal: 5, // 5% emergency
    avgResolutionHours: 8,
    costPerKw: 2.5,
  },
};

/**
 * Mock tickets - 24 total for better coverage
 * Distributed across all 5 UAE solar sites with correct inverter IDs
 *
 * Status distribution:
 * - New: 4 (16.7%)
 * - Triaged: 3 (12.5%)
 * - Scheduled: 5 (20.8%)
 * - In Progress: 6 (25%)
 * - Waiting Parts: 2 (8.3%)
 * - Resolved: 2 (8.3%)
 * - Closed: 2 (8.3%)
 *
 * Priority distribution:
 * - Urgent: 4 (16.7%)
 * - High: 8 (33.3%)
 * - Medium: 10 (41.7%)
 * - Low: 2 (8.3%)
 */
export const mockTickets: Ticket[] = [
  // ============================================
  // URGENT PRIORITY (4) - Safety/Major Production
  // ============================================
  {
    id: 'tkt-001',
    title: 'Critical inverter IGBT thermal stress - INV-012',
    description:
      'IGBT module temperature trending 15-20°C above baseline with periodic thermal cycling. Gate driver voltage showing abnormal fluctuations. Junction temperature exceeded 125°C during peak hours. Immediate inspection and potential IGBT replacement required per SMA service bulletin SB-2024-003.',
    inverterId: 'inv-012',
    siteId: 'site-001',
    component: 'inverter',
    priority: 'urgent',
    status: 'in_progress',
    assignee: assignees.ahmadKhalil,
    dueDate: dateOffset(1),
    slaBreach: false,
    linkedCaseId: 'hc-001',
    createdAt: datePast(2, 12),
    updatedAt: datePast(0, 4),
    evidence: [
      {
        signal: 'igbt_junction_temp',
        description:
          'IGBT junction temperature trending 15-20°C above baseline with periodic thermal cycling',
        value: 128,
        threshold: 125,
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
      {
        signal: 'dc_bus_voltage_ripple',
        description: 'DC bus voltage ripple increased 40% indicating capacitor stress',
        value: 2.8,
        threshold: 2.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.78,
        timestamp: datePast(1, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-001',
        author: assignees.ahmadKhalil,
        content: 'On-site inspection completed. IGBT module A3 showing discoloration at bond wires. SMA tech support recommends immediate replacement. Parts ordered via express freight.',
        timestamp: datePast(0, 8),
      },
      {
        id: 'cmt-002',
        author: assignees.fatimaNasser,
        content: 'Spare IGBT module (Part# 6SN1123-1AA00-0LA1) confirmed available in Dubai warehouse. Expedited shipping arranged, ETA 18 hours.',
        timestamp: datePast(0, 4),
      },
    ],
  },
  {
    id: 'tkt-002',
    title: 'String arc fault detection - DC combiner CB-05',
    description:
      'Arc fault signature detected on String 12 of Combiner Box CB-05. DC current showing intermittent spikes with characteristic 5-100kHz arc waveform per UL 1699B detection algorithm. String isolated via AFCI to prevent fire hazard. Immediate MC4 connector inspection required.',
    inverterId: 'inv-145',
    siteId: 'site-003',
    component: 'string',
    priority: 'urgent',
    status: 'waiting_parts',
    assignee: assignees.sarahJohnson,
    dueDate: dateOffset(2),
    slaBreach: false,
    linkedCaseId: 'hc-002',
    createdAt: datePast(1, 18),
    updatedAt: datePast(0, 2),
    evidence: [
      {
        signal: 'arc_fault_current',
        description:
          'Arc fault signature detected with characteristic high-frequency current oscillations (12kHz primary)',
        value: 2.8,
        threshold: 1.5,
        unit: 'A',
        trend: 'stable',
        correlation: 0.94,
        timestamp: datePast(0, 8),
      },
      {
        signal: 'string_voltage_variance',
        description: 'String voltage showing 8% variance during arc events',
        value: 8.2,
        threshold: 3.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.88,
        timestamp: datePast(0, 6),
      },
    ],
    comments: [
      {
        id: 'cmt-003',
        author: assignees.sarahJohnson,
        content: 'Initial inspection completed. Confirmed damaged MC4 connector on module 8 with visible carbonization. Evidence of series arc due to loose connection. Replacement Staubli MC4-EVO2 connectors ordered.',
        timestamp: datePast(0, 6),
      },
      {
        id: 'cmt-004',
        author: assignees.omarHassan,
        content: 'Parts ETA: 3 business days from Switzerland. Escalating to management for potential air freight upgrade given fire risk classification.',
        timestamp: datePast(0, 2),
      },
    ],
  },
  {
    id: 'tkt-003',
    title: 'Tracker motor failure - Row 23 stuck',
    description:
      'Single-axis tracker Row 23 stuck at 15-degree east angle. NEXTracker motor drawing 340% rated current with grinding noise indicating gearbox bearing failure. Causing 28% power loss for 52 modules during peak hours. Production loss: ~185 kWh/day.',
    inverterId: 'inv-218',
    siteId: 'site-005',
    component: 'tracker',
    priority: 'urgent',
    status: 'scheduled',
    assignee: assignees.raviKumar,
    dueDate: dateOffset(1, 12),
    slaBreach: false,
    linkedCaseId: 'hc-003',
    createdAt: datePast(3, 0),
    updatedAt: datePast(0, 12),
    evidence: [
      {
        signal: 'tracker_motor_current',
        description:
          'Tracker motor drawing 340% rated current with intermittent stalling',
        value: 17.0,
        threshold: 5.0,
        unit: 'A',
        trend: 'stable',
        correlation: 0.96,
        timestamp: datePast(1, 12),
      },
      {
        signal: 'tracker_position_error',
        description: 'Tracker position 43 degrees off target (stuck at 15° vs target 58°)',
        value: 43,
        threshold: 2.0,
        unit: '°',
        trend: 'stable',
        correlation: 0.99,
        timestamp: datePast(0, 4),
      },
    ],
    comments: [
      {
        id: 'cmt-005',
        author: assignees.raviKumar,
        content: 'Maintenance visit scheduled for tomorrow 06:00. Bringing replacement Cone Drive slew drive unit and motor assembly. Crane on standby.',
        timestamp: datePast(0, 12),
      },
    ],
  },
  {
    id: 'tkt-004',
    title: 'Ground fault isolation failure - INV-072',
    description:
      'Ground fault detected on DC side with isolation resistance dropped to 15 kΩ (threshold 1 MΩ). Inverter tripped on ISO fault. Unable to clear after standard reset procedure. Suspect module frame ground bond failure or cable insulation damage.',
    inverterId: 'inv-072',
    siteId: 'site-002',
    component: 'inverter',
    priority: 'urgent',
    status: 'in_progress',
    assignee: assignees.mohammedAli,
    dueDate: dateOffset(1),
    slaBreach: true,
    linkedCaseId: 'hc-004',
    createdAt: datePast(3, 6),
    updatedAt: datePast(0, 3),
    evidence: [
      {
        signal: 'isolation_resistance',
        description: 'DC isolation resistance critically low, indicates ground fault',
        value: 15,
        threshold: 1000,
        unit: 'kΩ',
        trend: 'decreasing',
        correlation: 0.98,
        timestamp: datePast(0, 6),
      },
      {
        signal: 'gfi_leakage_current',
        description: 'Ground fault current elevated beyond safety threshold',
        value: 450,
        threshold: 300,
        unit: 'mA',
        trend: 'stable',
        correlation: 0.92,
        timestamp: datePast(0, 4),
      },
    ],
    comments: [
      {
        id: 'cmt-006',
        author: assignees.mohammedAli,
        content: 'Megger testing in progress. Identified fault between strings 8-12 on combiner CB-14. Systematically isolating to pinpoint affected module.',
        timestamp: datePast(0, 3),
      },
      {
        id: 'cmt-007',
        author: assignees.ahmadKhalil,
        content: 'SLA breach flag raised. Production loss 1.2 MWh yesterday. Expediting resolution.',
        timestamp: datePast(0, 6),
      },
    ],
  },

  // ============================================
  // HIGH PRIORITY (8) - Significant Impact
  // ============================================
  {
    id: 'tkt-005',
    title: 'DC combiner box fuse failure - CB-18',
    description:
      'Combiner box CB-18 showing two blown 15A fuses on strings 3 and 7. String voltage imbalance 18% detected. IV curve analysis suggests potential PID on affected modules. Root cause investigation required.',
    inverterId: 'inv-089',
    siteId: 'site-002',
    component: 'dc_combiner',
    priority: 'high',
    status: 'triaged',
    assignee: assignees.mohammedAli,
    dueDate: dateOffset(3),
    slaBreach: false,
    linkedCaseId: 'hc-005',
    createdAt: datePast(4, 0),
    updatedAt: datePast(1, 0),
    evidence: [
      {
        signal: 'combiner_string_voltage',
        description:
          'String voltage imbalance detected across combiner box inputs',
        value: 18.5,
        threshold: 5.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.84,
        timestamp: datePast(2, 6),
      },
    ],
    comments: [
      {
        id: 'cmt-008',
        author: assignees.mohammedAli,
        content: 'Reviewed monitoring data. String 3 Vmp 15% below baseline - classic PID signature. Recommend IV curve testing and EL imaging before fuse replacement to document extent of degradation.',
        timestamp: datePast(1, 0),
      },
    ],
  },
  {
    id: 'tkt-006',
    title: 'MPPT tracking efficiency degradation - INV-188',
    description:
      'MPPT channel 3 tracking efficiency dropped to 91.2% vs 98.5% baseline. DC link voltage showing increased ripple (3.2% vs 1.8% normal) indicating potential DC bus capacitor degradation. Schedule inverter inspection.',
    inverterId: 'inv-188',
    siteId: 'site-004',
    component: 'mppt',
    priority: 'high',
    status: 'new',
    assignee: null,
    dueDate: dateOffset(5),
    slaBreach: false,
    linkedCaseId: 'hc-006',
    createdAt: datePast(1, 0),
    updatedAt: datePast(0, 6),
    evidence: [
      {
        signal: 'mppt_efficiency',
        description:
          'MPPT tracking efficiency consistently 7.3% below baseline on channel 3',
        value: 91.2,
        threshold: 98.5,
        unit: '%',
        trend: 'decreasing',
        correlation: 0.86,
        timestamp: datePast(0, 4),
      },
      {
        signal: 'dc_link_ripple',
        description: 'DC link voltage ripple increased indicating capacitor aging',
        value: 3.2,
        threshold: 2.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.79,
        timestamp: datePast(0, 3),
      },
    ],
    comments: [],
  },
  {
    id: 'tkt-007',
    title: 'Scheduled thermal imaging survey - Block A',
    description:
      'Annual thermal imaging survey due per IEC 62446-3 guidelines. Infrared inspection required for all 2,200 modules in Block A, including junction boxes and combiner boxes. UAV-based thermography approved.',
    inverterId: 'inv-025',
    siteId: 'site-001',
    component: 'module',
    priority: 'high',
    status: 'scheduled',
    assignee: assignees.priyaPatel,
    dueDate: dateOffset(10),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(10, 0),
    updatedAt: datePast(2, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-009',
        author: assignees.priyaPatel,
        content: 'FLIR Vue Pro R 640 thermal camera calibrated. DJI M300 drone reserved for aerial survey. Flight plan approved by GCAA. Scheduled for clear weather window next week.',
        timestamp: datePast(2, 0),
      },
    ],
  },
  {
    id: 'tkt-008',
    title: 'String IV curve anomaly - Block C String 42',
    description:
      'IV curve testing shows early degradation signature on String 42. Series resistance 22% higher than baseline (Rs = 0.52Ω vs 0.43Ω expected). Fill factor dropped to 71.2% from 76.8% at commissioning. Suspect cell microcracks or solder joint degradation.',
    inverterId: 'inv-158',
    siteId: 'site-003',
    component: 'string',
    priority: 'high',
    status: 'triaged',
    assignee: assignees.johnSmith,
    dueDate: dateOffset(14),
    slaBreach: false,
    linkedCaseId: 'hc-007',
    createdAt: datePast(2, 6),
    updatedAt: datePast(0, 18),
    evidence: [
      {
        signal: 'iv_curve_series_resistance',
        description: 'Series resistance 22% higher than baseline in IV curve analysis',
        value: 0.52,
        threshold: 0.43,
        unit: 'Ω',
        trend: 'increasing',
        correlation: 0.73,
        timestamp: datePast(2, 12),
      },
      {
        signal: 'fill_factor',
        description: 'Fill factor degraded from 76.8% to 71.2%',
        value: 71.2,
        threshold: 75.0,
        unit: '%',
        trend: 'decreasing',
        correlation: 0.81,
        timestamp: datePast(2, 12),
      },
    ],
    comments: [
      {
        id: 'cmt-010',
        author: assignees.johnSmith,
        content: 'IV curve analysis confirms degradation. Pattern consistent with thermal cycling stress. Recommend EL imaging within 30 days to identify specific affected cells before further propagation.',
        timestamp: datePast(0, 18),
      },
    ],
  },
  {
    id: 'tkt-009',
    title: 'Module hotspot replacement - CB-22 strings',
    description:
      'Thermal imaging identified 5 modules with significant hotspots exceeding 25°C differential in CB-22 zone. Bypass diode failure confirmed via I-V curve knee. Module replacement required to prevent string power loss and fire risk.',
    inverterId: 'inv-095',
    siteId: 'site-002',
    component: 'module',
    priority: 'high',
    status: 'in_progress',
    assignee: assignees.ahmadKhalil,
    dueDate: dateOffset(5),
    slaBreach: false,
    linkedCaseId: 'hc-008',
    createdAt: datePast(8, 0),
    updatedAt: datePast(0, 6),
    evidence: [
      {
        signal: 'module_thermal_delta',
        description: 'Module hotspot temperature 27°C above surrounding cells (max ΔT)',
        value: 27,
        threshold: 10,
        unit: '°C',
        trend: 'stable',
        correlation: 0.91,
        timestamp: datePast(5, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-011',
        author: assignees.ahmadKhalil,
        content: 'Module inspection completed. Confirmed bypass diode short-circuit failure on 5 modules (serial numbers logged). JA Solar warranty claim submitted. Replacement LONGi modules staged on-site.',
        timestamp: datePast(0, 6),
      },
    ],
  },
  {
    id: 'tkt-010',
    title: 'GFI calibration - morning dew trips',
    description:
      'GFI system showing nuisance trips during morning dew conditions (6:00-7:30 AM). Leakage current spikes to 120mA during dew point transition. Calibration required to maintain protection while reducing false alarms per IEC 62109-2.',
    inverterId: 'inv-192',
    siteId: 'site-004',
    component: 'inverter',
    priority: 'high',
    status: 'in_progress',
    assignee: assignees.omarHassan,
    dueDate: dateOffset(3),
    slaBreach: false,
    linkedCaseId: 'hc-009',
    createdAt: datePast(6, 0),
    updatedAt: datePast(0, 8),
    evidence: [
      {
        signal: 'gfi_leakage_current',
        description: 'Ground fault leakage current elevated during morning dew hours',
        value: 120,
        threshold: 100,
        unit: 'mA',
        trend: 'stable',
        correlation: 0.89,
        timestamp: datePast(4, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-012',
        author: assignees.omarHassan,
        content: 'GFI threshold adjustment from 100mA to 150mA with 500ms trip delay per Huawei recommendation. Monitoring over 72 hours to validate nuisance trip elimination while maintaining safety compliance.',
        timestamp: datePast(0, 8),
      },
    ],
  },
  {
    id: 'tkt-011',
    title: 'Transformer DGA analysis urgent - XFMR-03',
    description:
      'Pad-mount transformer XFMR-03 dissolved gas analysis shows elevated acetylene (C2H2 = 45 ppm, threshold 35 ppm). Indicates possible internal arcing. Schedule immediate follow-up sampling and thermography.',
    inverterId: 'inv-108',
    siteId: 'site-002',
    component: 'transformer',
    priority: 'high',
    status: 'new',
    assignee: null,
    dueDate: dateOffset(7),
    slaBreach: false,
    linkedCaseId: 'hc-010',
    createdAt: datePast(3, 0),
    updatedAt: datePast(0, 12),
    evidence: [
      {
        signal: 'transformer_dga_c2h2',
        description: 'Dissolved acetylene elevated - possible internal arcing signature',
        value: 45,
        threshold: 35,
        unit: 'ppm',
        trend: 'increasing',
        correlation: 0.82,
        timestamp: datePast(3, 0),
      },
      {
        signal: 'transformer_oil_temp',
        description: 'Transformer oil temperature slightly elevated under load',
        value: 74,
        threshold: 65,
        unit: '°C',
        trend: 'stable',
        correlation: 0.68,
        timestamp: datePast(3, 6),
      },
    ],
    comments: [],
  },
  {
    id: 'tkt-012',
    title: 'Inverter communication failure - INV-042',
    description:
      'Modbus RTU communication lost with INV-042 for 6+ hours. SCADA showing stale data. Inverter operating but not reporting. Suspect RS485 transceiver or termination resistor issue.',
    inverterId: 'inv-042',
    siteId: 'site-001',
    component: 'inverter',
    priority: 'high',
    status: 'new',
    assignee: null,
    dueDate: dateOffset(2),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(0, 8),
    updatedAt: datePast(0, 2),
    evidence: [
      {
        signal: 'modbus_communication',
        description: 'Modbus RTU communication timeout - no response from inverter',
        value: 0,
        threshold: 1,
        unit: 'status',
        trend: 'stable',
        correlation: 1.0,
        timestamp: datePast(0, 6),
      },
    ],
    comments: [],
  },

  // ============================================
  // MEDIUM PRIORITY (10) - Minor Impact/Preventive
  // ============================================
  {
    id: 'tkt-013',
    title: 'Module cleaning - soiling removal Block B',
    description:
      'Soiling ratio trending at 7.2% power loss per soiling sensor. Dust accumulation from recent sandstorm. Schedule robotic cleaning cycle for Block B arrays (~4,500 modules).',
    inverterId: 'inv-018',
    siteId: 'site-001',
    component: 'module',
    priority: 'medium',
    status: 'scheduled',
    assignee: assignees.fatimaNasser,
    dueDate: dateOffset(14),
    slaBreach: false,
    linkedCaseId: 'hc-011',
    createdAt: datePast(5, 0),
    updatedAt: datePast(1, 0),
    evidence: [
      {
        signal: 'soiling_ratio',
        description: 'Soiling loss measured by reference cell comparison',
        value: 7.2,
        threshold: 5.0,
        unit: '%',
        trend: 'increasing',
        correlation: 0.95,
        timestamp: datePast(2, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-013',
        author: assignees.fatimaNasser,
        content: 'Ecoppia E4 robotic cleaners scheduled for Block B. Night cleaning cycle (11 PM - 4 AM) to avoid thermal shock. ETA completion: 3 nights.',
        timestamp: datePast(1, 0),
      },
    ],
  },
  {
    id: 'tkt-014',
    title: 'Transformer thermal monitoring - XFMR-05',
    description:
      'Pad-mount transformer XFMR-05 oil temperature slightly elevated under peak load (72°C vs 65°C normal). Schedule thermography inspection to verify cooling system operation and check for hot spots.',
    inverterId: 'inv-225',
    siteId: 'site-005',
    component: 'transformer',
    priority: 'medium',
    status: 'triaged',
    assignee: assignees.raviKumar,
    dueDate: dateOffset(21),
    slaBreach: false,
    linkedCaseId: 'hc-012',
    createdAt: datePast(12, 0),
    updatedAt: datePast(5, 0),
    evidence: [
      {
        signal: 'transformer_oil_temp',
        description: 'Oil temperature 10% above seasonal baseline',
        value: 72,
        threshold: 65,
        unit: '°C',
        trend: 'stable',
        correlation: 0.71,
        timestamp: datePast(8, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-014',
        author: assignees.raviKumar,
        content: 'Added to next thermal imaging survey schedule. Cooling fans visually operational. Will verify fan motor current during inspection.',
        timestamp: datePast(5, 0),
      },
    ],
  },
  {
    id: 'tkt-015',
    title: 'Annual preventive maintenance - INV-065',
    description:
      'Scheduled annual preventive maintenance per SMA O&M guidelines. Includes torque checks on all DC/AC connections, combiner box inspection, inverter filter cleaning, and firmware update to v3.2.1.',
    inverterId: 'inv-065',
    siteId: 'site-002',
    component: 'inverter',
    priority: 'medium',
    status: 'scheduled',
    assignee: assignees.mohammedAli,
    dueDate: dateOffset(21),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(14, 0),
    updatedAt: datePast(3, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-015',
        author: assignees.mohammedAli,
        content: 'Coordinating with SMA service team for annual service visit. Firmware v3.2.1 staged for deployment. Visit scheduled for low-production window.',
        timestamp: datePast(3, 0),
      },
    ],
  },
  {
    id: 'tkt-016',
    title: 'Post-replacement string commissioning',
    description:
      'Post-maintenance inspection required after module replacement on String 28. Verify string Voc/Isc match nameplate, confirm proper polarity, and update asset register with new serial numbers.',
    inverterId: 'inv-167',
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
        id: 'cmt-016',
        author: assignees.priyaPatel,
        content: 'Module replacement completed. Conducting Voc/Isc measurements. Voc = 743V (expected 746V) - within tolerance. Polarity verified. Updating CMMS with new module serial numbers.',
        timestamp: datePast(0, 3),
      },
    ],
  },
  {
    id: 'tkt-017',
    title: 'Inverter cooling system cleaning - INV-183',
    description:
      'Scheduled cleaning of inverter cabinet cooling system. Dust accumulation in desert environment requires quarterly filter replacement and heat sink cleaning per Sungrow maintenance schedule.',
    inverterId: 'inv-183',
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
    id: 'tkt-018',
    title: 'MPPT calibration verification - INV-232',
    description:
      'Routine MPPT algorithm verification per quarterly schedule. Check tracking accuracy and response time to irradiance changes. Compare performance across all MPPT channels.',
    inverterId: 'inv-232',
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
        id: 'cmt-017',
        author: assignees.johnSmith,
        content: 'MPPT verification completed. All 12 channels tracking within 0.3% of theoretical maximum. Response time to cloud transients <200ms. Performance excellent.',
        timestamp: datePast(2, 0),
      },
    ],
  },
  {
    id: 'tkt-019',
    title: 'Tracker motor lubrication - Rows 1-15',
    description:
      'Scheduled tracker slew drive lubrication per 6-month maintenance interval. Include limit switch inspection, motor current baseline measurement, and backlash verification.',
    inverterId: 'inv-035',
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
        id: 'cmt-018',
        author: assignees.ahmadKhalil,
        content: 'On-site today. Tracker rows 1-8 lubrication complete. Motor current baselines recorded. Row 6 showing 15% higher current than baseline - flagged for monitoring.',
        timestamp: datePast(0, 6),
      },
    ],
  },
  {
    id: 'tkt-020',
    title: 'String IV curve testing - Annual',
    description:
      'Annual string IV curve testing per IEC 61829 guidelines. Verify string performance against commissioning baseline and identify degraded modules for warranty claims.',
    inverterId: 'inv-118',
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
        id: 'cmt-019',
        author: assignees.mohammedAli,
        content: 'IV curve testing completed for 48 strings. Average Pmax degradation 0.42%/year - within LONGi warranty parameters. Two strings flagged for follow-up (>1% annual degradation).',
        timestamp: datePast(5, 0),
      },
    ],
  },
  {
    id: 'tkt-021',
    title: 'Vegetation management - perimeter fence',
    description:
      'Quarterly vegetation clearance around perimeter fence and equipment pads. Desert vegetation growth after recent rainfall requires trimming to maintain fire safety clearance.',
    inverterId: 'inv-142',
    siteId: 'site-003',
    component: 'module',
    priority: 'medium',
    status: 'scheduled',
    assignee: assignees.carlosRodriguez,
    dueDate: dateOffset(28),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(8, 0),
    updatedAt: datePast(4, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-020',
        author: assignees.carlosRodriguez,
        content: 'Grounds maintenance contractor scheduled for next month. Will coordinate with security for site access.',
        timestamp: datePast(4, 0),
      },
    ],
  },
  {
    id: 'tkt-022',
    title: 'Weather station calibration - WS-001',
    description:
      'Annual calibration of meteorological station sensors per ISO 9060 requirements. Includes pyranometer, ambient temp, module temp, wind speed/direction, and humidity sensors.',
    inverterId: 'inv-001',
    siteId: 'site-001',
    component: 'module',
    priority: 'medium',
    status: 'scheduled',
    assignee: assignees.liWei,
    dueDate: dateOffset(35),
    slaBreach: false,
    linkedCaseId: null,
    createdAt: datePast(5, 0),
    updatedAt: datePast(1, 0),
    evidence: [],
    comments: [
      {
        id: 'cmt-021',
        author: assignees.liWei,
        content: 'Kipp & Zonen calibration service confirmed for next month. Reference pyranometer rental arranged. Will coordinate for pre-dawn calibration window.',
        timestamp: datePast(1, 0),
      },
    ],
  },

  // ============================================
  // LOW PRIORITY (2) - Long-term/Optimization
  // ============================================
  {
    id: 'tkt-023',
    title: 'Module degradation trending review',
    description:
      'Review long-term module degradation data trending across fleet. Annual degradation rate averaging 0.52% - slightly higher than warranted 0.5% but within measurement uncertainty. Document for warranty baseline.',
    inverterId: 'inv-125',
    siteId: 'site-002',
    component: 'module',
    priority: 'low',
    status: 'waiting_parts',
    assignee: assignees.fatimaNasser,
    dueDate: dateOffset(60),
    slaBreach: false,
    linkedCaseId: 'hc-013',
    createdAt: datePast(10, 0),
    updatedAt: datePast(4, 0),
    evidence: [
      {
        signal: 'annual_degradation_rate',
        description: 'Fleet-wide annual degradation rate from PR trending',
        value: 0.52,
        threshold: 0.50,
        unit: '%/yr',
        trend: 'stable',
        correlation: 0.88,
        timestamp: datePast(10, 0),
      },
    ],
    comments: [
      {
        id: 'cmt-022',
        author: assignees.fatimaNasser,
        content: 'Requested additional reference modules from JinkoSolar for enhanced degradation comparison study. Awaiting delivery from Jebel Ali warehouse.',
        timestamp: datePast(4, 0),
      },
    ],
  },
  {
    id: 'tkt-024',
    title: 'Inverter air filter replacement - INV-238',
    description:
      'Scheduled inverter cabinet air filter replacement. Filter differential pressure trending up per normal dust accumulation pattern. Include cabinet interior inspection and thermal baseline.',
    inverterId: 'inv-238',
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
        id: 'cmt-023',
        author: assignees.raviKumar,
        content: 'Air filters replaced (Sungrow part# AF-SG250HX). Cabinet interior cleaned with compressed air. Thermal baseline: IGBT module A1 = 62°C, A2 = 64°C under load.',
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

/**
 * Get portfolio-wide ticket metrics
 */
export const getPortfolioTicketMetrics = () => {
  const openTickets = getOpenTickets();
  const allTickets = mockTickets;

  // Status distribution
  const statusDistribution = {
    new: allTickets.filter((t) => t.status === 'new').length,
    triaged: allTickets.filter((t) => t.status === 'triaged').length,
    scheduled: allTickets.filter((t) => t.status === 'scheduled').length,
    in_progress: allTickets.filter((t) => t.status === 'in_progress').length,
    waiting_parts: allTickets.filter((t) => t.status === 'waiting_parts').length,
    resolved: allTickets.filter((t) => t.status === 'resolved').length,
    closed: allTickets.filter((t) => t.status === 'closed').length,
  };

  // Priority distribution
  const priorityDistribution = {
    urgent: allTickets.filter((t) => t.priority === 'urgent').length,
    high: allTickets.filter((t) => t.priority === 'high').length,
    medium: allTickets.filter((t) => t.priority === 'medium').length,
    low: allTickets.filter((t) => t.priority === 'low').length,
  };

  // Site distribution
  const siteDistribution = {
    'site-001': getTicketsBySiteId('site-001').length,
    'site-002': getTicketsBySiteId('site-002').length,
    'site-003': getTicketsBySiteId('site-003').length,
    'site-004': getTicketsBySiteId('site-004').length,
    'site-005': getTicketsBySiteId('site-005').length,
  };

  // Component distribution
  const componentDistribution = {
    inverter: allTickets.filter((t) => t.component === 'inverter').length,
    module: allTickets.filter((t) => t.component === 'module').length,
    string: allTickets.filter((t) => t.component === 'string').length,
    tracker: allTickets.filter((t) => t.component === 'tracker').length,
    transformer: allTickets.filter((t) => t.component === 'transformer').length,
    dc_combiner: allTickets.filter((t) => t.component === 'dc_combiner').length,
    mppt: allTickets.filter((t) => t.component === 'mppt').length,
  };

  return {
    total: allTickets.length,
    open: openTickets.length,
    slaBreached: getSlaBreachedTickets().length,
    linkedToCases: getTicketsLinkedToCases().length,
    statusDistribution,
    priorityDistribution,
    siteDistribution,
    componentDistribution,
    assigneeWorkload: getAllAssignees().map((assignee) => ({
      assignee,
      count: getTicketsByAssignee(assignee).length,
      openCount: getTicketsByAssignee(assignee).filter(
        (t) => t.status !== 'resolved' && t.status !== 'closed'
      ).length,
    })),
  };
};

/**
 * Get aging analysis for open tickets
 */
export const getTicketAgingAnalysis = () => {
  const openTickets = getOpenTickets();
  const now = Date.now();

  const aging = {
    lessThan24h: 0,
    oneToThreeDays: 0,
    threeToSevenDays: 0,
    sevenToFourteenDays: 0,
    moreThanFourteenDays: 0,
  };

  openTickets.forEach((ticket) => {
    const ageMs = now - new Date(ticket.createdAt).getTime();
    const ageDays = ageMs / (1000 * 60 * 60 * 24);

    if (ageDays < 1) aging.lessThan24h++;
    else if (ageDays < 3) aging.oneToThreeDays++;
    else if (ageDays < 7) aging.threeToSevenDays++;
    else if (ageDays < 14) aging.sevenToFourteenDays++;
    else aging.moreThanFourteenDays++;
  });

  return aging;
};
