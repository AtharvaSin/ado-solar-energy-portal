/**
 * Trend Calculation Utilities
 *
 * Centralized utilities for calculating and displaying trend information
 * across KPI cards, sparklines, and forecast components.
 */

/**
 * Direction of a value trend
 */
export type TrendDirection = 'up' | 'down' | 'flat';

/**
 * Trend information with direction and percentage change
 */
export interface TrendInfo {
  direction: TrendDirection;
  percentage: number;
}

/**
 * Calculate trend direction based on current vs previous value
 * @param current - Current value
 * @param previous - Previous value to compare against
 * @param thresholdPercent - Percentage threshold to consider as "flat" (default: 1%)
 * @returns TrendDirection or undefined if previous is undefined
 */
export function calculateTrendDirection(
  current: number,
  previous: number | undefined,
  thresholdPercent: number = 1
): TrendDirection | undefined {
  if (previous === undefined || previous === 0) return undefined;

  const diff = current - previous;
  const threshold = Math.abs(previous) * (thresholdPercent / 100);

  if (diff > threshold) return 'up';
  if (diff < -threshold) return 'down';
  return 'flat';
}

/**
 * Calculate percentage change between two values
 * @param current - Current value
 * @param previous - Previous value to compare against
 * @returns Percentage change or undefined if previous is undefined/zero
 */
export function calculateTrendPercentage(
  current: number,
  previous: number | undefined
): number | undefined {
  if (previous === undefined || previous === 0) return undefined;
  return ((current - previous) / previous) * 100;
}

/**
 * Calculate complete trend info from data array
 * Compares last value to first value
 * @param data - Array of numeric values
 * @param flatThreshold - Percentage threshold to consider as neutral (default: 0.1%)
 * @returns TrendInfo with direction and percentage
 */
export function calculateTrendFromData(
  data: number[],
  flatThreshold: number = 0.1
): TrendInfo {
  if (data.length < 2) {
    return { direction: 'flat', percentage: 0 };
  }

  const first = data[0];
  const last = data[data.length - 1];

  if (first === 0) {
    return { direction: 'flat', percentage: 0 };
  }

  const percentage = ((last - first) / first) * 100;

  if (Math.abs(percentage) < flatThreshold) {
    return { direction: 'flat', percentage: 0 };
  }

  return {
    direction: percentage > 0 ? 'up' : 'down',
    percentage: Math.abs(percentage),
  };
}

/**
 * Get Tailwind color class for trend direction
 * @param trend - Trend direction
 * @param options - Optional configuration for custom colors
 * @returns Tailwind color class string
 */
export function getTrendColorClass(
  trend: TrendDirection | undefined,
  options?: {
    upColor?: string;
    downColor?: string;
    flatColor?: string;
    defaultColor?: string;
  }
): string {
  const {
    upColor = 'text-status-success',
    downColor = 'text-status-critical',
    flatColor = 'text-text-muted',
    defaultColor = 'text-text-secondary',
  } = options ?? {};

  switch (trend) {
    case 'up':
      return upColor;
    case 'down':
      return downColor;
    case 'flat':
      return flatColor;
    default:
      return defaultColor;
  }
}

/**
 * Get hex color for trend direction (for SVG/charts)
 * @param trend - Trend direction
 * @returns Hex color string
 */
export function getTrendHexColor(trend: TrendDirection | undefined): string {
  switch (trend) {
    case 'up':
      return '#22C55E'; // status-success
    case 'down':
      return '#EF4444'; // status-critical
    case 'flat':
    default:
      return '#94A3B8'; // text-muted
  }
}

/**
 * Format trend value for display
 * @param value - Trend percentage value
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted string with sign and percent symbol
 */
export function formatTrendValue(value: number | undefined, decimals: number = 1): string {
  if (value === undefined) return '';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}
