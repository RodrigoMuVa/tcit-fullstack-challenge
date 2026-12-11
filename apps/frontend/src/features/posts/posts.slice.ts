import { createEntityAdapter, createSlice, type EntityState } from '@reduxjs/toolkit';
import type { Post } from './post';
import { addPost, loadPosts, removePost } from './posts.thunks';

export interface PostsState extends EntityState<Post, string> {
  listStatus: 'idle' | 'pending' | 'succeeded' | 'failed';
  listError: string | null;
  creating: boolean;
  deleting: Partial<Record<string, true>>;
}

export const postsAdapter = createEntityAdapter<Post>({
  sortComparer: (left, right) => {
    // The API serializes timestamps as fixed-width UTC strings and IDs as lowercase UUIDs.
    if (left.createdAt !== right.createdAt) return left.createdAt < right.createdAt ? 1 : -1;
    if (left.id === right.id) return 0;
    return left.id < right.id ? -1 : 1;
  },
});

const initialState: PostsState = postsAdapter.getInitialState({
  listStatus: 'idle',
  listError: null,
  creating: false,
  deleting: {},
});

export const postsReducer = createSlice({
  name: 'posts',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadPosts.pending, (state) => {
        state.listStatus = 'pending';
      })
      .addCase(loadPosts.fulfilled, (state, { payload }) => {
        postsAdapter.setAll(state, payload);
        state.listStatus = 'succeeded';
      })
      .addCase(loadPosts.rejected, (state, { payload }) => {
        state.listStatus = 'failed';
        state.listError = payload ?? 'No se pudieron cargar las publicaciones.';
      })
      .addCase(addPost.pending, (state) => {
        state.creating = true;
      })
      .addCase(addPost.fulfilled, (state, { payload }) => {
        postsAdapter.upsertOne(state, payload);
        state.creating = false;
      })
      .addCase(addPost.rejected, (state) => {
        state.creating = false;
      })
      .addCase(removePost.pending, (state, { meta }) => {
        state.deleting[meta.arg] = true;
      })
      .addCase(removePost.fulfilled, (state, { payload, meta }) => {
        postsAdapter.removeOne(state, payload.id);
        delete state.deleting[meta.arg];
      })
      .addCase(removePost.rejected, (state, { meta }) => {
        delete state.deleting[meta.arg];
      });
  },
}).reducer;
