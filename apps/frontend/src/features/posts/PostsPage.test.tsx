import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { deferred } from '../../test/deferred';
import { first, second } from '../../test/fixtures';
import type { Post } from './post';
import * as api from './posts.api';

vi.mock('./posts.api', () => ({
  getPosts: vi.fn(),
  createPost: vi.fn(),
  deletePost: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(api.getPosts).mockResolvedValue([]);
});

function renderView() {
  return render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

const nameField = () => screen.getByRole('textbox', { name: 'Nombre' });
const descriptionField = () => screen.getByRole('textbox', { name: 'Descripción' });
const createButton = () => screen.getByRole('button', { name: 'Crear post' });
const deleteButton = (post: Post) => screen.getByRole('button', { name: `Eliminar ${post.name}` });

describe('post interactions (UI-01)', () => {
  it('renders labeled controls and validates missing and whitespace-only input without sending POST', async () => {
    const user = userEvent.setup();
    renderView();
    await screen.findByText('Aún no hay publicaciones');
    expect(nameField()).toBeRequired();
    expect(descriptionField()).toBeRequired();
    await user.click(createButton());
    expect(screen.getByText('Escribe un nombre.')).toBeVisible();
    expect(screen.getByText('Escribe una descripción.')).toBeVisible();
    expect(nameField()).toHaveFocus();
    await user.type(nameField(), '   ');
    await user.type(descriptionField(), '  ');
    await user.click(createButton());
    expect(screen.getByText('Escribe un nombre.')).toBeVisible();
    expect(screen.getByText('Escribe una descripción.')).toBeVisible();
    expect(api.createPost).not.toHaveBeenCalled();
  });

  it('rejects 151 Unicode code points and accepts 150 with surrounding spaces', async () => {
    const user = userEvent.setup();
    const name = '🚀'.repeat(150);
    vi.mocked(api.createPost).mockResolvedValue({ ...first, name });
    renderView();
    await screen.findByText('Aún no hay publicaciones');
    await user.click(nameField());
    await user.paste(` ${name}🚀 `);
    await user.type(descriptionField(), 'Texto');
    await user.click(createButton());
    expect(screen.getByText('Usa un máximo de 150 caracteres.')).toBeVisible();
    expect(api.createPost).not.toHaveBeenCalled();
    await user.clear(nameField());
    await user.paste(` ${name} `);
    await user.click(createButton());
    await screen.findByText('Publicación creada.');
    expect(api.createPost).toHaveBeenCalledWith({ name, description: 'Texto' });
  });

  it('shows the pending state, prevents duplicate submission, and clears after success', async () => {
    const user = userEvent.setup();
    const request = deferred<Post>();
    vi.mocked(api.createPost).mockReturnValueOnce(request.promise);
    renderView();
    await screen.findByText('Aún no hay publicaciones');
    await user.type(nameField(), '  Borrador  ');
    await user.type(descriptionField(), '  Texto  ');
    await user.click(createButton());
    const pendingButton = screen.getByRole('button', { name: 'Creando…' });
    expect(pendingButton).toBeDisabled();
    expect(api.createPost).toHaveBeenCalledExactlyOnceWith({
      name: 'Borrador',
      description: 'Texto',
    });
    expect(nameField()).toHaveValue('  Borrador  ');
    await act(() => request.resolve(first));
    expect(screen.getByRole('rowheader', { name: first.name })).toBeVisible();
    expect(nameField()).toHaveValue('');
    expect(descriptionField()).toHaveValue('');
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });

  it('preserves input on failure and supports an explicit form reset', async () => {
    const user = userEvent.setup();
    const config = { headers: new AxiosHeaders() };
    vi.mocked(api.createPost).mockRejectedValueOnce(
      new AxiosError('400', undefined, config, undefined, {
        data: { statusCode: 400, message: 'Invalid request' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config,
      }),
    );
    renderView();
    await screen.findByText('Aún no hay publicaciones');
    await user.type(nameField(), 'Borrador');
    await user.type(descriptionField(), 'Texto');
    await user.click(createButton());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El servidor rechazó los datos de la solicitud.',
    );
    expect(nameField()).toHaveValue('Borrador');
    expect(descriptionField()).toHaveValue('Texto');
    await user.click(screen.getByRole('button', { name: 'Limpiar formulario' }));
    expect(nameField()).toHaveValue('');
    expect(descriptionField()).toHaveValue('');
  });

  it('filters by name, distinguishes empty results, and clears without requests', async () => {
    const user = userEvent.setup();
    vi.mocked(api.getPosts).mockResolvedValueOnce([first, second]);
    renderView();
    await screen.findByRole('rowheader', { name: first.name });
    const filter = screen.getByRole('textbox', { name: 'Filtrar por nombre' });
    await user.type(filter, 'VERA');
    expect(screen.getByRole('rowheader', { name: first.name })).toBeVisible();
    expect(screen.queryByRole('rowheader', { name: second.name })).not.toBeInTheDocument();
    await user.type(filter, 'X');
    expect(screen.getByText('No hay coincidencias')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Limpiar filtro' }));
    expect(screen.getByRole('rowheader', { name: second.name })).toBeVisible();
    expect(filter).toHaveFocus();
    expect(api.getPosts).toHaveBeenCalledTimes(1);
    expect(api.createPost).not.toHaveBeenCalled();
    expect(api.deletePost).not.toHaveBeenCalled();
  });

  it('supports cancelling and confirming deletion and restores focus after removal', async () => {
    const user = userEvent.setup();
    const request = deferred<Post>();
    vi.mocked(api.getPosts).mockResolvedValueOnce([first]);
    vi.mocked(api.deletePost).mockReturnValueOnce(request.promise);
    renderView();
    await user.click(await screen.findByRole('button', { name: `Eliminar ${first.name}` }));
    const dialog = screen.getByRole('dialog', { name: 'Eliminar publicación' });
    expect(dialog).toHaveAccessibleDescription(expect.stringContaining(first.name));
    const cancel = within(dialog).getByRole('button', { name: 'Cancelar' });
    expect(cancel).toHaveFocus();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(api.deletePost).not.toHaveBeenCalled();

    await user.click(deleteButton(first));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar post' }),
    );
    const pending = within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminando…' });
    expect(pending).toBeDisabled();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(api.deletePost).toHaveBeenCalledExactlyOnceWith(first.id);
    await act(() => request.resolve(first));
    await screen.findByText('Aún no hay publicaciones');
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Listado' })).toHaveFocus());
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });

  it('keeps the row and reports a 404 without reloading the list', async () => {
    const user = userEvent.setup();
    const config = { headers: new AxiosHeaders() };
    const error = new AxiosError('404', undefined, config, undefined, {
      data: { statusCode: 404, message: 'Resource not found' },
      status: 404,
      statusText: 'Not Found',
      headers: {},
      config,
    });
    vi.mocked(api.getPosts).mockResolvedValueOnce([first]);
    vi.mocked(api.deletePost).mockRejectedValueOnce(error);
    renderView();
    await user.click(await screen.findByRole('button', { name: `Eliminar ${first.name}` }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar post' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La publicación ya no está disponible',
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(deleteButton(first)).toBeEnabled();
    expect(api.getPosts).toHaveBeenCalledTimes(1);
  });
});

describe('view lifecycle under Strict Mode (UI-02)', () => {
  it('keeps one deferred initial GET during replay and fetches again on genuine re-entry', async () => {
    const request = deferred<Post[]>();
    vi.mocked(api.getPosts).mockReturnValueOnce(request.promise).mockResolvedValueOnce([second]);
    const view = renderView();
    expect(screen.getByRole('status')).toHaveTextContent('Cargando publicaciones');
    expect(createButton()).toBeDisabled();
    expect(api.getPosts).toHaveBeenCalledTimes(1);
    await act(() => request.resolve([first]));
    expect(screen.getByRole('rowheader', { name: first.name })).toBeVisible();
    expect(api.getPosts).toHaveBeenCalledTimes(1);
    view.unmount();

    renderView();
    expect(await screen.findByRole('rowheader', { name: second.name })).toBeVisible();
    expect(api.getPosts).toHaveBeenCalledTimes(2);
  });

  it('keeps a rejection visible and retries only after a new view instance', async () => {
    const request = deferred<Post[]>();
    vi.mocked(api.getPosts).mockReturnValueOnce(request.promise);
    const view = renderView();
    await act(() => request.reject(new AxiosError('offline', 'ERR_NETWORK')));
    expect(screen.getByRole('alert')).toHaveTextContent('Vuelve a cargar esta página');
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo conectar');
    expect(createButton()).toBeDisabled();
    await userEvent
      .setup()
      .type(screen.getByRole('textbox', { name: 'Filtrar por nombre' }), 'test');
    expect(api.getPosts).toHaveBeenCalledTimes(1);
    view.unmount();
    renderView();
    expect(await screen.findByText('Aún no hay publicaciones')).toBeVisible();
    expect(api.getPosts).toHaveBeenCalledTimes(2);
  });
});

it('isolates a late response from an unmounted Strict Mode view', async () => {
  const oldRequest = deferred<Post[]>();
  const newRequest = deferred<Post[]>();
  vi.mocked(api.getPosts)
    .mockReturnValueOnce(oldRequest.promise)
    .mockReturnValueOnce(newRequest.promise);

  const oldView = renderView();
  expect(api.getPosts).toHaveBeenCalledTimes(1);
  oldView.unmount();

  renderView();
  expect(api.getPosts).toHaveBeenCalledTimes(2);
  await act(() => newRequest.resolve([second]));
  expect(screen.getByRole('rowheader', { name: second.name })).toBeVisible();
  await act(() => oldRequest.resolve([first]));
  expect(screen.getByRole('rowheader', { name: second.name })).toBeVisible();
  expect(screen.queryByRole('rowheader', { name: first.name })).not.toBeInTheDocument();
  expect(api.getPosts).toHaveBeenCalledTimes(2);
});
