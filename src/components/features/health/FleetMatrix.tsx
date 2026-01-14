/**
 * FleetMatrix - Matrix grid component for fleet health overview
 *
 * Displays inverters as rows and subsystems as columns with health indicators.
 * Each cell shows a health badge and sparkline for 7-day anomaly trend.
 */

import { FC, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { getSeverityColors, getSeverityHexColor } from '@/lib/colors';
import { Sparkline } from '@/components/ui/Sparkline';
import type { Inverter, HealthCase, Component, Severity } from '@/lib/types';

export interface FleetMatrixCell {
  inverterId: string;
  component: Component;
  severity: Severity | null;
  caseCount: number;
  trendData: number[];
  caseId: string | null;
}

export interface FleetMatrixProps {
  inverters: Inverter[];
  healthCases: HealthCase[];
  onCellClick: (inverterId: string, component: Component, caseId: string | null) => void;
  className?: string;
}

const SUBSYSTEMS: { key: Component; label: string }[] = [
  { key: 'inverter', label: 'Inverter' },
  { key: 'mppt', label: 'MPPT' },
  { key: 'dc_combiner', label: 'DC Combiner' },
  { key: 'string', label: 'String' },
  { key: 'module', label: 'Module' },
  { key: 'tracker', label: 'Tracker' },
  { key: 'transformer', label: 'Transformer' },
];

/**
 * Generate mock 7-day trend data for visualization
 */
const generateTrendData = (hasCases: boolean, severity: Severity | null): number[] => {
  const baseValue = hasCases ? 30 + Math.random() * 40 : 5 + Math.random() * 15;
  const volatility = severity === 'critical' ? 20 : severity === 'high' ? 15 : 10;

  return Array.from({ length: 7 }, () =>
    Math.max(0, baseValue + (Math.random() - 0.5) * volatility)
  );
};

export const FleetMatrix: FC<FleetMatrixProps> = ({
  inverters,
  healthCases,
  onCellClick,
  className,
}) => {
  /**
   * Build matrix data from inverters and health cases
   */
  const matrixData = useMemo(() => {
    const matrix: Map<string, Map<Component, FleetMatrixCell>> = new Map();

    // Initialize matrix with all inverters and subsystems
    inverters.forEach((inverter) => {
      const row = new Map<Component, FleetMatrixCell>();
      SUBSYSTEMS.forEach((subsystem) => {
        row.set(subsystem.key, {
          inverterId: inverter.id,
          component: subsystem.key,
          severity: null,
          caseCount: 0,
          trendData: generateTrendData(false, null),
          caseId: null,
        });
      });
      matrix.set(inverter.id, row);
    });

    // Populate with health case data
    healthCases.forEach((hc) => {
      const row = matrix.get(hc.inverterId);
      if (row && SUBSYSTEMS.find((s) => s.key === hc.component)) {
        const existingCell = row.get(hc.component);
        if (existingCell) {
          // Keep the most severe case
          const shouldUpdate =
            existingCell.severity === null ||
            (hc.severity === 'critical' && existingCell.severity !== 'critical') ||
            (hc.severity === 'high' && existingCell.severity !== 'critical' && existingCell.severity !== 'high') ||
            (hc.severity === 'medium' && existingCell.severity === 'low');

          if (shouldUpdate) {
            row.set(hc.component, {
              ...existingCell,
              severity: hc.severity,
              caseCount: existingCell.caseCount + 1,
              trendData: generateTrendData(true, hc.severity),
              caseId: hc.id,
            });
          } else {
            row.set(hc.component, {
              ...existingCell,
              caseCount: existingCell.caseCount + 1,
            });
          }
        }
      }
    });

    return matrix;
  }, [inverters, healthCases]);

  return (
    <div
      className={cn(
        'bg-obsidian-800 border border-obsidian-700 rounded-lg overflow-hidden',
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-obsidian-700 bg-obsidian-900/50">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary sticky left-0 bg-obsidian-900/50">
                Inverter
              </th>
              {SUBSYSTEMS.map((subsystem) => (
                <th
                  key={subsystem.key}
                  className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-text-secondary min-w-[140px]"
                >
                  {subsystem.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-obsidian-700">
            {inverters.map((inverter) => {
              const row = matrixData.get(inverter.id);
              if (!row) return null;

              return (
                <tr
                  key={inverter.id}
                  className="hover:bg-obsidian-700/30 transition-colors"
                >
                  <td className="px-4 py-3 sticky left-0 bg-obsidian-800">
                    <div className="flex flex-col">
                      <span className="font-mono text-aurora-cyan text-sm">
                        {inverter.name}
                      </span>
                      <span className="text-xs text-text-muted">
                        {inverter.model}
                      </span>
                    </div>
                  </td>
                  {SUBSYSTEMS.map((subsystem) => {
                    const cell = row.get(subsystem.key);
                    if (!cell) return null;

                    const colors = getSeverityColors(cell.severity);
                    const sparklineColor = getSeverityHexColor(cell.severity);

                    return (
                      <td
                        key={subsystem.key}
                        className="px-4 py-3 text-center"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onCellClick(inverter.id, subsystem.key, cell.caseId)
                          }
                          className={cn(
                            'w-full px-3 py-2 rounded-lg border transition-all',
                            'hover:scale-105 hover:shadow-lg',
                            'focus:outline-none focus:ring-2 focus:ring-aurora-cyan',
                            colors.bg,
                            colors.border
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'w-2.5 h-2.5 rounded-full',
                                  colors.dot
                                )}
                              />
                              {cell.caseCount > 0 && (
                                <span className="text-xs text-text-secondary">
                                  {cell.caseCount}
                                </span>
                              )}
                            </div>
                            <Sparkline
                              data={cell.trendData}
                              width={60}
                              height={20}
                              color={sparklineColor}
                              showFill
                            />
                          </div>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
