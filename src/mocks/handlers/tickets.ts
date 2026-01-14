import { http, HttpResponse, delay } from 'msw';
import { API_DELAYS } from '@/lib/constants';
import {
  mockTickets,
  getTicketById,
  getTicketsBySiteId,
  getTicketsByInverterId,
  getTicketsByStatus,
  getTicketsByPriority,
  getTicketsByAssignee,
  getOpenTickets,
  getSlaBreachedTickets,
  getTicketsLinkedToCases,
  getTicketSummaryBySite,
  getAllAssignees,
} from '@/mocks/data';
import type { TicketStatus, Priority, CreateTicketPayload } from '@/lib/types/ticket';

/**
 * MSW handlers for Tickets API endpoints
 */
export const ticketsHandlers = [
  // GET /api/tickets - List tickets with filters
  http.get('/api/tickets', async ({ request }) => {
    await delay(API_DELAYS.STANDARD);
    const url = new URL(request.url);
    const status = url.searchParams.get('status') as TicketStatus | null;
    const priority = url.searchParams.get('priority') as Priority | null;
    const siteId = url.searchParams.get('siteId');
    const inverterId = url.searchParams.get('inverterId');
    const assignee = url.searchParams.get('assignee');
    const openOnly = url.searchParams.get('openOnly') === 'true';
    const slaBreached = url.searchParams.get('slaBreached') === 'true';
    const linkedCases = url.searchParams.get('linkedCases') === 'true';

    let tickets = mockTickets;

    // Apply filters
    if (openOnly) {
      tickets = getOpenTickets();
    } else if (slaBreached) {
      tickets = getSlaBreachedTickets();
    } else if (linkedCases) {
      tickets = getTicketsLinkedToCases();
    } else if (status) {
      tickets = getTicketsByStatus(status);
    } else if (priority) {
      tickets = getTicketsByPriority(priority);
    } else if (siteId) {
      tickets = getTicketsBySiteId(siteId);
    } else if (inverterId) {
      tickets = getTicketsByInverterId(inverterId);
    } else if (assignee) {
      tickets = getTicketsByAssignee(assignee);
    }

    return HttpResponse.json({
      data: tickets,
      filters: { status, priority, siteId, inverterId, assignee },
      total: tickets.length,
    });
  }),

  // POST /api/tickets - Create ticket
  http.post('/api/tickets', async ({ request }) => {
    await delay(API_DELAYS.STANDARD);
    const body = (await request.json()) as CreateTicketPayload;

    const newTicket = {
      id: `tkt-${Date.now()}`,
      ...body,
      status: 'new' as TicketStatus,
      slaBreach: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      evidence: body.evidence || [],
      comments: [],
    };

    return HttpResponse.json(
      {
        data: newTicket,
        message: 'Ticket created',
      },
      { status: 201 }
    );
  }),

  // GET /api/tickets/:id - Get ticket details
  http.get('/api/tickets/:id', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;

    const ticket = getTicketById(id as string);
    if (!ticket) {
      return HttpResponse.json(
        { error: 'Ticket not found', code: 'TICKET_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: ticket,
    });
  }),

  // PUT /api/tickets/:id - Update ticket
  http.put('/api/tickets/:id', async ({ params, request }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;
    const body = (await request.json()) as Partial<CreateTicketPayload> & {
      status?: TicketStatus;
      assignee?: string;
    };

    const ticket = getTicketById(id as string);
    if (!ticket) {
      return HttpResponse.json(
        { error: 'Ticket not found', code: 'TICKET_NOT_FOUND' },
        { status: 404 }
      );
    }

    const updatedTicket = {
      ...ticket,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      data: updatedTicket,
      message: 'Ticket updated',
    });
  }),

  // DELETE /api/tickets/:id - Delete ticket
  http.delete('/api/tickets/:id', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;

    const ticket = getTicketById(id as string);
    if (!ticket) {
      return HttpResponse.json(
        { error: 'Ticket not found', code: 'TICKET_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      data: { id },
      message: 'Ticket deleted',
    });
  }),

  // POST /api/tickets/:id/comments - Add comment to ticket
  http.post('/api/tickets/:id/comments', async ({ params, request }) => {
    await delay(API_DELAYS.STANDARD);
    const { id } = params;
    const body = (await request.json()) as { author: string; content: string };

    const ticket = getTicketById(id as string);
    if (!ticket) {
      return HttpResponse.json(
        { error: 'Ticket not found', code: 'TICKET_NOT_FOUND' },
        { status: 404 }
      );
    }

    const newComment = {
      id: `cmt-${Date.now()}`,
      author: body.author,
      content: body.content,
      timestamp: new Date().toISOString(),
    };

    return HttpResponse.json(
      {
        data: newComment,
        message: 'Comment added',
      },
      { status: 201 }
    );
  }),

  // GET /api/tickets/summary/:siteId - Get ticket summary for a site
  http.get('/api/tickets/summary/:siteId', async ({ params }) => {
    await delay(API_DELAYS.STANDARD);
    const { siteId } = params;

    const summary = getTicketSummaryBySite(siteId as string);

    return HttpResponse.json({
      data: summary,
    });
  }),

  // GET /api/tickets/assignees - Get list of all assignees
  http.get('/api/tickets/assignees', async () => {
    await delay(API_DELAYS.SEARCH);

    const assignees = getAllAssignees();

    return HttpResponse.json({
      data: assignees,
    });
  }),
];
