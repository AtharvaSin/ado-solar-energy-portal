/**
 * Chart Utilities
 *
 * Shared constants and utility functions for chart components.
 * Updated for Solar Energy theme.
 */

/**
 * Available colors for inverter/asset lines in comparison charts
 * Solar-themed color palette
 */
export const INVERTER_COLORS = [
  '#10B981', // Sustain green (primary)
  '#F59E0B', // Solar gold
  '#8B5CF6', // Aurora purple
  '#EF4444', // Ember red
  '#3B82F6', // Info blue
];

// Legacy alias for backward compatibility
export const TURBINE_COLORS = INVERTER_COLORS;

/**
 * Chart color palette for different data types
 */
export const CHART_COLORS = {
  // Primary metrics
  power: '#10B981',           // Green - power output
  irradiance: '#FBBF24',      // Yellow/Gold - solar irradiance
  temperature: '#EF4444',     // Red - temperature
  efficiency: '#8B5CF6',      // Purple - efficiency/AI

  // Forecast bands
  forecastP50: '#F59E0B',     // Solar gold - median
  forecastP10: '#D97706',     // Darker gold - low
  forecastP90: '#FCD34D',     // Lighter gold - high
  forecastBand: 'rgba(245, 158, 11, 0.2)', // Transparent gold

  // Status colors
  generating: '#10B981',
  limited: '#F59E0B',
  offline: '#6B7280',
  fault: '#EF4444',

  // Grid and axis
  grid: '#252A3B',
  axis: '#3A4256',
  text: '#94A3B8',
};

/**
 * Comparison data point for multi-inverter charts
 */
export interface ComparisonDataPoint {
  /** Timestamp */
  timestamp: number;
  /** Dynamic inverter values keyed by inverter ID */
  [key: string]: number;
}

/**
 * Generate mock time series data for comparison chart
 * Simulates solar production pattern (zero at night, peak at noon)
 * @param inverterIds - Array of inverter IDs to generate data for
 * @param hours - Number of hours of data (default: 24)
 * @param baseValues - Optional base values for each inverter
 * @returns Array of comparison data points
 */
export function generateComparisonData(
  inverterIds: string[],
  hours: number = 24,
  baseValues: Record<string, number> = {}
): ComparisonDataPoint[] {
  const data: ComparisonDataPoint[] = [];
  const now = Date.now();
  const interval = 15 * 60 * 1000; // 15 minutes
  const points = (hours * 60) / 15;

  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * interval;
    const point: ComparisonDataPoint = { timestamp };

    // Create a solar-like daily pattern (peaks at noon, zero at night)
    const date = new Date(timestamp);
    const hourOfDay = date.getHours() + date.getMinutes() / 60;

    // Solar production pattern: sunrise ~6am, sunset ~6pm, peak at noon
    let solarFactor = 0;
    if (hourOfDay >= 6 && hourOfDay <= 18) {
      // Sinusoidal curve peaking at noon (hour 12)
      const normalizedHour = (hourOfDay - 6) / 12; // 0 to 1 from sunrise to sunset
      solarFactor = Math.sin(normalizedHour * Math.PI);
    }

    inverterIds.forEach((id) => {
      const baseValue = baseValues[id] ?? 2500; // 2.5 MW typical inverter
      // Add some randomness for cloud variation
      const cloudVariation = 0.9 + Math.random() * 0.2;
      point[id] = baseValue * solarFactor * cloudVariation;
    });

    data.push(point);
  }

  return data;
}

/**
 * Generate irradiance pattern data
 * @param hours - Number of hours
 * @returns Array of irradiance values (W/m²)
 */
export function generateIrradianceData(hours: number = 24): { timestamp: number; irradiance: number }[] {
  const data: { timestamp: number; irradiance: number }[] = [];
  const now = Date.now();
  const interval = 15 * 60 * 1000;
  const points = (hours * 60) / 15;

  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * interval;
    const date = new Date(timestamp);
    const hourOfDay = date.getHours() + date.getMinutes() / 60;

    let irradiance = 0;
    if (hourOfDay >= 6 && hourOfDay <= 18) {
      const normalizedHour = (hourOfDay - 6) / 12;
      // Peak irradiance around 1000 W/m²
      irradiance = 1000 * Math.sin(normalizedHour * Math.PI);
      // Add cloud variation
      irradiance *= 0.85 + Math.random() * 0.3;
    }

    data.push({ timestamp, irradiance: Math.max(0, irradiance) });
  }

  return data;
}
