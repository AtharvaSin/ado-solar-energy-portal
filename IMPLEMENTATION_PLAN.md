# WindOps SaaS Demo - Implementation Plan

> **Project**: Wind Energy Portal Demo for Energy & Renewables Convention
> **Purpose**: Showcase AI-driven operational intelligence for wind energy management
> **Tech Stack**: React + TypeScript + Vite + Tailwind CSS

---

## Executive Summary

This demo application addresses key operational pain points in wind energy operations:
1. **Situational Awareness** - Real-time turbine monitoring with map-based visualization
2. **Forecast Accuracy & Explainability** - 48-hour forecasts with AI evidence chains
3. **Predictive Maintenance** - SCADA-driven health predictions with ticket creation
4. **Operational Execution** - End-to-end ticket lifecycle management

### Primary User Personas
| Persona | Focus Area | Key Needs |
|---------|------------|-----------|
| Wind Farm Operator | Remote Monitoring | Situational awareness, alarm management, fast drill-down |
| Maintenance Planner | CMMS Operations | Work orders, SLA tracking, calendar views |
| Field Service Technician | On-turbine Execution | Step-by-step context, evidence, safety notes |
| Asset Performance Engineer | Analytics | Trends, correlations, explainability |
| Energy Forecasting/Commercial | Grid Commitment | Day-ahead/intraday positions, penalty reduction |

---

## Progress Legend

- [ ] Not started
- [x] Completed
- [~] In progress
- [!] Blocked/Needs attention

---

## Phase 0: Prerequisites & Environment Setup

### 0.1 Core Tooling Verification
- [x] Node.js (LTS v18+) installed and verified (`node --version`) - v20.19.1
- [x] npm verified (`npm --version`) - v10.8.2
- [x] Git installed and configured (`git --version`) - v2.49.0
- [x] VS Code with extensions (Tailwind CSS IntelliSense, ESLint, Prettier)

### 0.2 Project Initialization
- [x] Clone/initialize repository
- [x] Install dependencies (`npm install`) - 390 packages installed
- [x] Verify dev server runs (`npm run dev`) - Vite v5.4.21 on localhost:5173
- [x] Create baseline commit with working app - commit 01218ce (68 files, 14,292 insertions)

### 0.3 Claude Code Setup
- [x] Claude Code installed and configured
- [x] API key configured via environment variable
- [x] Project-level subagents created in `.claude/agents/`
  - [x] `ui-architect.md` - Route tree, layouts, navigation
  - [x] `data-layer-engineer.md` - Schemas, synthetic data, API handlers
  - [x] `module-a-builder.md` - Wind Calculator module
  - [x] `module-b-builder.md` - Forecast module
  - [x] `module-c-builder.md` - Asset Health module
  - [x] `module-d-builder.md` - Ticket Management module
  - [x] `test-runner.md` - Smoke tests and E2E journeys

---

## Phase 1: Foundation Architecture

### 1.1 Project Structure Setup
- [x] Create folder structure:
  ```
  src/
  ├── components/
  │   ├── ui/              # Base UI components
  │   ├── layout/          # Shell, Sidebar, Topbar
  │   └── features/        # Module-specific components
  │       ├── calculator/  # Module A
  │       ├── forecast/    # Module B
  │       ├── health/      # Module C
  │       └── tickets/     # Module D
  ├── pages/               # Route pages
  ├── lib/
  │   ├── types/           # TypeScript interfaces
  │   ├── data/            # Data access layer
  │   └── utils/           # Utility functions
  ├── mocks/
  │   ├── data/            # Synthetic JSON datasets
  │   └── handlers/        # MSW request handlers
  └── hooks/               # Custom React hooks
  ```

### 1.2 TypeScript Type Definitions
- [x] Create `src/lib/types/site.ts` - Site/Wind farm interface
- [x] Create `src/lib/types/turbine.ts` - Turbine interface with status
- [x] Create `src/lib/types/scada.ts` - SCADA timeseries interface
- [x] Create `src/lib/types/forecast.ts` - Forecast run/point interfaces
- [x] Create `src/lib/types/health.ts` - Health case/prediction interfaces
- [x] Create `src/lib/types/ticket.ts` - Ticket/incident interfaces
- [x] Create `src/lib/types/index.ts` - Barrel export

