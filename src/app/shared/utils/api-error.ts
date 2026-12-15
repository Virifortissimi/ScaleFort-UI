import { HttpErrorResponse } from '@angular/common/http';

/**
 * Best user-facing message for a failed API call. The API returns `{ success: false, message }`
 * for validation (400), duplicate (409) and rate-limit (429) errors; network failures have none.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'We could not reach our servers. Check your connection and try again.';
    }
    const body = error.error as { message?: unknown; Message?: unknown; title?: unknown } | string | null;
    if (typeof body === 'string' && body.trim() && body.length < 300 && !body.trim().startsWith('<')) {
      return body.trim();
    }
    if (body && typeof body === 'object') {
      const message = body.message ?? body.Message;
      if (typeof message === 'string' && message.trim()) {
        return message.trim();
      }
    }
    if (error.status === 429) {
      return 'Too many attempts. Please wait a minute and try again.';
    }
  }
  return fallback;
}
