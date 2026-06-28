type RequiredEnvKey = 'VITE_AUTH_API_URL' | 'VITE_TICKET_API_URL';

function getRequiredEnv(key: RequiredEnvKey): string {
  const value = import.meta.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value.replace(/\/+$/, '');
}

export const env = {
  authApiUrl: getRequiredEnv('VITE_AUTH_API_URL'),
  ticketApiUrl: getRequiredEnv('VITE_TICKET_API_URL'),
} as const;
