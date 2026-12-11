import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import {
  Box,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { Post } from '../post';

interface PostTableProps {
  posts: Post[];
  deleting: Partial<Record<string, true>>;
  deleteUncertain: Partial<Record<string, true>>;
  onSelect: (id: string) => void;
}

const desktopDescription = { display: { xs: 'none', sm: 'table-cell' } };
const postText = { overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' };

export function PostTable({ posts, deleting, deleteUncertain, onSelect }: PostTableProps) {
  return (
    <TableContainer>
      <Table aria-label="Publicaciones" sx={{ tableLayout: 'fixed' }}>
        <TableHead sx={{ bgcolor: '#f5f8f6' }}>
          <TableRow>
            <TableCell scope="col" sx={{ width: { xs: 'auto', sm: '34%' }, fontWeight: 700 }}>
              Publicación
            </TableCell>
            <TableCell scope="col" sx={{ ...desktopDescription, fontWeight: 700 }}>
              Descripción
            </TableCell>
            <TableCell scope="col" align="center" sx={{ width: 87, px: 0.5, fontWeight: 700 }}>
              Acciones
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {posts.map((post) => (
            <TableRow key={post.id} hover sx={{ '&:last-child > *': { borderBottom: 0 } }}>
              <TableCell component="th" scope="row" sx={{ verticalAlign: 'top' }}>
                <Typography component="span" variant="body2" sx={{ ...postText, fontWeight: 700 }}>
                  {post.name}
                </Typography>
                <Typography
                  component="span"
                  color="text.secondary"
                  variant="body2"
                  sx={{ ...postText, display: { xs: 'block', sm: 'none' }, mt: 0.75 }}
                >
                  {post.description}
                </Typography>
              </TableCell>
              <TableCell sx={{ ...desktopDescription, verticalAlign: 'top' }}>
                <Box component="span" sx={{ ...postText, color: 'text.secondary' }}>
                  {post.description}
                </Box>
              </TableCell>
              <TableCell align="center" sx={{ py: 0.75, px: 0.5 }}>
                <IconButton
                  aria-label={`Eliminar ${post.name}`}
                  color="error"
                  disabled={deleting[post.id] || deleteUncertain[post.id]}
                  onClick={() => onSelect(post.id)}
                >
                  <DeleteOutlineRounded fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
