/**
 * CalculatorPanel Component
 *
 * Right-side panel for the Map Explorer page showing:
 * - Selected context (site/inverter chips)
 * - Irradiance source toggle (Observed/Forecast)
 * - Power calculation outputs (kW, kWh, capacity factor, irradiance)
 * - Action buttons (Calculate, Compare, Pin Scenario)
 */

import { FC } from 'react';
import { Zap, X, Calculator, GitCompare, Pin, Sun, Cloud } from 'lucide-react';

import type { Site, Inverter } from '@/lib/types';
import { cn, formatNumber } from '@/lib/utils';
import { KPICard } from '@/components/ui/KPICard';

export type IrradianceSource = 'observed' | 'forecast';

// Legacy alias for backward compatibility
export type WindSource = IrradianceSource;

export interface CalculationResult {
  expectedPowerKw: number;
  expectedEnergyKwh: number;
  capacityFactor: number;
  irradianceWm2: number;
}

export interface CalculatorPanelProps {
  selectedSite: Site | null;
  selectedInverter: Inverter | null;
  irradianceSource: IrradianceSource;
  calculationResult: CalculationResult | null;
  isCalculating?: boolean;
  onIrradianceSourceChange: (source: IrradianceSource) => void;
  onClearSite: () => void;
  onClearInverter: () => void;
  onCalculate: () => void;
  onCompare: () => void;
  onPinScenario: () => void;
  className?: string;
}

/**
 * CalculatorPanel - Power calculation panel with context and outputs
 */
export const CalculatorPanel: FC<CalculatorPanelProps> = ({
  selectedSite,
  selectedInverter,
  irradianceSource,
  calculationResult,
  isCalculating = false,
  onIrradianceSourceChange,
  onClearSite,
  onClearInverter,
  onCalculate,
  onCompare,
  onPinScenario,
  className,
}) => {
  const hasSelection = selectedSite || selectedInverter;

  return (
    <div
      className={cn(
        'w-96 bg-obsidian-800 rounded-lg p-6 border border-obsidian-700',
        'flex flex-col gap-5 overflow-y-auto',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <Calculator className="w-5 h-5 text-aurora-cyan" />
        <h3 className="text-lg font-semibold text-text-primary">
          Power Calculator
        </h3>
      </div>

      {/* Selected Context Section */}
      <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
        <p className="text-sm text-text-secondary mb-3">Selected Context</p>
        {hasSelection ? (
          <div className="flex gap-2 flex-wrap">
            {selectedSite && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-solar-500/20 text-solar-400 text-sm">
                <span className="w-2 h-2 rounded-full bg-solar-400" />
                {selectedSite.name}
                <button
                  onClick={onClearSite}
                  className="ml-1 hover:text-solar-300 transition-colors"
                  aria-label="Clear site selection"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedInverter && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-aurora-purple/20 text-aurora-purple text-sm">
                <span className="w-2 h-2 rounded-full bg-aurora-purple" />
                {selectedInverter.name}
                <button
                  onClick={onClearInverter}
                  className="ml-1 hover:text-aurora-purple/70 transition-colors"
                  aria-label="Clear inverter selection"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
          </div>
        ) : (
          <p className="text-sm text-text-muted italic">
            Click on a site or inverter on the map to select
          </p>
        )}
      </div>

      {/* Irradiance Source Toggle */}
      <div className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600">
        <p className="text-sm text-text-secondary mb-3">Irradiance Data Source</p>
        <div className="flex gap-2">
          <button
            onClick={() => onIrradianceSourceChange('observed')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              irradianceSource === 'observed'
                ? 'bg-aurora-cyan/20 text-aurora-cyan border border-aurora-cyan/30'
                : 'bg-obsidian-700 text-text-secondary hover:bg-obsidian-600'
            )}
          >
            <Sun className="w-4 h-4" />
            Observed
          </button>
          <button
            onClick={() => onIrradianceSourceChange('forecast')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              irradianceSource === 'forecast'
                ? 'bg-aurora-purple/20 text-aurora-purple border border-aurora-purple/30'
                : 'bg-obsidian-700 text-text-secondary hover:bg-obsidian-600'
            )}
          >
            <Cloud className="w-4 h-4" />
            Forecast
          </button>
        </div>
      </div>

      {/* Output Cards */}
      <div className="grid grid-cols-2 gap-3">
        <KPICard
          title="Expected Power"
          value={
            calculationResult
              ? formatNumber(calculationResult.expectedPowerKw, 0)
              : '--'
          }
          unit="kW"
          trend={calculationResult ? 'up' : undefined}
          trendValue={calculationResult ? 5.2 : undefined}
        />
        <KPICard
          title="Expected Energy"
          value={
            calculationResult
              ? formatNumber(calculationResult.expectedEnergyKwh / 1000, 1)
              : '--'
          }
          unit="MWh/day"
          trend={calculationResult ? 'up' : undefined}
          trendValue={calculationResult ? 3.8 : undefined}
        />
        <KPICard
          title="Capacity Factor"
          value={
            calculationResult
              ? formatNumber(calculationResult.capacityFactor, 1)
              : '--'
          }
          unit="%"
        />
        <KPICard
          title="Irradiance"
          value={
            calculationResult
              ? formatNumber(calculationResult.irradianceWm2, 0)
              : '--'
          }
          unit="W/m2"
        />
      </div>

      {/* Calculation Details (when result available) */}
      {calculationResult && selectedInverter && (
        <div className="p-4 rounded-lg bg-obsidian-700/30 border border-obsidian-600/50">
          <p className="text-xs text-text-muted mb-2">Calculation Details</p>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-text-secondary">
              <span>Rated AC Power:</span>
              <span className="text-text-primary">
                {selectedInverter.ratedPowerKwac} kW
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>MPPT Channels:</span>
              <span className="text-text-primary">
                {selectedInverter.mpptChannels}
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Efficiency:</span>
              <span className="text-text-primary">{selectedInverter.efficiency}%</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Performance Ratio:</span>
              <span className="text-text-primary">0.82 (PR)</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 mt-auto pt-4 border-t border-obsidian-700">
        <button
          onClick={onCalculate}
          disabled={!hasSelection || isCalculating}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all',
            hasSelection && !isCalculating
              ? 'bg-solar-500 text-white hover:bg-solar-600'
              : 'bg-obsidian-700 text-text-muted cursor-not-allowed'
          )}
        >
          {isCalculating ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Calculating...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Calculate Power
            </>
          )}
        </button>

        <div className="flex gap-2">
          <button
            onClick={onCompare}
            disabled={!calculationResult}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              calculationResult
                ? 'bg-obsidian-700 text-text-secondary hover:bg-obsidian-600 hover:text-text-primary'
                : 'bg-obsidian-700/50 text-text-muted cursor-not-allowed'
            )}
          >
            <GitCompare className="w-4 h-4" />
            Compare
          </button>
          <button
            onClick={onPinScenario}
            disabled={!calculationResult}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              calculationResult
                ? 'bg-obsidian-700 text-text-secondary hover:bg-obsidian-600 hover:text-text-primary'
                : 'bg-obsidian-700/50 text-text-muted cursor-not-allowed'
            )}
          >
            <Pin className="w-4 h-4" />
            Pin Scenario
          </button>
        </div>
      </div>
    </div>
  );
};