### 1.3 Routing Setup
- [x] Configure React Router with nested routes
- [x] Create route constants in `src/lib/constants.ts`
- [x] Setup route structure:
  ```
  /                       → Redirect to /module-a
  /module-a               → Map Explorer (Calculator)
  /module-a/turbine/:id   → Turbine Detail
  /module-a/compare       → Compare Turbines
  /module-a/scenarios     → Saved Scenarios
  /module-b               → Forecast Overview
  /module-b/evidence      → Evidence Chain
  /module-b/what-if       → What-if Simulator
  /module-b/history       → Forecast Run History
  /module-c               → Fleet Health Overview
  /module-c/inbox         → Predictions Inbox
  /module-c/case/:id      → Case Detail
  /module-c/status        → Model/Data Status
  /module-d               → Ticket Board (Kanban)
  /module-d/calendar      → Maintenance Calendar
  /module-d/ticket/:id    → Ticket Detail
  /module-d/analytics     → Ticket Analytics
  ```

---

## Phase 2: Global UX Platform Layer

### 2.1 Theme Configuration
- [x] Configure Tailwind with WindOps theme colors:
  ```
  Background: Obsidian shades (#0F1419, #1A1F2E, #252A3B)
  Primary: Wind Blue (#0EA5E9)
  Accent: Aurora Cyan (#00D4FF), Purple (#8B5CF6)
  Status: Red (critical), Orange (high), Yellow (medium), Cyan (low), Green (success)
  ```
- [x] Create CSS variables for theme tokens
- [x] Configure dark mode as default

### 2.2 App Shell Components
- [x] **Sidebar** (`src/components/layout/Sidebar.tsx`)
  - [x] Product logo with environment badge (Demo)
  - [x] Navigation items with icons (Module A, B, C, D)
  - [x] Section separators (Operations, Reliability, Execution)
  - [x] Collapsible mode (icon-only)
  - [x] Active state indication

- [x] **Topbar** (`src/components/layout/Topbar.tsx`)
  - [x] Portfolio selector (Region → Farm → Turbine)
  - [x] Time control (Now/Live, Last 24h, 7d, Custom)
  - [x] Units toggle (kW/MW, m/s)
  - [x] Data freshness indicator
  - [x] Global search input
  - [x] User menu

- [x] **Page Layout** (`src/components/layout/PageLayout.tsx`)
  - [x] Page title + subtitle
  - [x] Breadcrumb navigation
  - [x] Right-side utility area (drawer mount point)

### 2.3 Shared UI Components
- [x] **Status Badge** - Severity with shape + text + color (accessibility)
- [x] **KPI Card** - Value + baseline comparison + sparkline
- [x] **Evidence Drawer** - Right-side panel for context details
- [x] **Action Bar** - Sticky bottom actions with confirmation
- [x] **Data Table** - Sortable, filterable with pagination
- [x] **Loading Skeleton** - Consistent loading states
- [x] **Empty State** - No data messages with actions
- [x] **Error State** - Error messages with retry

### 2.4 Chart Components
- [x] Chart wrapper with consistent axes/tooltips (`ChartWrapper.tsx`)
- [x] Time series chart (line + area) (`TimeSeriesChart.tsx`)
- [x] Uncertainty band visualization (P10-P90) (`UncertaintyChart.tsx`)
- [x] Sparkline component for inline trends (`Sparkline.tsx`)
- [x] Heatmap component for fleet matrix (`HeatmapGrid.tsx`)

---

## Phase 3: Synthetic Data Layer

### 3.1 Data Schema Design
- [x] Define data folder structure:
  ```
  src/mocks/data/
  ├── sites.ts             # Wind farm sites with summaries
  ├── turbines.ts          # All turbines with status
  ├── scada.ts             # SCADA timeseries (10-min)
  ├── forecasts.ts         # Forecast runs and points
  ├── health.ts            # Health predictions/cases
  ├── tickets.ts           # Maintenance tickets
  └── index.ts             # Barrel exports with query helpers
  ```

### 3.2 Generate Synthetic Data
- [x] **Sites** (4 wind farms)
  - UAE/GCC region focus (Abu Dhabi, Dubai, Ras Al Khaimah, Fujairah)
  - Lat/lon coordinates for map
  - Timezone, capacity, turbine count
  - Site summaries with KPIs

- [x] **Turbines** (24 total across farms)
  - Model (Vestas V110, V117, Siemens SG-3.4), rated power, rotor diameter
  - Status: running/curtailed/offline/maintenance
  - Commission date, hub height
  - Turbine summaries with daily generation

