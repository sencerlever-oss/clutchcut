/* Choisir les moments avant le montage, et ajouter un clip à la main. Une seule fenêtre, deux onglets. */
(() => {
const EN = {'Choisis tes moments': 'Choose your moments', 'Moments trouvés': 'Moments found', 'À la main': 'By hand', 'Fermer': 'Close', 'Début ici': 'Start here', 'Fin ici': 'End here', 'Début': 'Start', 'Fin': 'End',
  'Titre (facultatif)': 'Title (optional)', 'Ajouter ce passage': 'Add this part', 'Écouter le passage': 'Preview this part', 'Ajouter un clip': 'Add a clip', 'Choisir les moments': 'Choose the moments', 'Tout cocher': 'Select all', 'Tout décocher': 'Select none',
  'Déjà monté': 'Already made', 'Retirer': 'Remove', 'Ajouté à la main': 'Added by hand', 'Monter': 'Make', 'clip': 'clip', 'clips': 'clips', 'Coche ceux que tu veux garder. Clique sur l\'image pour écouter.': 'Tick the ones you want to keep. Click the picture to preview.',
  'Avance dans ta VOD, pose le début et la fin, et ajoute.': 'Move through your VOD, set the start and the end, then add.', 'On n\'a rien repéré de sûr. Prends ton moment à la main.': 'We found nothing certain. Pick your moment by hand.',
  'La fin doit venir après le début.': 'The end must come after the start.', 'Un clip dure entre 2 secondes et 3 minutes.': 'A clip lasts between 2 seconds and 3 minutes.', 'Ce passage ne se lit pas.': 'This part cannot be played.', 'Je prépare l\'aperçu…': 'Preparing the preview…',
  'C\'est parti, tes clips arrivent dans ce projet.': 'On it, your clips will appear in this project.', 'La VOD de ce projet n\'est plus sur le PC.': 'This project\'s VOD is no longer on the PC.', 'Position dans la VOD': 'Position in the VOD', 'Tes moments t\'attendent': 'Your moments are waiting', 'Rien n\'est encore monté : coche ce que tu veux garder.': 'Nothing is made yet: tick what you want to keep.', 'Passage ajouté': 'Part added'};
const lg = () => { try { return document.documentElement.lang === 'en'; } catch (e) { return false; } };
const T = t => (lg() && EN[t]) || t;
const temps = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const lisTemps = t => { t = String(t).trim(); return /^\d+(:\d{1,2}){0,2}([.,]\d+)?$/.test(t) ? t.replace(',', '.').split(':').reduce((n, p) => n * 60 + +p, 0) : NaN; };
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', COCHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

document.body.insertAdjacentHTML('beforeend', `<dialog id="mo" aria-labelledby="mo-t" translate="no"><header><div><h2 id="mo-t"></h2><p id="mo-p"></p></div><button type="button" class="sec" id="mo-x"></button></header>
<div class="mo-onglets" role="tablist"><button type="button" role="tab" class="sec" data-v="liste"></button><button type="button" role="tab" class="sec" data-v="main"></button></div>
<div class="mo-corps"><section id="mo-liste"></section><section id="mo-main" hidden>
<div class="mo-ecran"><img id="mo-img" alt=""><video id="mo-vid" controls playsinline hidden></video><span id="mo-att" role="status" hidden></span></div>
<div class="mo-rail"><input type="range" id="mo-pos" min="0" step="0.5" value="0"><i id="mo-zone"></i></div>
<div class="mo-pas"><button type="button" class="sec" data-s="-60">−1 min</button><button type="button" class="sec" data-s="-10">−10 s</button><button type="button" class="sec" data-s="-1">−1 s</button><output id="mo-ici">0:00</output><button type="button" class="sec" data-s="1">+1 s</button><button type="button" class="sec" data-s="10">+10 s</button><button type="button" class="sec" data-s="60">+1 min</button></div>
<div class="mo-bornes"><label><span></span><input type="text" id="mo-de" inputmode="numeric" placeholder="1:20:00"><button type="button" class="sec" id="mo-dei"></button></label><label><span></span><input type="text" id="mo-a" inputmode="numeric" placeholder="1:20:30"><button type="button" class="sec" id="mo-ai"></button></label><label class="mo-tit"><span></span><input type="text" id="mo-titre" maxlength="60"></label></div>
<div class="mo-bas2"><button type="button" class="sec" id="mo-ecoute"></button><button type="button" id="mo-ajout"></button></div></section></div>
<footer><button type="button" class="cc-lien" id="mo-tout"></button><button type="button" id="mo-ok"></button></footer></dialog>`);
const d = document.getElementById('mo'), q = s => d.querySelector(s);
let dossier = '', duree = 0, items = [], manuels = [], pris = new Set(), vue = 'liste', minuterie = 0, demande = 0;
const img = (t, l) => `/api/image/${encodeURIComponent(dossier)}?t=${Math.max(0, t).toFixed(1)}&l=${l}`;
const film = (a, b) => `/api/apercu/${encodeURIComponent(dossier)}?de=${a.toFixed(1)}&a=${b.toFixed(1)}`;
const total = () => pris.size + manuels.length;

function carte(x, main) {
  const on = main || pris.has(x.id), s = Math.round(x.fin - x.debut);
  return `<article class="mo-c ${on && !x.fait ? 'on' : ''} ${x.fait ? 'fait' : ''}" data-id="${x.id}"><button type="button" class="mo-v" aria-label="${esc(T('Écouter le passage'))} ${temps(x.debut)}"><img loading="lazy" alt="" src="${img((x.debut + x.fin) / 2, 420)}"><span class="mo-play">${PLAY}</span><span class="mo-s">${s} s</span></button>
<div class="mo-l"><span><b>${esc(x.titre || T('Ajouté à la main'))}</b><small>${temps(x.debut)}${x.morceaux > 1 ? ` · ${x.morceaux} ${T('clips')}` : ''}</small></span>${x.fait ? `<em>${T('Déjà monté')}</em>` : main ? `<button type="button" class="cc-lien mo-r">${T('Retirer')}</button>` : `<button type="button" class="mo-k" role="checkbox" aria-checked="${on}" aria-label="${esc(x.titre)} ${temps(x.debut)}">${COCHE}</button>`}</div></article>`;
}
function dessine() {
  q('#mo-liste').innerHTML = [...items.map(x => carte(x)), ...manuels.map(x => carte(x, true))].join('') || `<p class="mo-vide">${T('On n\'a rien repéré de sûr. Prends ton moment à la main.')}</p>`;
  compte();
}
function compte() {
  const n = total(), libres = items.filter(x => !x.fait);
  q('#mo-ok').textContent = `${T('Monter')} ${n || ''} ${T(n > 1 ? 'clips' : 'clip')}`.replace(/\s+/g, ' '); q('#mo-ok').disabled = !n;
  q('#mo-tout').hidden = vue !== 'liste' || libres.length < 2; q('#mo-tout').textContent = T(libres.every(x => pris.has(x.id)) ? 'Tout décocher' : 'Tout cocher');
}
function onglet(v) {
  vue = v; arrete();
  q('#mo-liste').hidden = v !== 'liste'; q('#mo-main').hidden = v !== 'main';
  d.querySelectorAll('.mo-onglets button').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  q('#mo-p').textContent = T(v === 'liste' ? 'Coche ceux que tu veux garder. Clique sur l\'image pour écouter.' : 'Avance dans ta VOD, pose le début et la fin, et ajoute.');
  if (v === 'main') va(+q('#mo-pos').value);
  compte();
}
function arrete() { d.querySelectorAll('#mo-liste video').forEach(v => { const b = v.closest('.mo-v'); v.remove(); b.classList.remove('lit'); }); const v = q('#mo-vid'); v.pause(); v.hidden = true; v.removeAttribute('src'); q('#mo-img').hidden = false; q('#mo-att').hidden = true; demande++; }

// ---------- à la main ----------
function va(t) {
  t = Math.min(duree, Math.max(0, t)); q('#mo-pos').value = t; q('#mo-ici').textContent = temps(t);
  if (!q('#mo-vid').hidden || !q('#mo-att').hidden) arrete();
  clearTimeout(minuterie); minuterie = setTimeout(() => { q('#mo-img').src = img(t, 960); }, 160);  // une image quand le curseur se pose
}
const bornes = () => [lisTemps(q('#mo-de').value), lisTemps(q('#mo-a').value)];
function zone() { const [a, b] = bornes(), z = q('#mo-zone'); z.hidden = !(b > a); if (b > a && duree) { z.style.left = Math.min(100, a / duree * 100) + '%'; z.style.width = Math.max(.4, Math.min(100, (b - a) / duree * 100)) + '%'; } }
function passage() {
  const [a, b] = bornes();
  if (!(b > a)) { toast(T('La fin doit venir après le début.'), 1); return null; }
  if (b - a < 2 || b - a > 180 || b > duree + 1) { toast(T('Un clip dure entre 2 secondes et 3 minutes.'), 1); return null; }
  return [a, Math.min(b, duree)];
}
q('#mo-pos').oninput = e => va(+e.target.value);
d.querySelectorAll('.mo-pas [data-s]').forEach(b => { b.onclick = () => va(+q('#mo-pos').value + +b.dataset.s); });
q('#mo-dei').onclick = () => { const t = +q('#mo-pos').value; q('#mo-de').value = temps(t); if (!(lisTemps(q('#mo-a').value) > t)) q('#mo-a').value = temps(Math.min(duree, t + 30)); zone(); };
q('#mo-ai').onclick = () => { q('#mo-a').value = temps(+q('#mo-pos').value); zone(); };
q('#mo-de').onchange = q('#mo-a').onchange = zone;
q('#mo-ecoute').onclick = async () => {
  const p = passage(); if (!p) return;
  arrete(); const n = demande, v = q('#mo-vid'); q('#mo-att').textContent = T('Je prépare l\'aperçu…'); q('#mo-att').hidden = false;
  v.onloadeddata = () => { if (n !== demande) return; q('#mo-att').hidden = true; q('#mo-img').hidden = true; v.hidden = false; v.play().catch(() => {}); };
  v.onerror = () => { if (n !== demande || !v.getAttribute('src')) return; arrete(); toast(T('Ce passage ne se lit pas.'), 1); };
  v.src = film(...p); v.load();
};
q('#mo-ajout').onclick = () => {
  const p = passage(); if (!p) return;
  manuels.push({id: 'm' + Date.now(), debut: p[0], fin: p[1], titre: q('#mo-titre').value.trim()});
  q('#mo-de').value = q('#mo-a').value = q('#mo-titre').value = ''; zone(); dessine(); toast(T('Passage ajouté')); onglet('liste');
  q('#mo-liste').lastElementChild?.scrollIntoView({block: 'nearest'});
};

// ---------- la liste ----------
q('#mo-liste').onclick = e => {
  const c = e.target.closest('.mo-c'); if (!c) return;
  const x = [...items, ...manuels].find(y => y.id === c.dataset.id);
  if (e.target.closest('.mo-r')) { manuels = manuels.filter(y => y !== x); return dessine(); }
  if (e.target.closest('.mo-v')) {
    const b = c.querySelector('.mo-v'), v0 = b.querySelector('video');
    if (v0) { v0.paused ? v0.play() : v0.pause(); return; }
    arrete(); b.classList.add('lit');
    const v = document.createElement('video'); v.playsInline = true; v.loop = true;
    v.onplaying = () => b.classList.add('joue'); v.onerror = () => { v.remove(); b.classList.remove('lit'); toast(T('Ce passage ne se lit pas.'), 1); };
    b.classList.remove('joue'); b.prepend(v); v.src = film(x.debut, Math.min(x.fin, x.debut + 180)); v.play().catch(() => {});
    return;
  }
  if (x.fait || x.id[0] === 'm') return;
  pris.has(x.id) ? pris.delete(x.id) : pris.add(x.id);
  const on = pris.has(x.id); c.classList.toggle('on', on); c.querySelector('.mo-k').setAttribute('aria-checked', on); compte();
};
q('#mo-tout').onclick = () => { const l = items.filter(x => !x.fait); if (l.every(x => pris.has(x.id))) pris.clear(); else l.forEach(x => pris.add(x.id)); dessine(); };
d.querySelectorAll('.mo-onglets button').forEach(b => { b.onclick = () => onglet(b.dataset.v); });
q('#mo-x').onclick = () => d.close();
d.onclose = () => { arrete(); q('#mo-liste').innerHTML = ''; };
q('#mo-ok').onclick = async () => {
  const b = q('#mo-ok'); b.disabled = true;
  try {
    const j = await api('/api/choisir', {method: 'POST', body: JSON.stringify({dossier, choix: [...pris], manuels: manuels.map(({debut, fin, titre}) => ({debut, fin, titre}))})});
    manuels = []; pris.clear(); d.close(); toast(T('C\'est parti, tes clips arrivent dans ce projet.'));
    E = await api('/api/etat'); window.direct(j.id);
  } catch (e) { toast(e.message, 1); compte(); }
};

window.moments = async (dos, v) => {
  let i; try { i = await api(`/api/image/${encodeURIComponent(dos)}/info`); } catch (e) { return toast(T('La VOD de ce projet n\'est plus sur le PC.'), 1); }
  await document.activeViewTransition?.finished.catch(() => {});  // sinon la page qui glisse passe par-dessus la fenêtre
  if (d.open || !MAN || MAN._d !== dos) return;
  if (dossier !== dos) manuels = [];
  dossier = dos; duree = i.duree; items = MAN.a_choisir || []; pris = new Set(MAN.attend_choix ? items.filter(x => x.garde && !x.fait).map(x => x.id) : []);
  q('#mo-t').textContent = T('Choisis tes moments'); q('#mo-x').textContent = T('Fermer'); q('[data-v=liste]').textContent = T('Moments trouvés') + (items.length ? ` (${items.length})` : ''); q('[data-v=main]').textContent = T('À la main');
  const [l1, l2, l3] = d.querySelectorAll('.mo-bornes label>span'); l1.textContent = T('Début'); l2.textContent = T('Fin'); l3.textContent = T('Titre (facultatif)');
  q('#mo-dei').textContent = T('Début ici'); q('#mo-ai').textContent = T('Fin ici'); q('#mo-ecoute').textContent = T('Écouter le passage'); q('#mo-ajout').textContent = T('Ajouter ce passage');
  const p = q('#mo-pos'); p.max = duree; p.value = 0; p.setAttribute('aria-label', T('Position dans la VOD')); q('#mo-de').value = q('#mo-a').value = q('#mo-titre').value = ''; zone();
  d.showModal(); dessine(); onglet(v || (items.length ? 'liste' : 'main'));
};

// ---------- dans la page d'un projet ----------
const voirAvant = window.voir, vus = new Set();
window.voir = async dos => {
  await voirAvant(dos);
  if (!MAN || MAN._d !== dos) return;
  let b = document.getElementById('mo-ouvre');
  if (!b) { b = document.createElement('button'); b.id = 'mo-ouvre'; b.type = 'button'; b.className = 'sec'; b.translate = false; document.querySelector('.mhead').append(b); }
  const reste = (MAN.a_choisir || []).some(x => !x.fait);
  b.hidden = !MAN.clips.length && !MAN.a_choisir; b.textContent = T('Ajouter un clip'); b.onclick = () => moments(dos, reste ? 'liste' : 'main');
  if (MAN.attend_choix) {
    if (!MAN.clips.length) {
      document.getElementById('vclips').innerHTML = `<div class="vide" translate="no"><b>${T('Tes moments t\'attendent')}</b><p class="doux">${T('Rien n\'est encore monté : coche ce que tu veux garder.')}</p><button type="button" id="mo-go">${T('Choisir les moments')}</button></div>`;
      document.getElementById('mo-go').onclick = () => moments(dos, 'liste');
    }
    if (!vus.has(dos)) { vus.add(dos); moments(dos, 'liste'); }
  }
};
const directAvant = window.direct;
window.direct = id => { const b = document.getElementById('mo-ouvre'); if (b) b.hidden = true; directAvant(id); };
})();
