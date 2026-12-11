import { test as base } from '@playwright/test';
import { spawn, type ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import type { Post } from '../src/features/posts/post';
import { apiOrigin, frontendOrigin } from './settings';

const databaseName = 'tcit_challenge_e2e';
const backendDir = fileURLToPath(new URL('../../backend/', import.meta.url));
const requireBackend = createRequire(new URL('../../backend/package.json', import.meta.url));
const { Client }: typeof import('pg') = requireBackend('pg');

function testDatabaseUrl(): URL {
  const value = process.env.E2E_DATABASE_URL;
  const url = value && URL.canParse(value) ? new URL(value) : undefined;
  if (
    !url ||
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    url.pathname !== `/${databaseName}`
  ) {
    throw new Error(`E2E_DATABASE_URL must point to ${databaseName}.`);
  }
  return url;
}

async function startApi(url: URL): Promise<ChildProcess> {
  const port = new URL(apiOrigin).port;
  const child = spawn(process.execPath, ['dist/main.js'], {
    cwd: backendDir,
    env: {
      ...process.env,
      DATABASE_URL: url.href,
      PORT: port,
      HOST: '127.0.0.1',
      CORS_ORIGIN: frontendOrigin,
      NODE_ENV: 'test',
    },
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('E2E API startup timed out.')), 10_000);
      child.once('error', () => {
        clearTimeout(timer);
        reject(new Error('The E2E API process could not start.'));
      });
      child.once('exit', () => {
        clearTimeout(timer);
        reject(
          new Error(
            'The E2E API exited before startup. Check the build, migrations and port 4300.',
          ),
        );
      });
      // Wait for this child to report its bound port, never reuse a responding server.
      child.stdout.setEncoding('utf8');
      let output = '';
      child.stdout.on('data', (chunk: string) => {
        output += chunk;
        if (output.includes(`Posts API listening on port ${port}.`)) {
          clearTimeout(timer);
          resolve();
        }
      });
    });
    return child;
  } catch (error) {
    await stopApi(child);
    throw error;
  }
}

async function stopApi(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null || !child.pid) return;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => child.kill('SIGKILL'), 3000);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    child.kill('SIGTERM');
  });
}

interface PostsFixture {
  seed(name: string, description: string): Promise<Post>;
  freshName(): string;
  find(name: string): Promise<{ id: string }[]>;
  restartApi(): Promise<void>;
}

export const test = base.extend<{ posts: PostsFixture }>({
  posts: async ({ baseURL }, runTest) => {
    if (baseURL !== frontendOrigin) throw new Error('Unexpected E2E frontend origin.');
    const url = testDatabaseUrl();
    const database = new Client({ connectionString: url.href, connectionTimeoutMillis: 5000 });
    const ids = new Set<string>();
    const names = new Set<string>();
    // The pg adapter and the fixture use the same verified database URL.
    await database.connect().catch(() => {
      throw new Error('Could not connect to the E2E PostgreSQL database.');
    });
    let api: ChildProcess | undefined;
    try {
      const connected = await database.query<{ name: string }>('SELECT current_database() AS name');
      if (connected.rows[0]?.name !== databaseName) {
        throw new Error(`E2E writes require ${databaseName}.`);
      }
      api = await startApi(url);
      try {
        await runTest({
          async seed(name, description) {
            const id = randomUUID();
            ids.add(id);
            await database.query('INSERT INTO posts (id, name, description) VALUES ($1, $2, $3)', [
              id,
              name,
              description,
            ]);
            const result = await database.query<{ createdAt: Date }>(
              'SELECT "createdAt" FROM posts WHERE id = $1',
              [id],
            );
            return { id, name, description, createdAt: result.rows[0].createdAt.toISOString() };
          },
          freshName() {
            const name = `Playwright ${randomUUID()}`;
            names.add(name);
            return name;
          },
          async find(name) {
            return (
              await database.query<{ id: string }>('SELECT id FROM posts WHERE name = $1', [name])
            ).rows;
          },
          async restartApi() {
            if (api) await stopApi(api);
            api = await startApi(url);
          },
        });
      } finally {
        if (api) await stopApi(api);
        for (const id of ids) await database.query('DELETE FROM posts WHERE id = $1', [id]);
        for (const name of names) {
          // The UUID suffix is generated for this test, including when an assertion fails after POST.
          await database.query('DELETE FROM posts WHERE name = $1', [name]);
        }
      }
    } finally {
      await database.end();
    }
  },
});

export { expect } from '@playwright/test';
