// Génère assets/img/icons.svg : un sprite <symbol> avec uniquement les icônes utilisées.
// Logos : Simple Icons (CC0). Pictos : Lucide (ISC). Usage : npm run build:icons
import { readFileSync, writeFileSync } from 'node:fs';
import * as si from 'simple-icons';

const BRANDS = ['github', 'gitlab', 'git', 'typescript', 'javascript', 'php', 'googlecloud', 'claude', 'talend'];
const LUCIDE = ['cloud', 'code', 'component', 'workflow', 'settings', 'bot', 'database', 'headset', 'life-buoy', 'wrench',
  'network', 'plug', 'pen-line', 'receipt', 'zap', 'award', 'languages', 'mail', 'map-pin', 'id-card', 'sun', 'moon', 'arrow-down', 'arrow-up-right', 'users', 'rocket', 'clipboard-list', 'git-pull-request', 'graduation-cap', 'calculator', 'shield-check', 'sparkles', 'check'];

const symbols = BRANDS.map((name) => {
  const icon = si['si' + name[0].toUpperCase() + name.slice(1)];
  if (!icon) throw new Error(`Icône Simple Icons introuvable : ${name}`);
  return `<symbol id="${name}" viewBox="0 0 24 24" fill="currentColor"><path d="${icon.path}"/></symbol>`;
});
for (const name of LUCIDE) {
  const svg = readFileSync(new URL(`../node_modules/lucide-static/icons/${name}.svg`, import.meta.url), 'utf8');
  const body = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>')).replace(/\s+/g, ' ').trim();
  symbols.push(`<symbol id="${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</symbol>`);
}
writeFileSync(new URL('../assets/img/icons.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg"><!-- Simple Icons (CC0), Lucide (ISC) -->\n${symbols.join('\n')}\n</svg>\n`);
console.log(`icons.svg : ${symbols.length} icônes`);
