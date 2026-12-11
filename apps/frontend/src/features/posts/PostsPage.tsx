import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Container,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { DeletePostDialog } from './components/DeletePostDialog';
import { PostForm } from './components/PostForm';
import { PostsList } from './components/PostsList';
import type { PostDraft } from './post';
import { selectPostById, selectPostTotal, selectVisiblePosts } from './posts.selectors';
import { addPost, loadPosts, removePost } from './posts.thunks';

interface Notice {
  severity: 'success' | 'error';
  message: string;
}

export function PostsPage() {
  const dispatch = useAppDispatch();
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusList = useRef(false);
  const { listStatus, listError, creating, deleting, createUncertain, deleteUncertain } =
    useAppSelector((state) => state.posts);
  const hasUncertainDeletion = Object.keys(deleteUncertain).length > 0;
  const mutationPending = creating || Object.keys(deleting).length > 0;
  const posts = useAppSelector((state) => selectVisiblePosts(state, filter));
  const total = useAppSelector(selectPostTotal);
  const selected = useAppSelector((state) =>
    selectedId ? selectPostById(state, selectedId) : undefined,
  );

  useEffect(() => {
    // Strict Mode replays this effect against the same store. The thunk claims the attempt.
    void dispatch(loadPosts());
  }, [dispatch]);

  async function create(draft: PostDraft) {
    const result = await dispatch(addPost(draft));
    if (addPost.fulfilled.match(result)) {
      setNotice({ severity: 'success', message: 'Publicación creada.' });
      return true;
    }
    if (result.payload?.kind === 'rejected') {
      setNotice({ severity: 'error', message: result.payload.message });
    } else if (!result.meta.condition) {
      setNotice(null);
    }
    return false;
  }

  async function confirmDelete() {
    if (!selectedId || deleting[selectedId] || deleteUncertain[selectedId]) return;
    const result = await dispatch(removePost(selectedId));
    if (removePost.fulfilled.match(result)) {
      focusList.current = true;
      setNotice({ severity: 'success', message: 'Publicación eliminada.' });
    } else if (result.payload?.kind === 'rejected') {
      setNotice({ severity: 'error', message: result.payload.message });
    } else if (!result.meta.condition) {
      focusList.current = true;
      setNotice(null);
    } else {
      return;
    }
    setSelectedId(null);
  }

  return (
    <>
      <Box
        component="header"
        sx={{ bgcolor: '#123b34', color: '#fff', borderBottom: '4px solid #91cdbc' }}
      >
        <Container maxWidth="lg">
          <Stack
            direction="row"
            sx={{
              minHeight: { xs: 68, sm: 76 },
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  bgcolor: '#2d5b50',
                  color: '#d7f5eb',
                  borderRadius: 1.5,
                  width: 36,
                  height: 36,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <ArticleOutlined fontSize="small" />
              </Box>
              <Typography
                component="span"
                sx={{ fontWeight: 750, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}
              >
                Post Manager
              </Typography>
            </Stack>
            <Typography variant="body2" color="#d7eae3" sx={{ textAlign: 'right' }}>
              Challenge TCIT
            </Typography>
          </Stack>
        </Container>
      </Box>
      <Container component="main" maxWidth="lg" sx={{ pt: { xs: 4, md: 6 }, pb: { xs: 5, md: 8 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            mb: { xs: 3, md: 4 },
          }}
        >
          <Typography
            variant="h1"
            component="h1"
            sx={{ fontSize: { xs: '2.25rem', md: '3.4rem' } }}
          >
            Publicaciones
          </Typography>
          {listStatus === 'succeeded' && (
            <Stack
              direction="row"
              divider={<Box sx={{ width: '1px', bgcolor: 'divider', alignSelf: 'stretch' }} />}
              spacing={1.5}
              role="status"
              sx={{
                px: 2,
                py: 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper',
              }}
            >
              <Typography variant="body2">
                <strong>{total}</strong> en total
              </Typography>
              <Typography variant="body2" color="primary.dark">
                <strong>{posts.length}</strong> visibles
              </Typography>
            </Stack>
          )}
        </Stack>
        {(createUncertain || hasUncertainDeletion) && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <AlertTitle>Resultado sin confirmar</AlertTitle>
            {createUncertain && <p>El servidor podría haber creado la publicación.</p>}
            {hasUncertainDeletion && <p>El servidor podría haber eliminado la publicación.</p>}
            <p>
              Recarga la vista para verificar el listado. Se perderán los datos sin guardar del
              formulario.
            </p>
            <Button
              color="inherit"
              variant="outlined"
              disabled={mutationPending}
              onClick={() => window.location.reload()}
            >
              Recargar vista para verificar
            </Button>
          </Alert>
        )}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(285px, 1fr) minmax(0, 2fr)' },
            alignItems: 'start',
            gap: { xs: 2, md: 3 },
          }}
        >
          <PostForm
            available={listStatus === 'succeeded' && !createUncertain}
            creating={creating}
            onCreate={create}
          />
          <PostsList
            filter={filter}
            onFilter={setFilter}
            posts={posts}
            total={total}
            status={listStatus}
            error={listError}
            deleting={deleting}
            deleteUncertain={deleteUncertain}
            onSelect={setSelectedId}
            headingRef={headingRef}
          />
        </Box>
      </Container>
      <DeletePostDialog
        open={Boolean(selected)}
        name={selected?.name ?? ''}
        pending={selectedId !== null && Boolean(deleting[selectedId])}
        onClose={() => setSelectedId(null)}
        onConfirm={() => void confirmDelete()}
        onExited={() => {
          if (focusList.current) {
            focusList.current = false;
            headingRef.current?.focus();
          }
        }}
      />
      {notice && (
        <Snackbar
          open
          autoHideDuration={6000}
          onClose={(_, reason) => {
            if (reason !== 'clickaway') setNotice(null);
          }}
        >
          <Alert
            severity={notice.severity}
            variant="filled"
            onClose={() => setNotice(null)}
            closeText="Cerrar notificación"
          >
            {notice.message}
          </Alert>
        </Snackbar>
      )}
    </>
  );
}
