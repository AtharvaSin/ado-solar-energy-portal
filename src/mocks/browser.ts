import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/**
 * MSW browser worker instance
 * Intercepts network requests and returns mocked responses
 */
export const worker = setupWorker(...handlers);
