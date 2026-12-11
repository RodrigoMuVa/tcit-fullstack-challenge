import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Server } from 'node:http';
import { AppModule } from '../src/app.module';
import { configureHttp } from '../src/config/http';
import { PrismaService } from '../src/posts/infrastructure/prisma.service';
import {
  assertTestDatabase,
  createTestPrisma,
  removeFixtures,
} from './test-database';

const frontendOrigin = 'http://localhost:5173';
const invalidRequest = { statusCode: 400, message: 'Invalid request' };
const notFound = { statusCode: 404, message: 'Resource not found' };

async function startApp(swaggerEnabled = true): Promise<{
  app: NestExpressApplication<Server>;
  prisma: PrismaService;
}> {
  const prisma = createTestPrisma();
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue(prisma)
    .compile();
  const app = module.createNestApplication<NestExpressApplication<Server>>({
    bodyParser: false,
    logger: false,
  });
  try {
    configureHttp(app, { frontendOrigin, swaggerEnabled });
    await app.init();
    await assertTestDatabase(prisma);
    await app.listen(0, '127.0.0.1');
    return { app, prisma };
  } catch (error) {
    await app.close();
    throw error;
  }
}

describe('Posts HTTP API (HTTP-01–03)', () => {
  let server: Awaited<ReturnType<typeof startApp>> | undefined;
  const fixtures = new Set<string>();

  function http() {
    if (!server) throw new Error('HTTP test server has not started.');
    return request(server.app.getHttpServer());
  }

  function fixtureId(body: unknown): string {
    if (
      !body ||
      typeof body !== 'object' ||
      !('id' in body) ||
      typeof body.id !== 'string'
    ) {
      throw new Error('The create response has no post ID.');
    }
    fixtures.add(body.id);
    return body.id;
  }

  beforeAll(async () => {
    server = await startApp();
  });

  afterEach(async () => {
    if (server && fixtures.size > 0) {
      await removeFixtures(server.prisma, fixtures);
    }
  });

  afterAll(async () => {
    await server?.app.close();
  });

  it('returns an empty JSON array in an empty test database', async () => {
    await http()
      .get('/api/posts')
      .expect('Content-Type', /json/)
      .expect(200, []);
  });

  it('returns the complete camelCase post and preserves it across app restarts', async () => {
    const response = await http()
      .post('/api/posts')
      .send({ name: '  First post  ', description: '  Body  ' });
    const id = fixtureId(response.body);
    expect(response.status).toBe(201);
    expect(response.headers).toHaveProperty(
      'content-type',
      expect.stringContaining('application/json'),
    );
    const isoTimestamp: unknown = expect.stringMatching(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
    expect(id).toMatch(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);
    expect(response.body).toEqual({
      id,
      name: 'First post',
      description: 'Body',
      createdAt: isoTimestamp,
    });
    const created: unknown = response.body;

    await server?.app.close();
    server = await startApp();
    const listing = await http()
      .get('/api/posts')
      .expect('Content-Type', /json/)
      .expect(200);
    expect(listing.body).toEqual([created]);

    const deletion = await http()
      .delete(`/api/posts/${id}`)
      .expect('Content-Type', /json/)
      .expect(200);
    expect(deletion.body).toEqual(created);
    await http().delete(`/api/posts/${id}`).expect(404, notFound);
    await http().get('/api/posts').expect(200, []);
  });

  it('lists all posts in order and accepts a trimmed name at the Unicode limit', async () => {
    if (!server) throw new Error('HTTP test server has not started.');
    const seed = await server.prisma.post.create({
      data: {
        name: 'Older post',
        description: 'Fixture',
        createdAt: new Date('2000-01-01T00:00:00.000Z'),
      },
    });
    fixtures.add(seed.id);
    const name = '🚀'.repeat(150);
    const creation = await http()
      .post('/api/posts')
      .send({ name: ` ${name} `, description: 'Another post' });
    const id = fixtureId(creation.body);
    expect(creation.status).toBe(201);
    expect(creation.body).toHaveProperty('name', name);
    const created: unknown = creation.body;
    await http()
      .get('/api/posts')
      .expect(200, [
        created,
        { ...seed, createdAt: seed.createdAt.toISOString() },
      ]);
    expect(id).not.toBe(seed.id);
  });

  it.each([
    ['missing name', { description: 'text' }],
    ['missing description', { name: 'title' }],
    ['non-string name', { name: 1, description: 'text' }],
    ['non-string description', { name: 'title', description: null }],
    ['empty name', { name: '', description: 'text' }],
    ['blank description', { name: 'title', description: ' \n ' }],
    ['extra field', { name: 'title', description: 'text', createdAt: 'today' }],
    ['reserved key', '{"name":"title","description":"text","__proto__":{}}'],
    [
      'name over 150 code points',
      { name: '🚀'.repeat(151), description: 'text' },
    ],
    ['array body', [{ name: 'title', description: 'text' }]],
  ])('rejects %s', async (_scenario, input) => {
    await http()
      .post('/api/posts')
      .type('json')
      .send(input)
      .expect(400, invalidRequest);
  });

  it('rejects URL-encoded bodies', async () => {
    await http()
      .post('/api/posts')
      .type('form')
      .send({ name: 'title', description: 'text' })
      .expect(400, invalidRequest);
  });

  it('rejects malformed JSON', async () => {
    await http()
      .post('/api/posts')
      .type('json')
      .send('{"name":')
      .expect(400, invalidRequest);
  });

  it.each([
    ['Content-Type', 'application/json; charset=iso-8859-1'],
    ['Content-Encoding', 'unsupported-test-encoding'],
  ])('returns a public 415 for unsupported %s', async (header, value) => {
    await http()
      .post('/api/posts')
      .type('json')
      .set(header, value)
      .send('{"name":"test","description":"body"}')
      .expect(415, {
        statusCode: 415,
        message: 'Unsupported request encoding',
      });
  });

  it('bounds the JSON request body independently of validation', async () => {
    await http()
      .post('/api/posts')
      .send({ name: 'title', description: 'x'.repeat(101 * 1024) })
      .expect(413, { statusCode: 413, message: 'Request body is too large' });
  });

  it('rejects invalid UUIDs and reports missing records', async () => {
    await http().delete('/api/posts/invalid-id').expect(400, invalidRequest);
    await http().delete(`/api/posts/${randomUUID()}`).expect(404, notFound);
  });

  it('allows preflight requests for the configured origin only', async () => {
    await http()
      .options('/api/posts')
      .set('Origin', frontendOrigin)
      .set('Access-Control-Request-Method', 'DELETE')
      .expect('Access-Control-Allow-Origin', frontendOrigin)
      .expect(204);
    const response = await http()
      .get('/api/posts')
      .set('Origin', 'https://untrusted.example')
      .expect(200);
    expect(response.headers).not.toHaveProperty('access-control-allow-origin');
  });

  it('exposes Swagger UI and documents the REST routes and schemas', async () => {
    await http().get('/api/docs').expect('Content-Type', /html/).expect(200);
    const response = await http().get('/api/docs/openapi.json').expect(200);
    expect(response.body).toHaveProperty([
      'paths',
      '/api/posts',
      'get',
      'responses',
      '200',
    ]);
    expect(response.body).toHaveProperty([
      'paths',
      '/api/posts',
      'post',
      'responses',
      '201',
    ]);
    expect(response.body).toHaveProperty([
      'paths',
      '/api/posts/{id}',
      'delete',
      'responses',
      '404',
    ]);
    expect(response.body).toHaveProperty(
      'components.schemas.PostResponseDto.required',
      ['id', 'name', 'description', 'createdAt'],
    );
  });

  it('omits the Swagger routes when disabled', async () => {
    const instance = await startApp(false);
    try {
      await request(instance.app.getHttpServer())
        .get('/api/docs')
        .expect(404, notFound);
    } finally {
      await instance.app.close();
    }
  });
});

describe('unexpected infrastructure errors (AUD-05)', () => {
  it('returns a generic 500 and ignores a status on an unknown exception', async () => {
    const failure = Object.assign(
      new Error('synthetic private persistence detail'),
      { status: 415 },
    );
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ post: { findMany: jest.fn().mockRejectedValue(failure) } })
      .compile();
    const app = module.createNestApplication<NestExpressApplication<Server>>({
      bodyParser: false,
      logger: false,
    });
    try {
      configureHttp(app, { frontendOrigin, swaggerEnabled: false });
      await app.listen(0, '127.0.0.1');
      await request(app.getHttpServer())
        .get('/api/posts')
        .expect(500, { statusCode: 500, message: 'Internal server error' });
    } finally {
      await app.close();
    }
  });
});
