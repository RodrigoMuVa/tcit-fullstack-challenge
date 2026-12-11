import { PostNotFoundError, type Post } from '../domain/post';
import type { PostRepository } from '../domain/post.repository';

export class DeletePostUseCase {
  constructor(private readonly posts: PostRepository) {}

  async execute(id: string): Promise<Post> {
    const post = await this.posts.deleteById(id);
    if (!post) {
      throw new PostNotFoundError();
    }
    return post;
  }
}
