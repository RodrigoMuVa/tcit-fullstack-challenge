import type { AxiosResponse } from 'axios';
import { http } from '../../app/http';
import type { Post, PostDraft } from './post';

export async function getPosts(): Promise<Post[]> {
  return (await http.get<Post[]>('/posts')).data;
}

export async function createPost(draft: PostDraft): Promise<Post> {
  return confirmedPost(await http.post<unknown>('/posts', draft), 201);
}

export async function deletePost(id: string): Promise<Post> {
  return confirmedPost(await http.delete<unknown>(`/posts/${encodeURIComponent(id)}`), 200, id);
}

function confirmedPost(
  { status, data }: AxiosResponse<unknown>,
  expected: number,
  id?: string,
): Post {
  if (
    status !== expected ||
    data === null ||
    typeof data !== 'object' ||
    !('id' in data) ||
    typeof data.id !== 'string' ||
    !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u.test(data.id) ||
    (id !== undefined && data.id !== id) ||
    !('name' in data) ||
    typeof data.name !== 'string' ||
    !('description' in data) ||
    typeof data.description !== 'string' ||
    !('createdAt' in data) ||
    typeof data.createdAt !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(data.createdAt)
  ) {
    throw new Error('Unexpected post mutation response.');
  }
  return { id: data.id, name: data.name, description: data.description, createdAt: data.createdAt };
}
