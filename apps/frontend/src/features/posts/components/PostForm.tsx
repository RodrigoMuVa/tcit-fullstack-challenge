import AddRounded from '@mui/icons-material/AddRounded';
import { Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { useId, useRef, useState, type FormEvent } from 'react';
import { normalizeDraft, validateDraft, type PostDraft } from '../post';

interface PostFormProps {
  available: boolean;
  creating: boolean;
  onCreate: (draft: PostDraft) => Promise<boolean>;
}

const emptyDraft: PostDraft = { name: '', description: '' };

export function PostForm({ available, creating, onCreate }: PostFormProps) {
  const [draft, setDraft] = useState(emptyDraft);
  const [errors, setErrors] = useState<Partial<PostDraft>>({});
  const nameInput = useRef<HTMLInputElement>(null);
  const descriptionInput = useRef<HTMLTextAreaElement>(null);
  const headingId = useId();

  function update(field: keyof PostDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function clear() {
    setDraft(emptyDraft);
    setErrors({});
    nameInput.current?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available || creating) return;

    const normalized = normalizeDraft(draft);
    const invalid = validateDraft(normalized);
    setErrors(invalid);
    if (invalid.name || invalid.description) {
      (invalid.name ? nameInput.current : descriptionInput.current)?.focus();
      return;
    }
    if (await onCreate(normalized)) {
      setDraft(emptyDraft);
    }
  }

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-labelledby={headingId}
      sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}
    >
      <Typography id={headingId} variant="h2" component="h2" sx={{ mb: 3 }}>
        Nueva publicación
      </Typography>
      <Stack component="form" noValidate onSubmit={submit} spacing={2.5}>
        <TextField
          id={`${headingId}-name`}
          inputRef={nameInput}
          label="Nombre"
          required
          disabled={creating}
          value={draft.name}
          onChange={(event) => update('name', event.target.value)}
          error={Boolean(errors.name)}
          helperText={errors.name ?? 'Hasta 150 caracteres.'}
          fullWidth
        />
        <TextField
          id={`${headingId}-description`}
          inputRef={descriptionInput}
          label="Descripción"
          required
          disabled={creating}
          value={draft.description}
          onChange={(event) => update('description', event.target.value)}
          error={Boolean(errors.description)}
          helperText={errors.description}
          minRows={4}
          maxRows={10}
          multiline
          fullWidth
        />
        <Stack spacing={1}>
          <Button
            type="submit"
            variant="contained"
            startIcon={<AddRounded />}
            disabled={!available || creating}
          >
            {creating ? 'Creando…' : 'Crear post'}
          </Button>
          <Button type="button" onClick={clear} disabled={creating}>
            Limpiar formulario
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
