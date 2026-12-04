const LOCAL_API_URL = 'http://localhost:4000';

export function getApiBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configuredUrl) return configuredUrl.replace(/\/+$/, '');

  if (process.env.NODE_ENV !== 'production') return LOCAL_API_URL;

  throw new Error('NEXT_PUBLIC_API_URL must be set to the deployed API URL.');
}
