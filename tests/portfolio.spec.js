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
  expect(await bg()).toBe('#fff');
  await page.locator('#theme').click();
  expect(await bg()).toBe('#0d0d10');
  await page.reload();
  expect(await bg()).toBe('#0d0d10');
  await page.locator('#theme').click();
  expect(await bg()).toBe('#fff');
});

test('un feutre ne laisse surligné que son sujet', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.locator('label.e').click();
  const largeur = (feutre) => page.locator(`.route mark.${feutre}`).first().evaluate((m) => getComputedStyle(m).backgroundSize.split(' ')[0]);
  await expect.poll(() => largeur('a')).toBe('0px');
  expect(await largeur('e')).toBe('100%');
});

test('la moto prend le rond-point au lieu de couper tout droit', async ({ page }) => {
  await page.goto('./');
  await page.locator('.tulipe circle.v').evaluate((c) => { const b = c.getBoundingClientRect(); scrollBy({ top: b.top + b.height / 2 - innerHeight / 2, behavior: 'instant' }); });
  await expect.poll(() => page.evaluate(() => { // distance entre la moto et le bord droit de l'anneau
    const [moto, anneau] = ['#moto', '.tulipe circle.v'].map((s) => document.querySelector(s).getBoundingClientRect());
    return Math.hypot(moto.left + moto.width / 2 - anneau.right, moto.top + moto.height / 2 - anneau.top - anneau.height / 2);
  })).toBeLessThan(8);
});

test('aucun défilement horizontal, du téléphone au grand écran', async ({ page }) => {
  for (const p of ['./', 'cv.html']) {
    await page.goto(p);
    for (const width of [320, 390, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), `${p} à ${width} px`).toBeLessThanOrEqual(width);
    }
  }
});

test('le numéro de téléphone n’est pas publié', async ({ page }) => {
  for (const p of ['./', 'cv.html']) {
    await page.goto(p);
    expect(await page.content()).not.toMatch(/tel:|(?:\+33|\b0)\s?[67](?:[\s.]?\d{2}){4}/);
  }
});
