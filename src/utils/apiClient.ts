import { API_BASE_URL } from '../config/api';

export const ADMIN_API_BASE_URL = `${API_BASE_URL}/api/v1/admin`;

async function parseErrorMessage(response: Response, fallbackMessage: string): Promise<string> {
  const err = await response.json().catch(() => null);
  return err?.message || `${fallbackMessage} [${response.status}]`;
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  fallbackError = 'Request failed'
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, fallbackError));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
