// Génère cv.pdf à partir de cv.html et vérifie qu'il tient sur UNE page.
// Usage : npm run pdf
// Utilise Google Chrome s'il est installé, sinon le Chromium de Playwright.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

let browser;
try {
  try { browser = await chromium.launch({ channel: 'chrome' }); }
  catch { console.warn('Chrome introuvable : utilisation de Chromium.'); browser = await chromium.launch(); }
  const page = await browser.newPage();
  await page.goto(new URL('../cv.html', import.meta.url).href);
  const polices = await page.evaluate(() => document.fonts.ready.then((f) => [...f].filter((p) => p.status === 'error').length));
  if (polices) throw new Error(`${polices} police(s) du CV non chargée(s) : voir assets/css/fonts.css.`);
  await page.emulateMedia({ media: 'print' });
  const over = await page.evaluate(() => Math.max(...[...document.querySelectorAll('#page, #page .side, #page .main')].map((el) => el.scrollHeight - el.clientHeight)));
  if (over > 1) throw new Error(`Le contenu déborde de la page A4 (${over} px) : raccourcissez le texte.`);
  await page.pdf({ path: 'cv.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync('cv.pdf')) }).promise;
  if (doc.numPages !== 1) throw new Error(`cv.pdf fait ${doc.numPages} pages au lieu d'une.`);
  console.log('cv.pdf généré : 1 page A4.');
} finally {
  await browser?.close();
}
