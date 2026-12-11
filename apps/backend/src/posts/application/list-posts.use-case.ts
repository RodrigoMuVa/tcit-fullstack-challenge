import type { Post } from '../domain/post';
import type { PostRepository } from '../domain/post.repository';

export class ListPostsUseCase {
  constructor(private readonly posts: PostRepository) {}

  execute(): Promise<Post[]> {
    return this.posts.list();
  }
}
