# Resume — Mohammed Amine IDRISSI TAGHKI

Portfolio et CV de Mohammed Amine IDRISSI TAGHKI, Lead Dev Salesforce (Lyon).

- **Portfolio** : https://amineid.github.io/resume/
- **CV en ligne (une page A4, export PDF)** : https://amineid.github.io/resume/cv.html

## Organisation du dépôt

```
.github/workflows/playwright.yml   Tests automatiques à chaque push et pull request
index.html                         Portfolio
cv.html                            CV une page (export PDF par window.print() ou ?print=1)
cv.pdf                             PDF généré depuis cv.html (npm run pdf)
assets/                            Ressources hébergées localement (polices, icônes, photo)
tests/                             Tests Playwright (CV, portfolio, accessibilité WCAG, autonomie)
tools/                             Serveur local, génération du PDF et des icônes
```

## Principes

- **Autonome** : aucune ressource externe (CDN, Google Fonts…) ; tout est dans `assets/`.
- **Une page A4, lisible par les ATS** : vrai texte et vraies polices, même ordre dans le code, à l'écran et dans le PDF, ligatures désactivées.
- **Testé** sur Chrome, Firefox, Safari, iPhone, Android et iPad, avec contrôle d’accessibilité WCAG (axe-core).
- **Pas de téléphone ni d’adresse postale** en ligne : seul l’e-mail est publié.

## Design : un roadbook de rallye

- Quatre feutres, quatre sujets : `a` Architecture (bleu), `e` Équipe (jaune), `i` Données et IA (rose), `l` Livraison (vert).
  Pour surligner un passage : `<mark class="i">…</mark>`.
- Paysages, schémas et moto sont des SVG écrits dans les pages ; les couleurs sont au début de chaque `<style>`.
- Polices : Anybody (titres) et Archivo (texte). `cv.html` utilise des coupes fixes (`*-cv-*.woff2`) : Chrome n'intègre pas une police variable comme une vraie police dans un PDF.

## Commandes

```bash
npm install
npx playwright install --with-deps chromium firefox webkit
npm test            # suite de tests Playwright
npm run serve       # http://localhost:8000/
npm run pdf         # régénère cv.pdf et vérifie qu'il tient sur une page
npm run build:icons # régénère assets/img/icons.svg (Simple Icons CC0, Lucide ISC)
```

Après une modification de `cv.html`, relancer `npm run pdf` puis commiter `cv.pdf` (un test compare les deux).
