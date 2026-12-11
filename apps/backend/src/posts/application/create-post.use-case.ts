import { createPostDraft, type Post } from '../domain/post';
import type { PostRepository } from '../domain/post.repository';

export class CreatePostUseCase {
  constructor(private readonly posts: PostRepository) {}

  execute(input: Parameters<typeof createPostDraft>[0]): Promise<Post> {
    return this.posts.create(createPostDraft(input));
  }
}
