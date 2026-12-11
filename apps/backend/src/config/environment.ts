import { config } from 'dotenv';
import { isIP } from 'node:net';
import { resolve } from 'node:path';

export function loadRootEnvironment(): void {
  config({ path: resolve(__dirname, '../../../../.env'), quiet: true });
}

export function parseDatabaseUrl(value: string | undefined): URL {
  const url = value && URL.canParse(value) ? new URL(value) : undefined;
  if (
    !url ||
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    !url.hostname ||
    url.pathname.length < 2
  ) {
    throw new Error(
      'DATABASE_URL must be a PostgreSQL URL with a database name.',
    );
  }
  return url;
}

export function readHttpSettings(env: NodeJS.ProcessEnv) {
  const host = env.HOST ?? '127.0.0.1';
  if (!isIP(host)) {
    throw new Error('HOST must be an IPv4 or IPv6 address.');
  }

  const rawPort = env.PORT ?? '3000';
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const frontendOrigin = env.CORS_ORIGIN ?? 'http://localhost:5173';
  const url = URL.canParse(frontendOrigin)
    ? new URL(frontendOrigin)
    : undefined;
  if (
    !url ||
    !['http:', 'https:'].includes(url.protocol) ||
    url.origin !== frontendOrigin
  ) {
    throw new Error('CORS_ORIGIN must be a single HTTP or HTTPS origin.');
  }

  return {
    host,
    port,
    frontendOrigin,
    swaggerEnabled: env.NODE_ENV === 'development',
  };
}
