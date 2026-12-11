import ClearRounded from '@mui/icons-material/ClearRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import TableRowsOutlined from '@mui/icons-material/TableRowsOutlined';
import {
  Alert,
  Box,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useId, useRef, type Ref } from 'react';
import type { Post } from '../post';
import type { PostsState } from '../posts.slice';
import { PostTable } from './PostTable';

interface PostsListProps {
  filter: string;
  onFilter: (value: string) => void;
  total: number;
  posts: Post[];
  status: PostsState['listStatus'];
  error: string | null;
  deleting: PostsState['deleting'];
  deleteUncertain: PostsState['deleteUncertain'];
  onSelect: (id: string) => void;
  headingRef: Ref<HTMLHeadingElement>;
}

export function PostsList({
  filter,
  onFilter,
  total,
  posts,
  status,
  error,
  deleting,
  deleteUncertain,
  onSelect,
  headingRef,
}: PostsListProps) {
  const headingId = useId();
  const filterInput = useRef<HTMLInputElement>(null);
  const loading = status === 'idle' || status === 'pending';

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-labelledby={headingId}
      sx={{ borderRadius: 3, minWidth: 0 }}
    >
      <Stack spacing={2} sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography id={headingId} ref={headingRef} tabIndex={-1} variant="h2" component="h2">
          Listado
        </Typography>
        <TextField
          id={`${headingId}-filter`}
          label="Filtrar por nombre"
          inputRef={filterInput}
          size="small"
          fullWidth
          value={filter}
          onChange={(event) => onFilter(event.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: filter ? (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => {
                      onFilter('');
                      filterInput.current?.focus();
                    }}
                    aria-label="Limpiar filtro"
                    edge="end"
                  >
                    <ClearRounded fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />
      </Stack>
      {loading && (
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ px: 3, pb: 3, alignItems: 'center' }}
          role="status"
        >
          <CircularProgress size={19} aria-hidden="true" />
          <Typography color="text.secondary">Cargando publicaciones…</Typography>
        </Stack>
      )}
      {status === 'failed' && (
        <Alert severity="error" sx={{ mx: { xs: 2.5, sm: 3 }, mb: 3 }}>
          {error} Vuelve a cargar esta página para intentarlo de nuevo.
        </Alert>
      )}
      {status === 'succeeded' &&
        (posts.length ? (
          <PostTable
            posts={posts}
            deleting={deleting}
            deleteUncertain={deleteUncertain}
            onSelect={onSelect}
          />
        ) : (
          <Stack
            role="status"
            spacing={1}
            sx={{
              alignItems: 'center',
              borderTop: 1,
              borderColor: 'divider',
              px: 3,
              py: { xs: 4, sm: 6 },
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 48,
                height: 48,
                bgcolor: 'primary.light',
                color: 'primary.dark',
                borderRadius: 2,
              }}
            >
              <TableRowsOutlined />
            </Box>
            <Typography sx={{ fontWeight: 700 }}>
              {total ? 'No hay coincidencias' : 'Aún no hay publicaciones'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {total
                ? 'Prueba con otro nombre o limpia el filtro.'
                : 'Usa el formulario para crear la primera.'}
            </Typography>
          </Stack>
        ))}
    </Paper>
  );
}
