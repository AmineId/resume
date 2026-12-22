# CV — Mohammed Amine IDRISSI TAGHKI

Portfolio et CV de Mohammed Amine IDRISSI TAGHKI, Lead Dev Salesforce (Lyon).

- **Portfolio** : `CV-amine/index.html`
- **CV en ligne (une page A4, export PDF)** : `CV-amine/cv.html`

## Organisation du dépôt

```
.github/workflows/playwright.yml   Tests automatiques à chaque push et pull request
CV-amine/
├─ index.html                      Portfolio
├─ cv.html                         CV une page (export PDF par window.print() ou ?print=1)
├─ cv.pdf                          PDF généré depuis cv.html (npm run pdf)
├─ assets/                         Ressources hébergées localement (polices Ubuntu, photo, favicon)
├─ tests/                          Tests Playwright (CV, portfolio, accessibilité WCAG, autonomie)
└─ tools/                          Serveur local, génération du PDF
```

## Principes

- **Autonome** : aucune ressource externe (CDN, Google Fonts…) ; tout est dans `assets/`.
- **Une page A4, lisible par les ATS** : vrai texte, ordre de lecture logique dans le code, ligatures désactivées.
- **Testé** sur Chrome, Firefox, Safari, iPhone, Android et iPad, avec contrôle d’accessibilité WCAG (axe-core).

## Commandes (dans `CV-amine/`)

```bash
npm install
npx playwright install --with-deps chromium firefox webkit
npm test            # suite de tests Playwright
npm run serve       # http://localhost:8000/
npm run pdf         # régénère cv.pdf et vérifie qu'il tient sur une page
npm run build:icons # régénère assets/img/icons.svg (Simple Icons CC0, Lucide ISC)
```

Après une modification de `cv.html`, relancer `npm run pdf` puis commiter `cv.pdf`.
