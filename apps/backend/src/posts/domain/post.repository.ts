import type { Post, PostDraft } from './post';

export interface PostRepository {
  create(input: PostDraft): Promise<Post>;
  deleteById(id: string): Promise<Post | null>;
  list(): Promise<Post[]>;
}
