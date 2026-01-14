/**
 * Inverter Type Definitions
 *
 * This module contains TypeScript interfaces for solar inverters,
 * including their specifications, operational status, and model information.
 * Replaces the turbine.ts module for SolarOps Portal.
 */

/**
 * Represents the operational status of a solar inverter.
 * - 'generating': Inverter actively producing AC power
 * - 'limited': Output curtailed or derated (grid limits, temp, etc.)
 * - 'standby': Night mode or very low irradiance
 * - 'offline': Not communicating or disconnected
 * - 'fault': Error state requiring attention
 * - 'maintenance': Scheduled maintenance in progress
 */
export type InverterStatus =
  | 'generating'
  | 'limited'
  | 'standby'
  | 'offline'
  | 'fault'
  | 'maintenance';

/**
 * Grid connection status of the inverter.
 * - 'connected': Normal grid-tied operation
 * - 'islanded': Operating in island/microgrid mode
 * - 'disconnected': Not connected to grid
 */
export type GridStatus = 'connected' | 'islanded' | 'disconnected';

/**
 * Represents an inverter model specification.
 * Contains the technical characteristics of an inverter type.
 */
export interface InverterModel {
  /**
   * Unique identifier for the inverter model
   */
  id: string;

  /**
   * Commercial name of the inverter model
   */
  name: string;

  /**
   * Manufacturer/OEM of the inverter
   */
  manufacturer: string;

  /**
   * Rated AC power output in kilowatts
   */
  ratedPowerKwac: number;

  /**
   * Maximum DC input power in kilowatts
   */
  maxDcInputKw: number;

  /**
   * Number of MPPT (Maximum Power Point Tracking) channels
   */
  mpptChannels: number;

  /**
   * Minimum DC input voltage in volts
   */
  dcVoltageMin: number;

  /**
   * Maximum DC input voltage in volts
   */
  dcVoltageMax: number;

  /**
   * MPP voltage range minimum in volts
   */
  mppVoltageMin: number;

  /**
   * MPP voltage range maximum in volts
   */
  mppVoltageMax: number;

  /**
   * Maximum conversion efficiency (%)
   */
  maxEfficiency: number;

  /**
   * European weighted efficiency (%)
   */
  euroEfficiency: number;

  /**
   * CEC (California Energy Commission) weighted efficiency (%)
   */
  cecEfficiency: number;

  /**
   * Cooling type used by the inverter
   */
  coolingType: 'air' | 'liquid' | 'hybrid';

  /**
   * Maximum ambient operating temperature in Celsius
   */
  maxAmbientTemp: number;

  /**
   * Derating start temperature in Celsius
   */
  deratingTempStart: number;

  /**
   * Physical dimensions in millimeters
   */
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };

  /**
   * Weight in kilograms
   */
  weight: number;
}

/**
 * Represents an individual inverter installation.
 * Contains both configuration and current state information.
 */
export interface Inverter {
  /**
   * Unique identifier for the inverter
   */
  id: string;

  /**
   * Reference to the parent site ID
   */
  siteId: string;

  /**
   * Block/zone identifier within the site (e.g., "A", "B")
   */
  blockId: string;

  /**
   * Human-readable name/identifier of the inverter (e.g., "INV-A1")
   */
  name: string;

  /**
   * Inverter model name
   */
  model: string;

  /**
   * Manufacturer/OEM of the inverter
   */
  manufacturer: string;

  /**
   * Rated AC power output in kilowatts
   */
  ratedPowerKwac: number;

  /**
   * Maximum DC input power in kilowatts
   */
  maxDcInputKw: number;

  /**
   * Number of MPPT channels
   */
  mpptChannels: number;

  /**
   * Number of strings connected per MPPT channel
   */
  stringsPerMppt: number;

  /**
   * DC voltage operating range
   */
  dcVoltageRange: {
    min: number;
    max: number;
    mppMin: number;
    mppMax: number;
  };

  /**
   * Nominal inverter efficiency (%)
   */
  efficiency: number;

