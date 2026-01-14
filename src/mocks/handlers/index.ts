import { sitesHandlers } from './sites';
import { invertersHandlers } from './inverters';
import { scadaHandlers } from './scada';
import { forecastHandlers } from './forecast';
import { healthHandlers } from './health';
import { ticketsHandlers } from './tickets';

/**
 * Combined MSW request handlers for all API endpoints
 */
export const handlers = [
  ...sitesHandlers,
  ...invertersHandlers,
  ...scadaHandlers,
  ...forecastHandlers,
  ...healthHandlers,
  ...ticketsHandlers,
];
