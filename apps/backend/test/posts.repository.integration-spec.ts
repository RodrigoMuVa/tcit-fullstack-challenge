import { randomUUID } from 'node:crypto';
import { PrismaPostRepository } from '../src/posts/infrastructure/prisma-post.repository';
import type { PrismaService } from '../src/posts/infrastructure/prisma.service';
import {
  connectTestDatabase,
  createTestPrisma,
  removeFixtures,
} from './test-database';

describe('Posts repository (DB-01)', () => {
  let prisma: PrismaService | undefined;
  let repository: PrismaPostRepository;
  const fixtures = new Set<string>();

  beforeAll(async () => {
    prisma = await connectTestDatabase(createTestPrisma());
    repository = new PrismaPostRepository(prisma);
  });

  afterAll(async () => {
    if (prisma) {
      try {
        await removeFixtures(prisma, fixtures);
      } finally {
        await prisma.$disconnect();
      }
    }
  });

  it('persists the created post and reads it through a fresh PostgreSQL connection', async () => {
    const draft = {
      name: 'Persistent post',
      description: 'Verified with a second client',
    };
    const post = await repository.create(draft);
    fixtures.add(post.id);
    expect(post.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(post.createdAt).toBeInstanceOf(Date);
    expect({ name: post.name, description: post.description }).toEqual(draft);

    const reader = await connectTestDatabase(createTestPrisma());
    try {
      expect(await reader.post.findUnique({ where: { id: post.id } })).toEqual(
        post,
      );
    } finally {
      await reader.$disconnect();
    }
  });

  it('orders newest first and breaks timestamp ties by ascending UUID', async () => {
    const db = await connectTestDatabase(createTestPrisma());
    const older = randomUUID();
    const tied: string[] = [randomUUID(), randomUUID()].sort();
    try {
      for (const id of [older, ...tied]) {
        fixtures.add(id);
        await db.post.create({
          data: {
            id,
            name: 'Ordering fixture',
            description: 'Deterministic ordering',
            createdAt: new Date(
              id === older ? '2026-01-01T00:00:00Z' : '2026-01-02T00:00:00Z',
            ),
          },
        });
      }
      const orderedIds = (await repository.list())
        .map(({ id }) => id)
        .filter((id) => id === older || tied.includes(id));
      expect(orderedIds).toEqual([...tied, older]);
    } finally {
      await db.$disconnect();
    }
  });

  it('returns the deleted row to exactly one concurrent caller', async () => {
    const post = await repository.create({
      name: 'Atomic delete',
      description: 'One winner',
    });
    fixtures.add(post.id);
    const results = await Promise.all([
      repository.deleteById(post.id),
      repository.deleteById(post.id),
    ]);
    expect(results).toHaveLength(2);
    expect(results).toEqual(expect.arrayContaining([post, null]));
    expect((await repository.list()).some(({ id }) => id === post.id)).toBe(
      false,
    );
  });

  it('returns null for an unknown UUID', async () => {
    await expect(repository.deleteById(randomUUID())).resolves.toBeNull();
  });
});
