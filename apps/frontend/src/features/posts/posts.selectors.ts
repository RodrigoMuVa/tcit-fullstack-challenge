import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { postsAdapter } from './posts.slice';

const { selectAll, selectById, selectTotal } = postsAdapter.getSelectors(
  (state: RootState) => state.posts,
);

export const selectPostById = selectById;
export const selectPostTotal = selectTotal;

export const selectVisiblePosts = createSelector(
  [selectAll, (_state: RootState, filter: string) => filter.trim().toLowerCase()],
  (posts, filter) =>
    filter ? posts.filter(({ name }) => name.toLowerCase().includes(filter)) : posts,
);