- [x] **SCADA Timeseries** (48h of 10-min data per turbine)
  - Wind speed, power output, rotor speed
  - Pitch angle, yaw position
  - Temperatures (gearbox, generator, ambient)
  - Anomalous patterns included

- [x] **Forecast Runs** (4 runs with hourly points)
  - P10, P50, P90 power values
  - Weather driver values (wind speed, gusts, temperature)
  - Confidence scores
  - Run timestamps with site-specific data

- [x] **Health Cases** (12 predictions)
  - Distribution: critical, high, medium, low severity
  - Components: gearbox, generator, pitch, yaw, inverter
  - Evidence references with signals and correlations
  - Predicted failure windows

- [x] **Tickets** (15 maintenance tickets)
  - Status distribution: new, triaged, scheduled, in_progress, resolved, closed
  - Linked to health cases where applicable
  - SLA timestamps, assignees
  - Evidence attachments and comments

### 3.3 MSW Handlers
- [x] `src/mocks/handlers/sites.ts` - GET /api/sites, GET /api/sites/:id, GET /api/sites/:id/summary
- [x] `src/mocks/handlers/turbines.ts` - GET /api/turbines, GET /api/turbines/:id with siteId filtering
- [x] `src/mocks/handlers/scada.ts` - GET /api/scada/:turbineId with time range support, /latest, /aggregation
- [x] `src/mocks/handlers/forecast.ts` - GET /api/forecast/runs, /latest, /:runId, /:runId/site/:siteId
- [x] `src/mocks/handlers/health.ts` - GET /api/health/cases with filters, /:caseId, /summary/:siteId, PUT, POST convert
- [x] `src/mocks/handlers/tickets.ts` - Full CRUD with filtering, comments, summary, assignees
- [x] `src/mocks/browser.ts` - MSW browser setup
- [x] `src/mocks/handlers/index.ts` - Handler barrel export

### 3.4 Data Access Hooks
- [x] `src/hooks/useSites.ts` - Sites query hook with useSites, useSite, useSiteSummary
- [x] `src/hooks/useTurbines.ts` - Turbines query hook with useTurbines, useTurbine, useTurbineSummary
- [x] `src/hooks/useScada.ts` - SCADA timeseries hook with useScada, useLatestScada, useScadaAggregation
- [x] `src/hooks/useForecast.ts` - Forecast data hooks with useForecastRuns, useLatestForecast, useForecastRun
- [x] `src/hooks/useHealth.ts` - Health cases hooks with useHealthCases, useHealthCase, useUpdateHealthCase
- [x] `src/hooks/useTickets.ts` - Tickets CRUD hooks with useTickets, useTicket, useCreateTicket, useUpdateTicket
- [x] `src/hooks/index.ts` - Barrel export for all hooks

---

## Phase 4: Module A - Wind Energy Generation Calculator

### 4.1 Page A1: Map Explorer (Primary Landing)
- [x] **Map Canvas (70% width)**
  - [x] Interactive map with react-leaflet
  - [x] Turbine markers with status colors (TurbineMarker.tsx)
  - [x] Site boundary circle markers (SiteMarker.tsx)
  - [x] Map controls: zoom, layer toggle
  - [x] Layer toggle panel with legend (MapLayerControl.tsx)

- [x] **Calculator Panel (30% width)**
  - [x] Context section: Selected farm/turbine chips
  - [x] Wind source selector (Observed/Forecast toggle)
  - [x] Output cards:
    - [x] Expected Power (kW)
    - [x] Expected Energy (kWh)
    - [x] Capacity Factor (%)
    - [x] Wind Speed display
  - [x] Action buttons: Calculate, Compare, Pin Scenario

- [x] **Interactions**
  - [x] Click turbine marker → updates panel
  - [x] Hover marker → tooltip with values
  - [x] Layer toggles for sites/turbines visibility

### 4.2 Page A2: Turbine Detail
- [x] Header: Turbine ID, status badge, last update (TurbineDetailHeader.tsx)
- [x] Quick actions: Open in Asset Health, Create Ticket
- [x] Power curve chart (PowerCurveChart.tsx)
- [x] Dual-axis time series chart (DualAxisTimeSeriesChart.tsx)
- [x] Assumptions card (TurbineAssumptionsCard.tsx)
- [x] Data quality card (DataQualityCard.tsx)

