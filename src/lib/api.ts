/**
 * API Client with Environment-Based Backend Switching
 *
 * This module provides a fetch wrapper that:
 * 1. Uses real backend API when VITE_USE_MOCK=false
 * 2. Falls back to MSW mocking when VITE_USE_MOCK=true
 * 3. Falls back to static JSON files when MSW fails
 * 4. Supports mutations (POST/PUT/DELETE) for write operations
 */

// =============================================================================
// Environment Configuration
// =============================================================================

/**
 * Check if we should use mock data (MSW or static fallback)
 */
export const isMockMode = (): boolean => {
  const useMock = import.meta.env.VITE_USE_MOCK;
  // Default to true in development if not specified
  return useMock === 'true' || useMock === undefined || useMock === '';
};

/**
 * Get the API base URL
 * - Returns empty string for mock mode (uses relative /api paths)
 * - Returns configured URL for production/staging
 */
export const getApiBaseUrl = (): string => {
  if (isMockMode()) {
    return ''; // Use relative paths for MSW
  }
  return import.meta.env.VITE_API_URL || '';
};

// Track if MSW is working correctly
let mswActive = false;

/**
 * Set MSW active status
 */
export function setMswActive(active: boolean): void {
  mswActive = active;
  if (active) {
    console.log('[API] MSW is active - using mock API endpoints');
  } else {
    console.log('[API] MSW inactive - will use static JSON fallback');
  }
}

/**
 * Check if MSW is currently active
 */
export function isMswActive(): boolean {
  return mswActive;
}

// =============================================================================
// Auth Token Management (placeholder for future auth)
// =============================================================================

let authToken: string | null = null;

/**
 * Set the authentication token for API requests
 */
export function setAuthToken(token: string | null): void {
  authToken = token;
}

/**
 * Get current auth token
 */
export function getAuthToken(): string | null {
  return authToken;
}

/**
 * Build headers for API requests
 */
function buildHeaders(contentType?: string): HeadersInit {
  const headers: HeadersInit = {};

  if (contentType) {
    headers['Content-Type'] = contentType;
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  return headers;
}

// =============================================================================
// API Error Handling
// =============================================================================

export interface ApiError {
  error: string;
  code: string;
  status: number;
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

/**
 * Parse error response from API
 */
async function parseErrorResponse(res: Response): Promise<ApiRequestError> {
  try {
    const json = await res.json();
    return new ApiRequestError(
      json.error || res.statusText,
      res.status,
      json.code || 'UNKNOWN_ERROR'
    );
  } catch {
    return new ApiRequestError(res.statusText, res.status, 'UNKNOWN_ERROR');
  }
}

// =============================================================================
// GET Operations
// =============================================================================

/**
 * Fetch data from API with automatic fallback to static JSON
 *
 * @param endpoint - API endpoint (e.g., '/sites', '/turbines')
 * @returns Promise resolving to the data
 * @throws Error if both API and static fallback fail
 */
export async function apiFetch<T>(endpoint: string): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const apiUrl = `${baseUrl}/api${endpoint}`;

  try {
    const res = await fetch(apiUrl, {
      headers: buildHeaders(),
    });

    // Check if response is HTML (MSW not intercepting in mock mode)
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html') && isMockMode()) {
      console.warn(`[API] MSW not intercepting ${endpoint}, using static fallback`);
      return await fetchStaticFallback<T>(endpoint);
    }

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data as T;
  } catch (error) {
    // If using real backend, don't try static fallback
    if (!isMockMode()) {
      throw error;
    }

    // If the error is from static fallback, re-throw it
    if (error instanceof Error && error.message.includes('Static fallback')) {
      throw error;
    }

    console.warn(`[API] Fetch failed for ${endpoint}, trying static fallback:`, error);
    return await fetchStaticFallback<T>(endpoint);
  }
}

/**
 * Fetch from static JSON fallback files
 *
 * Static files are located at /{endpoint}.json (root level for IIS compatibility)
 * e.g., /sites.json, /turbines.json
 */
