import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(async ({ page }) => {
  page.jsErrors = [];
  page.on('pageerror', (error) => page.jsErrors.push(error.message));
  await page.goto('cv.html');
});

test('le CV se charge sans erreur JavaScript', async ({ page }) => {
  await expect(page).toHaveTitle(/CV — Mohammed Amine IDRISSI TAGHKI/);
  await expect(page.locator('h1.name')).toContainText('IDRISSI TAGHKI');
  expect(page.jsErrors).toEqual([]);
});

test('le bouton « Exporter en PDF » télécharge le PDF', async ({ page }) => {
  const link = page.getByRole('link', { name: 'Exporter en PDF' });
  await expect(link).toHaveAttribute('href', 'cv.pdf');
  await expect(link).toHaveAttribute('download', '');
});

test('le lien ?print=1 lance l’impression automatiquement', async ({ page }) => {
  await page.addInitScript(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
  await page.goto('cv.html?print=1');
  await expect.poll(() => page.evaluate(() => window.__printed)).toBe(1);
});

test('le texte du CV est du vrai texte, lisible par une machine', async ({ page }) => {
  const text = await page.locator('#page').innerText();
  for (const term of ['Lead Dev Salesforce', 'Agentforce', 'Data 360', 'Apex', 'Capgemini', 'HomeServe', 'Platform Developer I']) {
    expect(text, `terme absent du texte : ${term}`).toContain(term);
  }
});

// Le PDF est ce que lit un ATS. À relancer après chaque modification de cv.html : npm run pdf.
test('cv.pdf est à jour : même texte, dans le même ordre que cv.html', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'le PDF est le même pour tous : vérifié une fois');
  const file = readFileSync(new URL('../cv.pdf', import.meta.url));
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await getDocument({ data: new Uint8Array(file) }).promise;
  const { items } = await (await doc.getPage(1)).getTextContent();
  const compact = (text) => text.replace(/\s+/g, '');
  expect(compact(items.map((i) => i.str).join(''))).toBe(compact(await page.locator('#page').textContent()));
  expect(file.toString('latin1'), 'police variable ou dégradé : mal lus hors de Chrome').not.toMatch(/\/Type3|\/ShadingType/);
});

// Un ATS lit le texte dans l'ordre du code HTML : nom et expérience avant les compétences.
test('ordre de lecture ATS : nom et expérience avant les compétences', async ({ page }) => {
  const order = await page.locator('#page').evaluate((root) =>
    [...root.querySelectorAll('h1, h2')].map((h) => h.textContent.trim().split(/\s+/)[0]));
  expect(order.indexOf('Mohammed')).toBeLessThan(order.indexOf('Compétences'));
  expect(order.indexOf('Expérience')).toBeLessThan(order.indexOf('Compétences'));
});

test('ligatures désactivées : « fi » reste lisible par les ATS', async ({ page }) => {
  expect(await page.evaluate(() => getComputedStyle(document.body).fontVariantLigatures)).toBe('none');
});

test.describe('impression', () => {
  test.beforeEach(async ({ page }) => { await page.emulateMedia({ media: 'print' }); });

  test('le contenu ne déborde pas de la page A4', async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => [...document.querySelectorAll('#page, #page .side, #page .main')].map((el) => el.scrollHeight - el.clientHeight).filter((d) => d > 1))).toEqual([]);
    expect(await page.locator('#page .side, #page .main').count()).toBe(2);
  });

  test('la barre d’outils n’apparaît pas', async ({ page }) => {
    await expect(page.locator('.toolbar')).toBeHidden();
  });

  test('le CV tient sur une seule page A4 (Chromium)', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'page.pdf() n’existe que dans Chromium');
    const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    expect((pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length).toBe(1);
  });
});