### 4.3 Page A3: Compare Turbines
- [x] Turbine multi-selector (TurbineMultiSelect.tsx)
- [x] Side-by-side KPI tiles (TurbineKPITile.tsx)
- [x] Comparison time series charts (ComparisonChart.tsx)
- [x] "Why Different?" explanation drawer (WhyDifferentDrawer.tsx)

### 4.4 Page A4: Saved Scenarios
- [x] Filters: farm, model, date
- [x] Scenario cards with details (ScenarioCard.tsx)
- [x] Actions: Reopen, Duplicate, Export, Delete

---

## Phase 5: Module B - Forecast & AI Impact

### 5.1 Page B1: Forecast Overview (Timeline)
- [x] **KPI Strip** (ForecastKPIStrip.tsx)
  - [x] Expected Energy (48h)
  - [x] Peak hour output
  - [x] Confidence score
  - [x] Risk windows count
  - [x] Baseline comparisons (vs last run)

- [x] **Main Chart Area** (ForecastChart.tsx)
  - [x] Forecast power line (P50)
  - [x] Uncertainty band (P10-P90)
  - [x] Wind speed driver lane
  - [x] Availability/utilization lane
  - [x] Events/alerts lane
  - [x] Interactive hour selection

- [x] **Evidence Drawer**
  - [x] Selected hour context
  - [x] Weather evidence (source, timestamp)
  - [x] Utilization evidence (offline turbines)
  - [x] Change since last run
  - [x] Ticket impact links

### 5.2 Page B2: Evidence Chain
- [x] Evidence timeline (left) (EvidenceTimeline.tsx):
  - Step 1: Weather run ingested
  - Step 2: Hub height conversion
  - Step 3: Power conversion
  - Step 4: AI correction
  - Step 5: Final forecast
- [x] Artifacts panel (right):
  - [x] Input snapshots
  - [x] Utilization snapshot
  - [x] Audit trail

### 5.3 Page B3: What-If Simulator
- [x] Scenario definition (ConstraintSelector.tsx, TimeControls.tsx, ScopeToggle.tsx):
  - [x] Constraint selector (turbine availability)
  - [x] Time slider (return to service)
  - [x] Apply to farm toggle
- [x] Before/after charts with delta bands (BeforeAfterChart.tsx)
- [x] Delta KPI tiles (+X MWh, reduced risk) (ImpactSummary.tsx)
- [x] Recommended actions with Module D links

### 5.4 Page B4: Forecast Run History
- [x] Table: timestamp, provider, horizon, metrics (ForecastControls.tsx)
- [x] Click row → mini diff view
- [x] Evidence drawer for selected run

---

## Phase 6: Module C - Asset Health

### 6.1 Page C1: Fleet Health Overview
- [x] **Filters**
  - [x] Site/farm selector
  - [x] Component type filter
  - [x] Severity filter
  - [x] Status filter
  - [x] Timeframe selector

- [x] **Fleet Matrix**
  - [x] Rows: turbines
  - [x] Columns: subsystems (gearbox, generator, pitch, yaw, inverter)
  - [x] Cells: health badge + sparkline (7d anomaly)
  - [x] Click cell → preview drawer

- [x] **Summary Panel**
  - [x] Top emerging patterns
  - [x] Newest critical cases
  - [x] Most recurring issues

### 6.2 Page C2: Predictions Inbox
- [x] Header counts by severity
- [x] Quick toggles: New since login, Unreviewed
- [x] **Prediction Cards**
  - [x] Turbine ID + farm + component
  - [x] Severity badge (shape + text + color)
  - [x] Confidence percentage
  - [x] Predicted failure window
  - [x] Top 3 evidence signals
  - [x] Actions: Review, Create Ticket, Acknowledge, Snooze

### 6.3 Page C3: Case Detail
- [x] Header: Turbine + component + severity
- [x] CTA: Create Ticket (primary), Acknowledge/Snooze
- [x] **Evidence Timeline** (left)
  - [x] Anomaly start time
  - [x] Correlated events
  - [x] Similar historical cases
- [x] **Charts Workbench** (center)
  - [x] Multi-signal trends
  - [x] Normal/abnormal bands
  - [x] Correlation views
  - [x] Before/after overlays
- [x] **Actions Panel** (right)
  - [x] Suggested checks checklist
  - [x] Suggested parts/tools
  - [x] Ticket creation form (prefilled)