async function fetchStaticFallback<T>(endpoint: string): Promise<T> {
  // Normalize endpoint to match static file naming
  // /sites -> /sites.json
  // /sites/123 -> /sites.json (will filter client-side)
  // /turbines -> /turbines.json
  const baseEndpoint = endpoint.split('/').filter(Boolean)[0];
  const staticPath = `/${baseEndpoint}.json`;

  try {
    const res = await fetch(staticPath);

    // Check if still getting HTML (shouldn't happen for root-level .json files)
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      throw new Error(`Static file returned HTML instead of JSON: ${staticPath}`);
    }

    if (!res.ok) {
      throw new Error(`Static fallback not found: ${staticPath} (${res.status})`);
    }

    const json = await res.json();
    return json.data as T;
  } catch (error) {
    console.error(`[API] Static fallback failed for ${endpoint}:`, error);
    throw new Error(`Static fallback failed for ${endpoint}: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// =============================================================================
// Mutation Operations (POST/PUT/DELETE)
// =============================================================================

export type HttpMethod = 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface MutationOptions<TInput> {
  method?: HttpMethod;
  body?: TInput;
}

/**
 * Perform a mutation (POST/PUT/DELETE) to the API
 *
 * @param endpoint - API endpoint (e.g., '/tickets', '/health/cases/123')
 * @param options - Mutation options including method and body
 * @returns Promise resolving to the response data
 * @throws ApiRequestError if the request fails
 *
 * @example
 * // Create a ticket
 * const ticket = await apiMutate<CreateTicketInput, Ticket>('/tickets', {
 *   method: 'POST',
 *   body: { title: 'New Ticket', ... }
 * });
 *
 * // Update a ticket
 * await apiMutate<UpdateTicketInput, Ticket>('/tickets/123', {
 *   method: 'PUT',
 *   body: { status: 'resolved' }
 * });
 *
 * // Delete a ticket
 * await apiMutate<void, void>('/tickets/123', { method: 'DELETE' });
 */
export async function apiMutate<TInput, TOutput>(
  endpoint: string,
  options: MutationOptions<TInput> = {}
): Promise<TOutput> {
  const { method = 'POST', body } = options;
  const baseUrl = getApiBaseUrl();
  const apiUrl = `${baseUrl}/api${endpoint}`;

  const fetchOptions: RequestInit = {
    method,
    headers: buildHeaders(body ? 'application/json' : undefined),
  };

  if (body) {
    fetchOptions.body = JSON.stringify(body);
  }

  const res = await fetch(apiUrl, fetchOptions);

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  // Handle empty responses (e.g., 204 No Content)
  const contentLength = res.headers.get('content-length');
  if (res.status === 204 || contentLength === '0') {
    return undefined as TOutput;
  }

  const json = await res.json();
  return json.data as TOutput;
}

// =============================================================================
// Convenience Methods
// =============================================================================

/**
 * POST request to API
 */
export async function apiPost<TInput, TOutput>(
  endpoint: string,
  body: TInput
): Promise<TOutput> {
  return apiMutate<TInput, TOutput>(endpoint, { method: 'POST', body });
}

/**
 * PUT request to API
 */
export async function apiPut<TInput, TOutput>(
  endpoint: string,
  body: TInput
): Promise<TOutput> {
  return apiMutate<TInput, TOutput>(endpoint, { method: 'PUT', body });
}

/**
 * PATCH request to API
 */
export async function apiPatch<TInput, TOutput>(
  endpoint: string,
  body: TInput
): Promise<TOutput> {
  return apiMutate<TInput, TOutput>(endpoint, { method: 'PATCH', body });
}

/**
 * DELETE request to API
 */
export async function apiDelete<TOutput = void>(endpoint: string): Promise<TOutput> {
  return apiMutate<void, TOutput>(endpoint, { method: 'DELETE' });
}

// =============================================================================
// Utility Functions
// =============================================================================

/**
 * Check if a response contains valid JSON data
 */
export function isValidJsonResponse(response: Response): boolean {
  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('application/json');
}

/**
 * Build query string from params object
 */
export function buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}
