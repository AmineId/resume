import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('le portfolio se charge sans erreur et mène au CV', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await expect(page.locator('h1')).toContainText(/idrissi taghki/i);
  await page.getByRole('link', { name: 'CV en ligne' }).click();
  await expect(page).toHaveURL(/cv\.html$/);
  expect(errors).toEqual([]);
});

test('aucune ressource chargée depuis un site externe', async ({ page }) => {
  const external = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:8000/')) external.push(r.url()); });
  for (const p of ['./', 'cv.html']) await page.goto(p, { waitUntil: 'networkidle' });
  expect(external).toEqual([]);
});

test.describe('accessibilité WCAG A/AA (Chromium)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'axe est exécuté une fois, dans Chromium');
  for (const theme of ['light', 'dark']) {
    for (const p of ['index.html', 'cv.html']) {
      test(`${p} (${theme})`, async ({ browser }) => {
        const context = await browser.newContext({ colorScheme: theme });
        const tab = await context.newPage();
        await tab.goto(`http://localhost:8000/${p}`, { waitUntil: 'networkidle' });
        const r = await new AxeBuilder({ page: tab }).withTags(['wcag2a', 'wcag2aa']).analyze();
        expect(r.violations.flatMap((v) => v.nodes.map((n) => `${v.id} : ${n.target.join(' ')}`))).toEqual([]);
        await context.close();
      });
    }
  }
});

test('le bouton clair/sombre bascule le thème et le mémorise', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./');
  const bg = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  expect(await bg()).toBe('#ffffff');
  await page.locator('#theme').click();
  expect(await bg()).toBe('#0b1424');
  await page.reload();
  expect(await bg()).toBe('#0b1424');
  await page.locator('#theme').click();
  expect(await bg()).toBe('#ffffff');
});

test('le numéro de téléphone n’est pas publié', async ({ page }) => {
  for (const p of ['./', 'cv.html']) {
    await page.goto(p);
    expect(await page.content()).not.toMatch(/tel:|(?:\+33|\b0)\s?[67](?:[\s.]?\d{2}){4}/);
  }
});