- [x] **Optional Drawer**
  - [x] Model explanation
  - [x] Data quality notes
  - [x] Linked tickets

### 6.4 Page C4: Model & Data Status (Optional)
- [x] Status tiles: SCADA ingestion, missing sensors, model run, drift
- [x] Model versions table by farm
- [x] System KPIs (data points, accuracy, latency, active models)
- [x] Pipeline health visualization

---

## Phase 7: Module D - Ticket Management

### 7.1 Page D1: Ticket Board (Kanban)
- [x] **Filters**
  - [x] Farm, component, assignee
  - [x] Priority, due date
  - [x] Toggle: Show forecast impact

- [x] **Board Columns**
  - New → Triaged → Scheduled → In Progress → Waiting Parts → Resolved → Closed

- [x] **Ticket Cards**
  - [x] Turbine ID, component, priority badge
  - [x] SLA timer/aging indicator
  - [x] Icons: linked case, comments count
  - [x] Quick actions: assign, move, view details

- [x] Drag-and-drop functionality

### 7.2 Page D2: Maintenance Calendar
- [x] Calendar (week view) on left
- [x] Backlog list (drag into slots) on right
- [x] Forecast risk windows overlay (from Module B)
- [x] Ticket scheduling functionality

### 7.3 Page D3: Ticket Detail
- [x] Header: Ticket ID, status, priority
- [x] Actions: assign, change status, export
- [x] **Tabs**
  - [x] Summary (problem, scope, location)
  - [x] Evidence (linked case + charts)
  - [x] Work Plan (checklist, parts, safety)
  - [x] Timeline (audit log)
  - [x] Comments/Attachments
- [x] **Right Rail**
  - [x] Forecast impact snippet
  - [x] Generation context snippet
  - [x] Related tickets

### 7.4 Page D4: Ticket Analytics (Optional)
- [x] KPI tiles with weekly comparisons
- [x] Trend charts: open tickets, aging
- [x] Top recurring components table
- [x] Priority distribution visualization

---

## Phase 8: Cross-Module Integration

### 8.1 Deep Linking
- [x] Route params (:id) for turbine, case, ticket detail pages
- [x] Navigation using react-router-dom useParams
- [x] Back/forward navigation works correctly
- [ ] Optional: URL query string state for filters (not implemented)

### 8.2 Module Handoffs
- [ ] Module A → B: "Send to Forecast" with scenario params (not implemented)
- [x] Module B → D: WhatIfSimulator has recommendation links to tickets
- [x] Module C → D: "Create Ticket" from health case (with healthCaseId param)
- [x] Module D → C: "View Evidence" links to case detail
- [x] Module D → B: Forecast impact shown in ticket detail right rail

### 8.3 Demo Journey Validation
- [ ] **Journey 1: Opportunity Planning** (A → B)
  - [x] Select turbine in Map Explorer
  - [x] View expected generation
  - [ ] Send scenario to Forecast module (not implemented)
  - [x] See forecast data in Module B

- [x] **Journey 2: Reliability to Execution** (C → D)
  - [x] View prediction in Inbox
  - [x] Drill into Case Detail
  - [x] Review evidence chain
  - [x] Create ticket
  - [x] See ticket on Kanban board

- [x] **Journey 3: Commercial Compliance** (B → D)
  - [x] View 48h forecast with risk window
  - [x] Identify driver (weather + outage) via What-If Simulator
  - [x] Navigate to ticket management
  - [x] Prioritize maintenance task on Kanban board

---

## Phase 9: Quality & Polish

### 9.1 Loading & Error States
- [x] All pages have loading skeletons (LoadingSkeleton component)
- [x] All pages have empty states with actions (EmptyState component)
- [x] All pages have error states with retry (ErrorState component)
- [x] Network delay simulation via MSW handlers (300ms standard)

### 9.2 Accessibility
- [x] WCAG AA color contrast (Obsidian Aurora theme)
- [x] Focus indicators on all interactive elements (focus:ring classes)
- [x] Keyboard navigation support (buttons, forms)
- [x] Screen reader labels (aria-label attributes)

### 9.3 Performance
- [x] Efficient chart rendering with Recharts
- [x] Optimized re-renders with useMemo/useCallback
- [ ] Optional: Table virtualization for very large lists
- [x] Lazy loading for route components (React.lazy + Suspense in App.tsx)

