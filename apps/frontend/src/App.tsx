import { CssBaseline, ThemeProvider } from '@mui/material';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from './app/store';
import { theme } from './app/theme';
import { PostsPage } from './features/posts/PostsPage';

export default function App() {
  const [store] = useState(makeStore);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Provider store={store}>
        <PostsPage />
      </Provider>
    </ThemeProvider>
  );
}
