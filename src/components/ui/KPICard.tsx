import { FC } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';
import { getTrendColorClass, type TrendDirection } from '@/lib/trends';

export type { TrendDirection } from '@/lib/trends';

export interface KPICardProps {
  title: string;
  value: number | string;
  unit?: string;
  trend?: TrendDirection;
  trendValue?: number;
  baseline?: number;
  sparklineData?: number[];
  className?: string;
}

/**
 * KPICard - Value display with baseline comparison and optional sparkline
 * Shows green/red trend indicator with percentage
 */
export const KPICard: FC<KPICardProps> = ({
  title,
  value,
  unit,
  trend,
  trendValue,
  baseline,
  sparklineData,
  className,
}) => {
  const getTrendIcon = (): JSX.Element | null => {
    if (!trend) return null;

    const iconClass = 'w-4 h-4';

    switch (trend) {
      case 'up':
        return <TrendingUp className={cn(iconClass, 'text-status-success')} />;
      case 'down':
        return <TrendingDown className={cn(iconClass, 'text-status-critical')} />;
      case 'flat':
        return <Minus className={cn(iconClass, 'text-text-muted')} />;
      default:
        return null;
    }
  };

  const getTrendColor = (): string => {
    return getTrendColorClass(trend);
  };

  const formatDisplayValue = (val: number | string): string => {
    if (typeof val === 'string') return val;
    return formatNumber(val, val % 1 === 0 ? 0 : 2);
  };

  /**
   * Render mini sparkline chart using SVG
   */
  const renderSparkline = (): JSX.Element | null => {
    if (!sparklineData || sparklineData.length < 2) return null;

    const width = 80;
    const height = 24;
    const padding = 2;

    const min = Math.min(...sparklineData);
    const max = Math.max(...sparklineData);
    const range = max - min || 1;

    const points = sparklineData.map((val, index) => {
      const x = padding + (index / (sparklineData.length - 1)) * (width - padding * 2);
      const y = height - padding - ((val - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    });

    const pathD = `M ${points.join(' L ')}`;

    // Gradient for area fill
    const areaPoints = [
      `${padding},${height - padding}`,
      ...points,
      `${width - padding},${height - padding}`,
    ];
    const areaD = `M ${areaPoints.join(' L ')} Z`;

    return (
      <svg
        width={width}
        height={height}
        className="flex-shrink-0"
        aria-label={`Sparkline chart showing ${sparklineData.length} data points`}
      >
        <defs>
          <linearGradient id="sparklineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgb(0, 212, 255)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="rgb(0, 212, 255)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Area fill */}
        <path d={areaD} fill="url(#sparklineGradient)" />
        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke="rgb(0, 212, 255)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* End point dot */}
        <circle
          cx={width - padding}
          cy={
            height -
            padding -
            ((sparklineData[sparklineData.length - 1] - min) / range) *
              (height - padding * 2)
          }
          r="2"
          fill="rgb(0, 212, 255)"
        />
      </svg>
    );
  };

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg p-4',
        'flex flex-col gap-2',
        className
      )}
    >
      {/* Header with title and sparkline */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary font-medium">{title}</span>
        {renderSparkline()}
      </div>

      {/* Main value */}
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-text-primary">
          {formatDisplayValue(value)}
        </span>
        {unit && <span className="text-sm text-text-muted">{unit}</span>}
      </div>

      {/* Trend and baseline row */}
      {(trend || baseline !== undefined) && (
        <div className="flex items-center gap-3 mt-1">
          {/* Trend indicator */}
          {trend && trendValue !== undefined && (
            <div className={cn('flex items-center gap-1', getTrendColor())}>
              {getTrendIcon()}
              <span className="text-sm font-medium">
                {trendValue > 0 ? '+' : ''}
                {formatNumber(trendValue, 1)}%
              </span>
            </div>
          )}

          {/* Baseline comparison */}
          {baseline !== undefined && (
            <div className="flex items-center gap-1 text-text-muted">
              <span className="text-xs">vs baseline:</span>
              <span className="text-xs font-medium">
                {formatDisplayValue(baseline)}
                {unit && ` ${unit}`}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
