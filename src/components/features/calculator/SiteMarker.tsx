/**
 * SiteMarker Component
 *
 * Leaflet circle marker for solar plant site boundaries.
 * Shows site location with semi-transparent fill and click selection.
 */

import { FC, useMemo } from 'react';
import { Circle, Tooltip } from 'react-leaflet';

import type { Site, SiteStatus } from '@/lib/types';
import { formatNumber } from '@/lib/utils';

export interface SiteMarkerProps {
  site: Site;
  isSelected?: boolean;
  onSelect?: (site: Site) => void;
  currentPowerKw?: number;
  capacityFactor?: number;
}

/**
 * Get circle color based on site status
 */
const getStatusColor = (status: SiteStatus): string => {
  switch (status) {
    case 'operational':
      return '#00D4FF'; // Aurora cyan
    case 'partial_outage':
      return '#EAB308'; // Yellow
    case 'offline':
      return '#EF4444'; // Red
    case 'maintenance':
      return '#3B82F6'; // Blue
    case 'commissioning':
      return '#8B5CF6'; // Purple
    default:
      return '#64748B'; // Muted
  }
};

/**
 * Get status display label
 */
const getStatusLabel = (status: SiteStatus): string => {
  switch (status) {
    case 'operational':
      return 'Operational';
    case 'partial_outage':
      return 'Partial Outage';
    case 'offline':
      return 'Offline';
    case 'maintenance':
      return 'Maintenance';
    case 'commissioning':
      return 'Commissioning';
    default:
      return 'Unknown';
  }
};

/**
 * Calculate circle radius based on site capacity
 * Larger sites get larger circles
 */
const calculateRadius = (capacityKwp: number): number => {
  // Base radius with scaling based on capacity
  const baseRadius = 15000; // 15km minimum
  const scaleFactor = Math.sqrt(capacityKwp / 50000); // Scale by square root of capacity
  return Math.max(baseRadius, baseRadius * scaleFactor);
};

/**
 * SiteMarker - Circle marker for solar plant site boundaries
 */
export const SiteMarker: FC<SiteMarkerProps> = ({
  site,
  isSelected = false,
  onSelect,
  currentPowerKw = 0,
  capacityFactor = 0,
}) => {
  const color = useMemo(() => getStatusColor(site.status), [site.status]);
  const radius = useMemo(
    () => calculateRadius(site.totalCapacityKwp),
    [site.totalCapacityKwp]
  );

  const handleClick = (): void => {
    if (onSelect) {
      onSelect(site);
    }
  };

  return (
    <Circle
      center={[site.latitude, site.longitude]}
      radius={radius}
      pathOptions={{
        color: color,
        weight: isSelected ? 3 : 2,
        opacity: isSelected ? 1 : 0.7,
        fillColor: color,
        fillOpacity: isSelected ? 0.2 : 0.1,
        dashArray: isSelected ? undefined : '5,5',
      }}
      eventHandlers={{
        click: handleClick,
      }}
    >
      <Tooltip
        direction="top"
        offset={[0, -10]}
        opacity={1}
        className="site-tooltip"
      >
        <div className="bg-obsidian-800 border border-obsidian-600 rounded-lg p-3 shadow-lg min-w-[200px]">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="font-semibold text-text-primary">{site.name}</span>
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: `${color}20`,
                color: color,
              }}
            >
              {getStatusLabel(site.status)}
            </span>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-text-secondary">
              <span>Current Power:</span>
              <span className="text-text-primary font-medium">
                {formatNumber(currentPowerKw / 1000, 1)} MW
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Capacity:</span>
              <span className="text-text-primary">
                {formatNumber(site.totalCapacityKwp / 1000, 1)} MWp
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Capacity Factor:</span>
              <span className="text-text-primary">
                {formatNumber(capacityFactor, 1)}%
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Inverters:</span>
              <span className="text-text-primary">{site.inverterCount}</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Region:</span>
              <span className="text-text-primary text-xs">{site.region}</span>
            </div>
          </div>
        </div>
      </Tooltip>
    </Circle>
  );
};
