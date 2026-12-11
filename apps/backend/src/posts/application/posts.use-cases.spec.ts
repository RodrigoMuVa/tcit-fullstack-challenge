import { InvalidPostError, PostNotFoundError, type Post } from '../domain/post';
import type { PostRepository } from '../domain/post.repository';
import { CreatePostUseCase } from './create-post.use-case';
import { DeletePostUseCase } from './delete-post.use-case';
import { ListPostsUseCase } from './list-posts.use-case';

const post: Post = {
  id: '5c503311-b35e-4fca-a44d-f5c34bb547d9',
  name: 'Title',
  description: 'Text',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
};

function repository(): PostRepository {
  return {
    create: () => Promise.resolve(post),
    deleteById: () => Promise.resolve(post),
    list: () => Promise.resolve([post]),
  };
}

describe('Posts use cases', () => {
  it('passes a normalized draft to the repository and returns the persisted post', async () => {
    const posts = repository();
    const create = jest.spyOn(posts, 'create');
    await expect(
      new CreatePostUseCase(posts).execute({
        name: ' Title ',
        description: ' Text ',
      }),
    ).resolves.toBe(post);
    expect(create).toHaveBeenCalledWith({ name: 'Title', description: 'Text' });
  });

  it('rejects invalid input before writing', () => {
    const posts = repository();
    const create = jest.spyOn(posts, 'create');
    expect(() =>
      new CreatePostUseCase(posts).execute({ name: ' ', description: 'Text' }),
    ).toThrow(InvalidPostError);
    expect(create).not.toHaveBeenCalled();
  });

  it('returns the repository list', async () => {
    await expect(new ListPostsUseCase(repository()).execute()).resolves.toEqual(
      [post],
    );
  });

  it('returns the deleted post from one delete call', async () => {
    const posts = repository();
    const remove = jest.spyOn(posts, 'deleteById');
    const list = jest.spyOn(posts, 'list');
    await expect(new DeletePostUseCase(posts).execute(post.id)).resolves.toBe(
      post,
    );
    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith(post.id);
    expect(list).not.toHaveBeenCalled();
  });

  it('reports a missing post', async () => {
    const posts = repository();
    jest.spyOn(posts, 'deleteById').mockResolvedValueOnce(null);
    await expect(
      new DeletePostUseCase(posts).execute(post.id),
    ).rejects.toBeInstanceOf(PostNotFoundError);
  });

  it('propagates unexpected repository failures', async () => {
    const posts = repository();
    const error = new Error('database unavailable');
    jest.spyOn(posts, 'deleteById').mockRejectedValueOnce(error);
    await expect(new DeletePostUseCase(posts).execute(post.id)).rejects.toBe(
      error,
    );
  });
});
