export const MAX_POST_NAME_LENGTH = 150;

export interface PostDraft {
  readonly name: string;
  readonly description: string;
}

export interface Post extends PostDraft {
  readonly id: string;
  readonly createdAt: Date;
}

export class InvalidPostError extends Error {}
export class PostNotFoundError extends Error {}

export function createPostDraft(input: {
  readonly name: unknown;
  readonly description: unknown;
}): PostDraft {
  const name = normalizeText(input.name);
  const description = normalizeText(input.description);

  if ([...name].length > MAX_POST_NAME_LENGTH) {
    throw new InvalidPostError();
  }

  return { name, description };
}

function normalizeText(value: unknown): string {
  if (typeof value !== 'string') {
    throw new InvalidPostError();
  }

  const text = value.trim();
  if (!text || text.includes('\0') || /\p{Surrogate}/u.test(text)) {
    throw new InvalidPostError();
  }

  return text;
}
