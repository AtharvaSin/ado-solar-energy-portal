import { FC, useMemo, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

/**
 * Row configuration for heatmap
 */
export interface HeatmapRow {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
}

/**
 * Column configuration for heatmap
 */
export interface HeatmapColumn {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
}

/**
 * Cell data structure
 */
export interface HeatmapCellData {
  /** Row ID */
  rowId: string;
  /** Column ID */
  colId: string;
  /** Value (0-100 scale for color mapping) */
  value: number;
  /** Optional tooltip text */
  tooltip?: string;
  /** Optional custom color override */
  color?: string;
}

export interface HeatmapGridProps {
  /** Row definitions */
  rows: HeatmapRow[];
  /** Column definitions */
  columns: HeatmapColumn[];
  /** Cell data - can be array or Map for efficient lookup */
  data: HeatmapCellData[] | Map<string, number>;
  /** Callback when a cell is clicked */
  onCellClick?: (rowId: string, colId: string, value: number) => void;
  /** Cell size in pixels */
  cellSize?: number;
  /** Gap between cells in pixels */
  cellGap?: number;
  /** Show row labels */
  showRowLabels?: boolean;
  /** Show column labels */
  showColumnLabels?: boolean;
  /** Color scale mode */
  colorMode?: 'health' | 'performance' | 'custom';
  /** Custom color stops (for colorMode='custom') */
  customColors?: { value: number; color: string }[];
  /** Show value on hover tooltip */
  showTooltip?: boolean;
  /** Value format function for tooltip */
  valueFormatter?: (value: number) => string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Default health color scale (green to red)
 * High values (100) = healthy/green
 * Low values (0) = critical/red
 */
const healthColorScale = [
  { value: 0, color: '#EF4444' },   // Critical red
  { value: 25, color: '#F97316' },  // High orange
  { value: 50, color: '#EAB308' },  // Medium yellow
  { value: 75, color: '#22C55E' },  // Good green
  { value: 100, color: '#22C55E' }, // Full green
];

/**
 * Performance color scale (cyan based)
 * Good for showing intensity/activity
 */
const performanceColorScale = [
  { value: 0, color: '#1A1F2E' },   // obsidian-800 (empty)
  { value: 25, color: '#0c4a6e' },  // wind-900
  { value: 50, color: '#0284c7' },  // wind-600
  { value: 75, color: '#0EA5E9' },  // wind-500
  { value: 100, color: '#00D4FF' }, // aurora-cyan
];

/**
 * Interpolate between two colors based on ratio
 */
const interpolateColor = (color1: string, color2: string, ratio: number): string => {
  const hexToRgb = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
      : [0, 0, 0];
  };

  const rgbToHex = (r: number, g: number, b: number): string => {
    return `#${[r, g, b]
      .map((x) => {
        const hex = Math.round(x).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      })
      .join('')}`;
  };

  const [r1, g1, b1] = hexToRgb(color1);
  const [r2, g2, b2] = hexToRgb(color2);

  const r = r1 + (r2 - r1) * ratio;
  const g = g1 + (g2 - g1) * ratio;
  const b = b1 + (b2 - b1) * ratio;

  return rgbToHex(r, g, b);
};

/**
 * Get color for a value based on color scale
 */
const getColorForValue = (
  value: number,
  colorScale: { value: number; color: string }[]
): string => {
  // Clamp value to 0-100
  const clampedValue = Math.max(0, Math.min(100, value));

  // Find the two color stops to interpolate between
  let lowerStop = colorScale[0];
  let upperStop = colorScale[colorScale.length - 1];

  for (let i = 0; i < colorScale.length - 1; i++) {
    if (colorScale[i].value <= clampedValue && colorScale[i + 1].value >= clampedValue) {
      lowerStop = colorScale[i];
      upperStop = colorScale[i + 1];
      break;
    }
  }

  // Calculate interpolation ratio
  const range = upperStop.value - lowerStop.value;
  const ratio = range === 0 ? 0 : (clampedValue - lowerStop.value) / range;

  return interpolateColor(lowerStop.color, upperStop.color, ratio);
};

/**
 * Create cell key from row and column IDs
 */
const createCellKey = (rowId: string, colId: string): string => `${rowId}:${colId}`;

/**
 * HeatmapGrid - Matrix visualization for fleet health and metrics
 * Shows color-coded cells in a grid with row/column labels
 */
export const HeatmapGrid: FC<HeatmapGridProps> = ({
  rows,
  columns,
  data,
  onCellClick,
  cellSize = 32,
  cellGap = 2,
  showRowLabels = true,
  showColumnLabels = true,
  colorMode = 'health',
  customColors,
  showTooltip = true,
  valueFormatter = (v) => `${v.toFixed(0)}%`,
  className,
}) => {
  const [hoveredCell, setHoveredCell] = useState<{ rowId: string; colId: string } | null>(null);

  // Build data lookup map
  const dataMap = useMemo(() => {
    if (data instanceof Map) {
      return data;
    }

    const map = new Map<string, { value: number; tooltip?: string; color?: string }>();
    data.forEach((cell) => {
      map.set(createCellKey(cell.rowId, cell.colId), {
        value: cell.value,
        tooltip: cell.tooltip,
        color: cell.color,
      });
    });
    return map;
  }, [data]);

  // Get color scale based on mode
  const colorScale = useMemo(() => {
    switch (colorMode) {
      case 'performance':
        return performanceColorScale;
      case 'custom':
        return customColors || healthColorScale;
      default:
        return healthColorScale;
    }
  }, [colorMode, customColors]);

  // Get cell value and color
  const getCellData = useCallback(
    (rowId: string, colId: string): { value: number; color: string; tooltip?: string } => {
      const key = createCellKey(rowId, colId);
      const cellData = dataMap.get(key);

      if (!cellData) {
        return { value: -1, color: '#1A1F2E' }; // No data - dark background
      }

      const value = typeof cellData === 'number' ? cellData : cellData.value;
      const customColor = typeof cellData === 'object' ? cellData.color : undefined;
      const tooltip = typeof cellData === 'object' ? cellData.tooltip : undefined;

      return {
        value,
        color: customColor || getColorForValue(value, colorScale),
        tooltip,
      };
    },
    [dataMap, colorScale]
  );

  // Handle cell click
  const handleCellClick = useCallback(
    (rowId: string, colId: string) => {
      if (onCellClick) {
        const { value } = getCellData(rowId, colId);
        onCellClick(rowId, colId, value);
      }
    },
    [onCellClick, getCellData]
  );

  // Calculate grid dimensions
  const labelWidth = showRowLabels ? 80 : 0;
  const labelHeight = showColumnLabels ? 24 : 0;

  // Handle empty state
  if (rows.length === 0 || columns.length === 0) {
    return (
      <div
        className={cn(
          'flex items-center justify-center p-8 bg-obsidian-800 border border-obsidian-700 rounded-lg text-text-secondary',
          className
        )}
      >
        No data available
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* Scrollable container */}
      <div className="overflow-auto">
        <div
          className="inline-block"
          style={{
            minWidth: labelWidth + columns.length * (cellSize + cellGap),
          }}
        >
          {/* Column labels */}
          {showColumnLabels && (
            <div
              className="flex"
              style={{ paddingLeft: labelWidth, height: labelHeight }}
            >
              {columns.map((col) => (
                <div
                  key={col.id}
                  className="flex items-end justify-center text-text-secondary text-xs truncate"
                  style={{
                    width: cellSize,
                    marginRight: cellGap,
                  }}
                  title={col.label}
                >
                  <span
                    className="transform -rotate-45 origin-bottom-left whitespace-nowrap"
                    style={{ maxWidth: cellSize * 1.5 }}
                  >
                    {col.label.length > 5 ? col.label.slice(0, 5) : col.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Grid rows */}
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center"
              style={{ marginBottom: cellGap }}
            >
              {/* Row label */}
              {showRowLabels && (
                <div
                  className="flex items-center text-text-secondary text-xs truncate pr-2"
                  style={{ width: labelWidth }}
                  title={row.label}
                >
                  {row.label}
                </div>
              )}

              {/* Cells */}
              {columns.map((col) => {
                const { value, color, tooltip } = getCellData(row.id, col.id);
                const isHovered =
                  hoveredCell?.rowId === row.id && hoveredCell?.colId === col.id;
                const hasData = value >= 0;

                return (
                  <div
                    key={col.id}
                    className={cn(
                      'relative rounded-sm transition-all duration-150',
                      hasData && onCellClick && 'cursor-pointer',
                      isHovered && 'ring-2 ring-aurora-cyan ring-offset-1 ring-offset-obsidian-800'
                    )}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      marginRight: cellGap,
                      backgroundColor: color,
                    }}
                    onClick={() => hasData && handleCellClick(row.id, col.id)}
                    onMouseEnter={() => setHoveredCell({ rowId: row.id, colId: col.id })}
                    onMouseLeave={() => setHoveredCell(null)}
                    role={onCellClick ? 'button' : undefined}
                    tabIndex={onCellClick && hasData ? 0 : undefined}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && hasData) {
                        handleCellClick(row.id, col.id);
                      }
                    }}
                    aria-label={
                      hasData
                        ? `${row.label}, ${col.label}: ${valueFormatter(value)}`
                        : `${row.label}, ${col.label}: No data`
                    }
                  >
                    {/* Tooltip */}
                    {showTooltip && isHovered && hasData && (
                      <div
                        className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2
                                   bg-obsidian-800/95 backdrop-blur-sm border border-obsidian-600
                                   rounded-lg px-2 py-1 shadow-lg whitespace-nowrap"
                      >
                        <div className="text-xs">
                          <span className="text-text-secondary">{row.label}</span>
                          <span className="text-text-muted mx-1">/</span>
                          <span className="text-text-secondary">{col.label}</span>
                        </div>
                        <div className="text-sm text-text-primary font-medium">
                          {tooltip || valueFormatter(value)}
                        </div>
                        {/* Tooltip arrow */}
                        <div
                          className="absolute top-full left-1/2 transform -translate-x-1/2
                                     border-4 border-transparent border-t-obsidian-600"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Color scale legend */}
      <div className="mt-4 flex items-center justify-center gap-2">
        <span className="text-text-secondary text-xs">
          {colorMode === 'health' ? 'Critical' : 'Low'}
        </span>
        <div className="flex h-2 rounded overflow-hidden">
          {colorScale.map((stop, index) => (
            <div
              key={index}
              className="w-6"
              style={{ backgroundColor: stop.color }}
            />
          ))}
        </div>
        <span className="text-text-secondary text-xs">
          {colorMode === 'health' ? 'Healthy' : 'High'}
        </span>
      </div>
    </div>
  );
};

/**
 * Pre-configured heatmap for turbine fleet health
 */
export interface FleetHealthHeatmapProps {
  /** Turbine IDs (rows) */
  turbines: { id: string; name: string }[];
  /** Metric categories (columns) */
  metrics: { id: string; name: string }[];
  /** Health scores (0-100) keyed by "turbineId:metricId" */
  healthScores: Map<string, number> | Record<string, number>;
  /** Callback when a cell is clicked */
  onCellClick?: (turbineId: string, metricId: string, value: number) => void;
  /** Additional CSS classes */
  className?: string;
}

export const FleetHealthHeatmap: FC<FleetHealthHeatmapProps> = ({
  turbines,
  metrics,
  healthScores,
  onCellClick,
  className,
}) => {
  // Convert health scores to heatmap data format
  const data = useMemo(() => {
    const scoreMap = healthScores instanceof Map
      ? healthScores
      : new Map(Object.entries(healthScores));

    const cellData: HeatmapCellData[] = [];

    turbines.forEach((turbine) => {
      metrics.forEach((metric) => {
        const key = `${turbine.id}:${metric.id}`;
        const value = scoreMap.get(key);

        if (value !== undefined) {
          cellData.push({
            rowId: turbine.id,
            colId: metric.id,
            value,
          });
        }
      });
    });

    return cellData;
  }, [turbines, metrics, healthScores]);

  return (
    <HeatmapGrid
      rows={turbines.map((t) => ({ id: t.id, label: t.name }))}
      columns={metrics.map((m) => ({ id: m.id, label: m.name }))}
      data={data}
      onCellClick={onCellClick}
      colorMode="health"
      cellSize={28}
      cellGap={2}
      className={className}
    />
  );
};
