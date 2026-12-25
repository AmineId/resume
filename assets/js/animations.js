// Animations du portfolio. Sans JavaScript, ou si le visiteur a demandé moins d'animations, tout le contenu reste visible.
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Apparition au défilement, chiffres qui comptent
if (!calme) {
  document.documentElement.classList.add('anime');
  const compte = (el) => {
    const texte = el.textContent, n = Number(texte.match(/\d+/)[0]), debut = performance.now();
    const pas = (t) => { const p = Math.min(1, (t - debut) / 1100); el.textContent = p < 1 ? texte.replace(/\d+/, Math.round(n * (1 - (1 - p) ** 3))) : texte; if (p < 1) requestAnimationFrame(pas); };
    requestAnimationFrame(pas);
  };
  const vu = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach(({ target: el }) => {
    vu.unobserve(el); el.classList.add('vu');
    $$('b', el.closest('.figures,.numbers') ? el : document.createElement('i')).filter((b) => /^\D*\d+\D*$/.test(b.textContent)).forEach(compte);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('main .title,main .intro,main .card,.figures div,.contact').forEach((el) => {
    el.style.setProperty('--d', `${[...el.parentElement.children].indexOf(el) % 6 * 70}ms`); el.classList.add('entre'); vu.observe(el);
  });
}

// Progression de lecture, menu actif, route du parcours
const liens = $$('nav a'), sections = liens.map((a) => document.querySelector(a.hash)), frise = document.querySelector('.timeline'), jobs = $$('.job');
let prevu = false;
const defile = () => {
  prevu = false;
  const h = document.documentElement, bas = innerHeight * .6, f = frise.getBoundingClientRect();
  h.style.setProperty('--lu', scrollY / Math.max(1, h.scrollHeight - innerHeight));
  frise.style.setProperty('--fait', Math.max(0, Math.min(1, (bas - f.top) / f.height)));
  jobs.forEach((j) => j.classList.toggle('passe', j.getBoundingClientRect().top + 30 < bas));
  const i = sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * .4);
  liens.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
for (const e of ['scroll', 'resize']) addEventListener(e, () => { if (!prevu) { prevu = true; requestAnimationFrame(defile); } }, { passive: true });
defile();

// Thème : le nouveau fond s'ouvre depuis le bouton
document.getElementById('theme').addEventListener('click', (e) => {
  const r = document.documentElement, b = e.currentTarget.getBoundingClientRect();
  const bascule = () => { r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', r.dataset.theme); } catch {} };
  if (calme || !document.startViewTransition) return bascule();
  r.style.setProperty('--tx', `${b.left + b.width / 2}px`); r.style.setProperty('--ty', `${b.top + b.height / 2}px`);
  document.startViewTransition(bascule);
});

// Outils en orbite. Les outils viennent de la liste HTML ; seules les missions sont décrites ici.
const MISSIONS = {
  'HomeServe Membership': ['Agentforce', 'Data 360', 'CX Cloud', 'Claude', 'TypeScript', 'JavaScript', 'PHP', 'GitHub', 'Conformité SOX'],
  'HomeServe Energy Services': ['Apex', 'LWC', 'Flow', 'Service Cloud', 'Field Service', 'Yousign', 'Sofacto', 'Cloud Functions', 'Modèle de données', 'GitHub', 'GitLab'],
  Capgemini: ['Apex', 'Talend', 'Git'],
  'DXC Technology': ['API REST'],
};
const orbite = document.getElementById('orbite'), scene = orbite.querySelector('.scene'), toile = scene.querySelector('canvas'), info = orbite.querySelector('.info'), pause = orbite.querySelector('.pause');
const nom = (el) => el.textContent.replace(/\s+/g, ' ').trim();
const groupes = $$('.tools .card').map((c) => ({ titre: nom(c.querySelector('h3')), outils: $$('.tool', c) }));
const noeuds = [[0], [1, 3], [2, 4]].flatMap((gs, o) => {
  const liste = gs.flatMap((g) => groupes[g].outils.map((t) => ({ t, g: groupes[g].titre })));
  return liste.map(({ t, g }, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'noeud'; b.innerHTML = t.innerHTML.replace(/<\/span>([^<]+)$/, '</span><span class="nom">$1</span>');
    scene.append(b); return { b, g, o, nom: nom(t), a: i / liste.length * Math.PI * 2 + o * .5 };
  });
});
let marche = !calme, survol = false, visible = false, temps = 0, avant = 0, boucle = 0, allumes = new Set(), L = 0, H = 0;
const rayons = (o) => (L < 620 ? [[.19, .17], [.32, .3], [.445, .43]] : [[.17, .19], [.31, .315], [.445, .43]])[o];
const dessine = () => {
  const c = toile.getContext('2d'), d = devicePixelRatio || 1, cx = L / 2, cy = H / 2;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, L, H); c.strokeStyle = 'rgba(148,163,184,.28)'; c.lineWidth = 1;
  for (const o of [0, 1, 2]) { const [x, y] = rayons(o); c.beginPath(); c.ellipse(cx, cy, x * L, y * H, 0, 0, 7); c.stroke(); }
  noeuds.forEach((n, i) => {
    const [rx, ry] = rayons(n.o), a = n.a + temps * (n.o % 2 ? -1 : 1) * .045, x = cx + Math.cos(a) * rx * L, y = cy + Math.sin(a) * ry * H;
    n.b.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    if (!allumes.has(n.nom)) return;
    c.strokeStyle = 'rgba(45,212,191,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke();
    const p = (temps * .35 + i * .17) % 1; c.fillStyle = '#5eead4'; c.beginPath(); c.arc(cx + (x - cx) * p, cy + (y - cy) * p, 3, 0, 7); c.fill();
  });
};
const image = (t) => { const dt = Math.min(.05, (t - avant) / 1000); avant = t; if (!survol) temps += dt; dessine(); boucle = marche && visible ? requestAnimationFrame(image) : 0; };
const lance = () => { if (!boucle && marche && visible) { avant = performance.now(); boucle = requestAnimationFrame(image); } };
const boutons = $$('.missions button', orbite);
const allume = (noms, texte, actif) => {
  allumes = new Set(noms); orbite.classList.toggle('choix', noms.length > 0); info.textContent = texte;
  noeuds.forEach((n) => n.b.classList.toggle('on', allumes.has(n.nom))); boutons.forEach((b) => b.setAttribute('aria-pressed', b === actif)); dessine();
};
const invite = info.textContent;
boutons.forEach((b) => b.addEventListener('click', () => { const m = MISSIONS[b.dataset.m]; m ? allume(m, `${b.dataset.m} : ${m.join(', ')}.`, b) : allume([], invite, b); }));
noeuds.forEach((n) => n.b.addEventListener('click', () => {
  const ou = Object.keys(MISSIONS).filter((m) => MISSIONS[m].includes(n.nom));
  allume([n.nom], `${n.nom} (${n.g})${ou.length ? ` : utilisé chez ${ou.join(' et ')}` : ''}.`);
}));
scene.addEventListener('pointerover', (e) => { survol = e.pointerType === 'mouse' && !!e.target.closest('.noeud'); });
scene.addEventListener('pointerleave', () => { survol = false; });
scene.addEventListener('focusin', (e) => { survol = e.target.matches(':focus-visible'); });
scene.addEventListener('focusout', () => { survol = false; });
const etat = () => { pause.textContent = marche ? 'Mettre en pause' : 'Animer'; lance(); };
pause.addEventListener('click', () => { marche = !marche; cancelAnimationFrame(boucle); boucle = 0; etat(); });
new ResizeObserver(() => { L = scene.clientWidth; H = scene.clientHeight; if (!L) return; const d = devicePixelRatio || 1; toile.width = L * d; toile.height = H * d; dessine(); }).observe(scene);
new IntersectionObserver((es) => { visible = es.at(-1).isIntersecting; lance(); }).observe(scene);
const vues = $$('.vues button'), liste = document.querySelector('.tools');
const montre = (v) => { orbite.hidden = v !== 'orbite'; liste.hidden = v === 'orbite'; vues.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); };
vues.forEach((b) => b.addEventListener('click', () => montre(b.dataset.v)));
document.querySelector('.vues').hidden = false; etat(); montre(calme || innerWidth < 700 ? 'liste' : 'orbite');
