import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { postsAdapter } from './posts.slice';

const { selectAll, selectById, selectTotal } = postsAdapter.getSelectors(
  (state: RootState) => state.posts,
);

export const selectPostById = selectById;
export const selectPostTotal = selectTotal;

export const selectVisiblePosts = createSelector(
  [selectAll, (_state: RootState, filter: string) => filter.trim()],
  (posts, filter) => {
    if (!filter) return posts;
    const literal = filter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(literal, 'iu');
    return posts.filter(({ name }) => pattern.test(name));
  },
);
