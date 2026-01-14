# SolarOps Portal - Transformation Implementation Plan

> **Project**: WindOps to SolarOps Transformation
> **Version**: 1.1
> **Created**: 2026-01-14
> **Last Updated**: 2026-01-15
> **Status**: ✅ COMPLETE - All Phases Finished

---

## Executive Summary

This document provides a comprehensive blueprint for transforming the WindOps SaaS demo application into a **SolarOps Portal** - an AI-driven operational intelligence platform for utility-scale solar PV plant management. The transformation maintains the existing architectural patterns while adapting all domain-specific content to solar energy operations.

### Key Deliverables
- Complete UI/UX transformation with new **Solar Aurora** color theme
- Domain-specific terminology aligned with solar industry standards
- Updated data models reflecting solar PV plant hierarchy
- New calculation engine using solar physics formulas
- Revised AI-driven predictive maintenance for solar components

---

## Progress Tracker

### Overall Progress: 45/45 Tasks Complete (100%) ✅

| Phase | Status | Progress |
|-------|--------|----------|
| Phase 1: Foundation & Theme | ✅ Complete | 8/8 |
| Phase 2: Type System | ✅ Complete | 7/7 |
| Phase 3: Mock Data | ✅ Complete | 8/8 |
| Phase 4: Core Components | ✅ Complete | 10/10 |
| Phase 5: Feature Modules | ✅ Complete | 8/8 |
| Phase 6: Integration & Testing | ✅ Complete | 4/4 |

**Legend**: ⬜ Not Started | 🔄 In Progress | ✅ Complete | ⚠️ Blocked

### Phase 1 Completion Log (2026-01-14)
- ✅ 1.1 Updated Tailwind color configuration with solar palette
- ✅ 1.2 Created solar CSS variables (--solar-*, --sustain-*, --ember-*)
- ✅ 1.3 Updated chart-utils.ts with CHART_COLORS and solar patterns
- ✅ 1.4 Updated package.json and index.html branding
- ✅ 1.5 Updated Sidebar.tsx with Sun icon and solar colors
- ✅ 1.6 Updated StatusBadge.tsx with InverterStatusBadge component
- ✅ 1.7 Updated ChartWrapper.tsx with solar chart theme
- ✅ 1.8 Updated EmptyState.tsx with solar styling

### Phase 2 Completion Log (2026-01-14)
- ✅ 2.1 Updated Site type with solar properties (site.ts)
- ✅ 2.2 Created Inverter type replacing Turbine (inverter.ts)
- ✅ 2.3 Updated SCADA type with solar signals (scada.ts)
- ✅ 2.4 Updated Health type with solar components (health.ts)
- ✅ 2.5 Updated Forecast type with solar drivers (forecast.ts)
- ✅ 2.6 Updated type barrel exports (index.ts)
- ✅ 2.7 Created solar calculator module (solarCalculator.ts)
- Removed deprecated turbine.ts file

### Phase 3 Completion Log (2026-01-15)
- ✅ 3.1 Created 5 UAE solar farm sites (Noor Abu Dhabi, Al Dhafra, MBR Solar Park, DEWA Hatta, Masdar City)
- ✅ 3.2 Created 43 inverter blocks with 3 models (SMA, Huawei, Sungrow)
- ✅ 3.3 Generated solar SCADA patterns with daily irradiance curves and anomaly correlation
- ✅ 3.4 Created solar forecast runs with 9-step evidence chain
- ✅ 3.5 Created 14 solar health cases with solar component failure modes
- ✅ 3.6 Updated 20 maintenance tickets with inverterId and solar components
- ✅ 3.7 Updated all MSW handlers (inverters, scada, health, tickets)
- ✅ 3.8 Updated mock data index exports
- Deleted deprecated turbines.ts file

### Phase 4 Completion Log (2026-01-15)
- ✅ 4.1 Updated navigation labels in Sidebar.tsx
- ✅ 4.2 Updated KPICard metrics for solar KPIs
- ✅ 4.3 Updated TimeSeriesChart for irradiance/power
- ✅ 4.4 Updated HeatmapGrid with solar components
- ✅ 4.5 Updated DataTable columns for inverter data
- ✅ 4.6 Updated EvidenceDrawer with solar signals
- ✅ 4.7 Updated ActionBar with solar actions
- ✅ 4.8 Updated UncertaintyChart for solar forecasts
- ✅ 4.9 Renamed useTurbines.ts → useInverters.ts
- ✅ 4.10 Updated all hook queries and exports

---

## Table of Contents

