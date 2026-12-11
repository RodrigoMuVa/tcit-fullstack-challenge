import { parseDatabaseUrl } from '../src/config/environment';
import { PrismaService } from '../src/posts/infrastructure/prisma.service';

const TEST_DATABASE = 'tcit_challenge_test';

export function createTestPrisma(): PrismaService {
  if (!process.env.TEST_DATABASE_URL) {
    throw new Error(
      'Set TEST_DATABASE_URL to the dedicated tcit_challenge_test database.',
    );
  }
  const url = parseDatabaseUrl(process.env.TEST_DATABASE_URL);
  if (url.pathname !== `/${TEST_DATABASE}`) {
    throw new Error(
      'Database tests require the dedicated tcit_challenge_test database.',
    );
  }
  return new PrismaService(url.href);
}

export async function assertTestDatabase(prisma: PrismaService): Promise<void> {
  const rows = await prisma.$queryRaw<
    { database: string }[]
  >`SELECT current_database() AS database`;
  if (rows[0]?.database !== TEST_DATABASE) {
    throw new Error(
      'The active PostgreSQL database is not tcit_challenge_test.',
    );
  }
}

export async function connectTestDatabase(
  prisma: PrismaService,
): Promise<PrismaService> {
  try {
    await prisma.onModuleInit();
    await assertTestDatabase(prisma);
    return prisma;
  } catch (error) {
    await prisma.$disconnect();
    throw error;
  }
}

export async function removeFixtures(
  prisma: PrismaService,
  ids: Set<string>,
): Promise<void> {
  await assertTestDatabase(prisma);
  for (const id of ids) {
    await prisma.post.deleteMany({ where: { id } });
    ids.delete(id);
  }
}
