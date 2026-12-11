import type { Locator, Page } from '@playwright/test';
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

test('AUD-02 preserves the draft and reconciles a committed POST after explicit reload', async ({
  page,
  posts,
}) => {
  const name = posts.freshName();
  const description = 'Respuesta de creación descartada después de persistir.';
  const network = browserRequests(page);
  await page.goto('/');
  const formFields = form(page);
  await expect(formFields.create).toBeEnabled();
  await page.route(
    postsUrl,
    async (route) => {
      const serverResponse = await route.fetch();
      expect(serverResponse.status()).toBe(201);
      await route.abort('failed');
    },
    { times: 1 },
  );

  await formFields.name.fill(name);
  await formFields.description.fill(description);
  await formFields.create.click();
  const alert = page.getByRole('alert').filter({ hasText: 'Resultado sin confirmar' });
  await expect(alert).toContainText('podría haber creado');
  await expect(alert).toContainText('Se perderán los datos sin guardar del formulario');
  await expect(formFields.name).toHaveValue(name);
  await expect(formFields.description).toHaveValue(description);
  await expect(formFields.create).toBeDisabled();
  await formFields.name.press('Enter');
  await expect(page.getByRole('rowheader', { name })).toHaveCount(0);
  expect(await posts.find(name)).toHaveLength(1);
  expect(network).toEqual(['GET /api/posts', 'POST /api/posts']);

  await alert.getByRole('button', { name: 'Recargar vista para verificar' }).click();
  await expect(page.getByRole('rowheader', { name })).toBeVisible();
  await expect(formFields.create).toBeEnabled();
  await expect(formFields.name).toHaveValue('');
  expect(network).toEqual(['GET /api/posts', 'POST /api/posts', 'GET /api/posts']);
  expect(await posts.find(name)).toHaveLength(1);
});

test('AUD-02 retains the row and blocks another DELETE after a committed response is lost', async ({
  page,
  posts,
}) => {
  const target = await posts.seed(posts.freshName(), 'Respuesta de eliminación descartada.');
  const network = browserRequests(page);
  await page.goto('/');
  const remove = page.getByRole('button', { name: `Eliminar ${target.name}` });
  await expect(remove).toBeEnabled();
  await page.route(
    `${postsUrl}/${target.id}`,
    async (route) => {
      const serverResponse = await route.fetch();
      expect(serverResponse.status()).toBe(200);
      await route.abort('failed');
    },
    { times: 1 },
  );
  await remove.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar post' }).click();
  const alert = page.getByRole('alert').filter({ hasText: 'Resultado sin confirmar' });
  await expect(alert).toContainText('podría haber eliminado');
  await expect(page.getByRole('rowheader', { name: target.name })).toBeVisible();
  await expect(remove).toBeDisabled();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await posts.find(target.name)).toEqual([]);
  expect(network).toEqual(['GET /api/posts', `DELETE /api/posts/${target.id}`]);

  await alert.getByRole('button', { name: 'Recargar vista para verificar' }).click();
  await expect(form(page).create).toBeEnabled();
  await expect(page.getByRole('rowheader', { name: target.name })).toHaveCount(0);
  expect(network).toEqual(['GET /api/posts', `DELETE /api/posts/${target.id}`, 'GET /api/posts']);
});

async function borderAppearance(field: Locator) {
  return field.evaluate((input) => {
    const border = input.closest('.MuiOutlinedInput-root')?.querySelector('fieldset');
    const surface = input.closest('.MuiPaper-root');
    if (!border || !surface) throw new Error('Missing field boundary or adjacent surface.');
    const style = getComputedStyle(border);
    const foreground = style.borderTopColor.match(/[\d.]+/g)?.map(Number);
    const background = getComputedStyle(surface)
      .backgroundColor.match(/[\d.]+/g)
      ?.map(Number);
    if (!foreground || !background) throw new Error('Could not read computed border colors.');
    const alpha = foreground[3] ?? 1;
    const color = foreground
      .slice(0, 3)
      .map((channel, index) => channel * alpha + background[index] * (1 - alpha));
    function luminance(channels: number[]) {
      const [r, g, b] = channels.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    }
    const values = [luminance(color), luminance(background.slice(0, 3))];
    return {
      color: style.borderTopColor,
      width: Number.parseFloat(style.borderTopWidth),
      contrast: (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05),
    };
  });
}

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
  await page.goto('/');
  await expect(page.getByRole('table', { name: 'Publicaciones' })).toBeVisible();
  await expect(form(page).create).toBeEnabled();

  for (const [layout, width, height] of [
    ['desktop', 1440, 900],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    const row = page.getByRole('row').filter({ hasText: newest.name });
    await expect(row.getByText(newest.description).filter({ visible: true })).toBeVisible();
    await expect(row.getByRole('button', { name: `Eliminar ${newest.name}` })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );

    const fields = [
      form(page).name,
      form(page).description,
      page.getByRole('textbox', { name: 'Filtrar por nombre' }),
    ];
    for (const field of fields) {
      await field.blur();
      await expect
        .poll(async () => (await borderAppearance(field)).contrast)
        .toBeGreaterThanOrEqual(3);
      await expect.poll(async () => (await borderAppearance(field)).width).toBe(1);
      const resting = await borderAppearance(field);
      await field.focus();
      await expect(field).toBeFocused();
      await expect
        .poll(async () => (await borderAppearance(field)).contrast)
        .toBeGreaterThanOrEqual(3);
      await expect
        .poll(async () => (await borderAppearance(field)).width)
        .toBeGreaterThan(resting.width);
      await expect.poll(async () => (await borderAppearance(field)).color).not.toBe(resting.color);
      if (field === fields[0]) {
        const focused = await borderAppearance(field);
        console.log(
          `AUD-07 ${layout} Nombre: resting ${resting.contrast.toFixed(2)}:1, focused ${focused.contrast.toFixed(2)}:1`,
        );
      }
      await field.blur();
    }
    const screenshot = testInfo.outputPath(`${layout}.png`);
    await page.screenshot({ path: screenshot, fullPage: true, animations: 'disabled' });
    await testInfo.attach(layout, { path: screenshot, contentType: 'image/png' });
  }
});
