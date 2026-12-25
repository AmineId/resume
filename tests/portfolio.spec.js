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
  await expect.poll(bg).toBe('#ffffff');
  await page.locator('#theme').click();
  await expect.poll(bg).toBe('#0b1424');
  await page.reload();
  await expect.poll(bg).toBe('#0b1424');
  await page.locator('#theme').click();
  await expect.poll(bg).toBe('#ffffff');
});

test('orbite : une mission n’allume que ses outils, et la pause arrête le mouvement', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'En orbite' }).click();
  await page.getByRole('button', { name: 'Capgemini' }).click();
  await expect(page.locator('.noeud.on .nom')).toHaveText(['Apex', 'Talend', 'Git']);
  await expect(page.locator('.info')).toHaveText('Capgemini : Apex, Talend, Git.');
  const place = () => page.locator('.noeud').first().evaluate((n) => n.style.transform);
  await page.locator('.scene').scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0); // survoler un outil fige l'orbite
  const debut = await place();
  await expect.poll(place).not.toBe(debut);
  await page.getByRole('button', { name: 'Mettre en pause' }).click();
  const arret = await place();
  await page.waitForTimeout(300);
  expect(await place()).toBe(arret);
});

test('chaque outil cité par une mission existe dans la liste', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'En orbite' }).click();
  for (const b of await page.locator('.missions button[data-m]:not([data-m=""])').all()) {
    await b.click();
    const cites = (await page.locator('.info').textContent()).split(' : ')[1].split(', ').length;
    await expect(page.locator('.noeud.on')).toHaveCount(cites);
  }
});

test('tout apparaît en défilant, et rien ne bouge si le visiteur le demande', async ({ page }) => {
  await page.goto('./');
  await page.locator('#formation .card').last().scrollIntoViewIfNeeded();
  await expect(page.locator('#formation .card').last()).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.anime, .entre')).toHaveCount(0);
  await expect(page.locator('.tools')).toBeVisible();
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
