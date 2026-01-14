import { FC, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { calculateTrendFromData } from '@/lib/trends';

export interface SparklineProps {
  /** Array of numeric values to display */
  data: number[];
  /** Width in pixels */
  width?: number;
  /** Height in pixels */
  height?: number;
  /** Line color (CSS color value) */
  color?: string;
  /** Show trend indicator (up/down arrow with percentage) */
  showTrend?: boolean;
  /** Show area fill under the line */
  showFill?: boolean;
  /** Stroke width for the line */
  strokeWidth?: number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Calculate trend using shared utility
 * Maps the result to the component's expected format
 */
const calculateTrend = (data: number[]): { percentage: number; direction: 'up' | 'down' | 'neutral' } => {
  const result = calculateTrendFromData(data);
  return {
    percentage: result.percentage,
    direction: result.direction === 'flat' ? 'neutral' : result.direction,
  };
};

/**
 * Convert data points to SVG path
 */
const createSparklinePath = (
  data: number[],
  width: number,
  height: number,
  padding: number = 2
): { linePath: string; areaPath: string } => {
  if (data.length === 0) {
    return { linePath: '', areaPath: '' };
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1; // Avoid division by zero

  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  // Scale data points to fit within bounds
  const points = data.map((value, index) => {
    const x = padding + (index / (data.length - 1)) * usableWidth;
    // Invert Y because SVG Y-axis goes downward
    const y = padding + usableHeight - ((value - min) / range) * usableHeight;
    return { x, y };
  });

  // Handle single point
  if (points.length === 1) {
    const { x, y } = points[0];
    return {
      linePath: `M ${x} ${y} L ${x + 1} ${y}`,
      areaPath: `M ${x} ${height} L ${x} ${y} L ${x + 1} ${y} L ${x + 1} ${height} Z`,
    };
  }

  // Create smooth curve using quadratic bezier curves
  let linePath = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;

    if (i === 0) {
      linePath += ` Q ${current.x} ${current.y}, ${midX} ${midY}`;
    } else {
      linePath += ` Q ${current.x} ${current.y}, ${midX} ${midY}`;
    }
  }

  // Connect to the last point
  const lastPoint = points[points.length - 1];
  linePath += ` T ${lastPoint.x} ${lastPoint.y}`;

  // Create area path (line path + close to bottom)
  const areaPath = `${linePath} L ${lastPoint.x} ${height} L ${points[0].x} ${height} Z`;

  return { linePath, areaPath };
};

/**
 * Sparkline - Inline mini chart for tables and cards
 * Uses pure SVG for minimal overhead (no recharts dependency)
 */
export const Sparkline: FC<SparklineProps> = ({
  data,
  width = 100,
  height = 24,
  color = '#00D4FF', // aurora-cyan
  showTrend = false,
  showFill = false,
  strokeWidth = 1.5,
  className,
}) => {
  // Calculate paths and trend
  const { linePath, areaPath, trend } = useMemo(() => {
    const paths = createSparklinePath(data, width, height);
    const trendData = calculateTrend(data);
    return { ...paths, trend: trendData };
  }, [data, width, height]);

  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div
        className={cn('flex items-center justify-center', className)}
        style={{ width, height }}
      >
        <span className="text-text-muted text-xs">--</span>
      </div>
    );
  }

  // Get trend color
  const getTrendColor = (): string => {
    switch (trend.direction) {
      case 'up':
        return '#22C55E'; // status-success
      case 'down':
        return '#EF4444'; // status-critical
      default:
        return '#94A3B8'; // text-secondary
    }
  };

  // Render trend icon
  const TrendIcon = (): JSX.Element => {
    const iconProps = { className: 'w-3 h-3', strokeWidth: 2 };

    switch (trend.direction) {
      case 'up':
        return <TrendingUp {...iconProps} />;
      case 'down':
        return <TrendingDown {...iconProps} />;
      default:
        return <Minus {...iconProps} />;
    }
  };

  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      {/* SVG Sparkline */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        {/* Gradient definition for area fill */}
        {showFill && (
          <defs>
            <linearGradient
              id={`sparkline-gradient-${color.replace('#', '')}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
        )}

        {/* Area fill */}
        {showFill && areaPath && (
          <path
            d={areaPath}
            fill={`url(#sparkline-gradient-${color.replace('#', '')})`}
          />
        )}

        {/* Line */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* End point dot */}
        {data.length > 0 && (
          <circle
            cx={width - 2}
            cy={
              2 +
              (height - 4) -
              ((data[data.length - 1] - Math.min(...data)) /
                (Math.max(...data) - Math.min(...data) || 1)) *
                (height - 4)
            }
            r={2}
            fill={color}
          />
        )}
      </svg>

      {/* Trend indicator */}
      {showTrend && (
        <div
          className="flex items-center gap-0.5 text-xs font-medium"
          style={{ color: getTrendColor() }}
        >
          <TrendIcon />
          <span>{trend.percentage.toFixed(1)}%</span>
        </div>
      )}
    </div>
  );
};

/**
 * SparklineBar - Alternative bar-style sparkline for discrete values
 */
export interface SparklineBarProps {
  /** Array of numeric values to display */
  data: number[];
  /** Width in pixels */
  width?: number;
  /** Height in pixels */
  height?: number;
  /** Bar color (CSS color value) */
  color?: string;
  /** Gap between bars in pixels */
  gap?: number;
  /** Additional CSS classes */
  className?: string;
}

export const SparklineBar: FC<SparklineBarProps> = ({
  data,
  width = 100,
  height = 24,
  color = '#00D4FF',
  gap = 2,
  className,
}) => {
  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div
        className={cn('flex items-center justify-center', className)}
        style={{ width, height }}
      >
        <span className="text-text-muted text-xs">--</span>
      </div>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const barWidth = (width - gap * (data.length - 1)) / data.length;

  return (
    <div className={cn('inline-flex items-end', className)} style={{ width, height }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        {data.map((value, index) => {
          const barHeight = Math.max(2, ((value - min) / range) * (height - 2));
          const x = index * (barWidth + gap);
          const y = height - barHeight;

          return (
            <rect
              key={index}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={color}
              opacity={0.4 + ((value - min) / range) * 0.6}
              rx={1}
            />
          );
        })}
      </svg>
    </div>
  );
};
