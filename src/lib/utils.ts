import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';

/**
 * Merge Tailwind CSS classes with clsx
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a date to a human-readable string
 */
export function formatDate(date: string | Date, formatStr: string = 'PP'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatStr);
}

/**
 * Format a date to a relative time string (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

/**
 * Format a number with thousands separators
 */
export function formatNumber(value: number, decimals: number = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format power value with appropriate unit (kW or MW)
 */
export function formatPower(kw: number, preferredUnit: 'kW' | 'MW' = 'kW'): string {
  if (preferredUnit === 'MW' || kw >= 1000) {
    return `${formatNumber(kw / 1000, 2)} MW`;
  }
  return `${formatNumber(kw, 0)} kW`;
}

/**
 * Format energy value with appropriate unit (kWh or MWh)
 */
export function formatEnergy(kwh: number, preferredUnit: 'kWh' | 'MWh' = 'kWh'): string {
  if (preferredUnit === 'MWh' || kwh >= 1000) {
    return `${formatNumber(kwh / 1000, 2)} MWh`;
  }
  return `${formatNumber(kwh, 0)} kWh`;
}

/**
 * Format wind speed with unit
 */
export function formatWindSpeed(ms: number): string {
  return `${formatNumber(ms, 1)} m/s`;
}

/**
 * Format percentage value
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${formatNumber(value, decimals)}%`;
}

/**
 * Get status color class based on severity
 */
export function getStatusColorClass(severity: 'critical' | 'high' | 'medium' | 'low' | 'success'): string {
  const colorMap = {
    critical: 'text-status-critical',
    high: 'text-status-high',
    medium: 'text-status-medium',
    low: 'text-aurora-cyan',
    success: 'text-status-success',
  };
  return colorMap[severity] || 'text-text-secondary';
}

/**
 * Get background color class for status badge
 */
export function getStatusBadgeClass(severity: 'critical' | 'high' | 'medium' | 'low' | 'success'): string {
  const classMap = {
    critical: 'badge-critical',
    high: 'badge-high',
    medium: 'badge-medium',
    low: 'badge-low',
    success: 'badge-success',
  };
  return classMap[severity] || 'badge-low';
}

/**
 * Truncate text with ellipsis
 */
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return `${str.slice(0, length)}...`;
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Delay utility for simulating network latency
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate capacity factor
 */
export function calculateCapacityFactor(actualOutput: number, ratedCapacity: number, hours: number): number {
  if (ratedCapacity === 0 || hours === 0) return 0;
  return (actualOutput / (ratedCapacity * hours)) * 100;
}

/**
 * Convert temperature from Celsius to Fahrenheit
 */
export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

/**
 * Safe JSON parse with fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}
