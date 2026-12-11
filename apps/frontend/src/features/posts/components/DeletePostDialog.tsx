import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { useId } from 'react';

interface DeletePostDialogProps {
  name: string;
  open: boolean;
  pending: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onExited: () => void;
}

export function DeletePostDialog({
  name,
  open,
  pending,
  onClose,
  onConfirm,
  onExited,
}: DeletePostDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog
      open={open}
      onClose={pending ? undefined : onClose}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      fullWidth
      maxWidth="xs"
      slotProps={{ transition: { onExited } }}
    >
      <DialogTitle id={titleId} component="h2" sx={{ fontWeight: 700 }}>
        Eliminar publicación
      </DialogTitle>
      <DialogContent>
        <DialogContentText id={descriptionId} sx={{ overflowWrap: 'anywhere' }}>
          ¿Quieres eliminar «{name}»? Esta acción no se puede deshacer.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button autoFocus onClick={onClose} disabled={pending}>
          Cancelar
        </Button>
        <Button variant="contained" color="error" onClick={onConfirm} disabled={pending}>
          {pending ? 'Eliminando…' : 'Eliminar post'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
