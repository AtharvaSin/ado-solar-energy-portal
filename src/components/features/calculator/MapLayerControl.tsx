/**
 * MapLayerControl Component
 *
 * Toggle control for showing/hiding map layers (sites, turbines).
 */

import { FC } from 'react';
import { Layers, MapPin, Wind } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface LayerVisibility {
  sites: boolean;
  turbines: boolean;
}

export interface MapLayerControlProps {
  layers: LayerVisibility;
  onToggleLayer: (layer: keyof LayerVisibility) => void;
  className?: string;
}

/**
 * MapLayerControl - Layer toggle control for the map
 */
export const MapLayerControl: FC<MapLayerControlProps> = ({
  layers,
  onToggleLayer,
  className,
}) => {
  return (
    <div
      className={cn(
        'absolute top-4 right-4 z-[1000]',
        'bg-obsidian-800 border border-obsidian-600 rounded-lg p-2',
        'shadow-lg',
        className
      )}
    >
      <div className="flex items-center gap-1 mb-2 px-2">
        <Layers className="w-4 h-4 text-text-secondary" />
        <span className="text-xs text-text-secondary font-medium">Layers</span>
      </div>
      <div className="flex flex-col gap-1">
        <button
          onClick={() => onToggleLayer('sites')}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded text-sm transition-colors',
            layers.sites
              ? 'bg-aurora-cyan/20 text-aurora-cyan'
              : 'text-text-secondary hover:bg-obsidian-700'
          )}
        >
          <MapPin className="w-4 h-4" />
          <span>Sites</span>
          <span
            className={cn(
              'ml-auto w-2 h-2 rounded-full',
              layers.sites ? 'bg-aurora-cyan' : 'bg-obsidian-600'
            )}
          />
        </button>
        <button
          onClick={() => onToggleLayer('turbines')}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded text-sm transition-colors',
            layers.turbines
              ? 'bg-status-success/20 text-status-success'
              : 'text-text-secondary hover:bg-obsidian-700'
          )}
        >
          <Wind className="w-4 h-4" />
          <span>Turbines</span>
          <span
            className={cn(
              'ml-auto w-2 h-2 rounded-full',
              layers.turbines ? 'bg-status-success' : 'bg-obsidian-600'
            )}
          />
        </button>
      </div>
    </div>
  );
};
