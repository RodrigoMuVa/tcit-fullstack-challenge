import { Module } from '@nestjs/common';
import { CreatePostUseCase } from '../application/create-post.use-case';
import { DeletePostUseCase } from '../application/delete-post.use-case';
import { ListPostsUseCase } from '../application/list-posts.use-case';
import type { PostRepository } from '../domain/post.repository';
import { PrismaPostRepository } from '../infrastructure/prisma-post.repository';
import { PrismaModule } from '../infrastructure/prisma.module';
import { PrismaService } from '../infrastructure/prisma.service';
import { PostsController } from './posts.controller';

const POST_REPOSITORY = Symbol('PostRepository');

@Module({
  imports: [PrismaModule],
  controllers: [PostsController],
  providers: [
    {
      provide: POST_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => new PrismaPostRepository(prisma),
    },
    {
      provide: CreatePostUseCase,
      inject: [POST_REPOSITORY],
      useFactory: (repository: PostRepository) =>
        new CreatePostUseCase(repository),
    },
    {
      provide: DeletePostUseCase,
      inject: [POST_REPOSITORY],
      useFactory: (repository: PostRepository) =>
        new DeletePostUseCase(repository),
    },
    {
      provide: ListPostsUseCase,
      inject: [POST_REPOSITORY],
      useFactory: (repository: PostRepository) =>
        new ListPostsUseCase(repository),
    },
  ],
})
export class PostsModule {}
