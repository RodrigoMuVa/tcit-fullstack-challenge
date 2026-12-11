import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPost, deletePost, getPosts } from '../features/posts/posts.api';
import { first } from '../test/fixtures';
import { http, mutationFailure, requestError } from './http';

afterEach(() => vi.restoreAllMocks());

describe('posts HTTP transport', () => {
  it('uses the configured API base, timeout and typed service payloads', async () => {
    const get = vi.spyOn(http, 'get').mockResolvedValue({ data: [first] });
    const post = vi.spyOn(http, 'post').mockResolvedValue({ status: 201, data: first });
    const remove = vi.spyOn(http, 'delete').mockResolvedValue({ status: 200, data: first });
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

describe('mutation confirmation (AUD-02)', () => {
  function responseError(status: number, data: unknown) {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError('HTTP error', undefined, config, undefined, {
      data,
      status,
      statusText: '',
      headers: {},
      config,
    });
  }

  it.each([400, 413, 415])('allows retry only after a known API rejection %i', (status) => {
    expect(
      mutationFailure(
        responseError(status, { statusCode: status, message: 'API error' }),
        'POST',
        'error',
      ),
    ).toMatchObject({ kind: 'rejected' });
  });

  it('recognizes a DELETE 404 while treating an unexpected POST 404 as uncertain', () => {
    const error = responseError(404, { statusCode: 404, message: 'Resource not found' });
    expect(mutationFailure(error, 'DELETE', 'error').kind).toBe('rejected');
    expect(mutationFailure(error, 'POST', 'error').kind).toBe('uncertain');
  });

  it.each([
    new AxiosError('timeout', 'ECONNABORTED'),
    new AxiosError('offline', 'ERR_NETWORK'),
    responseError(500, { statusCode: 500, message: 'Internal server error' }),
    responseError(400, 'unrecognized intermediary response'),
    responseError(409, { statusCode: 409, message: 'Unexpected status' }),
  ])('treats missing and unexpected responses as uncertain', (error) => {
    expect(mutationFailure(error, 'POST', 'error')).toEqual({ kind: 'uncertain' });
  });

  it.each([
    { status: 202, data: first },
    { status: 201, data: { name: 'Incomplete response' } },
  ])('requires a valid confirmed POST result', async (response) => {
    vi.spyOn(http, 'post').mockResolvedValueOnce(response);
    await expect(createPost(first)).rejects.toThrow('Unexpected post mutation response.');
  });

  it('does not confirm a DELETE that returns a different ID', async () => {
    vi.spyOn(http, 'delete').mockResolvedValueOnce({ status: 200, data: first });
    await expect(deletePost('00000000-0000-4000-8000-000000000099')).rejects.toThrow(
      'Unexpected post mutation response.',
    );
  });
});