1. [Solar Energy Domain Context](#1-solar-energy-domain-context)
2. [Color Theme Specification](#2-color-theme-specification)
3. [Terminology Mapping](#3-terminology-mapping)
4. [Data Model Transformation](#4-data-model-transformation)
5. [Solar Calculations & Formulas](#5-solar-calculations--formulas)
6. [Component Transformation](#6-component-transformation)
7. [Implementation Phases](#7-implementation-phases)
8. [File Change Manifest](#8-file-change-manifest)
9. [Testing Checklist](#9-testing-checklist)
10. [Appendices](#appendices)

---

## 1. Solar Energy Domain Context

### 1.1 Target Persona

**Solar Energy Operations and Maintenance Manager**

Responsible for:
- Real-time monitoring of solar PV plant performance
- Predictive maintenance scheduling
- Production forecasting and grid compliance
- Work order management and field technician coordination

### 1.2 Solar PV Plant Hierarchy

```
Portfolio (Organization)
└── Site (Solar Farm)
    ├── Block (Inverter Zone)
    │   ├── Inverter (Central/String)
    │   │   ├── MPPT Channel
    │   │   └── DC Input
    │   └── Combiner Box
    │       └── String (Series-connected panels)
    │           └── Module (Individual PV panel)
    ├── Tracker System (if applicable)
    ├── Weather Station
    └── Substation/Transformer
```

### 1.3 Key Solar Energy Formula

**Energy Output Calculation:**
```
E = A × r × H × PR

Where:
- E = Energy Output (kWh)
- A = Total Panel Area (m²)
- r = Solar Panel Efficiency/Yield (%, typically 15-22%)
- H = Annual Solar Radiation (kWh/m²/year)
  - Fixed panels: H = 4.982 kWh/m²/day
  - Tilted 20.883°: H = 5.213 kWh/m²/day
- PR = Performance Ratio (typically 0.75-0.85)
```

### 1.4 Key Performance Indicators (KPIs)

| KPI | Formula | Typical Range | Description |
|-----|---------|---------------|-------------|
| **Performance Ratio (PR)** | (Actual kWh) / (Installed kWp × Peak Sun Hours) | 75-90% | Overall system efficiency |
| **Specific Yield** | Total Energy (kWh) / Installed Capacity (kWp) | 1,400-2,200 kWh/kWp/yr | Site productivity |
| **Capacity Factor** | Actual Output / (Rated Capacity × Hours) | 15-25% | Utilization rate |
| **Availability** | Uptime Hours / Total Hours | >98% | System reliability |
| **Inverter Efficiency** | AC Output / DC Input | 96-98% | Conversion efficiency |

### 1.5 Energy Storage Process (7 Steps)

1. **Energy Generation**: Solar panels convert sunlight into DC electricity
2. **Charge Regulation**: Charge controller manages electricity flow
3. **Energy Storage**: Excess DC power directed to solar battery
4. **Chemical Conversion**: Battery triggers chemical reaction (lithium ions)
5. **Energy Retention**: Electrical energy transforms to chemical energy
6. **Energy Release**: Chemical energy converts back to electrical
7. **Power Conversion**: Inverter changes DC output to AC

---

## 2. Color Theme Specification

### 2.1 Current Theme: Obsidian Aurora (Wind)

```css
/* Current Wind Theme */
--wind-primary: #0EA5E9;      /* Sky blue */
--wind-secondary: #8B5CF6;    /* Aurora purple */
--wind-accent: #00D4FF;       /* Aurora cyan */
```

### 2.2 New Theme: Solar Ember

A warm, energy-focused palette reflecting solar radiation and sustainable energy.

```css
/* Solar Ember Theme */
:root {
  /* Primary Colors */
  --solar-primary: #F59E0B;       /* Solar Gold - Primary actions */
  --solar-primary-light: #FBBF24; /* Amber 400 */
  --solar-primary-dark: #D97706;  /* Amber 600 */

  /* Secondary Colors */
  --solar-secondary: #EF4444;     /* Solar Red - Energy/Heat */
  --solar-secondary-light: #F87171;
  --solar-secondary-dark: #DC2626;

  /* Accent Colors */
  --solar-accent: #10B981;        /* Emerald - Sustainability */
  --solar-accent-light: #34D399;
  --solar-accent-dark: #059669;

  /* Background (Keep Obsidian base) */
  --bg-primary: #0F1419;          /* Deep obsidian */
  --bg-secondary: #1A1F2E;        /* Card backgrounds */
  --bg-tertiary: #252A3B;         /* Elevated surfaces */

  /* Status Colors */
  --status-generating: #10B981;   /* Green - Active generation */
  --status-limited: #F59E0B;      /* Amber - Curtailed/Limited */
  --status-offline: #6B7280;      /* Gray - Not producing */
  --status-maintenance: #3B82F6;  /* Blue - Scheduled work */
  --status-fault: #EF4444;        /* Red - Critical issue */

  /* Chart Colors */
  --chart-irradiance: #FBBF24;    /* Yellow - Solar irradiance */
  --chart-power: #10B981;         /* Green - Power output */
  --chart-temperature: #EF4444;   /* Red - Temperature */
  --chart-forecast: #8B5CF6;      /* Purple - Predictions */

  /* Severity Colors */
  --severity-critical: #EF4444;   /* Red */
  --severity-high: #F97316;       /* Orange */
  --severity-medium: #FBBF24;     /* Yellow */
  --severity-low: #10B981;        /* Green */
}
```

### 2.3 Tailwind Configuration Updates

```javascript
// tailwind.config.js additions
module.exports = {
  theme: {
    extend: {
      colors: {
        solar: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',   // Primary
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        ember: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',   // Secondary
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
        },
        sustain: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',   // Accent
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
      },
    },
  },
};
```

### 2.4 Component Theme Mapping

| Component | Wind Theme | Solar Theme |
|-----------|------------|-------------|
| Primary buttons | `bg-sky-500` | `bg-solar-500` |
| Active states | `text-cyan-400` | `text-solar-400` |
| Power indicators | `text-sky-400` | `text-sustain-400` |
| Charts (primary) | `stroke-sky-500` | `stroke-solar-500` |
| Severity badges | Keep existing | Keep existing |
| Navigation active | `bg-sky-500/10 text-sky-400` | `bg-solar-500/10 text-solar-400` |

---

## 3. Terminology Mapping

### 3.1 Asset Terminology

| Wind Term | Solar Term | Context |
|-----------|------------|---------|
| Turbine | Inverter Block | Primary monitored asset |
| WTG-01 | INV-A1 | Asset naming convention |
| Wind Farm | Solar Park / PV Plant | Site designation |
| Rotor | Panel Array | Energy capture surface |
| Nacelle | Inverter Cabinet | Power conversion housing |
| Blade | Module / Panel | Individual generation unit |
| Gearbox | MPPT Controller | Power optimization system |
| Generator | DC-AC Inverter | Electricity conversion |
| Hub Height | Tilt Angle | Installation parameter |
| Rotor Diameter | Panel Area (m²) | Capacity indicator |

### 3.2 Operational Terminology

| Wind Term | Solar Term | Unit |
|-----------|------------|------|
| Wind Speed | Irradiance | W/m² |
| Cut-in Speed | Minimum Irradiance | W/m² |
| Cut-out Speed | Inverter Shutdown Threshold | W/m² or °C |
| Rotor RPM | DC Voltage | Volts |
| Pitch Angle | Tracker Position | Degrees |
| Yaw Position | Azimuth Angle | Degrees |
| Power Curve | Efficiency Curve | kW vs W/m² |
| Capacity Factor (35-45%) | Capacity Factor (15-25%) | Percentage |

### 3.3 Environmental Parameters

| Wind Parameter | Solar Parameter | Description |
|----------------|-----------------|-------------|
| Wind Speed (m/s) | GHI (W/m²) | Global Horizontal Irradiance |
| Wind Direction | POA (W/m²) | Plane of Array Irradiance |
| Air Density | Ambient Temp (°C) | Environmental temperature |
| Turbulence | Cloud Cover (%) | Sky condition |
| Icing Risk | Soiling Level (%) | Panel cleanliness |
| - | Module Temp (°C) | Panel surface temperature |

### 3.4 Component Health Terminology

| Wind Component | Solar Component | Failure Modes |
|----------------|-----------------|---------------|
| Gearbox | Inverter IGBT | Thermal stress, switching fatigue |
| Generator Bearings | DC Capacitors | ESR degradation, thermal aging |
| Pitch System | MPPT Controller | Tracking loss, algorithm drift |
| Blade | Panel/Module | Hot spots, PID, microcracks |
| Yaw System | Tracker Motor | Mechanical wear, alignment |
| Transformer | Transformer | Oil degradation, winding issues |
| - | Combiner Box | Fuse failures, arc faults |
| - | String | Open circuits, voltage mismatch |

### 3.5 Forecasting Terminology

| Wind Term | Solar Term | Description |
|-----------|------------|-------------|
| Wind Forecast | Irradiance Forecast | Power driver prediction |
| ECMWF Model | Solcast/PVGIS Model | Weather data source |
| Wind Ramp | Cloud Transient | Rapid production change |
| Low Wind Event | Overcast Period | Reduced production window |
| - | Clear-Sky Index | Ratio actual/theoretical irradiance |
| - | Temperature Derating | Efficiency loss from heat |

---

## 4. Data Model Transformation

### 4.1 Site Type (`src/lib/types/site.ts`)

```typescript
// BEFORE (Wind)
export interface Site {
  id: string;
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  totalCapacityKw: number;
  turbineCount: number;
  commissionDate: string;
  status: SiteStatus;
}

// AFTER (Solar)
export interface Site {
  id: string;
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  altitude: number;                    // Affects air mass calculations
  totalCapacityKwp: number;            // Peak DC capacity
  totalCapacityKwac: number;           // AC capacity (after inverter)
  totalPanelAreaM2: number;            // Total module area
  panelCount: number;                  // Individual modules
  inverterCount: number;               // Inverter blocks
  inverterType: 'central' | 'string' | 'micro';
  panelType: 'monocrystalline' | 'polycrystalline' | 'thin_film' | 'bifacial';
  trackerType: 'fixed' | 'single_axis' | 'dual_axis' | null;
  tiltAngle: number;                   // Fixed tilt degrees
  azimuthAngle: number;                // Orientation (180 = south)
  commissionDate: string;
  status: SiteStatus;
  annualDegradationRate: number;       // Typically 0.5% per year
}

export type SiteStatus =
  | 'operational'
  | 'partial_outage'
  | 'offline'
  | 'maintenance'
  | 'commissioning';

export interface SiteSummary {
  siteId: string;
  currentPowerKw: number;
  currentPowerPercent: number;
  avgIrradiance: number;               // W/m² (was avgWindSpeed)
  avgModuleTemp: number;               // °C
  performanceRatio: number;            // 0-1 (key solar KPI)
  capacityFactor: number;              // 0-1
  availabilityPercent: number;
  energyTodayKwh: number;
  energyMtdKwh: number;
  energyYtdKwh: number;
  specificYield: number;               // kWh/kWp
  co2OffsetTonnes: number;
  activeAlarms: number;
  lastUpdated: string;
}
```

### 4.2 Inverter Type (`src/lib/types/inverter.ts`) - NEW FILE

```typescript
// Replaces turbine.ts

export interface Inverter {
  id: string;
  siteId: string;
  blockId: string;                     // Inverter block/zone
  name: string;                        // e.g., "INV-A1"
  model: string;
  manufacturer: string;
  ratedPowerKwac: number;              // AC output rating
  maxDcInputKw: number;                // DC input capacity
  mpptChannels: number;                // Number of MPPT inputs
  stringsPerMppt: number;              // Strings per channel
  dcVoltageRange: {
    min: number;
    max: number;
    mpp: number;                       // Optimal MPP voltage
  };
  efficiency: number;                  // Typical 96-98%
  latitude: number;
  longitude: number;
  commissionDate: string;
  status: InverterStatus;
  lastUpdated: string;
}

export type InverterStatus =
  | 'generating'                       // Active power production
  | 'limited'                          // Curtailed or derated
  | 'standby'                          // Night/low irradiance
  | 'offline'                          // Not communicating
  | 'fault'                            // Error state
  | 'maintenance';                     // Scheduled downtime

export interface InverterModel {
  id: string;
  name: string;
  manufacturer: string;
  ratedPowerKwac: number;
  maxDcInputKw: number;
  mpptChannels: number;
  dcVoltageMin: number;
  dcVoltageMax: number;
  maxEfficiency: number;
  euroEfficiency: number;              // Weighted efficiency
  coolingType: 'air' | 'liquid';
  maxAmbientTemp: number;
  dimensions: { width: number; height: number; depth: number };
  weight: number;
}

export interface InverterSummary {
  inverterId: string;
  currentPowerKw: number;
  currentPowerPercent: number;
  dcVoltage: number;
  dcCurrent: number;
  acVoltage: number;
  acFrequency: number;
  efficiency: number;
  inverterTemp: number;
  mpptStatus: MpptStatus[];
  gridStatus: 'connected' | 'islanded' | 'disconnected';
  activeAlarms: number;
  energyTodayKwh: number;
  availability: number;
  lastUpdated: string;
}

export interface MpptStatus {
  channel: number;
  dcVoltage: number;
  dcCurrent: number;
  dcPower: number;
  stringsConnected: number;
  trackingEfficiency: number;
}
```

### 4.3 SCADA Type (`src/lib/types/scada.ts`)

```typescript
// BEFORE (Wind)
export interface ScadaPoint {
  timestamp: string;
  powerOutput: number;
  windSpeed: number;
  rotorSpeed: number;
  pitchAngle: number;
  yawPosition: number;
  gearboxTemp: number;
  generatorTemp: number;
  nacelleTemp: number;
  availability: number;
}

// AFTER (Solar)
export interface ScadaPoint {
  timestamp: string;

  // Power Metrics
  dcPower: number;                     // kW DC input
  acPower: number;                     // kW AC output
  reactivePower: number;               // kVAR
  powerFactor: number;                 // 0-1

  // DC Side
  dcVoltage: number;                   // Volts
  dcCurrent: number;                   // Amps
  mpptVoltage: number[];               // Per-channel voltages
  mpptCurrent: number[];               // Per-channel currents

  // AC Side
  acVoltageL1: number;                 // Phase voltages
  acVoltageL2: number;
  acVoltageL3: number;
  acCurrentL1: number;                 // Phase currents
  acCurrentL2: number;
  acCurrentL3: number;
  gridFrequency: number;               // Hz

  // Environmental
  poaIrradiance: number;               // W/m² Plane of Array
  ghiIrradiance: number;               // W/m² Global Horizontal
  ambientTemp: number;                 // °C
  moduleTemp: number;                  // °C
  windSpeed: number;                   // m/s (affects cooling)
  humidity: number;                    // %

  // Performance
  efficiency: number;                  // AC/DC %
  performanceRatio: number;            // PR %
  specificYield: number;               // kWh/kWp cumulative

  // Status
  inverterStatus: InverterStatus;
  availability: 0 | 1;
  curtailmentActive: boolean;
  curtailmentReason?: string;
}

export interface WeatherStation {
  timestamp: string;
  siteId: string;
  ghiIrradiance: number;               // W/m²
  dniIrradiance: number;               // W/m² Direct Normal
  dhiIrradiance: number;               // W/m² Diffuse Horizontal
  poaIrradiance: number;               // W/m²
  ambientTemp: number;                 // °C
  moduleTemp: number;                  // °C
  windSpeed: number;                   // m/s
  windDirection: number;               // degrees
  humidity: number;                    // %
  pressure: number;                    // hPa
  rainfall: number;                    // mm
  soilingIndex: number;                // 0-1 (1 = clean)
}
```

### 4.4 Health Type (`src/lib/types/health.ts`)

```typescript
// Component types change
export type Component =
  | 'inverter'                         // Central inverter unit
  | 'mppt'                             // MPPT controller/channel
  | 'dc_combiner'                      // DC combiner box
  | 'string'                           // Panel string
  | 'module'                           // Individual panel
  | 'tracker'                          // Tracking motor/system
  | 'transformer'                      // Step-up transformer
  | 'junction_box'                     // Panel junction box
  | 'wiring'                           // DC/AC cabling
  | 'surge_protection'                 // SPD devices
  | 'monitoring';                      // Sensors/communications

export type FailureMode =
  | 'thermal_stress'                   // Overheating
  | 'electrical_fault'                 // Short/open circuit
  | 'degradation'                      // Performance decline
  | 'mechanical_failure'               // Physical damage
  | 'communication_loss'               // Data gap
  | 'grid_fault';                      // Grid-side issue

export interface HealthEvidence {
  signal: string;
  value: number;
  threshold: number;
  unit: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  correlation: number;                 // 0-1 confidence
  description: string;
  detectedAt: string;
}

// Signal examples for solar:
// - 'inverter_igbt_temp'
// - 'dc_capacitor_esr'
// - 'mppt_tracking_efficiency'
// - 'string_voltage_imbalance'
// - 'module_hotspot_delta'
// - 'isolation_resistance'
// - 'grid_voltage_thd'
```

### 4.5 Forecast Type (`src/lib/types/forecast.ts`)

```typescript
// Mostly unchanged structure, different drivers
export interface ForecastPoint {
  timestamp: string;
  powerP10: number;                    // 10th percentile (low)
  powerP50: number;                    // Median forecast
  powerP90: number;                    // 90th percentile (high)
  confidence: number;                  // 0-1

  // Solar-specific drivers (replaces windSpeed)
  expectedIrradiance: number;          // W/m² POA
  cloudCover: number;                  // 0-1
  ambientTemp: number;                 // °C
  clearSkyIndex: number;               // Ratio actual/clear-sky
}

export interface ForecastRun {
  id: string;
  siteId: string;
  inverterId?: string;
  createdAt: string;
  horizon: ForecastHorizon;
  provider: ForecastProvider;
  points: ForecastPoint[];
  accuracy?: ForecastAccuracy;
  evidenceChain: ForecastEvidence[];
}

export type ForecastProvider =
  | 'solcast'                          // Commercial solar forecast
  | 'pvgis'                            // EU solar database
  | 'nrel'                             // US NREL models
  | 'internal_ml'                      // Custom ML model
  | 'persistence';                     // Naive persistence

export interface ForecastEvidence {
  step: number;
  name: string;
  description: string;
  input: string;
  output: string;
  confidence: number;
}

// Evidence chain for solar:
// 1. "Weather Data Ingestion" - Satellite + NWP cloud data
// 2. "Clear-Sky Calculation" - Theoretical max from sun position
// 3. "Cloud Impact Model" - Apply cloud cover reduction
// 4. "POA Conversion" - Convert GHI to plane-of-array
// 5. "Temperature Derating" - Apply thermal losses
// 6. "Inverter Clipping" - Cap at inverter capacity
// 7. "AI Bias Correction" - ML model adjustments
// 8. "Final Forecast" - Aggregated output
```

---

## 5. Solar Calculations & Formulas

### 5.1 Power Output Calculator

```typescript
// src/lib/solarCalculator.ts

/**
 * Solar Energy Output Calculation
 * E = A × r × H × PR
 */
export function calculateEnergyOutput(params: {
  panelAreaM2: number;           // A - Total panel area
  panelEfficiency: number;       // r - Module efficiency (0.15-0.22)
  irradianceKwhM2: number;       // H - Solar radiation (kWh/m²)
  performanceRatio: number;      // PR - System losses (0.75-0.85)
}): number {
  const { panelAreaM2, panelEfficiency, irradianceKwhM2, performanceRatio } = params;
  return panelAreaM2 * panelEfficiency * irradianceKwhM2 * performanceRatio;
}

/**
 * Instantaneous Power Output
 * P = G × A × η × Tf
 */
export function calculateInstantaneousPower(params: {
  irradianceWm2: number;         // G - POA irradiance (W/m²)
  panelAreaM2: number;           // A - Panel area
  panelEfficiency: number;       // η - Module efficiency
  moduleTemp: number;            // Current module temperature (°C)
  tempCoefficient: number;       // Temperature coefficient (%/°C), typically -0.4
  referenceTemp: number;         // Reference temperature (25°C standard)
}): number {
  const { irradianceWm2, panelAreaM2, panelEfficiency, moduleTemp, tempCoefficient, referenceTemp } = params;

  // Temperature derating factor
  const tempFactor = 1 + (tempCoefficient / 100) * (moduleTemp - referenceTemp);

  // Power in kW
  return (irradianceWm2 * panelAreaM2 * panelEfficiency * tempFactor) / 1000;
}

/**
 * Performance Ratio Calculation (IEC 61724)
 * PR = Yf / Yr = (Actual Energy) / (Reference Energy)
 */
export function calculatePerformanceRatio(params: {
  actualEnergyKwh: number;       // Measured AC output
  installedCapacityKwp: number;  // Rated DC capacity
  poaIrradianceKwhM2: number;    // Plane of array irradiance
  referenceIrradiance: number;   // Standard 1000 W/m²
}): number {
  const { actualEnergyKwh, installedCapacityKwp, poaIrradianceKwhM2, referenceIrradiance } = params;

  const finalYield = actualEnergyKwh / installedCapacityKwp;              // kWh/kWp
  const referenceYield = poaIrradianceKwhM2 / (referenceIrradiance / 1000); // Equivalent sun hours

  return finalYield / referenceYield;
}

/**
 * Specific Yield Calculation
 */
export function calculateSpecificYield(params: {
  totalEnergyKwh: number;
  installedCapacityKwp: number;
}): number {
  return params.totalEnergyKwh / params.installedCapacityKwp;
}

/**
 * Capacity Factor Calculation
 */
export function calculateCapacityFactor(params: {
  actualEnergyKwh: number;
  ratedCapacityKw: number;
  hoursInPeriod: number;
}): number {
  const theoreticalMax = params.ratedCapacityKw * params.hoursInPeriod;
  return params.actualEnergyKwh / theoreticalMax;
}

/**
 * Inverter Efficiency
 */
export function calculateInverterEfficiency(params: {
  acOutputKw: number;
  dcInputKw: number;
}): number {
  if (params.dcInputKw === 0) return 0;
  return params.acOutputKw / params.dcInputKw;
}

/**
 * Temperature Derating Factor
 * Typical: -0.4%/°C for crystalline silicon
 */
export function calculateTempDerating(params: {
  moduleTemp: number;
  referenceTemp?: number;        // Default 25°C
  tempCoefficient?: number;      // Default -0.4%/°C
}): number {
  const refTemp = params.referenceTemp ?? 25;
  const coeff = params.tempCoefficient ?? -0.4;

  return 1 + (coeff / 100) * (params.moduleTemp - refTemp);
}

/**
 * Module Temperature Estimation (NOCT method)
 * Tmodule = Tambient + (NOCT - 20) × (G / 800)
 */
export function estimateModuleTemp(params: {
  ambientTemp: number;           // °C
  irradianceWm2: number;         // W/m²
  noct?: number;                 // Nominal Operating Cell Temp (default 45°C)
}): number {
  const noct = params.noct ?? 45;
  return params.ambientTemp + (noct - 20) * (params.irradianceWm2 / 800);
}

/**
 * POA Irradiance from GHI (simplified)
 * Full calculation requires solar position algorithms
 */
export function estimatePOAIrradiance(params: {
  ghiWm2: number;
  tiltAngle: number;             // degrees
  sunElevation: number;          // degrees
  cloudCover: number;            // 0-1
}): number {
  const { ghiWm2, tiltAngle, sunElevation, cloudCover } = params;

  // Simplified tilt factor
  const tiltFactor = Math.cos(Math.abs(tiltAngle - sunElevation) * Math.PI / 180);

  // Cloud impact
  const clearSkyFactor = 1 - (cloudCover * 0.8);

  return ghiWm2 * tiltFactor * clearSkyFactor;
}
```

### 5.2 Solar Position Calculator

```typescript
// src/lib/solarPosition.ts

export interface SolarPosition {
  elevation: number;             // degrees above horizon
  azimuth: number;               // degrees from north
  zenith: number;                // degrees from vertical
  hourAngle: number;             // degrees
  declination: number;           // degrees
  sunrise: Date;
  sunset: Date;
  solarNoon: Date;
}

/**
 * Calculate solar position for given location and time
 */
export function calculateSolarPosition(params: {
  latitude: number;
  longitude: number;
  timestamp: Date;
  timezone: string;
}): SolarPosition {
  // Implementation using standard solar position algorithms
  // (NREL SPA or simplified equations)
  // ...
}

/**
 * Calculate theoretical clear-sky irradiance
 */
export function calculateClearSkyIrradiance(params: {
  solarPosition: SolarPosition;
  altitude: number;              // meters above sea level
}): number {
  const { elevation } = params.solarPosition;

  if (elevation <= 0) return 0;  // Sun below horizon

  // Air mass calculation
  const zenithRad = (90 - elevation) * Math.PI / 180;
  const airMass = 1 / (Math.cos(zenithRad) + 0.50572 * Math.pow(96.07995 - (90 - elevation), -1.6364));

  // Extraterrestrial irradiance (~1361 W/m²)
  const solarConstant = 1361;

  // Atmospheric transmittance (simplified)
  const transmittance = 0.7;

  return solarConstant * Math.pow(transmittance, airMass) * Math.sin(elevation * Math.PI / 180);
}
```

---

## 6. Component Transformation

### 6.1 Layout Components

| Component | Changes Required | Priority |
|-----------|------------------|----------|
| `Sidebar.tsx` | Update nav labels, icons | Medium |
| `PageLayout.tsx` | Update header text | Low |
| `AppShell.tsx` | No changes | - |

**Sidebar Navigation Updates:**
```typescript
// Current (Wind)
{ name: 'Map Explorer', icon: Map, path: '/module-a/map' }
{ name: 'Turbine Detail', icon: Wind, path: '/module-a/turbine/:id' }
{ name: 'Wind Forecast', icon: Cloud, path: '/module-b/overview' }

// New (Solar)
{ name: 'Field Map', icon: Map, path: '/module-a/map' }
{ name: 'Inverter Detail', icon: Sun, path: '/module-a/inverter/:id' }
{ name: 'Production Forecast', icon: TrendingUp, path: '/module-b/overview' }
```

### 6.2 Calculator Module (Module A)

| File | Action | Description |
|------|--------|-------------|
| `windPowerCalculator.ts` | **Replace** | New `solarCalculator.ts` |
| `CalculatorPanel.tsx` | **Modify** | Update inputs/outputs |
| `PowerCurveChart.tsx` | **Modify** | X-axis: Irradiance, shape: linear |
| `TurbineDetailHeader.tsx` | **Rename/Modify** | `InverterDetailHeader.tsx` |
| `TurbineMultiSelect.tsx` | **Rename/Modify** | `InverterMultiSelect.tsx` |
| `TurbineMarker.tsx` | **Rename/Modify** | `InverterMarker.tsx` |
| `TurbineKPITile.tsx` | **Modify** | Update metrics shown |
| `DualAxisTimeSeriesChart.tsx` | **Modify** | Y2: Irradiance instead of wind |
| `MapLayerControl.tsx` | **Modify** | Solar-specific layers |

### 6.3 Forecast Module (Module B)

| File | Action | Description |
|------|--------|-------------|
| `ForecastChart.tsx` | **Modify** | Add irradiance driver lane |
| `ForecastControls.tsx` | **Modify** | Update provider options |
| `EvidenceTimeline.tsx` | **Modify** | Solar forecast steps |
| `ForecastEvidenceDrawer.tsx` | **Modify** | Update evidence descriptions |
| `ImpactSummary.tsx` | **Modify** | Solar-specific impacts |
| `ConstraintSelector.tsx` | **Modify** | Solar constraints |
| `BeforeAfterChart.tsx` | **Minor** | Label updates |
| `WhatIfSimulator.tsx` | **Modify** | Solar scenarios |

### 6.4 Health Module (Module C)

| File | Action | Description |
|------|--------|-------------|
| `HealthFilters.tsx` | **Modify** | Solar component filters |
| `CaseWorkbench.tsx` | **Modify** | Update component references |
| `EvidenceTimelinePanel.tsx` | **Modify** | Solar signal descriptions |
| `FleetHealthOverview.tsx` | **Modify** | Solar component matrix |
| `PredictionCard.tsx` | **Minor** | Label updates |

### 6.5 Tickets Module (Module D)

| File | Action | Description |
|------|--------|-------------|
| `TicketFilters.tsx` | **Modify** | Solar component options |
| `KanbanBoard.tsx` | **Minor** | Component type updates |
| `MaintenanceCalendar.tsx` | **Minor** | Label updates |
| `TicketDetail.tsx` | **Minor** | Work plan templates |

---

## 7. Implementation Phases

### Phase 1: Foundation & Theme (Days 1-2)

**Objective**: Establish new color theme and update base configuration

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 1.1 | Update Tailwind color configuration | `tailwind.config.js` | ⬜ |
| 1.2 | Create solar color variables | `src/index.css` | ⬜ |
| 1.3 | Update color utility exports | `src/lib/colors.ts` | ⬜ |
| 1.4 | Update app metadata/branding | `index.html`, `package.json` | ⬜ |
| 1.5 | Update sidebar styling | `Sidebar.tsx` | ⬜ |
| 1.6 | Update status badge colors | `StatusBadge.tsx` | ⬜ |
| 1.7 | Update chart color scheme | `ChartWrapper.tsx` | ⬜ |
| 1.8 | Update loading/empty states | `LoadingSkeleton.tsx`, `EmptyState.tsx` | ⬜ |

**Acceptance Criteria**:
- [ ] New Solar Ember theme visible across all pages
- [ ] No remnants of wind-blue primary color
- [ ] Status colors appropriate for solar context

---

### Phase 2: Type System (Days 2-3)

**Objective**: Transform data models to solar domain

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 2.1 | Update Site type with solar properties | `src/lib/types/site.ts` | ⬜ |
| 2.2 | Create Inverter type (replace Turbine) | `src/lib/types/inverter.ts` | ⬜ |
| 2.3 | Update SCADA type with solar signals | `src/lib/types/scada.ts` | ⬜ |
| 2.4 | Update Health type with solar components | `src/lib/types/health.ts` | ⬜ |
| 2.5 | Update Forecast type with solar drivers | `src/lib/types/forecast.ts` | ⬜ |
| 2.6 | Update type barrel exports | `src/lib/types/index.ts` | ⬜ |
| 2.7 | Create solar calculator module | `src/lib/solarCalculator.ts` | ⬜ |

**Acceptance Criteria**:
- [ ] All types compile without errors
- [ ] Type exports work correctly
- [ ] Calculator functions unit tested

---

### Phase 3: Mock Data (Days 3-5)

**Objective**: Generate realistic solar plant data

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 3.1 | Create UAE solar farm sites | `src/mocks/data/sites.ts` | ✅ |
| 3.2 | Create inverter blocks data | `src/mocks/data/inverters.ts` | ✅ |
| 3.3 | Generate solar SCADA patterns | `src/mocks/data/scada.ts` | ✅ |
| 3.4 | Create solar forecast runs | `src/mocks/data/forecasts.ts` | ✅ |
| 3.5 | Create solar health cases | `src/mocks/data/health.ts` | ✅ |
| 3.6 | Update maintenance tickets | `src/mocks/data/tickets.ts` | ✅ |
| 3.7 | Update MSW handlers | `src/mocks/handlers/*.ts` | ✅ |
| 3.8 | Update static JSON fallbacks | `public/*.json` | ✅ |

**Acceptance Criteria**:
- [x] 5 UAE solar sites with realistic data
- [x] 40+ inverters with proper hierarchy
- [x] SCADA data follows solar daily patterns
- [x] All API endpoints return valid data

---

### Phase 4: Core Components (Days 5-7)

**Objective**: Update shared UI components

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 4.1 | Update navigation labels | `Sidebar.tsx` | ✅ |
| 4.2 | Update KPI card metrics | `KPICard.tsx` | ✅ |
| 4.3 | Update time series chart | `TimeSeriesChart.tsx` | ✅ |
| 4.4 | Update heatmap grid | `HeatmapGrid.tsx` | ✅ |
| 4.5 | Update data table columns | `DataTable.tsx` | ✅ |
| 4.6 | Update evidence drawer | `EvidenceDrawer.tsx` | ✅ |
| 4.7 | Update action bar | `ActionBar.tsx` | ✅ |
| 4.8 | Update uncertainty chart | `UncertaintyChart.tsx` | ✅ |
| 4.9 | Rename turbine hooks → inverter | `src/hooks/useTurbines.ts` | ✅ |
| 4.10 | Update all hook queries | `src/hooks/*.ts` | ✅ |

**Acceptance Criteria**:
- [x] All shared components use solar terminology
- [x] Charts display correct units (W/m², °C)
- [x] Hooks fetch correct endpoints

---

### Phase 5: Feature Modules (Days 7-10)

**Objective**: Transform all four feature modules

#### Module A: Calculator/Map

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 5.1 | Replace power curve with efficiency curve | `PowerCurveChart.tsx` | ⬜ |
| 5.2 | Update calculator panel | `CalculatorPanel.tsx` | ⬜ |
| 5.3 | Rename turbine components → inverter | `Turbine*.tsx` → `Inverter*.tsx` | ⬜ |
| 5.4 | Update map explorer | `MapExplorer.tsx` | ⬜ |
| 5.5 | Update compare view | `CompareTurbines.tsx` → `CompareInverters.tsx` | ⬜ |

#### Module B: Forecast

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 5.6 | Update forecast chart drivers | `ForecastChart.tsx` | ⬜ |
| 5.7 | Update evidence chain | `EvidenceChain.tsx` | ⬜ |
| 5.8 | Update what-if simulator | `WhatIfSimulator.tsx` | ⬜ |

#### Module C: Health

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 5.9 | Update component filters | `HealthFilters.tsx` | ⬜ |
| 5.10 | Update case workbench | `CaseWorkbench.tsx` | ⬜ |
| 5.11 | Update fleet overview | `FleetHealthOverview.tsx` | ⬜ |

#### Module D: Tickets

| # | Task | File(s) | Status |
|---|------|---------|--------|
| 5.12 | Update ticket filters | `TicketFilters.tsx` | ⬜ |
| 5.13 | Update work order templates | `TicketDetail.tsx` | ⬜ |

**Acceptance Criteria**:
- [ ] All four modules functional with solar data
- [ ] No wind-specific terminology visible
- [ ] Calculations produce realistic values

---

### Phase 6: Integration & Testing (Days 10-12)

**Objective**: Final integration and quality assurance

| # | Task | Description | Status |
|---|------|-------------|--------|
| 6.1 | End-to-end navigation test | All routes accessible | ⬜ |
| 6.2 | Data consistency validation | Cross-reference mock data | ⬜ |
| 6.3 | Responsive design check | Mobile/tablet layouts | ⬜ |
| 6.4 | Accessibility audit | WCAG AA compliance | ⬜ |

**Acceptance Criteria**:
- [ ] All pages load without errors
- [ ] No console warnings/errors
- [ ] Build completes successfully
- [ ] Demo flow works end-to-end

---

## 8. File Change Manifest

### Files to CREATE (New)

| File Path | Description |
|-----------|-------------|
| `src/lib/types/inverter.ts` | Inverter type definitions |
| `src/lib/solarCalculator.ts` | Solar calculation functions |
| `src/lib/solarPosition.ts` | Sun position algorithms |
| `src/mocks/data/inverters.ts` | Inverter mock data |
| `src/components/features/calculator/InverterDetailHeader.tsx` | Inverter header component |
| `src/components/features/calculator/InverterMultiSelect.tsx` | Inverter selection |
| `src/components/features/calculator/InverterMarker.tsx` | Map marker for inverters |
| `src/components/features/calculator/EfficiencyCurve.tsx` | Solar efficiency chart |
| `src/hooks/useInverters.ts` | Inverter data hook |

### Files to MODIFY (Major Changes)

| File Path | Change Type |
|-----------|-------------|
| `tailwind.config.js` | Add solar color palette |
| `src/index.css` | Update CSS variables |
| `src/lib/types/site.ts` | Add solar site properties |
| `src/lib/types/scada.ts` | Replace wind signals with solar |
| `src/lib/types/health.ts` | Change component enum |
| `src/lib/types/forecast.ts` | Update forecast drivers |
| `src/mocks/data/sites.ts` | New UAE solar farms |
| `src/mocks/data/scada.ts` | Solar SCADA generation |
| `src/mocks/data/forecasts.ts` | Solar forecast patterns |
| `src/mocks/data/health.ts` | Solar health cases |
| `src/components/features/calculator/CalculatorPanel.tsx` | Solar inputs |
| `src/components/features/calculator/PowerCurveChart.tsx` | Efficiency curve |
| `src/components/features/forecast/EvidenceTimeline.tsx` | Solar evidence |
| `src/components/features/health/HealthFilters.tsx` | Solar components |

### Files to RENAME

| Current Name | New Name |
|--------------|----------|
| `src/lib/types/turbine.ts` | `src/lib/types/inverter.ts` |
| `src/mocks/data/turbines.ts` | `src/mocks/data/inverters.ts` |
| `src/hooks/useTurbines.ts` | `src/hooks/useInverters.ts` |
| `TurbineDetailHeader.tsx` | `InverterDetailHeader.tsx` |
| `TurbineMultiSelect.tsx` | `InverterMultiSelect.tsx` |
| `TurbineMarker.tsx` | `InverterMarker.tsx` |
| `TurbineKPITile.tsx` | `InverterKPITile.tsx` |
| `TurbineAssumptionsCard.tsx` | `InverterAssumptionsCard.tsx` |
| `CompareTurbines.tsx` | `CompareInverters.tsx` |
| `TurbineDetail.tsx` | `InverterDetail.tsx` |

### Files to DELETE

| File Path | Reason |
|-----------|--------|
| `src/components/features/calculator/windPowerCalculator.ts` | Replaced by solarCalculator |

---

## 9. Testing Checklist

### Functional Testing

- [ ] **Site Overview**: Sites display with solar metrics (irradiance, PR, capacity factor)
- [ ] **Inverter List**: All inverters show with correct status indicators
- [ ] **Inverter Detail**: Efficiency curves render correctly
- [ ] **Map View**: Inverter markers positioned correctly
- [ ] **Forecast View**: Irradiance and cloud cover drivers displayed
- [ ] **Health Dashboard**: Solar component matrix shows correct categories
- [ ] **Ticket Board**: Component filters show solar options

### Data Validation

- [ ] **Capacity Factor**: Values in 15-25% range (not 35-45%)
- [ ] **Performance Ratio**: Values in 75-90% range
- [ ] **Irradiance**: Values 0-1200 W/m² (peak)
- [ ] **Module Temperature**: Tracks with irradiance pattern
- [ ] **Inverter Efficiency**: 96-98% typical
- [ ] **Daily Pattern**: Zero production at night

### Visual Testing

- [ ] **Color Theme**: Solar gold/amber primary color throughout
- [ ] **Status Colors**: Green=generating, Amber=limited, Gray=offline
- [ ] **Chart Colors**: Irradiance=yellow, Power=green, Temp=red
- [ ] **Icons**: Solar/sun icons instead of wind icons
- [ ] **Loading States**: New theme colors

### Cross-Browser Testing

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

---

## Appendices

### A. UAE Solar Reference Data

| Site | Location | Capacity | Type |
|------|----------|----------|------|
| Noor Abu Dhabi | Sweihan | 1,177 MW | Bifacial, Single-axis tracker |
| Al Dhafra Solar | Abu Dhabi | 2,000 MW | Bifacial, Single-axis tracker |
| Mohammed bin Rashid Solar Park | Dubai | 5,000 MW (planned) | Mixed |
| DEWA Phase V | Dubai | 900 MW | CSP + PV |
| Shams 1 | Abu Dhabi | 100 MW | CSP |

### B. Solar Industry Glossary

| Term | Definition |
|------|------------|
| **POA** | Plane of Array - irradiance on tilted module surface |
| **GHI** | Global Horizontal Irradiance - total irradiance on flat surface |
| **DNI** | Direct Normal Irradiance - beam irradiance perpendicular to sun |
| **DHI** | Diffuse Horizontal Irradiance - scattered sky irradiance |
| **PR** | Performance Ratio - actual vs theoretical output |
| **MPPT** | Maximum Power Point Tracking - optimizing DC voltage |
| **PID** | Potential Induced Degradation - voltage-related module damage |
| **Soiling** | Dust/dirt accumulation reducing output |
| **Clipping** | Inverter limiting output at max capacity |
| **Curtailment** | Grid-mandated output reduction |
| **String** | Series-connected modules sharing one circuit |
| **Combiner Box** | Aggregates multiple strings to single DC output |
| **NOCT** | Nominal Operating Cell Temperature - standard test condition |

### C. Typical Solar Maintenance Schedule

| Task | Frequency | Duration |
|------|-----------|----------|
| Visual inspection | Monthly | 2-4 hours |
| Module cleaning | Quarterly | 1-2 days |
| Inverter maintenance | Semi-annually | 4-8 hours |
| Thermal imaging survey | Annually | 1-2 days |
| IV curve testing | Annually | 2-3 days |
| Grounding system test | Annually | 4 hours |
| Tracker lubrication | Annually | 1-2 days |
| Full system audit | Bi-annually | 1 week |

### D. Color Code Reference

```css
/* Copy-paste ready color values */

/* Primary - Solar Gold */
--solar-500: #F59E0B;
--solar-400: #FBBF24;
--solar-600: #D97706;

/* Secondary - Ember Red */
--ember-500: #EF4444;
--ember-400: #F87171;
--ember-600: #DC2626;

/* Accent - Sustain Green */
--sustain-500: #10B981;
--sustain-400: #34D399;
--sustain-600: #059669;

/* Background - Obsidian (unchanged) */
--bg-900: #0F1419;
--bg-800: #1A1F2E;
--bg-700: #252A3B;

/* Status */
--generating: #10B981;
--limited: #F59E0B;
--offline: #6B7280;
--fault: #EF4444;
--maintenance: #3B82F6;
```

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-14 | Claude | Initial comprehensive plan |

---

**Next Steps**: Begin Phase 1 implementation by updating Tailwind configuration and CSS variables.
