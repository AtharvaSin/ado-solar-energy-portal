import { http, HttpResponse, delay } from 'msw';
import { API_DELAYS } from '@/lib/constants';
import {
  mockForecastRuns,
  getForecastRunById,
  getForecastPoints,
  getForecastDetail,
  getActiveForecastRuns,
  getLatestForecastRun,
  mockForecastMetadata,
} from '@/mocks/data';

/**
 * MSW handlers for Forecast API endpoints
 */
export const forecastHandlers = [
  // GET /api/forecast/runs - List forecast runs
  http.get('/api/forecast/runs', async ({ request }) => {
    await delay(API_DELAYS.STANDARD);
    const url = new URL(request.url);
    const horizon = url.searchParams.get('horizon');
    const activeOnly = url.searchParams.get('activeOnly') === 'true';

    let runs = activeOnly ? getActiveForecastRuns() : mockForecastRuns;

    // Filter by horizon if provided
    if (horizon) {
      runs = runs.filter((run) => run.horizon === horizon);
    }

    return HttpResponse.json({
      data: runs,
    });
  }),

  // GET /api/forecast/latest - Get latest forecast for a specific horizon
  http.get('/api/forecast/latest', async ({ request }) => {
    await delay(API_DELAYS.STANDARD);
    const url = new URL(request.url);
    const siteId = url.searchParams.get('siteId') || 'site-001';
    const horizon = url.searchParams.get('horizon') || 'day_ahead';

    const latestRun = getLatestForecastRun(siteId, horizon);
    if (!latestRun) {
      return HttpResponse.json(
        { error: 'No forecast available', code: 'FORECAST_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: latestRun,
    });
  }),

  // GET /api/forecast/:runId - Get forecast run details with points
  http.get('/api/forecast/:runId', async ({ params, request }) => {
    await delay(API_DELAYS.AI_OPERATION);
    const { runId } = params;
    const url = new URL(request.url);
    const siteId = url.searchParams.get('siteId');

    const run = getForecastRunById(runId as string);
    if (!run) {
      return HttpResponse.json(
        { error: 'Forecast run not found', code: 'RUN_NOT_FOUND' },
        { status: 404 }
      );
    }

    const metadata = mockForecastMetadata[runId as string];

    // If siteId provided, get points for that site only
    if (siteId) {
      const detail = getForecastDetail(runId as string, siteId);
      if (!detail) {
        return HttpResponse.json(
          { error: 'Forecast data not found for site', code: 'SITE_DATA_NOT_FOUND' },
          { status: 404 }
        );
      }

      return HttpResponse.json({
        data: {
          ...run,
          siteId,
          points: detail.points,
          metadata,
        },
      });
    }

    // Return run without site-specific points (summary only)
    return HttpResponse.json({
      data: {
        ...run,
        metadata,
      },
    });
  }),

  // GET /api/forecast/:runId/site/:siteId - Get forecast points for a specific site
  http.get('/api/forecast/:runId/site/:siteId', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { runId, siteId } = params;

    const points = getForecastPoints(runId as string, siteId as string);
    if (!points) {
      return HttpResponse.json(
        { error: 'Forecast points not found', code: 'POINTS_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: {
        runId,
        siteId,
        points,
      },
    });
  }),
];
