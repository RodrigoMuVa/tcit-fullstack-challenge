import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeStore } from '../../app/store';
import { deferred } from '../../test/deferred';
import { first, second } from '../../test/fixtures';
import type { Post } from './post';
import * as api from './posts.api';
import { selectPostTotal, selectVisiblePosts } from './posts.selectors';
import { addPost, loadPosts, removePost } from './posts.thunks';

vi.mock('./posts.api', () => ({
  getPosts: vi.fn(),
  createPost: vi.fn(),
  deletePost: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(api.getPosts).mockResolvedValue([first, second]);
});

describe('posts state (FE-01)', () => {
  it('starts idle and empty', () => {
    const state = makeStore().getState();
    expect(state.posts.listStatus).toBe('idle');
    expect(selectPostTotal(state)).toBe(0);
  });

  it('claims one initial request synchronously and blocks mutations while pending', async () => {
    const request = deferred<Post[]>();
    vi.mocked(api.getPosts).mockReturnValueOnce(request.promise);
    const store = makeStore();
    const load = store.dispatch(loadPosts());
    expect(store.getState().posts.listStatus).toBe('pending');
    expect(loadPosts.rejected.match(await store.dispatch(loadPosts()))).toBe(true);
    await store.dispatch(addPost(first));
    await store.dispatch(removePost(first.id));
    expect(api.createPost).not.toHaveBeenCalled();
    expect(api.deletePost).not.toHaveBeenCalled();
    request.resolve([first]);
    await load;
    await store.dispatch(loadPosts());
    expect(api.getPosts).toHaveBeenCalledTimes(1);
    expect(store.getState().posts.listStatus).toBe('succeeded');
    expect(selectVisiblePosts(store.getState(), '')).toEqual([first]);
  });

  it('keeps a failed attempt and gives a new store its own attempt', async () => {
    vi.mocked(api.getPosts).mockRejectedValueOnce(new AxiosError('timeout', 'ECONNABORTED'));
    const store = makeStore();
    await store.dispatch(loadPosts());
    await store.dispatch(loadPosts());
    expect(store.getState().posts).toMatchObject({
      listStatus: 'failed',
      listError: 'El servidor tardó demasiado en responder.',
    });
    expect(api.getPosts).toHaveBeenCalledTimes(1);
    await makeStore().dispatch(loadPosts());
    expect(api.getPosts).toHaveBeenCalledTimes(2);
  });

  it('upserts the returned post and maintains descending dates and ascending IDs', async () => {
    const tied: Post = { ...second, createdAt: first.createdAt };
    vi.mocked(api.getPosts).mockResolvedValueOnce([tied, first]);
    vi.mocked(api.createPost).mockResolvedValueOnce(second);
    const store = makeStore();
    await store.dispatch(loadPosts());
    expect(selectVisiblePosts(store.getState(), '')).toEqual([first, tied]);
    await store.dispatch(addPost({ name: 'Raw name', description: 'Raw description' }));
    expect(selectVisiblePosts(store.getState(), '')).toEqual([first, second]);
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });

  it('blocks a second create and retains posts on rejected creation', async () => {
    const request = deferred<Post>();
    vi.mocked(api.createPost).mockReturnValueOnce(request.promise);
    const store = makeStore();
    await store.dispatch(loadPosts());
    const create = store.dispatch(addPost(first));
    expect(store.getState().posts.creating).toBe(true);
    await store.dispatch(addPost(first));
    expect(api.createPost).toHaveBeenCalledTimes(1);
    request.reject(new Error('write failed'));
    expect(addPost.rejected.match(await create)).toBe(true);
    expect(store.getState().posts.creating).toBe(false);
    expect(store.getState().posts.createUncertain).toBe(true);
    await store.dispatch(addPost(first));
    expect(api.createPost).toHaveBeenCalledTimes(1);
    expect(selectVisiblePosts(store.getState(), '')).toEqual([first, second]);
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });

  it('removes the returned ID and blocks a duplicate delete', async () => {
    const request = deferred<Post>();
    vi.mocked(api.deletePost).mockReturnValueOnce(request.promise);
    const store = makeStore();
    await store.dispatch(loadPosts());
    const remove = store.dispatch(removePost(first.id));
    expect(store.getState().posts.deleting[first.id]).toBe(true);
    await store.dispatch(removePost(first.id));
    request.resolve(second);
    await remove;
    expect(selectVisiblePosts(store.getState(), '')).toEqual([first]);
    expect(store.getState().posts.deleting[first.id]).toBeUndefined();
    expect(api.deletePost).toHaveBeenCalledTimes(1);
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });

  it('preserves the collection after a failed deletion', async () => {
    vi.mocked(api.deletePost).mockRejectedValueOnce(new Error('delete failed'));
    const store = makeStore();
    await store.dispatch(loadPosts());
    const result = await store.dispatch(removePost(first.id));
    expect(removePost.rejected.match(result)).toBe(true);
    expect(store.getState().posts.deleteUncertain[first.id]).toBe(true);
    await store.dispatch(removePost(first.id));
    expect(api.deletePost).toHaveBeenCalledTimes(1);
    expect(store.getState().posts.deleting[first.id]).toBeUndefined();
    expect(selectVisiblePosts(store.getState(), '')).toEqual([first, second]);
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });

  it('matches case-insensitive partial names and clears without network calls', async () => {
    const store = makeStore();
    await store.dispatch(loadPosts());
    const state = store.getState();
    const matching = selectVisiblePosts(state, '  VERA ');
    expect(matching).toEqual([first]);
    expect(selectVisiblePosts(state, 'VERA')).toBe(matching);
    expect(selectVisiblePosts(state, 'vera')).toEqual(matching);
    expect(selectVisiblePosts(state, 'description')).toEqual([]);
    expect(selectVisiblePosts(state, '')).toEqual([first, second]);
    expect(api.getPosts).toHaveBeenCalledTimes(1);
    expect(api.createPost).not.toHaveBeenCalled();
    expect(api.deletePost).not.toHaveBeenCalled();
  });
});

describe('literal Unicode filter (AUD-06)', () => {
  it('matches all sigma variants and treats regex metacharacters as literal text', async () => {
    const sigma = { ...first, name: 'Plan ΟΣ [a.*]+?' };
    const store = makeStore();
    vi.mocked(api.getPosts).mockResolvedValueOnce([sigma, second]);
    await store.dispatch(loadPosts());
    const state = store.getState();
    for (const query of ['Σ', 'σ', 'ς', '[A.*]+?', 'plan οσ']) {
      expect(selectVisiblePosts(state, query)).toEqual([sigma]);
    }
    for (const query of ['[x]', '^Plan', 'Notas.*', 'sin resultado']) {
      expect(selectVisiblePosts(state, query)).toEqual([]);
    }
    expect(selectVisiblePosts(state, '   ')).toEqual([sigma, second]);
    expect(selectVisiblePosts(state, '')).toEqual([sigma, second]);
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });
});
