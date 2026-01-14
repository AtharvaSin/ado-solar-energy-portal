/**
 * Ticket Data Access Hooks
 *
 * Custom React hooks for fetching and managing maintenance tickets
 * using TanStack Query (React Query) with MSW fallback support.
 * Includes mutation hooks for creating, updating, and deleting tickets.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type {
  CreateTicketPayload,
  Ticket,
  TicketStatus,
} from '@/lib/types';

const API_BASE = '/api';

/**
 * Input type for updating a ticket
 */
export interface UpdateTicketInput {
  id: string;
  title?: string;
  description?: string;
  priority?: Ticket['priority'];
  status?: TicketStatus;
  assignee?: string | null;
  dueDate?: string;
}

/**
 * Query key factory for tickets
 */
export const ticketKeys = {
  all: ['tickets'] as const,
  lists: () => [...ticketKeys.all, 'list'] as const,
  list: (status?: TicketStatus) => [...ticketKeys.lists(), { status }] as const,
  details: () => [...ticketKeys.all, 'detail'] as const,
  detail: (ticketId: string) => [...ticketKeys.details(), ticketId] as const,
};

/**
 * Fetches tickets from the API with optional status filter
 * @param status - Optional ticket status to filter by
 * @returns Promise resolving to array of Ticket objects
 */
async function fetchTickets(status?: TicketStatus): Promise<Ticket[]> {
  const tickets = await apiFetch<Ticket[]>('/tickets');

  // Filter by status client-side for static fallback
  if (status && Array.isArray(tickets)) {
    return tickets.filter((t) => t.status === status);
  }

  return tickets;
}

/**
 * Fetches a single ticket by ID from the API
 * @param ticketId - The ticket ID to fetch
 * @returns Promise resolving to a Ticket object
 */
async function fetchTicket(ticketId: string): Promise<Ticket> {
  const tickets = await apiFetch<Ticket[]>('/tickets');

  // Find by ID client-side for static fallback
  const ticket = Array.isArray(tickets)
    ? tickets.find((t) => t.id === ticketId)
    : undefined;

  if (ticket) {
    return ticket;
  }

  throw new Error(`Ticket not found: ${ticketId}`);
}

/**
 * Creates a new ticket via the API
 * Note: This won't work with static fallback - requires MSW
 * @param input - The ticket creation payload
 * @returns Promise resolving to the created Ticket object
 */
async function createTicket(input: CreateTicketPayload): Promise<Ticket> {
  const res = await fetch(`${API_BASE}/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error('Failed to create ticket');
  }
  const json = await res.json();
  return json.data as Ticket;
}

/**
 * Updates an existing ticket via the API
 * Note: This won't work with static fallback - requires MSW
 * @param input - The ticket update payload including the ticket ID
 * @returns Promise resolving to the updated Ticket object
 */
async function updateTicket(input: UpdateTicketInput): Promise<Ticket> {
  const { id, ...updateData } = input;
  const res = await fetch(`${API_BASE}/tickets/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updateData),
  });
  if (!res.ok) {
    throw new Error(`Failed to update ticket with id: ${id}`);
  }
  const json = await res.json();
  return json.data as Ticket;
}

/**
 * Deletes a ticket via the API
 * Note: This won't work with static fallback - requires MSW
 * @param ticketId - The ticket ID to delete
 * @returns Promise resolving to void
 */
async function deleteTicket(ticketId: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/tickets/${encodeURIComponent(ticketId)}`,
    {
      method: 'DELETE',
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to delete ticket with id: ${ticketId}`);
  }
}

/**
 * Hook to fetch tickets with optional status filter
 * @param status - Optional ticket status to filter by
 * @returns TanStack Query result containing array of Ticket objects
 * @example
 * const { data: allTickets } = useTickets(); // All tickets
 * const { data: newTickets } = useTickets('new'); // Only new tickets
 */
export const useTickets = (status?: TicketStatus) => {
  return useQuery({
    queryKey: ticketKeys.list(status),
    queryFn: () => fetchTickets(status),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * Hook to fetch a single ticket by ID
 * @param ticketId - The ticket ID to fetch
 * @returns TanStack Query result containing a Ticket object
 * @example
 * const { data: ticket, isLoading } = useTicket('ticket-001');
 */
export const useTicket = (ticketId: string) => {
  return useQuery({
    queryKey: ticketKeys.detail(ticketId),
    queryFn: () => fetchTicket(ticketId),
    enabled: Boolean(ticketId),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * Hook to create a new ticket
 * @returns TanStack Mutation for creating tickets
 * @example
 * const createTicketMutation = useCreateTicket();
 * createTicketMutation.mutate({
 *   title: 'Gearbox inspection',
 *   description: 'Scheduled inspection',
 *   turbineId: 'turbine-001',
 *   siteId: 'site-001',
 *   component: 'gearbox',
 *   priority: 'medium',
 *   dueDate: '2024-12-31',
 * });
 */
export const useCreateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTicket,
    onSuccess: () => {
      // Invalidate all ticket lists to refetch with new data
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
    },
  });
};

/**
 * Hook to update an existing ticket
 * @returns TanStack Mutation for updating tickets
 * @example
 * const updateTicketMutation = useUpdateTicket();
 * updateTicketMutation.mutate({
 *   id: 'ticket-001',
 *   status: 'in_progress',
 *   assignee: 'john.doe',
 * });
 */
export const useUpdateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTicket,
    onSuccess: (updatedTicket) => {
      // Update the specific ticket in cache
      queryClient.setQueryData(
        ticketKeys.detail(updatedTicket.id),
        updatedTicket
      );
      // Invalidate all ticket lists to refetch
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
    },
  });
};

/**
 * Hook to delete a ticket
 * @returns TanStack Mutation for deleting tickets
 * @example
 * const deleteTicketMutation = useDeleteTicket();
 * deleteTicketMutation.mutate('ticket-001');
 */
export const useDeleteTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTicket,
    onSuccess: (_data, ticketId) => {
      // Remove the ticket from cache
      queryClient.removeQueries({ queryKey: ticketKeys.detail(ticketId) });
      // Invalidate all ticket lists to refetch
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
    },
  });
};
