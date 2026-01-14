import { http, HttpResponse, delay } from 'msw';
import { API_DELAYS } from '@/lib/constants';
import {
  mockInverters,
  mockInverterSummaries,
  getInverterById,
  getInvertersBySiteId,
  getInverterSummaryById,
} from '@/mocks/data';

/**
 * MSW handlers for Inverters API endpoints
 */
export const invertersHandlers = [
  // GET /api/inverters - List all inverters (optionally filtered by site)
  http.get('/api/inverters', async ({ request }) => {
    await delay(API_DELAYS.STANDARD);
    const url = new URL(request.url);
    const siteId = url.searchParams.get('siteId');

    let inverters = mockInverters;
    if (siteId) {
      inverters = getInvertersBySiteId(siteId);
    }

    // Add summary data to each inverter
    const invertersWithSummaries = inverters.map((inverter) => ({
      ...inverter,
      summary: getInverterSummaryById(inverter.id),
    }));

    return HttpResponse.json({
      data: invertersWithSummaries,
      filters: { siteId },
    });
  }),

  // GET /api/inverters/:id - Get inverter details
  http.get('/api/inverters/:id', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;

    const inverter = getInverterById(id as string);
    if (!inverter) {
      return HttpResponse.json(
        { error: 'Inverter not found', code: 'INVERTER_NOT_FOUND' },
        { status: 404 }
      );
    }

    const summary = getInverterSummaryById(inverter.id);

    return HttpResponse.json({
      data: {
        ...inverter,
        summary,
      },
    });
  }),

  // GET /api/inverters/:id/summary - Get inverter summary only
  http.get('/api/inverters/:id/summary', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;

    const summary = mockInverterSummaries.find((s) => s.inverterId === id);
    if (!summary) {
      return HttpResponse.json(
        { error: 'Inverter summary not found', code: 'SUMMARY_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: summary,
    });
  }),
];
