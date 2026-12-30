/* Frise de la VOD, kill feed pendant l'analyse, « pourquoi ce moment » et aperçu comme sur TikTok.
   Tout vient des données déjà là (clips.json et suivi en direct) : rien n'est inventé. */
(() => {
const EN = {'La frise de ta VOD': 'Your VOD timeline', 'moments': 'moments', 'moment': 'moment', 'Voir le clip': 'Watch the clip', 'Modifier': 'Edit', 'Trouvé jusqu\'ici': 'Found so far',
  'Les moments arrivent ici dès que la détection est finie.': 'Moments show up here once detection is done.', 'Doublé': 'Double kill', 'Triplé': 'Triple kill', 'Quadruplé': 'Quad kill', 'Kill': 'Kill', 'But': 'Goal', 'buts': 'goals', 'kills': 'kills',
  'Moment fort': 'Highlight', 'Grosse réaction': 'Big reaction', 'Tu rigoles': 'You laugh', 'Tu rages': 'You rage', 'Clippé par les viewers': 'Clipped by viewers', 'Passages retenus': 'Parts kept',
  'Voir comme sur TikTok': 'Preview as on TikTok', 'Fermer': 'Close', 'Lire ou mettre en pause': 'Play or pause', 'Masquer l\'habillage': 'Hide the overlay',
  'Les zones hachurées sont cachées par les boutons et la légende. Vérifie que tes kills et tes sous-titres restent visibles.': 'Hatched areas are hidden by the buttons and caption. Check that your kills and subtitles stay visible.',
  'ta légende et tes hashtags': 'your caption and hashtags'};
const T = t => { try { return (document.documentElement.lang === 'en' && EN[t]) || t; } catch (e) { return t; } };
const h = s => { s = Math.max(0, Math.round(s)); const H = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return H ? `${H}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const nom = (n, jeu) => { const j = String(jeu || '').toLowerCase(), rl = j.includes('rocket'), lol = j.includes('league of');
  if (rl) return n > 1 ? `${n} ${T('buts')}` : T('But');
  return n >= 5 ? (lol ? 'Pentakill' : n === 5 ? 'Ace' : `${n} ${T('kills')}`) : n > 1 ? T(['', '', 'Doublé', 'Triplé', 'Quadruplé'][n]) : n ? T('Kill') : T('Moment fort'); };
const morceaux = c => (c.parts && c.parts.length ? c.parts : [c]).filter(p => p.fin > p.debut);

/* ---------- 1. frise ---------- */
function frise(dossier, m) {
  document.getElementById('ap-frise')?.remove();
  const total = m.duree || 0, ici = document.getElementById('vclips');
  if (!total || !ici || !(m.clips || []).length) return;
  // les compilations reprennent les autres clips (et couvrent parfois toute la partie) : elles ne comptent que s'il n'y a qu'elles
  const tous = m.clips.map((c, i) => ({c, i})), simples = tous.filter(x => !String(x.c.type).startsWith('compilation'));
  const items = (simples.length ? simples : tous).flatMap(({c, i}) => morceaux(c).map(p => ({i, c, t: p.debut, fin: p.fin, n: (p.kills || []).length}))).sort((a, b) => a.t - b.t);
  if (!items.length) return;
  const N = 140, poids = Array(N).fill(0);
  for (const k of m.kills || []) poids[Math.min(N - 1, Math.floor(k / total * N))] += 1;
  for (const x of items) for (let b = Math.floor(x.t / total * N); b <= Math.min(N - 1, Math.floor(x.fin / total * N)); b++) poids[b] += .6;
  const max = Math.max(1, ...poids);
  const el = document.createElement('div'); el.id = 'ap-frise'; el.translate = false;
  el.innerHTML = `<div class="ap-tete"><b>${T('La frise de ta VOD')}</b><span>${h(total)}, ${items.length} ${T(items.length > 1 ? 'moments' : 'moment')}</span></div>
    <div class="ap-piste"><div class="ap-onde" aria-hidden="true">${poids.map(p => `<i${p ? ' class="f"' : ''} style="height:${p ? 30 + 70 * p / max : 8}%"></i>`).join('')}</div>
    ${items.map((x, j) => `<button type="button" class="ap-rep" data-j="${j}" style="left:${(x.t / total * 100).toFixed(2)}%" aria-label="${nom(x.n, m.jeu)} ${h(x.t)}" title="${nom(x.n, m.jeu)} · ${h(x.t)}"></button>`).join('')}</div>
    <div class="ap-choix"></div>`;
  const choisir = j => {
    const x = items[j], carte = ici.querySelectorAll('.clip')[x.i];
    el.querySelectorAll('.ap-rep').forEach(b => b.classList.toggle('on', +b.dataset.j === j));
    const image = carte?.querySelector('video')?.poster || '';
    el.querySelector('.ap-choix').innerHTML = `${image ? `<img alt="" src="${image}">` : ''}<div><b>${nom(x.n, m.jeu)} · ${h(x.t)}</b><p>${esc((x.c.titre || '').replace(/\*/g, ''))}</p></div><button type="button" class="ap-voir">${T('Voir le clip')}</button><button type="button" class="sec ap-mod">${T('Modifier')}</button>`;
    el.querySelector('.ap-voir').onclick = () => { if (!carte) return; carte.scrollIntoView({behavior: 'smooth', block: 'center'}); lireClip(carte.querySelector('.ecran')); };
    el.querySelector('.ap-mod').onclick = () => editer(dossier, x.c.fichier);
  };
  el.querySelectorAll('.ap-rep').forEach(b => { b.onclick = () => choisir(+b.dataset.j); });
  ici.before(el);
  choisir(items.reduce((a, x, j) => x.n > items[a].n ? j : a, 0));  // le plus gros moment d'abord
}

/* ---------- 3. pourquoi ce moment ---------- */
function courbe(c) {
  const l = morceaux(c); if (!l.some(p => (p.kills || []).length)) return '';
  const duree = l.reduce((s, p) => s + p.fin - p.debut, 0), pics = []; let avant = 0;
  for (const p of l) { for (const k of p.kills || []) pics.push(avant + k - p.debut); avant += p.fin - p.debut; }
  const v = Array.from({length: 60}, (_, i) => { const t = i / 59 * duree; return pics.reduce((s, k) => s + Math.exp(-((t - k) ** 2) / 8), 0); }), max = Math.max(...v, 1);
  return `<svg class="ap-courbe" viewBox="0 0 59 24" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((y, i) => `${i},${(22 - 20 * y / max).toFixed(1)}`).join(' ')}"/></svg>`;
}
function raisons(c, jeu) {
  const l = [c, ...(c.parts || [])], kills = morceaux(c).reduce((s, p) => s + (p.kills || []).length, 0), db = Math.max(0, ...l.map(x => x.reaction_db || 0));
  const r = [];  // la ligne « Choisi pour » dit déjà l'action
  if (kills > 1) r.push(`${kills} ${T(String(jeu).toLowerCase().includes('rocket') ? 'buts' : 'kills')}`);
  if (db >= 8) r.push(T('Grosse réaction'));
  if (l.some(x => x.rires > 0)) r.push(T('Tu rigoles'));
  if (db >= 8 && l.some(x => x.rage > 0)) r.push(T('Tu rages'));
  if (l.some(x => x.viewers > 0)) r.push(T('Clippé par les viewers'));
  return r;
}
function pourquoi(m) {
  document.querySelectorAll('#vclips .clip').forEach((carte, i) => {
    const c = m.clips[i]; if (!c) return;
    carte.querySelector('.ap-pq')?.remove();
    const el = document.createElement('div'); el.className = 'ap-pq'; el.translate = false;
    el.innerHTML = `${courbe(c)}<div class="ap-tags">${raisons(c, m.jeu).map(t => `<span>${t}</span>`).join('')}</div><button type="button" class="sec ap-tt">${T('Voir comme sur TikTok')}</button>`;
    carte.querySelector('.nom')?.after(el);
    el.querySelector('.ap-tt').onclick = () => tiktok(carte.querySelector('video').getAttribute('src'));
  });
}

/* ---------- 4. comme sur TikTok ---------- */
const habillage = () => `<div class="ap-ui" aria-hidden="true"><div class="ap-haut"></div><div class="ap-col"><i></i><i></i><i></i><i></i></div><div class="ap-leg"><b>@tonpseudo</b><span>${T('ta légende et tes hashtags')}</span></div></div>`;
function tiktok(src) {
  let d = document.getElementById('ap-dlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'ap-dlg'; d.translate = false; document.body.append(d); d.onclose = () => { d.innerHTML = ''; }; }
  d.innerHTML = `<div class="ap-tel"><video src="${src}" autoplay loop playsinline></video>${habillage()}</div>
    <p>${T('Les zones hachurées sont cachées par les boutons et la légende. Vérifie que tes kills et tes sous-titres restent visibles.')}</p>
    <div class="ap-btns"><button type="button" class="sec" data-a="ui">${T('Masquer l\'habillage')}</button><button type="button" data-a="x">${T('Fermer')}</button></div>`;
  const v = d.querySelector('video');
  v.onclick = () => v.paused ? v.play() : v.pause(); v.title = T('Lire ou mettre en pause');
  d.querySelector('[data-a=x]').onclick = () => d.close();
  d.querySelector('[data-a=ui]').onclick = () => d.querySelector('.ap-ui').toggleAttribute('hidden');
  d.showModal(); v.play().catch(() => {});
}
// dans le Studio : le même habillage posé sur l'aperçu
const scadre = document.querySelector('.scadre');
if (scadre) {
  scadre.insertAdjacentHTML('beforeend', habillage().replace('class="ap-ui"', 'class="ap-ui" hidden'));
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sec ap-bascule'; b.translate = false; b.textContent = T('Voir comme sur TikTok'); b.setAttribute('aria-pressed', 'false');
  b.onclick = () => { const on = scadre.querySelector('.ap-ui').toggleAttribute('hidden') === false; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  scadre.after(b);
}

/* ---------- 2. kill feed pendant l'analyse ---------- */
let vus = new Set(), suivi = '';
const directAvant = window.enDirect;
window.enDirect = page => {
  directAvant?.(page);
  const j = (E.jobs || []).find(x => x.id === DIRECT), bloc = page.querySelector('.direct');
  if (!j || !bloc || j.etat !== 'en cours') return;
  if (suivi !== j.id) { suivi = j.id; vus = new Set(); }
  const d = j.direct || {}, groupes = [];
  for (const t of d.kills || []) { const g = groupes[groupes.length - 1]; g && t - g[g.length - 1] <= 20 ? g.push(t) : groupes.push([t]); }
  const jeu = E.jeux?.[j.jeu] || j.jeu, compte = {};
  for (const g of groupes) { const n = nom(g.length, jeu); compte[n] = (compte[n] || 0) + 1; }
  const lignes = groupes.slice(-6).map(g => `<li data-t="${g[0]}" class="${vus.has(g[0]) ? '' : 'neuf'}"><b>Rushvod</b><span>${nom(g.length, jeu)}</span><em>${h(g[0])}</em></li>`).join('');
  const resume = Object.entries(compte).map(([n, q]) => `<div><span>${n}</span><b>${q}</b></div>`).join('') + (d.passages ? `<div><span>${T('Passages retenus')}</span><b>${d.passages.length}</b></div>` : '');
  const el = `<div class="ap-feed" translate="no"><div class="ap-fil">${groupes.length ? `<ol>${lignes}</ol>` : `<p>${T('Les moments arrivent ici dès que la détection est finie.')}</p>`}</div>${resume ? `<div class="ap-score"><h3>${T('Trouvé jusqu\'ici')}</h3>${resume}</div>` : ''}</div>`;
  (bloc.querySelector('.vod') || bloc.firstElementChild)?.insertAdjacentHTML('afterend', el);
  setTimeout(() => groupes.forEach(g => vus.add(g[0])), 600);
};

/* ---------- branchement ---------- */
const voirAvant = window.voir;
window.voir = async (dos, ...r) => {
  await voirAvant(dos, ...r);
  if (!MAN || MAN._d !== dos) return;
  frise(dos, MAN); pourquoi(MAN);
};
const suivre = window.direct;
window.direct = id => { document.getElementById('ap-frise')?.remove(); suivre(id); };
})();

/* ---------- Projets : les jeux repliés dans un seul bouton, pour laisser la place aux projets ---------- */
(() => {
const grille = document.getElementById('jeuxchips');
if (!grille) return;
const en = () => document.documentElement.lang === 'en';
const b = document.createElement('button'); b.type = 'button'; b.id = 'ap-jeu'; b.translate = false; b.setAttribute('aria-controls', 'jeuxchips');
grille.before(b);
let choisi = '';
const poser = ouvert => {
  grille.classList.toggle('replie', !ouvert); b.setAttribute('aria-expanded', ouvert);
  const on = grille.querySelector('button.on:not([data-j=fun]):not([data-j=jeux])');
  const logo = on?.querySelector('svg,img,.rl')?.outerHTML || '', nom = on ? on.textContent.trim() : (en() ? 'Choose your game' : 'Choisis ton jeu');
  const html = `${logo}<span><small>${en() ? 'Game' : 'Jeu'}</small>${nom}</span><em>${ouvert ? (en() ? 'Close' : 'Fermer') : (en() ? 'Change' : 'Changer')}</em>`;
  if (b.innerHTML !== html) b.innerHTML = html;
};
b.onclick = () => poser(grille.classList.contains('replie'));
new MutationObserver(() => {
  const k = grille.querySelector('button.on:not([data-j=fun]):not([data-j=jeux])')?.dataset.j || '';
  const change = choisi && k !== choisi; choisi = k;
  poser(!grille.classList.contains('replie') && !change);  // un jeu choisi referme la liste
}).observe(grille, {childList: true, subtree: true, attributes: true, attributeFilter: ['class'], characterData: true});
choisi = grille.querySelector('button.on:not([data-j=fun]):not([data-j=jeux])')?.dataset.j || '';
poser(false);
})();
