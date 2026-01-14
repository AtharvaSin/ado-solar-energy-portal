import { http, HttpResponse, delay } from 'msw';
import { API_DELAYS } from '@/lib/constants';
import {
  mockHealthCases,
  getHealthCaseById,
  getHealthCasesBySiteId,
  getHealthCasesByInverterId,
  getHealthCasesBySeverity,
  getHealthCasesByStatus,
  getHealthCaseSummaryBySite,
  getNewHealthCases,
  getUrgentHealthCases,
} from '@/mocks/data';
import type { Severity, CaseStatus } from '@/lib/types/health';

/**
 * MSW handlers for Health/Predictions API endpoints
 */
export const healthHandlers = [
  // GET /api/health/cases - List health prediction cases
  http.get('/api/health/cases', async ({ request }) => {
    await delay(API_DELAYS.STANDARD);
    const url = new URL(request.url);
    const severity = url.searchParams.get('severity') as Severity | null;
    const status = url.searchParams.get('status') as CaseStatus | null;
    const siteId = url.searchParams.get('siteId');
    const inverterId = url.searchParams.get('inverterId');
    const urgentOnly = url.searchParams.get('urgentOnly') === 'true';
    const newOnly = url.searchParams.get('newOnly') === 'true';

    let cases = mockHealthCases;

    // Apply filters
    if (urgentOnly) {
      cases = getUrgentHealthCases();
    } else if (newOnly) {
      cases = getNewHealthCases();
    } else if (severity) {
      cases = getHealthCasesBySeverity(severity);
    } else if (status) {
      cases = getHealthCasesByStatus(status);
    } else if (siteId) {
      cases = getHealthCasesBySiteId(siteId);
    } else if (inverterId) {
      cases = getHealthCasesByInverterId(inverterId);
    }

    return HttpResponse.json({
      data: cases,
      filters: { severity, status, siteId, inverterId },
      total: cases.length,
    });
  }),

  // GET /api/health/cases/:caseId - Get health case details
  http.get('/api/health/cases/:caseId', async ({ params }) => {
    await delay(API_DELAYS.AI_OPERATION);
    const { caseId } = params;

    const healthCase = getHealthCaseById(caseId as string);
    if (!healthCase) {
      return HttpResponse.json(
        { error: 'Health case not found', code: 'CASE_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: healthCase,
    });
  }),

  // GET /api/health/summary/:siteId - Get health summary for a site
  http.get('/api/health/summary/:siteId', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { siteId } = params;

    const summary = getHealthCaseSummaryBySite(siteId as string);

    return HttpResponse.json({
      data: summary,
    });
  }),

  // PUT /api/health/cases/:caseId - Update health case status
  http.put('/api/health/cases/:caseId', async ({ params, request }) => {
    await delay(API_DELAYS.STANDARD);
    const { caseId } = params;
    const body = (await request.json()) as { status?: CaseStatus };

    const healthCase = getHealthCaseById(caseId as string);
    if (!healthCase) {
      return HttpResponse.json(
        { error: 'Health case not found', code: 'CASE_NOT_FOUND' },
        { status: 404 }
      );
    }

    // In a real app, this would update the database
    // For mock purposes, we return the updated case
    const updatedCase = {
      ...healthCase,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      data: updatedCase,
      message: 'Health case updated',
    });
  }),

  // POST /api/health/cases/:caseId/convert - Convert health case to ticket
  http.post('/api/health/cases/:caseId/convert', async ({ params }) => {
    await delay(API_DELAYS.AI_OPERATION);
    const { caseId } = params;

    const healthCase = getHealthCaseById(caseId as string);
    if (!healthCase) {
      return HttpResponse.json(
        { error: 'Health case not found', code: 'CASE_NOT_FOUND' },
        { status: 404 }
      );
    }

    // Simulate ticket creation
    const ticketId = `tkt-${Date.now()}`;

    return HttpResponse.json({
      data: {
        caseId,
        ticketId,
        message: 'Health case converted to maintenance ticket',
      },
    });
  }),
];
