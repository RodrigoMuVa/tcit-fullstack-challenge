import { Prisma, type Post as PrismaPost } from '../../generated/prisma/client';
import type { Post, PostDraft } from '../domain/post';
import type { PostRepository } from '../domain/post.repository';
import { PrismaService } from './prisma.service';

export class PrismaPostRepository implements PostRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: PostDraft): Promise<Post> {
    return toDomain(await this.prisma.post.create({ data: input }));
  }

  async deleteById(id: string): Promise<Post | null> {
    try {
      return toDomain(await this.prisma.post.delete({ where: { id } }));
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }
      throw error;
    }
  }

  async list(): Promise<Post[]> {
    const posts = await this.prisma.post.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    });
    return posts.map(toDomain);
  }
}

function toDomain({ id, name, description, createdAt }: PrismaPost): Post {
  return { id, name, description, createdAt };
}
