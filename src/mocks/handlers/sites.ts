import { http, HttpResponse, delay } from 'msw';
import { API_DELAYS } from '@/lib/constants';
import {
  mockSites,
  mockSiteSummaries,
  getSiteById,
  getSiteSummaryById,
} from '@/mocks/data';

/**
 * MSW handlers for Sites API endpoints
 */
export const sitesHandlers = [
  // GET /api/sites - List all wind farm sites
  http.get('/api/sites', async () => {
    await delay(API_DELAYS.STANDARD);

    // Combine sites with their summaries
    const sitesWithSummaries = mockSites.map((site) => ({
      ...site,
      summary: getSiteSummaryById(site.id),
    }));

    return HttpResponse.json({
      data: sitesWithSummaries,
    });
  }),

  // GET /api/sites/:id - Get site details
  http.get('/api/sites/:id', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;

    const site = getSiteById(id as string);
    if (!site) {
      return HttpResponse.json(
        { error: 'Site not found', code: 'SITE_NOT_FOUND' },
        { status: 404 }
      );
    }

    const summary = getSiteSummaryById(site.id);

    return HttpResponse.json({
      data: {
        ...site,
        summary,
      },
    });
  }),

  // GET /api/sites/:id/summary - Get site summary only
  http.get('/api/sites/:id/summary', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;

    const summary = mockSiteSummaries.find((s) => s.siteId === id);
    if (!summary) {
      return HttpResponse.json(
        { error: 'Site summary not found', code: 'SUMMARY_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: summary,
    });
  }),
];
