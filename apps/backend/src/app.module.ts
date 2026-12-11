import { Module } from '@nestjs/common';
import { PostsModule } from './posts/presentation/posts.module';

@Module({ imports: [PostsModule] })
export class AppModule {}
