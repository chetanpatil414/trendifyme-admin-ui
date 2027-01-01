const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!rawBaseUrl) {
  const message =
    'Missing required environment variable VITE_API_BASE_URL. Check your .env file.';
  if (import.meta.env.PROD) {
    console.error(message);
  } else {
    console.warn(`${message} Falling back to http://localhost:8080 for development.`);
  }
}

export const API_BASE_URL = (
  rawBaseUrl || (import.meta.env.DEV ? 'http://localhost:8080' : '')
).replace(/\/+$/, '');
