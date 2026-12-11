import axios from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10_000,
});

export function requestError(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return 'El servidor tardó demasiado en responder.';
  }
  if (!error.response) return 'No se pudo conectar con el servidor.';
  switch (error.response.status) {
    case 400:
      return 'El servidor rechazó los datos de la solicitud.';
    case 404:
      return 'La publicación ya no está disponible en el servidor.';
    case 415:
      return 'El servidor no acepta la codificación de la solicitud.';
    case 413:
      return 'La publicación excede el tamaño que acepta el servidor.';
    default:
      return fallback;
  }
}

export type MutationFailure = { kind: 'rejected'; message: string } | { kind: 'uncertain' };

export function mutationFailure(
  error: unknown,
  method: 'POST' | 'DELETE',
  fallback: string,
): MutationFailure {
  const response = axios.isAxiosError<unknown>(error) ? error.response : undefined;
  const body = response?.data;
  // Only known rejections in our API's error envelope prove that the write did not run.
  if (
    response &&
    ([400, 413, 415].includes(response.status) ||
      (method === 'DELETE' && response.status === 404)) &&
    body !== null &&
    typeof body === 'object' &&
    'statusCode' in body &&
    body.statusCode === response.status &&
    'message' in body &&
    typeof body.message === 'string'
  ) {
    return { kind: 'rejected', message: requestError(error, fallback) };
  }
  return { kind: 'uncertain' };
}
