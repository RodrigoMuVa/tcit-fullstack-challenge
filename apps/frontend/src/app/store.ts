import { configureStore } from '@reduxjs/toolkit';
import { postsReducer } from '../features/posts/posts.slice';

export function makeStore() {
  return configureStore({ reducer: { posts: postsReducer } });
}

type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
