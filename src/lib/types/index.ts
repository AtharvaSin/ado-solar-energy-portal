/**
 * SolarOps Portal Type Definitions
 *
 * This barrel file exports all TypeScript types and interfaces
 * for the SolarOps solar energy management application.
 */

// Site/Solar Farm types
export type {
  Site,
  SiteStatus,
  SiteSummary,
  SiteWeather,
  InverterType,
  PanelType,
  TrackerType,
} from './site';

// Inverter types (replaces Turbine)
export type {
  Inverter,
  InverterModel,
  InverterStatus,
  InverterSummary,
  InverterAlarm,
  MpptStatus,
  GridStatus,
  // Legacy aliases for backward compatibility
  Turbine,
  TurbineModel,
  TurbineStatus,
  TurbineSummary,
} from './inverter';

// SCADA timeseries types
export type {
  ScadaAggregation,
  ScadaPoint,
  ScadaResolution,
  ScadaSnapshot,
  ScadaTimeseries,
  WeatherStationPoint,
} from './scada';

// Forecast types
export type {
  ForecastAccuracy,
  ForecastDetail,
  ForecastEvidence,
  ForecastHorizon,
  ForecastMetadata,
  ForecastPoint,
  ForecastProvider,
  ForecastRampEvent,
  ForecastRiskFlag,
  ForecastRun,
  ForecastStatus,
  DailyForecastSummary,
} from './forecast';

// Health case/prediction types
export type {
  CaseStatus,
  Component,
  ComponentHealthMatrix,
  Evidence,
  FailureMode,
  FailureWindow,
  FinancialImpact,
  HealthCase,
  HealthCaseAction,
  HealthCaseSummary,
  Severity,
} from './health';

// Ticket types
export type {
  Comment,
  CreateTicketPayload,
  Priority,
  Ticket,
  TicketAction,
  TicketFilter,
  TicketStatus,
  TicketSummary,
} from './ticket';
