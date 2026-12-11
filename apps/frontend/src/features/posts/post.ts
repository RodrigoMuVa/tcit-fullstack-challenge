export interface PostDraft {
  name: string;
  description: string;
}

export interface Post extends PostDraft {
  id: string;
  createdAt: string;
}

export const maxPostNameLength = 150;

export function normalizeDraft(draft: PostDraft): PostDraft {
  return { name: draft.name.trim(), description: draft.description.trim() };
}

export function validateDraft({ name, description }: PostDraft): Partial<PostDraft> {
  const errors: Partial<PostDraft> = {};
  if (!name) errors.name = 'Escribe un nombre.';
  else if ([...name].length > maxPostNameLength) errors.name = 'Usa un máximo de 150 caracteres.';
  if (!description) errors.description = 'Escribe una descripción.';

  if (!errors.name && (/\p{Surrogate}/u.test(name) || name.includes('\0'))) {
    errors.name = 'El nombre contiene caracteres no válidos.';
  }
  if (!errors.description && (/\p{Surrogate}/u.test(description) || description.includes('\0'))) {
    errors.description = 'La descripción contiene caracteres no válidos.';
  }
  return errors;
}
