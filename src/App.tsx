import { FC, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { AppShell } from '@/components/layout/AppShell';
import { DemoProvider } from '@/lib/demo-context';
import { ROUTES } from '@/lib/constants';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';

// Lazy load pages for better performance
// Module A (Calculator)
const MapExplorer = lazy(() =>
  import('@/pages/calculator/MapExplorer').then((m) => ({ default: m.MapExplorer }))
);
const InverterDetail = lazy(() =>
  import('@/pages/calculator/InverterDetail').then((m) => ({ default: m.InverterDetail }))
);
const CompareInverters = lazy(() =>
  import('@/pages/calculator/CompareInverters').then((m) => ({ default: m.CompareInverters }))
);
const SavedScenarios = lazy(() =>
  import('@/pages/calculator/SavedScenarios').then((m) => ({ default: m.SavedScenarios }))
);

// Module B (Forecast)
const ForecastOverview = lazy(() =>
  import('@/pages/forecast/ForecastOverview').then((m) => ({ default: m.ForecastOverview }))
);
const EvidenceChain = lazy(() =>
  import('@/pages/forecast/EvidenceChain').then((m) => ({ default: m.EvidenceChain }))
);
const WhatIfSimulator = lazy(() =>
  import('@/pages/forecast/WhatIfSimulator').then((m) => ({ default: m.WhatIfSimulator }))
);
const ForecastHistory = lazy(() =>
  import('@/pages/forecast/ForecastHistory').then((m) => ({ default: m.ForecastHistory }))
);

// Module C (Health)
const FleetHealthOverview = lazy(() =>
  import('@/pages/health/FleetHealthOverview').then((m) => ({ default: m.FleetHealthOverview }))
);
const PredictionsInbox = lazy(() =>
  import('@/pages/health/PredictionsInbox').then((m) => ({ default: m.PredictionsInbox }))
);
const CaseDetail = lazy(() =>
  import('@/pages/health/CaseDetail').then((m) => ({ default: m.CaseDetail }))
);
const ModelStatus = lazy(() =>
  import('@/pages/health/ModelStatus').then((m) => ({ default: m.ModelStatus }))
);

// Module D (Tickets)
const TicketBoard = lazy(() =>
  import('@/pages/tickets/TicketBoard').then((m) => ({ default: m.TicketBoard }))
);
const MaintenanceCalendar = lazy(() =>
  import('@/pages/tickets/MaintenanceCalendar').then((m) => ({ default: m.MaintenanceCalendar }))
);
const TicketDetail = lazy(() =>
  import('@/pages/tickets/TicketDetail').then((m) => ({ default: m.TicketDetail }))
);
const TicketAnalytics = lazy(() =>
  import('@/pages/tickets/TicketAnalytics').then((m) => ({ default: m.TicketAnalytics }))
);

/**
 * Page loading fallback component
 */
const PageLoadingFallback: FC = () => (
  <div className="p-6 space-y-6">
    <LoadingSkeleton variant="card" count={1} />
    <div className="grid grid-cols-3 gap-6">
      <LoadingSkeleton variant="chart" count={1} />
      <LoadingSkeleton variant="chart" count={1} />
      <LoadingSkeleton variant="card" count={1} />
    </div>
  </div>
);

/**
 * Main application component with routing configuration
 */
const App: FC = () => {
  return (
    <DemoProvider>
      <AppShell>
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            {/* Root redirect to Module A */}
            <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.CALCULATOR} replace />} />

            {/* Module A - Solar Energy Generation Calculator */}
            <Route path={ROUTES.CALCULATOR} element={<MapExplorer />} />
            <Route path={ROUTES.CALCULATOR_INVERTER} element={<InverterDetail />} />
            <Route path={ROUTES.CALCULATOR_COMPARE} element={<CompareInverters />} />
            <Route path={ROUTES.CALCULATOR_SCENARIOS} element={<SavedScenarios />} />

            {/* Module B - Forecast & AI Impact */}
            <Route path={ROUTES.FORECAST} element={<ForecastOverview />} />
            <Route path={ROUTES.FORECAST_EVIDENCE} element={<EvidenceChain />} />
            <Route path={ROUTES.FORECAST_WHAT_IF} element={<WhatIfSimulator />} />
            <Route path={ROUTES.FORECAST_HISTORY} element={<ForecastHistory />} />

            {/* Module C - Asset Health */}
            <Route path={ROUTES.HEALTH} element={<FleetHealthOverview />} />
            <Route path={ROUTES.HEALTH_INBOX} element={<PredictionsInbox />} />
            <Route path={ROUTES.HEALTH_CASE} element={<CaseDetail />} />
            <Route path={ROUTES.HEALTH_STATUS} element={<ModelStatus />} />

            {/* Module D - Ticket Management */}
            <Route path={ROUTES.TICKETS} element={<TicketBoard />} />
            <Route path={ROUTES.TICKETS_CALENDAR} element={<MaintenanceCalendar />} />
            <Route path={ROUTES.TICKETS_DETAIL} element={<TicketDetail />} />
            <Route path={ROUTES.TICKETS_ANALYTICS} element={<TicketAnalytics />} />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to={ROUTES.CALCULATOR} replace />} />
          </Routes>
        </Suspense>
      </AppShell>
    </DemoProvider>
  );
};

export default App;
