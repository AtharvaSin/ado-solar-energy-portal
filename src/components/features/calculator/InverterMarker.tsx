/**
 * InverterMarker Component
 *
 * Custom Leaflet marker for solar inverters with status-based colors.
 * Includes hover tooltip and click selection functionality.
 */

import { FC, useMemo } from 'react';
import { Marker, Tooltip } from 'react-leaflet';
import L from 'leaflet';

import type { Inverter, InverterStatus } from '@/lib/types';
import { formatNumber } from '@/lib/utils';

export interface InverterMarkerProps {
  inverter: Inverter;
  currentPowerKw?: number;
  isSelected?: boolean;
  onSelect?: (inverter: Inverter) => void;
}

/**
 * Get marker color based on inverter status
 */
const getStatusColor = (status: InverterStatus): string => {
  switch (status) {
    case 'generating':
      return '#22C55E'; // Green
    case 'limited':
      return '#EAB308'; // Yellow
    case 'standby':
      return '#3B82F6'; // Blue
    case 'offline':
      return '#EF4444'; // Red
    case 'fault':
      return '#EF4444'; // Red
    case 'maintenance':
      return '#8B5CF6'; // Purple
    default:
      return '#64748B'; // Muted
  }
};

/**
 * Get status display label
 */
const getStatusLabel = (status: InverterStatus): string => {
  switch (status) {
    case 'generating':
      return 'Generating';
    case 'limited':
      return 'Limited';
    case 'standby':
      return 'Standby';
    case 'offline':
      return 'Offline';
    case 'fault':
      return 'Fault';
    case 'maintenance':
      return 'Maintenance';
    default:
      return 'Unknown';
  }
};

/**
 * Create custom SVG icon for inverter marker
 */
const createInverterIcon = (
  status: InverterStatus,
  isSelected: boolean
): L.DivIcon => {
  const color = getStatusColor(status);
  const size = isSelected ? 32 : 24;
  const strokeWidth = isSelected ? 3 : 2;

  const svgIcon = `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <rect
        x="4"
        y="4"
        width="16"
        height="16"
        rx="2"
        fill="${color}"
        fill-opacity="0.3"
        stroke="${color}"
        stroke-width="${strokeWidth}"
      />
      <rect
        x="8"
        y="8"
        width="8"
        height="8"
        rx="1"
        fill="${color}"
      />
      ${isSelected ? `<rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="4,2"/>` : ''}
    </svg>
  `;

  return L.divIcon({
    html: svgIcon,
    className: 'inverter-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

/**
 * InverterMarker - Interactive map marker for solar inverters
 */
export const InverterMarker: FC<InverterMarkerProps> = ({
  inverter,
  currentPowerKw = 0,
  isSelected = false,
  onSelect,
}) => {
  const icon = useMemo(
    () => createInverterIcon(inverter.status, isSelected),
    [inverter.status, isSelected]
  );

  const handleClick = (): void => {
    if (onSelect) {
      onSelect(inverter);
    }
  };

  return (
    <Marker
      position={[inverter.latitude, inverter.longitude]}
      icon={icon}
      eventHandlers={{
        click: handleClick,
      }}
    >
      <Tooltip
        direction="top"
        offset={[0, -12]}
        opacity={1}
        className="inverter-tooltip"
      >
        <div className="bg-obsidian-800 border border-obsidian-600 rounded-lg p-3 shadow-lg min-w-[160px]">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="font-semibold text-text-primary">
              {inverter.name}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: `${getStatusColor(inverter.status)}20`,
                color: getStatusColor(inverter.status),
              }}
            >
              {getStatusLabel(inverter.status)}
            </span>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-text-secondary">
              <span>Power:</span>
              <span className="text-text-primary font-medium">
                {formatNumber(currentPowerKw, 0)} kW
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Rated:</span>
              <span className="text-text-primary">
                {formatNumber(inverter.ratedPowerKwac, 0)} kWac
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Model:</span>
              <span className="text-text-primary text-xs">{inverter.model}</span>
            </div>
          </div>
        </div>
      </Tooltip>
    </Marker>
  );
};

// Legacy aliases for backward compatibility
export { InverterMarker as TurbineMarker };
export type { InverterMarkerProps as TurbineMarkerProps };