### 9.4 Demo Mode Features
- [x] MSW-based mock data (seeded data auto-loader)
- [x] Realistic demo data across all modules
- [x] Demo badge in header (DemoProvider + Topbar integration)
- [x] Reset demo state functionality (DemoContext with React Query cache reset)

---

## Phase 10: Final Validation

### 10.1 Pre-Demo Checklist
- [x] All four modules navigate correctly
- [x] All pages load without errors
- [x] All KPIs show realistic values
- [x] All charts render correctly
- [x] Evidence chains are traceable
- [x] Ticket lifecycle flows work
- [x] Deep links work for detail pages

### 10.2 Demo Script Rehearsal
- [x] Journey 2 walkthrough: Health → Case → Ticket (verified)
- [x] Journey 3 walkthrough: Forecast → Tickets (verified)
- [x] Module navigation verified
- [x] Edge cases tested (empty states, errors)

### 10.3 Deployment
- [x] Build succeeds (`npm run build`) - 11.09s, 1.2MB bundle
- [x] TypeScript passes (`npm run typecheck`) - No errors
- [x] Linting passes (`npm run lint`) - 0 errors, 5 warnings
- [x] All pages render correctly

---

## Appendix A: Component Inventory

| Component | Location | Status |
|-----------|----------|--------|
| AppShell | `src/components/layout/AppShell.tsx` | [x] |
| Sidebar | `src/components/layout/Sidebar.tsx` | [x] |
| Topbar | `src/components/layout/Topbar.tsx` | [x] |
| PageLayout | `src/components/layout/PageLayout.tsx` | [x] |
| StatusBadge | `src/components/shared/StatusBadge.tsx` | [x] |
| KPICard | `src/components/shared/KPICard.tsx` | [x] |
| EvidenceDrawer | `src/components/shared/EvidenceDrawer.tsx` | [x] |
| ActionBar | `src/components/shared/ActionBar.tsx` | [x] |
| DataTable | `src/components/shared/DataTable.tsx` | [x] |
| LoadingSkeleton | `src/components/shared/LoadingSkeleton.tsx` | [x] |
| EmptyState | `src/components/shared/EmptyState.tsx` | [x] |
| ErrorState | `src/components/shared/ErrorState.tsx` | [x] |
| ChartWrapper | `src/components/charts/ChartWrapper.tsx` | [x] |
| TimeSeriesChart | `src/components/charts/TimeSeriesChart.tsx` | [x] |
| UncertaintyChart | `src/components/charts/UncertaintyChart.tsx` | [x] |
| Sparkline | `src/components/charts/Sparkline.tsx` | [x] |
| HeatmapGrid | `src/components/charts/HeatmapGrid.tsx` | [x] |
| MapCanvas | `src/components/features/calculator/MapCanvas.tsx` | [ ] |
| CalculatorPanel | `src/components/features/calculator/CalculatorPanel.tsx` | [ ] |
| TurbineMarker | `src/components/features/calculator/TurbineMarker.tsx` | [ ] |
| ForecastTimeline | `src/components/features/forecast/ForecastTimeline.tsx` | [ ] |
| EvidenceChain | `src/components/features/forecast/EvidenceChain.tsx` | [ ] |
| WhatIfSimulator | `src/components/features/forecast/WhatIfSimulator.tsx` | [ ] |
| FleetMatrix | `src/components/features/health/FleetMatrix.tsx` | [ ] |
| PredictionCard | `src/components/features/health/PredictionCard.tsx` | [ ] |
| CaseWorkbench | `src/components/features/health/CaseWorkbench.tsx` | [ ] |
| KanbanBoard | `src/components/features/tickets/KanbanBoard.tsx` | [ ] |
| TicketCard | `src/components/features/tickets/TicketCard.tsx` | [ ] |
| MaintenanceCalendar | `src/components/features/tickets/MaintenanceCalendar.tsx` | [ ] |

---

## Appendix B: API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/sites` | GET | List all wind farm sites |
| `/api/sites/:id` | GET | Get site details |
| `/api/turbines` | GET | List turbines (filter by site) |
| `/api/turbines/:id` | GET | Get turbine details |
| `/api/scada/:turbineId` | GET | Get SCADA timeseries |
| `/api/forecast/runs` | GET | List forecast runs |
| `/api/forecast/:runId` | GET | Get forecast run details |
| `/api/health/cases` | GET | List health predictions |
| `/api/health/:caseId` | GET | Get case details |
| `/api/tickets` | GET | List tickets |
| `/api/tickets` | POST | Create ticket |
| `/api/tickets/:id` | GET | Get ticket details |
| `/api/tickets/:id` | PUT | Update ticket |
| `/api/tickets/:id` | DELETE | Delete ticket |

