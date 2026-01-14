import { http, HttpResponse, delay } from 'msw';
import { API_DELAYS } from '@/lib/constants';
import {
  getScadaByInverterId,
  getScadaInRange,
  getLatestScadaPoint,
  getScadaAggregation,
} from '@/mocks/data';

/**
 * MSW handlers for SCADA timeseries API endpoints
 */
export const scadaHandlers = [
  // GET /api/scada/:inverterId - Get SCADA timeseries for an inverter
  http.get('/api/scada/:inverterId', async ({ params, request }) => {
    await delay(API_DELAYS.STANDARD);
    const { inverterId } = params;
    const url = new URL(request.url);
    const startTime = url.searchParams.get('startTime');
    const endTime = url.searchParams.get('endTime');
    const hoursParam = url.searchParams.get('hours');

    // If hours parameter provided, calculate time range
    if (hoursParam) {
      const hours = parseInt(hoursParam, 10);
      const now = new Date();
      const start = new Date(now.getTime() - hours * 60 * 60 * 1000);

      const points = getScadaInRange(inverterId as string, start, now);

      return HttpResponse.json({
        data: {
          inverterId,
          points,
          startTime: start.toISOString(),
          endTime: now.toISOString(),
          resolution: '10min',
        },
      });
    }

    // If time range provided, filter data
    if (startTime && endTime) {
      const points = getScadaInRange(
        inverterId as string,
        new Date(startTime),
        new Date(endTime)
      );

      return HttpResponse.json({
        data: {
          inverterId,
          points,
          startTime,
          endTime,
          resolution: '10min',
        },
      });
    }

    // Default: return full timeseries
    const timeseries = getScadaByInverterId(inverterId as string);
    if (!timeseries) {
      return HttpResponse.json(
        { error: 'SCADA data not found', code: 'SCADA_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: timeseries,
    });
  }),

  // GET /api/scada/:inverterId/latest - Get latest SCADA reading
  http.get('/api/scada/:inverterId/latest', async ({ params }) => {
    await delay(API_DELAYS.SEARCH);
    const { inverterId } = params;

    const latestPoint = getLatestScadaPoint(inverterId as string);
    if (!latestPoint) {
      return HttpResponse.json(
        { error: 'SCADA data not found', code: 'SCADA_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: latestPoint,
    });
  }),

  // GET /api/scada/:inverterId/aggregation - Get SCADA statistics
  http.get('/api/scada/:inverterId/aggregation', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { inverterId } = params;

    const aggregation = getScadaAggregation(inverterId as string);
    if (!aggregation) {
      return HttpResponse.json(
        { error: 'SCADA aggregation not found', code: 'AGGREGATION_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: aggregation,
    });
  }),
];
