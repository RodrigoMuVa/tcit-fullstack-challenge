import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPost, deletePost, getPosts } from '../features/posts/posts.api';
import { first } from '../test/fixtures';
import { http, requestError } from './http';

afterEach(() => vi.restoreAllMocks());

describe('posts HTTP transport', () => {
  it('uses the configured API base, timeout and typed service payloads', async () => {
    const get = vi.spyOn(http, 'get').mockResolvedValue({ data: [first] });
    const post = vi.spyOn(http, 'post').mockResolvedValue({ data: first });
    const remove = vi.spyOn(http, 'delete').mockResolvedValue({ data: first });
    const draft = { name: first.name, description: first.description };
    expect(http.defaults.baseURL).toBe(import.meta.env.VITE_API_URL || 'http://localhost:3000/api');
    expect(http.defaults.timeout).toBe(10_000);

    await expect(getPosts()).resolves.toEqual([first]);
    await expect(createPost(draft)).resolves.toEqual(first);
    await expect(deletePost(first.id)).resolves.toEqual(first);
    expect(get).toHaveBeenCalledExactlyOnceWith('/posts');
    expect(post).toHaveBeenCalledExactlyOnceWith('/posts', draft);
    expect(remove).toHaveBeenCalledExactlyOnceWith(`/posts/${first.id}`);
  });

  it.each([
    [400, 'El servidor rechazó los datos de la solicitud.'],
    [404, 'La publicación ya no está disponible en el servidor.'],
    [413, 'La publicación excede el tamaño que acepta el servidor.'],
    [500, 'Error público'],
  ])('normalizes HTTP %i without exposing the response body', (status, message) => {
    const config = { headers: new AxiosHeaders() };
    const error = new AxiosError('Internal transport error', undefined, config, undefined, {
      data: { message: 'Internal details' },
      status,
      statusText: '',
      headers: {},
      config,
    });
    expect(requestError(error, 'Error público')).toBe(message);
  });
});
