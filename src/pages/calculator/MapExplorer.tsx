/**
 * MapExplorer Page (Module A - Primary Landing)
 *
 * Interactive map with solar inverter markers, site boundaries,
 * and a calculator panel for power output estimation.
 *
 * Features:
 * - react-leaflet map centered on GCC region
 * - Inverter markers with status-based colors
 * - Site boundary circles
 * - Click-to-select for inverters and sites
 * - Hover tooltips with live data
 * - Layer toggle for sites/inverters visibility
 * - Power calculator panel (30% width)
 */

import { FC, useState, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';

import type { Site, Inverter } from '@/lib/types';
import { useSites, useInverters } from '@/hooks';
import { LoadingSkeleton, ErrorState } from '@/components/ui';
import {
  InverterMarker,
  SiteMarker,
  CalculatorPanel,
  MapLayerControl,
  calculateInverterPower,
  calculateAggregatePower,
  getSimulatedIrradiance,
} from '@/components/features/calculator';
import type {
  IrradianceSource,
  CalculationResult,
  LayerVisibility,
  PowerCalculationResult,
} from '@/components/features/calculator';
import { mockInverterSummaries, mockSiteSummaries } from '@/mocks/data';

/**
 * GCC region center coordinates
 */
const GCC_CENTER: [number, number] = [25, 50];
const DEFAULT_ZOOM = 5;

/**
 * Dark-themed map tile URL
 */
const DARK_TILE_URL =
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

/**
 * Module A - Map Explorer (Primary Landing)
 * Interactive map with irradiance visualization, inverter markers, and calculator panel
 */
export const MapExplorer: FC = () => {
  const navigate = useNavigate();

  // Data fetching
  const {
    data: sites,
    isLoading: sitesLoading,
    error: sitesError,
  } = useSites();
  const {
    data: inverters,
    isLoading: invertersLoading,
    error: invertersError,
  } = useInverters();

  // Selection state
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [selectedInverter, setSelectedInverter] = useState<Inverter | null>(null);

  // Calculator state
  const [irradianceSource, setIrradianceSource] = useState<IrradianceSource>('observed');
  const [calculationResult, setCalculationResult] =
    useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Layer visibility state
  const [layers, setLayers] = useState<LayerVisibility>({
    sites: true,
    turbines: true,
  });

  /**
   * Get inverter summaries map for quick lookup
   */
  const inverterSummaryMap = useMemo(() => {
    const map = new Map<string, (typeof mockInverterSummaries)[0]>();
    mockInverterSummaries.forEach((summary) => {
      map.set(summary.inverterId, summary);
    });
    return map;
  }, []);

  /**
   * Get site summaries map for quick lookup
   */
  const siteSummaryMap = useMemo(() => {
    const map = new Map<string, (typeof mockSiteSummaries)[0]>();
    mockSiteSummaries.forEach((summary) => {
      map.set(summary.siteId, summary);
    });
    return map;
  }, []);

  /**
   * Handle site selection from map
   */
  const handleSelectSite = useCallback((site: Site) => {
    setSelectedSite(site);
    setSelectedInverter(null); // Clear inverter when selecting site
    setCalculationResult(null);
  }, []);

  /**
   * Handle inverter selection from map
   */
  const handleSelectInverter = useCallback(
    (inverter: Inverter) => {
      setSelectedInverter(inverter);
      // Also select the parent site if not already selected
      if (sites) {
        const parentSite = sites.find((s) => s.id === inverter.siteId);
        if (parentSite) {
          setSelectedSite(parentSite);
        }
      }
      setCalculationResult(null);
    },
    [sites]
  );

  /**
   * Clear site selection
   */
  const handleClearSite = useCallback(() => {
    setSelectedSite(null);
    setSelectedInverter(null);
    setCalculationResult(null);
  }, []);

  /**
   * Clear inverter selection
   */
  const handleClearInverter = useCallback(() => {
    setSelectedInverter(null);
    setCalculationResult(null);
  }, []);

  /**
   * Toggle layer visibility
   */
  const handleToggleLayer = useCallback((layer: keyof LayerVisibility) => {
    setLayers((prev) => ({
      ...prev,
      [layer]: !prev[layer],
    }));
  }, []);

  /**
   * Calculate power output
   */
  const handleCalculate = useCallback(() => {
    if (!selectedInverter && !selectedSite) return;

    setIsCalculating(true);

    // Simulate calculation delay
    setTimeout(() => {
      let result: PowerCalculationResult;

      // Get irradiance (simulated or from forecast)
      const baseIrradiance =
        irradianceSource === 'observed' ? 850 : 920; // Forecast typically shows higher
      const irradiance = getSimulatedIrradiance(baseIrradiance);

      if (selectedInverter) {
        // Single inverter calculation
        result = calculateInverterPower(selectedInverter, irradiance);
      } else if (selectedSite && inverters) {
        // Site aggregate calculation
        const siteInverters = inverters.filter(
          (i) => i.siteId === selectedSite.id
        );
        result = calculateAggregatePower(siteInverters, irradiance);
      } else {
        setIsCalculating(false);
        return;
      }

      setCalculationResult({
        expectedPowerKw: result.expectedPowerKw,
        expectedEnergyKwh: result.expectedEnergyKwh,
        capacityFactor: result.capacityFactor,
        irradianceWm2: result.irradianceWm2,
      });

      setIsCalculating(false);
    }, 800);
  }, [selectedInverter, selectedSite, inverters, irradianceSource]);

  /**
   * Navigate to compare page
   */
  const handleCompare = useCallback(() => {
    navigate('/module-a/compare');
  }, [navigate]);

  /**
   * Pin current scenario (placeholder)
   */
  const handlePinScenario = useCallback(() => {
    // In a real app, this would save the scenario
    navigate('/module-a/scenarios');
  }, [navigate]);

  // Loading state
  if (sitesLoading || invertersLoading) {
    return (
      <div className="flex h-full gap-4 p-4">
        <div className="flex-1">
          <LoadingSkeleton variant="card" className="h-full" />
        </div>
        <div className="w-96">
          <LoadingSkeleton variant="card" className="h-full" />
        </div>
      </div>
    );
  }

  // Error state
  if (sitesError || invertersError) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <ErrorState
          title="Failed to load map data"
          message="Unable to fetch sites and inverters. Please try again."
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Map Canvas - 70% width */}
      <div className="flex-1 relative m-4 mr-2">
        <MapContainer
          center={GCC_CENTER}
          zoom={DEFAULT_ZOOM}
          zoomControl={false}
          className="h-full w-full rounded-lg border border-obsidian-700"
          style={{ background: '#1A1F2E' }}
        >
          {/* Dark theme tile layer */}
          <TileLayer url={DARK_TILE_URL} attribution={TILE_ATTRIBUTION} />

          {/* Zoom control positioned bottom-left */}
          <ZoomControl position="bottomleft" />

          {/* Site boundary circles */}
          {layers.sites &&
            sites?.map((site) => {
              const summary = siteSummaryMap.get(site.id);
              return (
                <SiteMarker
                  key={site.id}
                  site={site}
                  isSelected={selectedSite?.id === site.id}
                  onSelect={handleSelectSite}
                  currentPowerKw={summary?.currentPowerKw ?? 0}
                  capacityFactor={summary?.capacityFactor ?? 0}
                />
              );
            })}

          {/* Inverter markers */}
          {layers.turbines &&
            inverters?.map((inverter) => {
              const summary = inverterSummaryMap.get(inverter.id);
              return (
                <InverterMarker
                  key={inverter.id}
                  inverter={inverter}
                  currentPowerKw={summary?.currentPowerKw ?? 0}
                  isSelected={selectedInverter?.id === inverter.id}
                  onSelect={handleSelectInverter}
                />
              );
            })}
        </MapContainer>

        {/* Layer toggle control */}
        <MapLayerControl layers={layers} onToggleLayer={handleToggleLayer} />

        {/* Map legend */}
        <div className="absolute bottom-4 right-4 z-[1000] bg-obsidian-800 border border-obsidian-600 rounded-lg p-3 shadow-lg">
          <p className="text-xs text-text-secondary font-medium mb-2">
            Inverter Status
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full bg-status-success" />
              <span className="text-text-secondary">Generating</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full bg-status-medium" />
              <span className="text-text-secondary">Limited</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full bg-status-critical" />
              <span className="text-text-secondary">Offline</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full bg-status-info" />
              <span className="text-text-secondary">Maintenance</span>
            </div>
          </div>
        </div>
      </div>

      {/* Calculator Panel - 30% width */}
      <CalculatorPanel
        selectedSite={selectedSite}
        selectedInverter={selectedInverter}
        irradianceSource={irradianceSource}
        calculationResult={calculationResult}
        isCalculating={isCalculating}
        onIrradianceSourceChange={setIrradianceSource}
        onClearSite={handleClearSite}
        onClearInverter={handleClearInverter}
        onCalculate={handleCalculate}
        onCompare={handleCompare}
        onPinScenario={handlePinScenario}
        className="m-4 ml-2"
      />
    </div>
  );
};
