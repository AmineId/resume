import { test, expect } from '@playwright/test';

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

// Un ATS lit le texte dans l'ordre du code HTML : nom et expérience avant la colonne latérale.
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

  test('aucune colonne ne déborde de la page A4', async ({ page }) => {
    const cols = await page.evaluate(() => [...document.querySelectorAll('#page .side, #page .main')]
      .map((el) => ({ cls: el.className, over: el.scrollHeight - el.clientHeight })));
    for (const c of cols) expect(c.over, `la colonne « ${c.cls} » déborde de ${c.over} px`).toBeLessThanOrEqual(1);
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