  /**
   * Latitude coordinate of the inverter location
   */
  latitude: number;

  /**
   * Longitude coordinate of the inverter location
   */
  longitude: number;

  /**
   * ISO 8601 date when the inverter was commissioned
   */
  commissionDate: string;

  /**
   * Current operational status of the inverter
   */
  status: InverterStatus;

  /**
   * ISO 8601 timestamp of the last data update
   */
  lastUpdated: string;
}

/**
 * Status information for a single MPPT channel.
 */
export interface MpptStatus {
  /**
   * MPPT channel number (1-indexed)
   */
  channel: number;

  /**
   * DC voltage on this channel in volts
   */
  dcVoltage: number;

  /**
   * DC current on this channel in amps
   */
  dcCurrent: number;

  /**
   * DC power on this channel in kilowatts
   */
  dcPowerKw: number;

  /**
   * Number of strings connected to this channel
   */
  stringsConnected: number;

  /**
   * MPPT tracking efficiency (0-100%)
   */
  trackingEfficiency: number;

  /**
   * Whether the MPPT is actively tracking
   */
  isTracking: boolean;
}

/**
 * Summary of inverter operational metrics.
 */
export interface InverterSummary {
  /**
   * Reference to the inverter ID
   */
  inverterId: string;

  /**
   * Current AC power output in kilowatts
   */
  currentPowerKw: number;

  /**
   * Current power as percentage of rated capacity (0-100)
   */
  currentPowerPercent: number;

  /**
   * Total DC input voltage in volts
   */
  dcVoltage: number;

  /**
   * Total DC input current in amps
   */
  dcCurrent: number;

  /**
   * Total DC input power in kilowatts
   */
  dcPowerKw: number;

  /**
   * AC output voltage (line-to-line) in volts
   */
  acVoltage: number;

  /**
   * AC output current in amps
   */
  acCurrent: number;

  /**
   * AC grid frequency in Hz
   */
  acFrequency: number;

  /**
   * Current conversion efficiency (AC/DC, 0-100%)
   */
  efficiency: number;

  /**
   * Power factor (-1 to 1)
   */
  powerFactor: number;

  /**
   * Reactive power in kVAR
   */
  reactivePowerKvar: number;

  /**
   * Internal inverter temperature in Celsius
   */
  inverterTemp: number;

  /**
   * MPPT channel status array
   */
  mpptStatus: MpptStatus[];

  /**
   * Current grid connection status
   */
  gridStatus: GridStatus;

  /**
   * Number of active alarms
   */
  activeAlarms: number;

  /**
   * Energy produced today in kilowatt-hours
   */
  energyTodayKwh: number;

  /**
   * Total lifetime energy in megawatt-hours
   */
  lifetimeEnergyMwh: number;

  /**
   * Availability percentage over the reporting period (0-100)
   */
  availability: number;

  /**
   * Whether curtailment is currently active
   */
  isCurtailed: boolean;

  /**
   * Curtailment reason if active
   */
  curtailmentReason?: string;

  /**
   * Timestamp of the last data update (ISO 8601)
   */
  lastUpdated: string;
}

/**
 * Inverter alarm/event information.
 */
export interface InverterAlarm {
  /**
   * Unique alarm ID
   */
  id: string;

  /**
   * Reference to the inverter ID
   */
  inverterId: string;

  /**
   * Alarm code from the inverter
   */
  code: string;

  /**
   * Human-readable alarm message
   */
  message: string;

  /**
   * Severity level of the alarm
   */
  severity: 'critical' | 'warning' | 'info';

  /**
   * Whether the alarm is currently active
   */
  isActive: boolean;

  /**
   * ISO 8601 timestamp when the alarm was triggered
   */
  triggeredAt: string;

  /**
   * ISO 8601 timestamp when the alarm was cleared (if applicable)
   */
  clearedAt?: string;
}

// Legacy exports for backward compatibility during migration
export type TurbineStatus = InverterStatus;
export type Turbine = Inverter;
export type TurbineModel = InverterModel;
export type TurbineSummary = InverterSummary;
