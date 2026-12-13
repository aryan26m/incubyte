import { ApiError } from '../api/client';

/**
 * Maps raw API/network error messages into clear, friendly UI copy without
 * modifying backend responses or the API client.
 */
export function toFriendlyErrorMessage(
  err: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  const raw =
    err instanceof Error
      ? err.message.trim()
      : typeof err === 'string'
        ? err.trim()
        : '';
  const status = err instanceof ApiError ? err.status : undefined;
  const lower = raw.toLowerCase();

  if (
    !raw ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('fetch failed') ||
    lower.includes('econnrefused') ||
    lower.includes('network request failed')
  ) {
    return "Can't reach the server, please try again.";
  }

  if (
    lower === 'endpoint not found' ||
    lower.includes('endpoint not found') ||
    lower.includes('cannot post') ||
    lower.includes('cannot get') ||
    status === 404
  ) {
    return "Can't reach the server, please try again.";
  }

  if (
    (status !== undefined && status >= 500) ||
    lower.includes('internal server error') ||
    lower.includes('bad gateway') ||
    lower.includes('service unavailable') ||
    lower.includes('gateway timeout') ||
    /request failed \(5\d\d\)/.test(lower)
  ) {
    return 'The server is waking up or temporarily busy. Please try again in a moment.';
  }

  if (lower.includes('invalid email or password')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }

  if (lower.includes('already exists')) {
    return 'An account with that email already exists. Try signing in instead.';
  }

  if (lower.includes('invalid or expired') || lower.includes('authentication token')) {
    return 'Your session has expired. Please sign in again.';
  }

  if (/request failed \(\d+\)/.test(lower)) {
    return fallback;
  }

  return raw || fallback;
}
