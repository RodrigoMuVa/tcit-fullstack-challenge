import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestError } from '../../app/http';
import type { Post, PostDraft } from './post';
import * as api from './posts.api';
import type { PostsState } from './posts.slice';

const postsThunk = createAsyncThunk.withTypes<{
  state: { posts: PostsState };
  rejectValue: string;
}>();

export const loadPosts = postsThunk<Post[], void>(
  'posts/load',
  async (_, { rejectWithValue }) => {
    try {
      return await api.getPosts();
    } catch (error) {
      return rejectWithValue(requestError(error, 'No se pudieron cargar las publicaciones.'));
    }
  },
  { condition: (_, { getState }) => getState().posts.listStatus === 'idle' },
);

export const addPost = postsThunk<Post, PostDraft>(
  'posts/add',
  async (draft, { rejectWithValue }) => {
    try {
      return await api.createPost(draft);
    } catch (error) {
      return rejectWithValue(requestError(error, 'No se pudo crear la publicación.'));
    }
  },
  {
    condition: (_, { getState }) => {
      const { listStatus, creating } = getState().posts;
      return listStatus === 'succeeded' && !creating;
    },
  },
);

export const removePost = postsThunk<Post, string>(
  'posts/remove',
  async (id, { rejectWithValue }) => {
    try {
      return await api.deletePost(id);
    } catch (error) {
      return rejectWithValue(requestError(error, 'No se pudo eliminar la publicación.'));
    }
  },
  {
    condition: (id, { getState }) => {
      const { listStatus, deleting, entities } = getState().posts;
      return listStatus === 'succeeded' && !deleting[id] && Boolean(entities[id]);
    },
  },
);
