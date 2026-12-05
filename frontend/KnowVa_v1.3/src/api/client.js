// Centralized HTTP client for talking to your Express backend (/api/*)
import { API_BASE } from '../config/env.js';

// Centralized fetch wrapper that attaches JSON or FormData headers, sends credentials/cookies, validates JSON responses, and surfaces API errors.
export async function apiRequest(path, { method = 'GET', body, formData, ...options } = {}) {
  const headers = formData ? { ...options.headers } : { 'Content-Type': 'application/json', ...options.headers };
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      credentials: 'include',
      headers,
      body: formData || (body === undefined ? undefined : JSON.stringify(body))
    });
  } catch {
    throw new Error('Cannot reach the KnowVa backend. Verify the API server and network.');
  }

  const kind = response.headers.get('content-type') || '';
  const payload = kind.includes('application/json') ? await response.json() : null;
  if (!response.ok) throw new Error(payload?.message || `Server request failed (${response.status}).`);
  if (!kind.includes('application/json')) {
    if (response.status === 204) return {};
    throw new Error('Expected a JSON response from the KnowVa API.');
  }

  return payload;
}
