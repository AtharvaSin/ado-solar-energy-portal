/**
 * Demo Mode Context
 *
 * Provides demo mode functionality including:
 * - Demo mode detection from environment
 * - Demo state reset capability
 * - Demo badge display
 */

import { createContext, useContext, useCallback, useState, useMemo, FC, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Demo mode configuration
 */
export interface DemoConfig {
  /** Whether demo mode is active */
  isDemoMode: boolean;
  /** Demo version string */
  version: string;
  /** Demo environment name */
  environment: 'demo' | 'staging' | 'production';
  /** Features enabled in demo */
  features: {
    showDemoBadge: boolean;
    allowReset: boolean;
    simulateLatency: boolean;
    showTourGuide: boolean;
  };
}

/**
 * Demo context value
 */
interface DemoContextValue {
  /** Current demo configuration */
  config: DemoConfig;
  /** Whether demo data is being reset */
  isResetting: boolean;
  /** Reset demo data to initial state */
  resetDemoData: () => Promise<void>;
  /** Show/hide tour guide */
  tourActive: boolean;
  setTourActive: (active: boolean) => void;
  /** Demo session info */
  sessionStartTime: Date;
  getSessionDuration: () => string;
}

/**
 * Default demo configuration
 */
const defaultConfig: DemoConfig = {
  isDemoMode: import.meta.env.VITE_DEMO_MODE === 'true' || import.meta.env.MODE === 'development',
  version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  environment: (import.meta.env.VITE_ENVIRONMENT as 'demo' | 'staging' | 'production') || 'demo',
  features: {
    showDemoBadge: true,
    allowReset: true,
    simulateLatency: true,
    showTourGuide: true,
  },
};

const DemoContext = createContext<DemoContextValue | null>(null);

interface DemoProviderProps {
  children: ReactNode;
  /** Override default configuration */
  config?: Partial<DemoConfig>;
}

/**
 * Demo Mode Provider
 */
export const DemoProvider: FC<DemoProviderProps> = ({ children, config: configOverride }) => {
  const queryClient = useQueryClient();
  const [isResetting, setIsResetting] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [sessionStartTime] = useState(() => new Date());

  const config = useMemo(
    () => ({
      ...defaultConfig,
      ...configOverride,
      features: {
        ...defaultConfig.features,
        ...configOverride?.features,
      },
    }),
    [configOverride]
  );

  const resetDemoData = useCallback(async () => {
    if (!config.features.allowReset) {
      return;
    }

    setIsResetting(true);

    try {
      // Clear all React Query caches
      await queryClient.resetQueries();

      // Clear any localStorage demo data
      const keysToPreserve = ['theme', 'sidebar-collapsed'];
      const allKeys = Object.keys(localStorage);
      allKeys.forEach((key) => {
        if (!keysToPreserve.includes(key)) {
          localStorage.removeItem(key);
        }
      });

      // Simulate reset delay for UX
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Refetch all active queries
      await queryClient.refetchQueries({ type: 'active' });
    } finally {
      setIsResetting(false);
    }
  }, [config.features.allowReset, queryClient]);

  const getSessionDuration = useCallback(() => {
    const now = new Date();
    const diffMs = now.getTime() - sessionStartTime.getTime();
    const minutes = Math.floor(diffMs / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, [sessionStartTime]);

  const value = useMemo(
    () => ({
      config,
      isResetting,
      resetDemoData,
      tourActive,
      setTourActive,
      sessionStartTime,
      getSessionDuration,
    }),
    [config, isResetting, resetDemoData, tourActive, sessionStartTime, getSessionDuration]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
};

/**
 * Hook to access demo mode context
 */
export function useDemoMode(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error('useDemoMode must be used within a DemoProvider');
  }
  return context;
}

/**
 * Hook to check if demo mode is active
 */
export function useIsDemoMode(): boolean {
  const { config } = useDemoMode();
  return config.isDemoMode;
}
