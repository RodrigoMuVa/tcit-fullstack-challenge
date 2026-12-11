import { http } from '../../app/http';
import type { Post, PostDraft } from './post';

export async function getPosts(): Promise<Post[]> {
  return (await http.get<Post[]>('/posts')).data;
}

export async function createPost(draft: PostDraft): Promise<Post> {
  return (await http.post<Post>('/posts', draft)).data;
}

export async function deletePost(id: string): Promise<Post> {
  return (await http.delete<Post>(`/posts/${encodeURIComponent(id)}`)).data;
}
