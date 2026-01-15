/**
 * Site/Solar Farm Type Definitions
 *
 * This module contains TypeScript interfaces for solar PV plant sites,
 * including their geographic location, capacity, and operational status.
 * Updated for SolarOps Portal.
 */

/**
 * Represents the operational status of a solar PV plant.
 * - 'operational': All inverters running normally
 * - 'partial_outage': Some inverters offline or curtailed
 * - 'offline': Site completely offline
 * - 'maintenance': Scheduled maintenance in progress
 * - 'commissioning': Site being brought online
 */
export type SiteStatus =
  | 'operational'
  | 'partial_outage'
  | 'offline'
  | 'maintenance'
  | 'commissioning';

/**
 * Type of inverter topology used at the site.
 * - 'central': Large central inverters (100kW-5MW)
 * - 'string': String inverters (10-100kW)
 * - 'micro': Microinverters (panel-level, 200-400W)
 */
export type InverterType = 'central' | 'string' | 'micro';

/**
 * Type of PV panel technology used at the site.
 * - 'monocrystalline': High efficiency single-crystal silicon
 * - 'polycrystalline': Multi-crystal silicon (cost-effective)
 * - 'thin_film': Thin film technologies (CdTe, CIGS)
 * - 'bifacial': Dual-sided panels capturing reflected light
 */
export type PanelType = 'monocrystalline' | 'polycrystalline' | 'thin_film' | 'bifacial';

/**
 * Type of tracking system used.
 * - 'fixed': Static mounting at fixed tilt
 * - 'single_axis': Tracks sun east-west on one axis
 * - 'dual_axis': Tracks sun on both axes
 * - null: No tracking (fixed mount)
 */
export type TrackerType = 'fixed' | 'single_axis' | 'dual_axis' | null;

/**
 * Represents a solar PV plant site with all its configuration and metadata.
 * A site contains multiple inverters and aggregates their production data.
 */
export interface Site {
  /**
   * Unique identifier for the site
   */
  id: string;

  /**
   * Human-readable name of the solar park
   */
  name: string;

  /**
   * Geographic region where the site is located (e.g., "Abu Dhabi", "Dubai")
   */
  region: string;

  /**
   * Country code (ISO 3166-1 alpha-2) where the site is located
   */
  country: string;

  /**
   * Latitude coordinate of the site center point
   */
  latitude: number;

  /**
   * Longitude coordinate of the site center point
   */
  longitude: number;

  /**
   * Altitude above sea level in meters (affects air mass calculations)
   */
  altitude: number;

  /**
   * IANA timezone identifier for the site location (e.g., "Asia/Dubai")
   */
  timezone: string;

  /**
   * Total installed DC peak capacity in kilowatts (kWp)
   */
  totalCapacityKwp: number;

  /**
   * Total AC capacity after inverter conversion in kilowatts (kWac)
   */
  totalCapacityKwac: number;

  /**
   * Total panel surface area in square meters
   */
  totalPanelAreaM2: number;

  /**
   * Number of individual PV modules installed
   */
  panelCount: number;

  /**
   * Number of inverter units at the site
   */
  inverterCount: number;

  /**
   * Type of inverter topology used
   */
  inverterType: InverterType;

  /**
   * Type of PV panel technology
   */
  panelType: PanelType;

  /**
   * Type of tracking system (null for fixed installations)
   */
  trackerType: TrackerType;

  /**
   * Fixed tilt angle in degrees (0 = horizontal, 90 = vertical)
   * For tracking systems, this is the resting/default tilt
   */
  tiltAngle: number;

  /**
   * Azimuth angle in degrees (180 = south-facing for northern hemisphere)
   */
  azimuthAngle: number;

  /**
   * Annual degradation rate as a decimal (e.g., 0.005 for 0.5%/year)
   */
  annualDegradationRate: number;

  /**
   * ISO 8601 date when the site was commissioned
   */
  commissionDate: string;

  /**
   * Current operational status of the site
   */
  status: SiteStatus;

  // ----- Extended Attributes (Industry-Standard) -----

  /**
   * DC to AC capacity ratio (typically 1.2-1.4 for modern plants)
   */
  dcAcRatio: number;

  /**
   * Individual panel wattage in Wp
   */
  panelWattage: number;

  /**
   * Bifacial gain factor (0-0.15 typically, 0 for monofacial)
   */
  bifacialGain: number;

  /**
   * Land area in hectares
   */
  landAreaHa: number;

  /**
   * Ground Coverage Ratio (GCR) - ratio of panel area to land area
   */
  groundCoverageRatio: number;

  /**
   * Grid connection voltage level in kV
   */
  gridConnectionKv: number;

