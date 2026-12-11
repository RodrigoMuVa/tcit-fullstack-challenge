import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { apiOrigin, postsUrl } from './settings';

function browserRequests(page: Page) {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    const method = request.method();
    if (
      url.origin === apiOrigin &&
      /^\/api\/posts(?:\/[^/]+)?$/.test(url.pathname) &&
      ['GET', 'POST', 'DELETE'].includes(method)
    ) {
      requests.push(`${method} ${url.pathname}`);
    }
  });
  return requests;
}

function form(page: Page) {
  return {
    name: page.getByRole('textbox', { name: 'Nombre', exact: true }),
    description: page.getByRole('textbox', { name: 'Descripción' }),
    create: page.getByRole('button', { name: 'Crear post' }),
  };
}

test('E2E-01 creates, filters, clears and deletes with exactly one list GET', async ({
  page,
  posts,
}) => {
  const baseline = await posts.seed('Agenda del equipo', 'Fixture de listado');
  const name = posts.freshName();
  const network = browserRequests(page);
  await page.goto('/');
  await expect(page.getByRole('rowheader', { name: baseline.name })).toBeVisible();
  expect(network).toEqual(['GET /api/posts']);

  const { name: field, description, create } = form(page);
  await field.fill(name);
  await description.fill('Publicación creada desde el navegador.');
  const created = page.waitForResponse(
    (response) => response.url() === postsUrl && response.request().method() === 'POST',
  );
  await create.click();
  expect((await created).status()).toBe(201);
  const row = page.getByRole('rowheader', { name });
  await expect(row).toBeVisible();
  const [stored] = await posts.find(name);
  expect(stored.id).toMatch(/^[0-9a-f-]{36}$/);

  const filter = page.getByRole('textbox', { name: 'Filtrar por nombre' });
  await filter.fill(name.slice(-12).toUpperCase());
  await expect(page.getByRole('rowheader', { name: baseline.name })).toHaveCount(0);
  await expect(row).toBeVisible();
  await page.getByRole('button', { name: 'Limpiar filtro' }).click();
  await expect(page.getByRole('rowheader', { name: baseline.name })).toBeVisible();
  expect(network).toEqual(['GET /api/posts', 'POST /api/posts']);

  await page.getByRole('button', { name: `Eliminar ${name}` }).click();
  const dialog = page.getByRole('dialog', { name: 'Eliminar publicación' });
  await expect(dialog).toHaveAccessibleDescription(new RegExp(name));
  const deleted = page.waitForResponse(
    (response) =>
      response.url() === `${postsUrl}/${stored.id}` && response.request().method() === 'DELETE',
  );
  await dialog.getByRole('button', { name: 'Eliminar post' }).click();
  expect((await deleted).status()).toBe(200);
  await expect(row).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Listado' })).toBeFocused();
  expect(network).toEqual(['GET /api/posts', 'POST /api/posts', `DELETE /api/posts/${stored.id}`]);
  expect(await posts.find(name)).toEqual([]);
});

test('E2E-02 reloads once per visit and persists across an API restart', async ({
  page,
  posts,
}) => {
  const name = posts.freshName();
  const network = browserRequests(page);
  await page.goto('/');
  const { name: field, description, create } = form(page);
  await expect(create).toBeEnabled();
  await field.fill(name);
  await description.fill('Persiste tras reiniciar la API.');
  await create.click();
  await expect(page.getByRole('rowheader', { name })).toBeVisible();
  expect(network).toEqual(['GET /api/posts', 'POST /api/posts']);

  await posts.restartApi();
  await page.reload();
  await expect(page.getByRole('rowheader', { name })).toBeVisible();
  expect(network.filter((request) => request === 'GET /api/posts')).toHaveLength(2);
  await page.getByRole('button', { name: `Eliminar ${name}` }).click();
  await page.getByRole('button', { name: 'Eliminar post' }).click();
  await expect(page.getByRole('rowheader', { name })).toHaveCount(0);
  await page.reload();
  await expect(create).toBeEnabled();
  await expect(page.getByRole('rowheader', { name })).toHaveCount(0);
  expect(network.filter((request) => request === 'GET /api/posts')).toHaveLength(3);
  expect(await posts.find(name)).toEqual([]);
});

test('invalid form and keyboard cancellation leave PostgreSQL unchanged', async ({
  page,
  posts,
}) => {
  const existing = await posts.seed('Revisión pendiente', 'Conservar al cancelar');
  const invalidName = posts.freshName();
  const network = browserRequests(page);
  await page.goto('/');
  const { name, description, create } = form(page);
  await expect(create).toBeEnabled();
  await name.fill(invalidName);
  await description.fill('   ');
  await description.press('Tab');
  await expect(create).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Escribe una descripción.')).toBeVisible();
  await expect(description).toBeFocused();
  expect(await posts.find(invalidName)).toEqual([]);

  await page.getByRole('button', { name: `Eliminar ${existing.name}` }).click();
  await expect(page.getByRole('button', { name: 'Cancelar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('rowheader', { name: existing.name })).toBeVisible();
  expect(await posts.find(existing.name)).toContainEqual({ id: existing.id });
  expect(network).toEqual(['GET /api/posts']);
});

test('responsive table preserves content and actions in desktop and mobile', async ({
  page,
  posts,
}, testInfo) => {
  await posts.seed(
    'Plan editorial',
    'Propuesta de temas y fechas para las próximas publicaciones.',
  );
  await posts.seed('Seguimiento del proyecto', 'Revisión de entregables y acuerdos del equipo.');
  const newest = await posts.seed(
    'Notas de la retrospectiva',
    'Acciones para mejorar el próximo ciclo de trabajo.',
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('table', { name: 'Publicaciones' })).toBeVisible();
  await expect(form(page).create).toBeEnabled();
  await expect(page.getByRole('cell', { name: newest.description })).toBeVisible();
  const desktop = testInfo.outputPath('desktop.png');
  await page.screenshot({ path: desktop, fullPage: true, animations: 'disabled' });
  await testInfo.attach('desktop', { path: desktop, contentType: 'image/png' });

  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.getByRole('button', { name: `Eliminar ${newest.name}` })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(768);

  await page.setViewportSize({ width: 390, height: 844 });
  const row = page.getByRole('row').filter({ hasText: newest.name });
  await expect(row.getByText(newest.description).filter({ visible: true })).toBeVisible();
  await expect(row.getByRole('button', { name: `Eliminar ${newest.name}` })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const mobile = testInfo.outputPath('mobile.png');
  await page.screenshot({ path: mobile, fullPage: true, animations: 'disabled' });
  await testInfo.attach('mobile', { path: mobile, contentType: 'image/png' });
});