---

## Appendix C: Theme Color Reference

```css
/* Background (Obsidian) */
--bg-primary: #0F1419;
--bg-secondary: #1A1F2E;
--bg-tertiary: #252A3B;

/* Accent (Aurora) */
--accent-cyan: #00D4FF;
--accent-purple: #8B5CF6;
--accent-pink: #EC4899;

/* Status */
--status-critical: #EF4444;
--status-high: #F97316;
--status-medium: #EAB308;
--status-low: #00D4FF;
--status-success: #22C55E;

/* Text */
--text-primary: #F8FAFC;
--text-secondary: #94A3B8;
--text-muted: #64748B;
```

---

## Appendix D: Data Distribution Guidelines

### Health Predictions
- Critical: 10%
- High: 25%
- Medium: 40%
- Low: 25%

### Ticket Status
- New: 15%
- Triaged: 15%
- Scheduled: 20%
- In Progress: 25%
- Waiting Parts: 10%
- Resolved/Closed: 15%

### Turbine Status
- Running: 75%
- Curtailed: 10%
- Offline: 10%
- Maintenance: 5%

---

## Change Log

| Date | Phase | Update | Status |
|------|-------|--------|--------|
| YYYY-MM-DD | - | Initial plan created | Complete |
| 2026-01-06 | 0 | Phase 0 completed - Environment setup (Node.js v20.19.1, npm v10.8.2, git v2.49.0, Vite v5.4.21, 390 packages installed) | Complete |
| 2026-01-06 | 1 | Phase 1 completed - Foundation architecture (TypeScript types, routing, layout components, MSW handlers, 16 page placeholders) | Complete |
| 2026-01-06 | 2 | Phase 2 completed - Global UX Platform Layer (Theme config, App Shell, Shared UI components, Chart components) | Complete |
| 2026-01-06 | 3 | Phase 3 completed - Synthetic Data Layer (4 sites, 24 turbines, SCADA timeseries, forecast runs, health cases, tickets, MSW handlers, data access hooks) | Complete |
| 2026-01-06 | 4 | Phase 4 completed - Module A Wind Calculator (MapExplorer, TurbineDetail, CompareTurbines, SavedScenarios pages with react-leaflet integration, power curves, comparison charts) | Complete |
| 2026-01-06 | 5 | Phase 5 completed - Module B Forecast & AI Impact (ForecastOverview, EvidenceChain, WhatIfSimulator, ForecastHistory pages with uncertainty bands, evidence timeline, constraint simulator) | Complete |
| 2026-01-06 | 6 | Phase 6 completed - Module C Asset Health (FleetHealthOverview, PredictionsInbox, CaseDetail, ModelStatus pages with HealthFilters, FleetMatrix, PredictionCard, EvidenceTimelinePanel, CaseWorkbench components) | Complete |
| 2026-01-06 | 7 | Phase 7 completed - Module D Ticket Management (TicketBoard, MaintenanceCalendar, TicketDetail, TicketAnalytics pages with KanbanBoard, TicketCard, TicketFilters, TicketTabs, TicketTimeline components) | Complete |
| 2026-01-06 | 8 | Phase 8 completed - Cross-Module Integration (deep linking, Health→Tickets flow with healthCaseId, Tickets→Health navigation, route bug fix) | Complete |
| 2026-01-06 | 9 | Phase 9 completed - Quality & Polish (LoadingSkeleton, ErrorState, EmptyState, accessibility focus indicators, WCAG contrast) | Complete |
| 2026-01-06 | 10 | Phase 10 completed - Final Validation (build passes, typecheck passes, lint passes with 0 errors, all modules verified) | Complete |
| 2026-01-06 | 8-10 | Enhanced Phase 8-10 Implementation: Navigation utilities (src/lib/navigation.ts), URL state management hooks (useQueryParams), Demo mode context (DemoProvider), Lazy loading (React.lazy), Cross-module handoffs, Accessibility improvements | Complete |

---

*Last Updated: 2026-01-06 (Enhanced with Navigation, Demo Mode, and Lazy Loading)*