  /**
   * PPA (Power Purchase Agreement) rate in USD/kWh
   */
  ppaRateUsdKwh: number;

  /**
   * Grid CO2 emission factor in kg CO2/kWh
   */
  gridCo2FactorKgKwh: number;

  /**
   * O&M contract cost in USD/kW/year
   */
  omCostUsdKwYear: number;

  /**
   * Warranty expiry date (ISO 8601)
   */
  warrantyExpiry: string;

  /**
   * Grid code compliance standard
   */
  gridCodeCompliance: 'uae_dewa' | 'uae_adwea' | 'saudi_sec' | 'kuwait_mew' | 'oman_opwp';

  /**
   * Cumulative degradation factor based on age (0-1, where 1 = no degradation)
   */
  cumulativeDegradationFactor: number;
}

/**
 * Summary statistics for a site's current performance.
 * Contains real-time KPIs for solar operations.
 */
export interface SiteSummary {
  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Current power output in kilowatts (AC)
   */
  currentPowerKw: number;

  /**
   * Current power as percentage of rated capacity (0-100)
   */
  currentPowerPercent: number;

  /**
   * Average plane-of-array irradiance across the site in W/m²
   */
  avgIrradiance: number;

  /**
   * Average module temperature in degrees Celsius
   */
  avgModuleTemp: number;

  /**
   * Current performance ratio (0-1, typically 0.75-0.90)
   * PR = Actual output / (Irradiance × Capacity × Time)
   */
  performanceRatio: number;

  /**
   * Current capacity factor (0-1, typically 0.15-0.25 for solar)
   */
  capacityFactor: number;

  /**
   * Site availability percentage (0-100)
   */
  availabilityPercent: number;

  /**
   * Number of inverters currently generating power
   */
  invertersGenerating: number;

  /**
   * Number of inverters currently offline
   */
  invertersOffline: number;

  /**
   * Number of inverters in maintenance mode
   */
  invertersMaintenance: number;

  /**
   * Energy produced today in kilowatt-hours
   */
  energyTodayKwh: number;

  /**
   * Energy produced month-to-date in kilowatt-hours
   */
  energyMtdKwh: number;

  /**
   * Energy produced year-to-date in kilowatt-hours
   */
  energyYtdKwh: number;

  /**
   * Specific yield (kWh/kWp) - energy per unit installed capacity
   */
  specificYield: number;

  /**
   * Estimated CO2 offset in tonnes
   */
  co2OffsetTonnes: number;

  /**
   * Number of active alarms
   */
  activeAlarms: number;

  /**
   * Timestamp of the last data update (ISO 8601)
   */
  lastUpdated: string;

  // ----- Extended Performance Metrics -----

  /**
   * Current soiling index (0-1, where 1 = clean)
   */
  soilingIndex: number;

  /**
   * Days since last cleaning
   */
  daysSinceLastCleaning: number;

  /**
   * Energy lost to clipping today (kWh)
   */
  clippingLossKwh: number;

  /**
   * Energy lost to soiling today (kWh)
   */
  soilingLossKwh: number;

  /**
   * Curtailment energy today (kWh)
   */
  curtailmentKwh: number;

  /**
   * Grid export revenue today (USD)
   */
  revenueTodayUsd: number;

  /**
   * Grid export revenue month-to-date (USD)
   */
  revenueMtdUsd: number;
}

/**
 * Weather station data for a site
 */
export interface SiteWeather {
  /**
   * Reference to the site ID
   */
  siteId: string;

  /**
   * Global Horizontal Irradiance in W/m²
   */
  ghiIrradiance: number;

  /**
   * Direct Normal Irradiance in W/m²
   */
  dniIrradiance: number;

  /**
   * Diffuse Horizontal Irradiance in W/m²
   */
  dhiIrradiance: number;

  /**
   * Plane of Array Irradiance in W/m²
   */
  poaIrradiance: number;

  /**
   * Ambient temperature in degrees Celsius
   */
  ambientTemp: number;

  /**
   * Average module temperature in degrees Celsius
   */
  moduleTemp: number;

  /**
   * Wind speed in m/s
   */
  windSpeed: number;

  /**
   * Wind direction in degrees (0-360)
   */
  windDirection: number;

  /**
   * Relative humidity percentage (0-100)
   */
  humidity: number;

  /**
   * Atmospheric pressure in hPa
   */
  pressure: number;

  /**
   * Rainfall in mm (last hour)
   */
  rainfall: number;

  /**
   * Soiling index (0-1, where 1 = clean)
   */
  soilingIndex: number;

  /**
   * Timestamp of the measurement (ISO 8601)
   */
  timestamp: string;
}
