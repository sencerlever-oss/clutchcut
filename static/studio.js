// Studio de montage : le clip ENTIER sur une timeline (une compilation = ses morceaux bout à bout).
// Morceaux déplaçables / supprimables, effets préfaits glissés sur la timeline, aperçu qui enchaîne les morceaux.
// Les temps des effets restent en temps « brut » de leur morceau (avant coupes) : vVid / vRaw convertissent.
(() => {
const $ = s => document.querySelector(s);
const STYLES = [['pop', 'Pop'], ['rebond', 'Rebond'], ['glisse', 'Glissé'], ['tremble', 'Tremble'], ['neon', 'Néon'], ['glitch', 'Glitch'], ['machine', 'Machine à écrire'], ['sticker', 'Sticker']];
const ZONES = {cam: ['Cam', '📷', 'cam_affichee'], rang: ['Rang', '🏅', 'faceit'], kill: ['Kill feed', '☠️', 'killfeed_captures']};
const PISTES = [['video', 'Vidéo', '🎞️'], ['cam', 'Cam', '📷'], ['rang', 'Rang', '🏅'], ['kill', 'Kill feed', '☠️'], ['sous', 'Sous-titres', '💬'], ['visuel', 'Effets', '✨'], ['zoom', 'Zooms', '🔍'], ['son', 'Sons', '♪'], ['texte', 'Textes', 'T'], ['meme', 'Mèmes', '🎬']];
const ZOOMS = [['cam', 'Zoom cam', 'Grossit la webcam'], ['jeu', 'Zoom jeu', 'Grossit le jeu seul'], ['secousse', 'Secousse', 'Le jeu tremble']];
const ICO = {joueur: '👤', bonus: '✨', texte: 'T', son: '♪', meme: '🎬', visuel: '✨', zoom: '🔍'};
// réglages de l'onglet « Placer » (positions en fraction de l'image 1080 x 1920, null = place d'origine)
const PLACE = ['faceit_x', 'faceit_y', 'largeur_faceit', 'kill_x', 'kill_y', 'largeur_max_kill', 'hauteur_ligne_kill', 'position_sous_titres', 'taille_sous_titres', 'police_sous_titres', 'couleur_mot', 'hauteur_cam', 'hauteur_cam_large', 'cam_affichee', 'facecam_zone', 'rang_zone', 'killfeed_zone', 'faceit', 'killfeed_captures'];
const libVisuel = n => ((CAT.visuels || []).find(v => v.nom === n) || {}).libelle || n;
const jouerSon = n => { const a = new Audio('/api/son/' + encodeURIComponent(n)); a.volume = 0.8; a.play().catch(() => {}); };
window.studioSon = jouerSon;
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const LOOK = [['sous_titres', 'Sous-titres', 'b'], ['taille_sous_titres', 'Taille des sous-titres', 'r', 50, 140, 1], ['anim_sous_titres', 'Rebond des mots', 'b'],
  ['faceit', 'Rang (FACEIT, LoL…)', 'b'], ['killfeed_captures', 'Kill feed', 'b'], ['compteur_discret', 'Petit compteur de kills', 'b'],
  ['pop_intro', 'Pop au début', 'b'], ['chat_reel', 'Message du chat lu', 'b'], ['tag_twitch', 'Logo Twitch + pseudo', 'b'],
  ['coupes_dynamiques', 'Couper les temps morts', 'b'], ['volume_bruitage', 'Volume des sons', 'r', 0, 1.2, 0.05]];
const DUR = {};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const mmss = t => { t = Math.max(0, t || 0); return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + Math.floor(t * 10 % 10); };
const largeurNoms = () => $('#stl .pnom')?.offsetWidth || (innerWidth <= 760 ? 92 : 136);  // largeur des noms de pistes, plus étroite sur téléphone
let S = null;

const vVid = (p, t) => { const cp = p.c.coupe_rendu; if (!cp) return t; let a = 0; for (const [x, y] of cp) { if (t < x) return a; if (t <= y) return a + t - x; a += y - x; } return a; };
const vRaw = (p, v) => { const cp = p.c.coupe_rendu; if (!cp) return v; let a = 0; for (const [x, y] of cp) { if (v <= a + y - x) return x + v - a; a += y - x; } return cp.length ? cp[cp.length - 1][1] : v; };
const V = () => $('#svid');
const parts = () => S.ordre.map(k => S.P[k]);
const off = pos => { let a = 0; for (let j = 0; j < pos; j++) a += S.P[S.ordre[j]].dur; return a; };
const total = () => off(S.ordre.length);
const posDe = p => S.ordre.indexOf(S.P.indexOf(p));
const gl = (p, raw) => off(posDe(p)) + vVid(p, raw);           // temps global d'un instant brut du morceau p
function lieu(T) { let a = 0; for (let j = 0; j < S.ordre.length; j++) { const p = S.P[S.ordre[j]]; if (T < a + p.dur || j === S.ordre.length - 1) return {pos: j, p, t: Math.max(0, Math.min(p.dur, T - a))}; a += p.dur; } return null; }
const maintenant = () => S ? off(S.cur) + (V().currentTime || 0) : 0;
const dureeFx = e => e.type === 'bonus' ? (e.d || fxB(e.quoi).d || 1.5) : e.type === 'texte' ? (e.d || 1.8) : e.type === 'son' ? (DUR[e.quoi] || 1) : e.type === 'zoom' ? (e.d || 1.2) : e.type === 'visuel' ? dureeVisuel(e.quoi) : 2;
const dureeVisuel = n => ((CAT.visuels || []).find(v => v.nom === n) || {}).duree || 1.3;
const fxB = n => (CAT.bonus || []).find(b => b.nom === n) || {};
const css = f => `'${String(f || 'Poppins Black').replace(/['"<>\\]/g, '')}'`;
function chargerPolices() { for (const p of CAT.polices || []) if (p.fichier && !document.fonts.check(`20px ${css(p.nom)}`) || p.fichier) new FontFace(p.nom, `url(/api/police/${encodeURIComponent(p.fichier)})`).load().then(f => document.fonts.add(f)).catch(() => {}); }
const nomFx = e => e.type === 'bonus' ? fxB(e.quoi).libelle || e.quoi : e.type === 'visuel' ? libVisuel(e.quoi) : e.type === 'zoom' ? (ZOOMS.find(z => z[0] === e.quoi) || [0, e.quoi])[1] : e.quoi;
const nouveau = (p, e) => !p.cuits.has(JSON.stringify(e));  // déjà dans la vidéo rendue : pas rejoué dans l'aperçu
const src = f => '/clips/' + S.d + '/' + f.split('/').map(encodeURIComponent).join('/');
function duree_son(n) { if (DUR[n] !== undefined) return; DUR[n] = 1; const a = new Audio('/api/son/' + encodeURIComponent(n)); a.preload = 'metadata'; a.onloadedmetadata = () => { DUR[n] = a.duration || 1; }; }
function memo() { S.pile.push(JSON.stringify({ordre: S.ordre, fx: S.P.map(p => p.effets), tx: S.P.map(p => p.ptexte)})); if (S.pile.length > 80) S.pile.shift(); }
const touche = p => { p.touche = true; };

// ---------- ouverture ----------
// appelé avant la transition (da.js) : le catalogue ne se charge qu'une fois
let catEnCours = null;
const catalogue = () => catEnCours ||= api('/api/effets').then(c => { CAT = c; chargerPolices(); }).finally(() => { catEnCours = null; });
window.preparerStudio = async () => {
  if (CAT) return true;
  const attend = setTimeout(() => window.toast('Ouverture du Studio…'), 400);
  try { await catalogue(); return true; } catch (e) { window.toast(e.message, 1); return false; } finally { clearTimeout(attend); }
};
// le premier catalogue demande 2 à 3 s au PC : on le lance dès qu'un projet s'ouvre, sans rien afficher
document.addEventListener('projet', () => { if (!CAT) setTimeout(() => CAT || catalogue().catch(() => {}), 600); });
window.editer = async (d, f, pSel) => {
  if (!CAT && !await preparerStudio()) return;
  if ((MAN.clips.find(x => x.fichier === f) || {}).type === 'edit') return toast('L\'edit 16:9 ne se retouche pas dans le studio : télécharge-le.', 1);
  const entree = JSON.parse(JSON.stringify(MAN.clips.find(x => x.fichier === f)));
  const brut = entree.parts ? entree.parts.map((c, i) => ({i, c})) : [{i: null, c: entree}];
  S = {d, f, entree, P: [], ordre: brut.map((_, k) => k), cur: 0, sel: null, lib: 'effets', onglet: 'look', pile: [], zoom: 0, st: {...E.config, ...(entree.reglages_style || {})}};
  S.P = brut.map(({i, c}) => {
    const phrases = []; let ph = [];
    for (const m of c.mots || []) { if (ph.length && m.debut - ph[ph.length - 1].fin > 0.6) { phrases.push(ph); ph = []; } ph.push(m); }
    if (ph.length) phrases.push(ph);
    return {i, c, fichier: entree.parts ? c.fichier : entree.fichier, dur: Math.max(1, c.fin - c.debut), effets: (c.effets || []).map(e => ({...e})), cuits: new Set((c.effets || []).map(e => JSON.stringify(e))),
            phrases, ptexte: phrases.map(x => x.map(m => m.mot).join(' ')), masques: new Set(c.kf_masques || []),
            st: {...E.config, ...(c.reglages_style || {})}, dt: 0, ft: 0, retrans: false, ia: false, touche: false, vign: null};
  });
  Object.assign(DUR, CAT.durees || {});
  $('#studio').classList.remove('cache'); document.body.style.overflow = 'hidden';
  $('#stitre').textContent = (entree.titre_rendu || entree.titre_haut || entree.titre || f).replace(/\*/g, '');
  $('#setat').textContent = '';
  // vraie durée de chaque morceau (fichier rendu)
  await Promise.all(S.P.map(p => new Promise(r => { if (p.c.duree) { p.dur = p.c.duree; return r(); } const v = document.createElement('video'); v.preload = 'metadata'; v.src = src(p.fichier); v.onloadedmetadata = () => { p.dur = v.duration || p.dur; r(); }; v.onerror = r; setTimeout(r, 4000); })));
  if (pSel !== undefined && pSel !== null && entree.parts) S.sel = {k: 'part', p: S.P[pSel]};
  charger(0, 0, false);
  biblio(); inspecteur(); tl(); boucle();
  S.P.forEach(vignettes);
};
window.fermerStudio = () => { V().pause(); $('#studio').classList.add('cache'); document.body.style.overflow = ''; S = null; };
function charger(pos, t, jouer) {
  const v = V(), p = S.P[S.ordre[pos]]; if (!p) return;
  const u = src(p.fichier);
  S.cur = pos;
  if (!v.src.endsWith(u) && !v.src.includes(u + '?')) {
    v.src = u; v.onloadedmetadata = () => { v.currentTime = t; if (jouer) v.play().catch(() => {}); tete(); };
  } else { v.currentTime = t; if (jouer) v.play().catch(() => {}); }
  v.onended = () => { if (S && S.cur + 1 < S.ordre.length) charger(S.cur + 1, 0, true); };
  v.onseeked = () => tete();
}
function aller(T, jouer) { if (!S.ordre.length) return; const l = lieu(Math.max(0, Math.min(total() - 0.05, T))); charger(l.pos, l.t, jouer ?? !V().paused); }

// ---------- bibliothèque ----------
function biblio() {
  const ong = [['effets', 'Effets'], ['zooms', 'Zooms'], ['sons', 'Sons'], ['textes', 'Textes'], ['anim', 'Animations'], ['memes', 'Mèmes'], ['joueurs', 'Joueurs / Équipes / Maps']];
  $('#slibong').innerHTML = ong.map(([k, l]) => `<button type=button class="${k === S.lib ? 'on' : ''}" onclick="studioLib('${k}')">${l}</button>`).join('');
  let h = '';
  if (S.lib === 'effets') h = `<label>Animations et effets</label><div class=sgrille>${(CAT.bonus || []).map(b => `<div class="sfx bon" draggable=true title="${esc(b.desc)}" data-fx='${esc(JSON.stringify({type: 'bonus', quoi: b.nom, d: b.d, ...(b.texte !== null ? {texte: b.texte} : {})}))}'><img loading=lazy decoding=async src="static/img/fx/${b.nom}.jpg" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'${b.icone}'}))"><span>${esc(b.libelle)}</span></div>`).join('')}</div>` + [...new Set((CAT.visuels || []).map(v => v.famille))].map(fam => `<label>${esc(fam)}</label><div class=sgrille>${CAT.visuels.filter(v => v.famille === fam).map(v => `<div class="sfx vis" draggable=true data-fx='${esc(JSON.stringify({type: 'visuel', quoi: v.nom, x: 0.5, y: 0.5, taille: 1}))}'><img loading=lazy decoding=async src="/api/visuel/${v.nom}" alt=""><span>${esc(v.libelle)}</span><button type=button class=lire title="Écouter son son" onclick="event.stopPropagation();studioSon('${v.son}')">▶</button></div>`).join('')}</div>`).join('') + '<p class=astuce>Clique (ou glisse sur la timeline) : l\'effet couvre tout l\'écran et arrive avec son son. ▶ pour l\'écouter.</p>';
  if (S.lib === 'zooms') h = `<div class=sliste>${ZOOMS.map(([k, n, d]) => `<div class="sfx son" draggable=true data-fx='${esc(JSON.stringify({type: 'zoom', quoi: k, d: 1.2}))}'><span>🔍 ${n}</span><i>${d}</i></div>`).join('')}</div>`;
  if (S.lib === 'anim') h = `<div class=sgrille>${STYLES.map(([k, n]) => `<div class="sfx anim" draggable=true data-fx='${esc(JSON.stringify({type: 'texte', quoi: S.texte || 'Ton texte', d: 1.8, style: k}))}'><div class="demo a-${k}"><span>${k === 'machine' ? '' : 'Texte'}</span></div><b>${n}</b></div>`).join('')}</div><p class=astuce>Glisse une animation sur la timeline, puis change le texte à droite.</p>`;
  if (S.lib === 'textes') h = `<label>Ton texte</label><input id=stxt value="${esc(S.texte || '')}" placeholder="Ton texte" oninput="studioTexte(this.value)"><label>${(CAT.polices || []).length} polices : clique pour l'ajouter</label><div class=spolices>${(CAT.polices || []).map(p => `<div class="sfx police" draggable=true data-police="${esc(p.nom)}" data-fx='${esc(JSON.stringify({type: 'texte', quoi: S.texte || 'Ton texte', police: p.nom, d: 1.8}))}'><b style="font-family:${css(p.nom)}">${esc(S.texte || 'Ton texte')}</b><small>${esc(p.nom)}</small></div>`).join('')}</div>`;
  const carteSon = n => `<div class="sfx son" draggable=true data-fx='${esc(JSON.stringify({type: 'son', quoi: n}))}'><button type=button class=lire title="Écouter" onclick="event.stopPropagation();new Audio('/api/son/'+encodeURIComponent('${esc(n)}')).play()">▶</button><span>${esc(n.replace(/-/g, ' '))}</span><i>${(DUR[n] || 1).toFixed(1)} s</i></div>`;
  if (S.lib === 'sons') h = `<label class=sajout>+ Ajouter mes sons (mp3, wav)<input type=file accept="audio/*" multiple hidden onchange="studioSons(this.files)"></label><p class=astuce>Tu peux aussi glisser tes fichiers ici. Plus de 10 s = musique de fond.</p>${[['Musiques d\'edit', CAT.musiques_edit || []], ['Mes sons', (CAT.sons || []).filter(n => (CAT.mes_sons || []).includes(n))], ['Sons de l\'app', (CAT.sons || []).filter(n => !(CAT.mes_sons || []).includes(n))]].filter(g => g[1].length).map(([titre, l]) => `<label>${titre} (${l.length})</label><div class=sliste>${l.map(carteSon).join('')}</div>`).join('')}`;
  if (S.lib === 'memes') h = (CAT.memes || []).length ? `<div class=sgrille>${CAT.memes.map(n => `<div class="sfx meme" draggable=true data-fx='${esc(JSON.stringify({type: 'meme', quoi: n}))}'><video src="/api/meme/${encodeURIComponent(n)}#t=0.3" muted preload=metadata></video><span>${esc(n)}</span></div>`).join('')}</div>`
    : '<div class=svide><b>Pas encore de mème</b><span>Mets des vidéos mèmes dans le dossier « memes » de Rushvod, elles apparaîtront ici.</span></div>';
  if (S.lib === 'joueurs') h = galerieHtml();
  $('#slib').innerHTML = h;
  $('#slib').ondragover = S.lib === 'sons' ? ev => { if (ev.dataTransfer.types.includes('Files')) ev.preventDefault(); } : null;
  $('#slib').ondrop = S.lib === 'sons' ? ev => { if (ev.dataTransfer.files.length) { ev.preventDefault(); studioSons(ev.dataTransfer.files); } } : null;
  document.querySelectorAll('#slib .sfx').forEach(el => {
    el.ondragstart = ev => { ev.dataTransfer.setData('text/plain', el.dataset.fx); ev.dataTransfer.effectAllowed = 'copy'; document.body.classList.add('glisse'); };
    el.ondragend = () => document.body.classList.remove('glisse');
    el.onclick = () => el.classList.contains('jou') && S.jj !== jeuDuClip() ? toast('Ce joueur vient d\'un autre jeu que le clip') : ajouter(JSON.parse(el.dataset.fx), maintenant());
  });
  if (S.lib === 'joueurs' && S.jq) studioCherche(S.jq);
}
// joueurs pro, équipes et maps : un clic ou un glisser pose la carte en haut à droite du clip
const JEUX_J = [['cs2', 'CS2'], ['valorant', 'Valorant'], ['lol', 'LoL'], ['rocketleague', 'Rocket League']];
function galerieHtml() {
  if (!S.joueurs) { fetch('/api/joueurs').then(r => r.json()).then(j => { S.joueurs = j; if (S.lib === 'joueurs') biblio(); }).catch(() => {}); return '<p class=astuce>Chargement…</p>'; }
  S.jj ||= jeuDuClip();
  return `<div class=chips>${JEUX_J.map(([k, n]) => `<button type=button class="${k === S.jj ? 'on' : ''}" onclick="studioJeuJ('${k}')">${n}</button>`).join('')}</div>
    <input id=sjq type=search placeholder="Chercher un nom" value="${esc(S.jq || '')}" oninput="studioCherche(this.value)">
    <p class=astuce>La carte se pose seule quand le streamer dit le nom. Ici, tu peux aussi l'ajouter à la main${S.jj === jeuDuClip() ? '' : ' (ce clip est d\'un autre jeu)'}.</p>` +
    [['joueur', 'Joueurs'], ['equipe', 'Équipes'], ['map', 'Maps']].map(([c, titre]) => {
      const l = (S.joueurs[S.jj] || []).filter(x => x.cat === c).sort((a, b) => a.nom.localeCompare(b.nom));
      return l.length ? `<div class=sjbloc><label>${titre} (${l.length})</label><div class="sgrille sj">${l.map(x => `<div class="sfx jou ${c}" draggable=${S.jj === jeuDuClip()} data-nom="${esc(x.nom.toLowerCase())}" data-fx='${esc(JSON.stringify({type: 'joueur', quoi: x.nom}))}'><img loading=lazy src="/api/joueur/${S.jj}/${encodeURIComponent(x.nom)}" alt="${esc(x.nom)}" title="${esc(x.nom)}">${c === 'equipe' ? '' : `<span>${esc(x.nom)}</span>`}</div>`).join('')}</div></div>` : '';
    }).join('');
}
function jeuDuClip() { const n = (MAN?.jeu || '').toLowerCase(); return n.includes('valorant') ? 'valorant' : n.includes('legends') ? 'lol' : n.includes('rocket') ? 'rocketleague' : 'cs2'; }
window.studioJeuJ = k => { S.jj = k; biblio(); };
window.studioCherche = v => {
  S.jq = v; const q = v.trim().toLowerCase();
  document.querySelectorAll('#slib .jou').forEach(el => el.hidden = !el.dataset.nom.includes(q));
  document.querySelectorAll('#slib .sjbloc').forEach(b => b.hidden = !b.querySelector('.jou:not([hidden])'));
};
window.studioLib = k => { S.lib = k; biblio(); };
window.studioTexte = v => { S.texte = v; document.querySelectorAll('#slib .police').forEach(el => { el.querySelector('b').textContent = v || 'Ton texte'; el.dataset.fx = JSON.stringify({type: 'texte', quoi: v || 'Ton texte', police: el.dataset.police, d: 1.8}); }); };
window.studioSons = async fichiers => {
  let n = 0;
  for (const f of fichiers) {
    const fd = new FormData(); fd.append('fichier', f);
    const r = await fetch('/api/sons', {method: 'POST', body: fd});
    if (r.ok) { const {nom} = await r.json(); delete DUR[nom]; if (!CAT.sons.includes(nom)) CAT.sons.push(nom); if (!(CAT.mes_sons ||= []).includes(nom)) CAT.mes_sons.push(nom); duree_son(nom); n++; } else toast((await r.json()).detail || 'Son refusé');
  }
  CAT.sons.sort(); if (n) toast(n + (n > 1 ? ' sons ajoutés' : ' son ajouté')); biblio();
};
// musique sur la piste Sons : ses temps forts deviennent des repères où les effets s'aimantent
const RYTHME = {};
function battements(nom) {
  if (RYTHME[nom]) return RYTHME[nom];
  RYTHME[nom] = [];
  fetch('/api/son/' + encodeURIComponent(nom)).then(r => r.arrayBuffer()).then(b => new AudioContext().decodeAudioData(b)).then(a => {
    if (a.duration <= 10) return;
    const d = a.getChannelData(0), pas = Math.round(a.sampleRate / 50), e = [];
    for (let i = 0; i + pas <= d.length; i += pas) { let s = 0; for (let j = i; j < i + pas; j += 4) s += d[j] * d[j]; e.push(s); }
    for (let i = 1; i < e.length; i++) { const v = e.slice(Math.max(0, i - 50), i), m = v.reduce((x, y) => x + y, 0) / v.length; const t = i / 50, t0 = RYTHME[nom].at(-1) ?? -1; if (e[i] > m * 1.5 && e[i] > e[i - 1] && t - t0 > 0.3) RYTHME[nom].push(t); }
    tl();
  }).catch(() => {});
  return RYTHME[nom];
}
const reperes = () => parts().flatMap(p => p.effets.filter(e => e.type === 'son').flatMap(e => battements(e.quoi).map(t => gl(p, e.t) + t).filter(t => t < total())));
function ajouter(fx, T) {
  if (!S.ordre.length) return;
  memo(); const l = lieu(Math.max(0, Math.min(total() - 0.2, T)));
  const e = {...fx, t: Math.round(vRaw(l.p, l.t) * 100) / 100, pourquoi: 'ajouté à la main'};
  if (e.type === 'meme') e.fin_du_clip = false;
  l.p.ia = false; l.p.effets.push(e); touche(l.p);
  if (e.type === 'visuel') {  // son assorti, ajouté avec (on peut le supprimer sur la piste Sons)
    const v = (CAT.visuels || []).find(x => x.nom === e.quoi);
    if (v && v.son) { duree_son(v.son); l.p.effets.push({type: 'son', quoi: v.son, t: e.t, pourquoi: e.pourquoi}); jouerSon(v.son); }
  }
  S.sel = {k: 'fx', p: l.p, e}; inspecteur(); tl();
}

// ---------- timeline ----------
function pps() { return S.pps || mesurePps(); }
function mesurePps() { const w = $('#stl').clientWidth - largeurNoms() - 30; return Math.max(8, w / Math.max(1, total())) * Math.pow(2, S.zoom); }
function tl() {
  if (!S) return;
  S.pps = 0; const P = S.pps = mesurePps(), D = total(), W = Math.ceil(D * P) + 60;
  let reg = '';
  const pas = P > 120 ? 0.5 : P > 50 ? 1 : P > 20 ? 2 : P > 9 ? 5 : 10;
  for (let t = 0, n = 0; t <= D + 0.001; t += pas, n++) reg += `<i class="${n % 2 ? '' : 'f'}" style="left:${t * P}px">${n % 2 ? '' : mmss(t).replace(/\.\d$/, '')}</i>`;
  const ps = parts();
  const pistes = PISTES.map(([k, l, ic]) => {
    let b = '';
    if (k === 'video') b = ps.map((p, pos) => { const on = S.sel && S.sel.k === 'part' && S.sel.p === p;
      return `<div class="bloc video ${on ? 'sel' : ''} ${p.touche ? 'modif' : ''}" data-pos=${pos} style="left:${off(pos) * P}px;width:${p.dur * P - 2}px">
        <div class=vimgs style="${p.vign ? `background-image:url('${p.vign}');background-size:100% 100%` : ''}"></div>
        <span class=vnom>${ps.length > 1 ? `Morceau ${pos + 1}` : 'Clip'} · ${Math.round(p.dur)} s</span>
        ${(p.c.kills_rel || []).map(t => `<i class=kill style="left:${vVid(p, t) * P}px"></i>`).join('')}</div>`; }).join('');
    else if (ZONES[k]) { const on = S.st[ZONES[k][2]] !== false; b = `<div class="bloc zone ${k} ${S.sel && S.sel.k === 'zone' && S.sel.z === k ? 'sel' : ''} ${on ? '' : 'vide'}" data-z="${k}" style="left:0;width:${D * P - 2}px"><span>${ZONES[k][0]}${on ? '' : ' (masqué)'}</span></div>`; }
    else if (k === 'sous') b = ps.map(p => p.phrases.map((x, i) => { const a = gl(p, x[0].debut), z = gl(p, x[x.length - 1].fin); const on = S.sel && S.sel.k === 'ph' && S.sel.p === p && S.sel.i === i;
      return `<div class="bloc sous ${on ? 'sel' : ''} ${p.ptexte[i].trim() ? '' : 'vide'}" data-p=${S.P.indexOf(p)} data-ph=${i} style="left:${a * P}px;width:${Math.max(6, (z - a) * P)}px">${esc(p.ptexte[i])}</div>`; }).join('')).join('');
    else b = (k === 'son' ? reperes().map(t => `<i class=batt style="left:${t * P}px"></i>`).join('') : '') + ps.map(p => p.effets.map((e, i) => { if (e.type !== k && !(k === 'visuel' && (e.type === 'bonus' || e.type === 'joueur'))) return ''; const a = gl(p, e.t); const on = S.sel && S.sel.e === e;
      return `<div class="bloc ${k} ${on ? 'sel' : ''}" data-p=${S.P.indexOf(p)} data-fx=${i} style="left:${a * P}px;width:${Math.max(16, dureeFx(e) * P)}px"><span>${esc(nomFx(e))}</span>${k === 'texte' || k === 'zoom' || e.type === 'bonus' ? '<b class=poignee></b>' : ''}</div>`; }).join('')).join('');
    return `<div class=piste data-k="${k}"><div class=pnom><em>${ic}</em>${l}</div><div class=pcorps style="width:${W}px">${b}</div></div>`;
  }).join('');
  $('#stl').innerHTML = `<div class=tlin style="width:${W + largeurNoms()}px"><div class=regle><div class=pnom></div><div class=rcorps style="width:${W}px">${reg}</div></div>${pistes}<div id=stete><b></b></div></div>`;
  brancher(); tete();
}
const tX = x => { const r = $('#stl .tlin').getBoundingClientRect(); return Math.max(0, Math.min(total(), (x - r.left - largeurNoms()) / pps())); };
function aimanter(T, e) {
  const s = 8 / pps(), c = [maintenant(), ...reperes()];
  parts().forEach((p, pos) => { c.push(off(pos)); (p.c.kills_rel || []).forEach(k => c.push(gl(p, k))); p.effets.forEach(x => { if (x !== e) { const a = gl(p, x.t); c.push(a, a + dureeFx(x)); } }); });
  for (const x of c) if (Math.abs(x - T) < s) return x;
  return T;
}
function glisser(ev, mv, fin) { const up = e => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); fin && fin(e); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); }
function brancher() {
  const tlin = $('#stl .tlin');
  const scrub = e => aller(tX(e.clientX), false);
  tlin.querySelector('.regle').onpointerdown = ev => { V().pause(); scrub(ev); glisser(ev, scrub); };
  tlin.querySelectorAll('.pcorps').forEach(pc => {
    pc.onpointerdown = ev => { if (ev.target === pc) { S.sel = null; V().pause(); scrub(ev); inspecteur(); tl(); } };
    pc.ondragover = ev => { ev.preventDefault(); pc.classList.add('cible'); };
    pc.ondragleave = () => pc.classList.remove('cible');
    pc.ondrop = ev => { ev.preventDefault(); pc.classList.remove('cible'); document.body.classList.remove('glisse'); try { ajouter(JSON.parse(ev.dataTransfer.getData('text/plain')), tX(ev.clientX)); } catch (e) {} };
  });
  // morceaux : clic = choisir, glisser = changer l'ordre
  tlin.querySelectorAll('.bloc.video').forEach(b => b.onpointerdown = ev => {
    ev.stopPropagation(); ev.preventDefault();
    const pos = +b.dataset.pos, p = parts()[pos], x0 = ev.clientX, l0 = parseFloat(b.style.left); let bouge = false;
    S.sel = {k: 'part', p};
    glisser(ev, m => { if (Math.abs(m.clientX - x0) > 4) { bouge = true; b.classList.add('drag'); b.style.left = (l0 + m.clientX - x0) + 'px'; } }, m => {
      if (bouge) {
        const centre = tX(m.clientX); memo();
        const k = S.ordre.splice(pos, 1)[0]; let n = 0;
        while (n < S.ordre.length && off(n) + S.P[S.ordre[n]].dur / 2 < centre) n++;
        S.ordre.splice(n, 0, k); S.ordreTouche = true;
      } else aller(tX(m.clientX), false);
      inspecteur(); tl();
    });
  });
  tlin.querySelectorAll('.bloc.zone').forEach(b => b.onpointerdown = ev => { ev.stopPropagation(); V().pause(); S.sel = {k: 'zone', z: b.dataset.z}; inspecteur(); tl(); });
  tlin.querySelectorAll('.bloc.sous').forEach(b => b.onpointerdown = ev => { ev.stopPropagation(); const p = S.P[+b.dataset.p], i = +b.dataset.ph; S.sel = {k: 'ph', p, i}; aller(gl(p, p.phrases[i][0].debut), false); inspecteur(); tl(); });
  tlin.querySelectorAll('.bloc[data-fx]').forEach(b => b.onpointerdown = ev => {
    ev.stopPropagation(); ev.preventDefault();
    let p = S.P[+b.dataset.p]; const e = p.effets[+b.dataset.fx], x0 = ev.clientX, T0 = gl(p, e.t), d0 = dureeFx(e), taille = ev.target.classList.contains('poignee');
    S.sel = {k: 'fx', p, e}; memo(); let bouge = false;
    b.classList.add('sel');
    glisser(ev, m => {
      const dx = (m.clientX - x0) / pps(); if (Math.abs(m.clientX - x0) > 2) bouge = true;
      if (taille) { e.d = Math.round(Math.max(0.4, Math.min(8, d0 + dx)) * 10) / 10; b.style.width = Math.max(16, e.d * pps()) + 'px'; }
      else { const T = aimanter(Math.max(0, Math.min(total() - 0.1, T0 + dx)), e); b.style.left = T * pps() + 'px'; b.dataset.T = T; }
    }, () => {
      if (!bouge) { S.pile.pop(); aller(T0, false); }
      else if (!taille && b.dataset.T) {  // l'effet peut changer de morceau
        const l = lieu(+b.dataset.T);
        if (l.p !== p) { p.effets.splice(p.effets.indexOf(e), 1); touche(p); l.p.effets.push(e); p = l.p; S.sel.p = p; }
        e.t = Math.round(vRaw(p, l.t) * 100) / 100;
      }
      touche(p); inspecteur(); tl();
    });
  });
}
function tete() {
  if (!S || !$('#stete')) return;
  const T = maintenant();
  $('#stete').style.left = (largeurNoms() + T * pps()) + 'px';
  const h = `<b>${mmss(T)}</b> / ${mmss(total())}`; if (h !== S.temps) { S.temps = h; $('#stemps').innerHTML = h; }
  apercu(T);
}
function vignettes(p) {
  const im = new Image(), moi = S;
  im.onload = () => { if (S === moi) { p.vign = im.src; tl(); } };
  im.src = `/api/bande?f=${encodeURIComponent(S.d + '/' + p.fichier)}&n=${Math.min(14, Math.max(3, Math.round(p.dur / 2.5)))}`;
}

// ---------- aperçu ----------
function apercu(T) {
  const cal = $('#scalque'); let h = '', zoom = null;
  parts().forEach(p => p.effets.forEach(e => { const a = gl(p, e.t);
    if (e.type === 'visuel' && T >= a && T < a + dureeFx(e) && (nouveau(p, e) || (S.sel && S.sel.e === e))) h += `<img class="pvis ${(e.taille ?? 0.3) >= 1 ? 'plein' : ''} ${S.sel && S.sel.e === e ? 'sel' : ''}" src="/api/visuel/${e.quoi}" data-p=${S.P.indexOf(p)} data-i=${p.effets.indexOf(e)} style="left:${(e.x ?? 0.5) * 100}%;top:${(e.y ?? 0.6) * 100}%;width:${(e.taille ?? 0.3) * 100}%">`;
    if (e.type === 'zoom' && T >= a && T < a + dureeFx(e) && nouveau(p, e)) zoom = e.quoi;
    if (e.type === 'texte' && T >= a && T < a + dureeFx(e)) h += `<div class="ptxt ${S.sel && S.sel.e === e ? 'sel' : ''}" data-p=${S.P.indexOf(p)} data-i=${p.effets.indexOf(e)} style="top:${(e.y ?? 0.8) * 100}%;font-family:${css(e.police || 'Anton')}">${esc(e.quoi)}</div>`;
    if (e.type === 'bonus' && T >= a && T < a + dureeFx(e) && (nouveau(p, e) || (S.sel && S.sel.e === e))) h += `<div class="ptxt pbonus ${S.sel && S.sel.e === e ? 'sel' : ''}" data-p=${S.P.indexOf(p)} data-i=${p.effets.indexOf(e)} style="top:${(e.y ?? (e.quoi === 'emoji' ? 0.3 : 0.5)) * 100}%;left:${(e.x ?? (e.quoi === 'emoji' ? 0.82 : 0.5)) * 100}%">${e.quoi === 'fleche' ? '➤' : esc(fxB(e.quoi).icone + ' ' + (e.texte || fxB(e.quoi).libelle))}</div>`;
    if (e.type === 'meme' && T >= a && T < a + 2) h += `<div class=pmeme>🎬 ${esc(e.quoi)}</div>`; }));
  if (S.sel ? S.sel.k === 'zone' : S.onglet === 'placer') h += cadres();
  const vid = V(); vid.style.transformOrigin = zoom === 'cam' ? '50% 18%' : '50% 68%'; vid.style.transform = zoom ? `scale(${zoom === 'secousse' ? 1.05 : 1.12})` : '';
  vid.classList.toggle('secousse', zoom === 'secousse');
  if (cal.dataset.h !== h) { cal.innerHTML = h; cal.dataset.h = h;
    cal.querySelectorAll('.ptxt').forEach(el => el.onpointerdown = ev => {
      ev.preventDefault(); const p = S.P[+el.dataset.p], e = p.effets[+el.dataset.i], r = cal.getBoundingClientRect(); memo(); S.sel = {k: 'fx', p, e}; inspecteur();
      glisser(ev, m => { e.y = Math.round(Math.max(0.08, Math.min(0.94, (m.clientY - r.top) / r.height)) * 1000) / 1000; el.style.top = e.y * 100 + '%'; if (e.type === 'bonus') { e.x = Math.round(borne((m.clientX - r.left) / r.width, 0.05, 0.95) * 1000) / 1000; el.style.left = e.x * 100 + '%'; } }, () => { touche(p); cal.dataset.h = ''; inspecteur(); });
    });
    cal.querySelectorAll('.pvis').forEach(el => el.onpointerdown = ev => {
      ev.preventDefault(); V().pause(); const p = S.P[+el.dataset.p], e = p.effets[+el.dataset.i], r = cal.getBoundingClientRect(); memo(); S.sel = {k: 'fx', p, e}; inspecteur(); tl();
      glisser(ev, m => { e.x = Math.round(borne((m.clientX - r.left) / r.width, 0.05, 0.95) * 1000) / 1000; e.y = Math.round(borne((m.clientY - r.top) / r.height, 0.04, 0.96) * 1000) / 1000; el.style.left = e.x * 100 + '%'; el.style.top = e.y * 100 + '%'; }, () => { touche(p); cal.dataset.h = ''; tete(); });
    });
    cal.querySelectorAll('.cadre').forEach(el => el.onpointerdown = ev => tirer(ev, el, cal));
  }
}

// ---------- placer : FACEIT, kill feed, sous-titres ----------
function geo() {
  const st = S.st, yc = (st.cadrage === 'large' ? (st.hauteur_cam_large ?? 0.4) : (st.hauteur_cam ?? 0.36)) * 1920;
  const lf = st.largeur_faceit ?? 280, hf = lf * 0.27, lk = st.largeur_max_kill ?? 430, hk = 3 * (lk * 0.1 + 5);
  return {yc, cam: {x: 0, y: 0, l: 1, h: yc / 1920},
    faceit: {x: st.faceit_x ?? 24 / 1080, y: st.faceit_y ?? (yc - hf - 14) / 1920, l: lf / 1080, h: hf / 1920},
    kill: {x: (st.kill_x ?? 1 - 24 / 1080) - lk / 1080, y: st.kill_y ?? (yc + (st.marge_hud_jeu ?? 120)) / 1920, l: lk / 1080, h: hk / 1920},
    sous: {x: 0.1, y: (yc + (1920 - yc) * (st.position_sous_titres ?? 0)) / 1920 - (st.taille_sous_titres ?? 96) / 3840, l: 0.8, h: (st.taille_sous_titres ?? 96) / 1920}};
}
function cadres() {
  const g = geo(), st = S.st;
  const c = (k, nom, contenu, style = '') => `<div class="cadre ${k}" data-k="${k}" style="left:${g[k].x * 100}%;top:${g[k].y * 100}%;width:${g[k].l * 100}%;height:${g[k].h * 100}%;${style}"><em>${nom}</em>${contenu}<b class=coin></b></div>`;
  return (st.cam_affichee === false ? '' : c('cam', 'Cam : tire le coin', '')) + (st.faceit === false ? '' : c('faceit', 'Rang', '')) + c('kill', 'Kill feed', '<i></i><i></i><i></i>')
    + (st.sous_titres === false ? '' : c('sous', 'Sous-titres', `<span style="font-family:'${esc(st.police_sous_titres || 'Poppins Black')}'">TON <u style="color:${esc(st.couleur_mot || '#ffd700')}">TEXTE</u> ICI</span>`));
}
function tirer(ev, el, cal) {
  ev.preventDefault(); ev.stopPropagation(); V().pause();
  const k = el.dataset.k, taille = ev.target.classList.contains('coin'), r = cal.getBoundingClientRect(), g = geo(), o = g[k];
  const x0 = ev.clientX, y0 = ev.clientY, lf = S.st.largeur_faceit ?? 280, lk = S.st.largeur_max_kill ?? 430, ts = S.st.taille_sous_titres ?? 96;
  const arr = v => Math.round(v * 1000) / 1000;
  glisser(ev, m => {
    const dx = (m.clientX - x0) / r.width, dy = (m.clientY - y0) / r.height;
    if (k === 'cam') { if (!taille) return; const cle = S.st.cadrage === 'large' ? 'hauteur_cam_large' : 'hauteur_cam'; S_st(cle, arr(borne((o.h + dy), 0.2, 0.6))); }
    else if (taille) {
      if (k === 'faceit') S_st('largeur_faceit', Math.round(borne(lf + dx * 1080, 150, 700)));
      else if (k === 'kill') { const l = Math.round(borne(lk + dx * 1080, 250, 800)); S_st('largeur_max_kill', l); S_st('hauteur_ligne_kill', Math.round(l * 54 / 430)); }
      else S_st('taille_sous_titres', Math.round(borne(ts + dy * 1920, 50, 160)));
    } else if (k === 'faceit') { S_st('faceit_x', arr(borne(o.x + dx, 0, 1 - o.l))); S_st('faceit_y', arr(borne(o.y + dy, 0, 1 - o.h))); }
    else if (k === 'kill') { S_st('kill_x', arr(borne(o.x + dx, 0, 1 - o.l) + o.l)); S_st('kill_y', arr(borne(o.y + dy, 0, 1 - o.h))); }
    else { const centre = (o.y + o.h / 2 + dy) * 1920; S_st('position_sous_titres', arr(borne((centre - g.yc) / (1920 - g.yc), -0.45, 0.92))); }
    const n = geo()[k]; el.style.left = n.x * 100 + '%'; el.style.top = n.y * 100 + '%'; el.style.width = n.l * 100 + '%'; el.style.height = n.h * 100 + '%';
  }, () => { cal.dataset.h = ''; tete(); inspecteur(); });
}
window.studioReset = quoi => {
  const defauts = {faceit: {faceit_x: null, faceit_y: null, largeur_faceit: 280}, kill: {kill_x: null, kill_y: null, largeur_max_kill: 430, hauteur_ligne_kill: 54},
    sous: {position_sous_titres: 0.045, taille_sous_titres: 96, police_sous_titres: 'Poppins Black', couleur_mot: ''}};
  Object.entries(defauts[quoi]).forEach(([k, v]) => S_st(k, v)); inspecteur(); tete();
};
function boucle() {
  let avant = 0;
  const f = () => {
    if (!S) return;
    const v = V(), T = maintenant();
    if (!v.paused) {
      parts().forEach(p => p.effets.forEach(e => { if (e.type === 'son' && nouveau(p, e)) { const a = gl(p, e.t); if (a > avant && a <= T && T - a < 0.5) { const s = new Audio('/api/son/' + encodeURIComponent(e.quoi)); s.volume = Math.min(1, S.st.volume_bruitage ?? 0.6); s.play().catch(() => {}); } } }));
      tete();
      const box = $('#stl'), x = largeurNoms() + T * pps();
      if (x > box.scrollLeft + box.clientWidth - 60 || x < box.scrollLeft + largeurNoms()) box.scrollLeft = x - largeurNoms() - 60;
    }
    avant = T;
    if (v.paused !== S.enPause) $('#splay').innerHTML = (S.enPause = v.paused) ? '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

// ---------- inspecteur ----------
const bascule = (on, js) => `<button type=button class="bascule ${on ? 'on' : ''}" onclick="${js}"><i></i></button>`;
function inspecteur() {
  const el = $('#sinsp'), sel = S.sel;
  if (sel && sel.k === 'zone') {
    const [nom, ic, cle] = ZONES[sel.z], on = S.st[cle] !== false;
    el.innerHTML = `<div class=ihead><span class="pastille video">${ic}</span><div><b>${nom}</b><small>pour tout le clip, visible après « Exporter »</small></div></div>
      <div class=ligneb><span>Afficher</span>${bascule(on, `S_st('${cle}',S_stv('${cle}')===false);studioZones()`)}</div>
      <div class=actions><button type=button class=sec onclick="studioSource('${sel.z}')">Choisir la zone dans la VOD</button></div>
      <p class=astuce>${sel.z === 'cam' ? 'Sur la vidéo, tire le coin du cadre Cam pour l\'agrandir ou la réduire. « Choisir la zone » change ce qui est pris dans la VOD.' : 'Sur la vidéo, glisse le cadre pour le déplacer, tire le coin pour l\'agrandir.' + (sel.z === 'rang' ? ' Trace d\'abord ton rang (FACEIT, LoL…) dans la VOD s\'il n\'apparaît pas.' : ' Sur LoL, trace la zone des annonces de kills ou de ton score.')}</p>
      ${sel.z === 'cam' ? '' : `<div class=actions><button type=button class=sec onclick="studioReset('${sel.z === 'rang' ? 'faceit' : 'kill'}')">Remettre à sa place</button></div>`}`;
    return;
  }
  if (sel && sel.k === 'fx' && sel.p.effets.includes(sel.e)) {
    const e = sel.e, T = CAT.types[e.type] || {}, p = sel.p;
    let h = `<div class=ihead><span class="pastille ${e.type}">${ICO[e.type] || '?'}</span><div><b>${esc(e.type === 'visuel' || e.type === 'zoom' || e.type === 'bonus' ? nomFx(e) : T.nom || e.type)}</b><small>à ${mmss(gl(p, e.t))}${e.pourquoi && e.pourquoi !== 'ajouté à la main' ? ' · idée de l\'IA : ' + esc(e.pourquoi) : ''}</small></div></div>`;
    if (e.type === 'texte') h += `<label>Texte</label><input value="${esc(e.quoi)}" oninput="S_fx('quoi',this.value)">
      <label>Police</label><select onchange="S_fx('police',this.value);studioInsp()">${(CAT.polices || []).map(f => `<option value="${esc(f.nom)}" ${f.nom === (e.police || 'Anton') ? 'selected' : ''}>${esc(f.nom)}</option>`).join('')}</select>
      <label>Animation</label><div class=chips>${STYLES.map(([k, n]) => `<button type=button class="${(e.style || 'pop') === k ? 'on' : ''}" onclick="S_fx('style','${k}');studioInsp()">${n}</button>`).join('')}</div>
      <label>Durée <b id=sid>${(e.d || 1.8).toFixed(1)} s</b></label><input type=range min=0.4 max=8 step=0.1 value="${e.d || 1.8}" oninput="S_fx('d',+this.value);$('#sid').textContent=(+this.value).toFixed(1)+' s'">
      <label>Hauteur <b id=siy>${Math.round((e.y ?? 0.8) * 100)} %</b></label><input type=range min=0.08 max=0.94 step=0.01 value="${e.y ?? 0.8}" oninput="S_fx('y',+this.value);$('#siy').textContent=Math.round(this.value*100)+' %'">
      <p class=astuce>Tu peux aussi glisser le texte directement dans l'aperçu.</p>`;
    if (e.type === 'bonus') { const b = fxB(e.quoi); h += `<p class=astuce>${esc(b.desc || '')}. Visible après « Exporter ».</p>` + (b.texte !== null ? `<label>Texte</label><input value="${esc(e.texte ?? '')}" oninput="S_fx('texte',this.value)">` : '') + (e.quoi === 'barre' ? '' : `<label>Durée <b id=sid>${dureeFx(e).toFixed(1)} s</b></label><input type=range min=0.3 max=10 step=0.1 value="${dureeFx(e)}" oninput="S_fx('d',+this.value);$('#sid').textContent=(+this.value).toFixed(1)+' s'">`); }
    if (e.type === 'visuel') h += `<label>Effet</label><div class=chips>${(CAT.visuels || []).map(v => `<button type=button class="${v.nom === e.quoi ? 'on' : ''}" onclick="S_fx('quoi','${v.nom}');studioInsp()">${esc(v.libelle)}</button>`).join('')}</div>
      <label>Taille <b id=sit>${Math.round((e.taille ?? 0.3) * 100)} %</b></label><input type=range min=0.12 max=0.9 step=0.02 value="${e.taille ?? 0.3}" oninput="S_fx('taille',+this.value);$('#sit').textContent=Math.round(this.value*100)+' %'">
      <p class=astuce>Glisse l'effet dans l'aperçu pour le placer.</p>`;
    if (e.type === 'zoom') h += `<label>Zoom</label><div class=chips>${ZOOMS.map(([k, n]) => `<button type=button class="${k === e.quoi ? 'on' : ''}" onclick="S_fx('quoi','${k}');studioInsp()">${n}</button>`).join('')}</div>
      <label>Durée <b id=sid>${(e.d || 1.2).toFixed(1)} s</b></label><input type=range min=0.4 max=6 step=0.1 value="${e.d || 1.2}" oninput="S_fx('d',+this.value);$('#sid').textContent=(+this.value).toFixed(1)+' s'">`;
    if (e.type === 'son') h += `<label>Son</label><div class=sliste>${(CAT.sons || []).map(n => `<div class="sfx son ${n === e.quoi ? 'on' : ''}" onclick="S_fx('quoi','${esc(n)}');studioSon('${esc(n)}');studioInsp()"><button type=button class=lire onclick="event.stopPropagation();new Audio('/api/son/'+encodeURIComponent('${esc(n)}')).play()">▶</button><span>${esc(n.replace(/-/g, ' '))}</span></div>`).join('')}</div>`;
    if (e.type === 'meme') h += `<label>Mème</label><div class=sgrille>${(CAT.memes || []).map(n => `<div class="sfx meme ${n === e.quoi ? 'on' : ''}" onclick="S_fx('quoi','${esc(n)}');studioInsp()"><span>${esc(n)}</span></div>`).join('')}</div>
      <div class=ligneb><span>Le clip s'arrête sur le mème</span>${bascule(e.fin_du_clip, "S_fx('fin_du_clip',!S_sel().e.fin_du_clip);studioInsp()")}</div>`;
    h += `<div class=actions><button type=button class=sec onclick="studioDup()">Dupliquer</button><button type=button class=danger onclick="studioSuppr()">Supprimer</button></div>`;
    el.innerHTML = h; return;
  }
  if (sel && sel.k === 'ph') {
    const p = sel.p, i = sel.i;
    el.innerHTML = `<div class=ihead><span class="pastille sous">💬</span><div><b>Sous-titre</b><small>à ${mmss(gl(p, p.phrases[i][0].debut))} · vide pour l'enlever</small></div></div>
      <textarea rows=3 oninput="S_ph(this.value)">${esc(p.ptexte[i])}</textarea>
      <div class=actions><button type=button class=sec onclick="studioPh(-1)">Phrase d'avant</button><button type=button class=sec onclick="studioPh(1)">Phrase suivante</button></div>
      <div class=ligneb><span>Réécouter tout ce morceau</span>${bascule(p.retrans, 'S_retrans()')}</div>`;
    return;
  }
  if (sel && sel.k === 'part' && S.ordre.includes(S.P.indexOf(sel.p))) {
    const p = sel.p, pos = posDe(p), n = S.ordre.length, l = p.c.kf_lignes || [];
    el.innerHTML = `<div class=ihead><span class="pastille video">🎞️</span><div><b>${n > 1 ? 'Morceau ' + (pos + 1) + ' sur ' + n : 'Clip'}</b><small>${Math.round(p.dur)} s · ${(p.c.kills || []).length} kills</small></div></div>
      ${n > 1 ? `<div class=actions><button type=button class=sec ${pos ? '' : 'disabled'} onclick="studioDeplacer(-1)">◀ Avant</button><button type=button class=sec ${pos < n - 1 ? '' : 'disabled'} onclick="studioDeplacer(1)">Après ▶</button></div>` : ''}
      <label>Début du passage <b>${p.dt ? (p.dt > 0 ? '+' : '') + p.dt + ' s' : ''}</b></label><div class=pas><button type=button class=sec onclick="S_dur('dt',-1)">−1 s</button><button type=button class=sec onclick="S_dur('dt',1)">+1 s</button></div>
      <label>Fin du passage <b>${p.ft ? (p.ft > 0 ? '+' : '') + p.ft + ' s' : ''}</b></label><div class=pas><button type=button class=sec onclick="S_dur('ft',-1)">−1 s</button><button type=button class=sec onclick="S_dur('ft',1)">+1 s</button></div>
      ${l.length ? `<label>Ses kills affichés</label>${l.map(([png]) => `<div class=ligneb><img src="${src(png)}" alt="">${bascule(!p.masques.has(png), `S_kf('${esc(png)}')`)}</div>`).join('')}` : ''}
      <div class=ligneb><span>Laisser l'IA replacer les effets</span>${bascule(p.ia, 'S_ia()')}</div>
      ${n > 1 ? `<div class=actions><button type=button class=danger onclick="studioRetirer()">Retirer ce morceau</button></div>` : ''}`;
    return;
  }
  const ong = [['look', 'Apparence'], ['placer', 'Placer'], ['raccourcis', 'Raccourcis']];
  let h = `<div class=songlets>${ong.map(([k, l]) => `<button type=button class="${k === S.onglet ? 'on' : ''}" onclick="studioOng('${k}')">${l}</button>`).join('')}</div>`;
  if (S.onglet === 'look') h += `<p class=astuce>S'applique à tout le clip. Clique un bloc de la timeline pour le modifier lui seul.</p>` + LOOK.map(([k, l, t, a, b, s]) => t === 'b'
    ? `<div class=ligneb><span>${l}</span>${bascule(S.st[k], `S_st('${k}',!S.st['${k}']);studioInsp()`)}</div>`
    : `<label>${l} <b id="sv_${k}">${S.st[k] ?? ''}</b></label><input type=range min=${a} max=${b} step=${s} value="${S.st[k] ?? a}" oninput="S_st('${k}',parseFloat(this.value));$('#sv_${k}').textContent=this.value">`).join('');
  else if (S.onglet === 'placer') h += `<p class=astuce>Glisse les cadres sur la vidéo pour les déplacer, tire le coin pour les agrandir. Le résultat apparaît dans la vidéo après « Exporter ».</p>
    <label>Police des sous-titres</label><select onchange="S_st('police_sous_titres',this.value);studioInsp()">${[...((CAT.polices || []).some(f => f.nom === (S.st.police_sous_titres || 'Poppins Black')) ? [] : [{nom: S.st.police_sous_titres || 'Poppins Black'}]), ...(CAT.polices || [])].map(f => `<option value="${esc(f.nom)}" ${f.nom === (S.st.police_sous_titres || 'Poppins Black') ? 'selected' : ''} style="font-family:${css(f.nom)}">${esc(f.nom)}</option>`).join('')}</select>
    <label>Couleur du mot prononcé</label><input type=color value="${esc(S.st.couleur_mot || '#ffd700')}" oninput="S_st('couleur_mot',this.value)">
    <div class=ligneb><span>Rang affiché</span>${bascule(S.st.faceit !== false, "S_st('faceit',S_stv('faceit')===false);studioInsp()")}</div>
    <div class=actions><button type=button class=sec onclick="studioReset('faceit')">Remettre le rang</button><button type=button class=sec onclick="studioReset('kill')">Remettre kill feed</button><button type=button class=sec onclick="studioReset('sous')">Remettre sous-titres</button></div>`;
  else h += `<div class=touches>${[['Espace', 'Lecture / pause'], ['← →', 'Image par image (Maj = 1 s)'], ['Suppr', 'Effacer la sélection'], ['Ctrl Z', 'Annuler'], ['Ctrl D', 'Dupliquer'], ['+ −', 'Zoom de la timeline'], ['Échap', 'Désélectionner']].map(([k, l]) => `<div><kbd>${k}</kbd><span>${l}</span></div>`).join('')}</div>`;
  el.innerHTML = h;
}
window.studioInsp = () => inspecteur();
window.studioZones = () => { $('#scalque').dataset.h = ''; inspecteur(); tl(); };
window.studioSource = z => { const l = lieu(maintenant()); window.ouvrirCam({dossier: S.d, t: l.p.c.debut + vRaw(l.p, l.t), zone: {cam: 'facecam', rang: 'rang_zone', kill: 'killfeed_zone'}[z], st: S.st,
  ok: zz => { if (zz.facecam) { S_st('facecam_zone', zz.facecam); S_st('cam_affichee', true); } if (zz.rang_zone) { S_st('rang_zone', zz.rang_zone); S_st('faceit', true); } if (zz.killfeed_zone) { S_st('killfeed_zone', zz.killfeed_zone); S_st('killfeed_captures', true); } studioZones(); toast('Zone enregistrée : clique « Exporter » pour refaire le clip.'); }}); };
window.S_sel = () => S.sel;
let tlPrevue = 0;
const tlBientot = () => { tlPrevue ||= requestAnimationFrame(() => { tlPrevue = 0; tl(); }); };
window.S_fx = (k, v) => { S.sel.e[k] = v; touche(S.sel.p); tlBientot(); };
window.studioSuppr = () => { if (!S.sel || S.sel.k !== 'fx') return; memo(); const p = S.sel.p; p.effets.splice(p.effets.indexOf(S.sel.e), 1); touche(p); S.sel = null; inspecteur(); tl(); };
window.studioDup = () => { if (!S.sel || S.sel.k !== 'fx') return; memo(); const p = S.sel.p, e = {...S.sel.e}; const l = lieu(gl(p, e.t) + dureeFx(e)); e.t = Math.round(vRaw(l.p, l.t) * 100) / 100; l.p.effets.push(e); touche(l.p); S.sel = {k: 'fx', p: l.p, e}; inspecteur(); tl(); };
window.S_ph = v => { const {p, i} = S.sel; p.ptexte[i] = v; touche(p); const b = document.querySelector(`#stl .bloc[data-p="${S.P.indexOf(p)}"][data-ph="${i}"]`); if (b) { b.textContent = v; b.classList.toggle('vide', !v.trim()); } };
window.studioPh = s => { const {p, i} = S.sel; const j = Math.max(0, Math.min(p.phrases.length - 1, i + s)); S.sel = {k: 'ph', p, i: j}; aller(gl(p, p.phrases[j][0].debut), false); inspecteur(); tl(); };
window.S_retrans = () => { const p = S.sel.p; p.retrans = !p.retrans; touche(p); inspecteur(); };
window.studioOng = k => { S.onglet = k; inspecteur(); tete(); };
window.S_stv = k => S.st[k];
window.S_st = (k, v) => { S.st[k] = v; S.P.forEach(p => { p.st[k] = v; touche(p); }); };
window.S_kf = png => { const p = S.sel.p; p.masques.has(png) ? p.masques.delete(png) : p.masques.add(png); touche(p); inspecteur(); };
window.S_ia = () => { const p = S.sel.p; memo(); p.ia = !p.ia; if (p.ia) p.effets = []; touche(p); inspecteur(); tl(); };
window.S_dur = (k, s) => { const p = S.sel.p; p[k] += s; touche(p); inspecteur(); tl(); };
window.studioDeplacer = s => { const p = S.sel.p, pos = posDe(p), n = pos + s; if (n < 0 || n >= S.ordre.length) return; memo(); const k = S.ordre.splice(pos, 1)[0]; S.ordre.splice(n, 0, k); S.ordreTouche = true; inspecteur(); tl(); };
window.studioRetirer = () => { const p = S.sel.p; if (S.ordre.length < 2) return; memo(); S.ordre.splice(posDe(p), 1); S.ordreTouche = true; S.sel = null; aller(0, false); inspecteur(); tl(); };
window.studioPlay = () => { const v = V(); if (v.paused) { if (maintenant() >= total() - 0.1) aller(0, true); else v.play(); } else v.pause(); };
window.studioZoom = s => { S.zoom = Math.max(-1, Math.min(5, S.zoom + s)); tl(); };
window.studioAnnuler = () => { if (!S.pile.length) return; const x = JSON.parse(S.pile.pop()); S.ordre = x.ordre; S.P.forEach((p, k) => { p.effets = x.fx[k]; p.ptexte = x.tx[k]; }); S.sel = null; inspecteur(); tl(); };
window.studioSaut = s => aller(maintenant() + s, false);
window.studioDebut = () => aller(0, false);

addEventListener('keydown', ev => {
  if (!S || $('#studio').classList.contains('cache') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const k = ev.key.toLowerCase(), ctrl = ev.ctrlKey || ev.metaKey;
  if (ev.code === 'Space') { ev.preventDefault(); studioPlay(); }
  else if ((ev.key === 'Delete' || ev.key === 'Backspace') && S.sel) { ev.preventDefault(); S.sel.k === 'fx' ? studioSuppr() : S.sel.k === 'part' && studioRetirer(); }
  else if (ctrl && k === 'z') { ev.preventDefault(); studioAnnuler(); }
  else if (ctrl && k === 'd') { ev.preventDefault(); studioDup(); }
  else if (ev.key === 'ArrowLeft') studioSaut(ev.shiftKey ? -1 : -1 / 30);
  else if (ev.key === 'ArrowRight') studioSaut(ev.shiftKey ? 1 : 1 / 30);
  else if (ev.key === '+' || ev.key === '=') studioZoom(1);
  else if (ev.key === '-') studioZoom(-1);
  else if (ev.key === 'Escape') { S.sel = null; inspecteur(); tl(); }
});
addEventListener('resize', () => { if (S) tl(); });

// ---------- export ----------
window.studioExporter = async () => {
  const lot = [];
  for (const p of S.P) {
    if (!p.touche || !S.ordre.includes(S.P.indexOf(p))) continue;
    const c = p.c, m = {kf_masques: [...p.masques]};
    if (p.dt) m.debut = Math.max(0, c.debut + p.dt);
    if (p.ft) m.fin = c.fin + p.ft;
    m.effets = p.ia ? null : p.effets.map(e => ({...e, t: Math.round(e.t * 100) / 100}));
    if (p.retrans) m.retranscrire = true;
    else if (p.ptexte.some((x, i) => x !== p.phrases[i].map(w => w.mot).join(' '))) {
      m.mots = [];
      p.phrases.forEach((x, i) => { const mots = p.ptexte[i].trim().split(/\s+/).filter(Boolean); if (!mots.length) return;
        const a = x[0].debut, b = x[x.length - 1].fin, pas = (b - a) / mots.length; mots.forEach((w, j) => m.mots.push({mot: w, debut: a + j * pas, fin: a + (j + 1) * pas})); });
    }
    const rs = {}; LOOK.map(x => x[0]).concat(PLACE).forEach(k => { if (p.st[k] !== undefined) rs[k] = p.st[k]; }); m.reglages_style = rs;
    lot.push({part: p.i, modifs: m});
  }
  const corps = {dossier: S.d, fichier: S.f, lot};
  if (S.entree.parts && S.ordreTouche) corps.ordre = S.ordre.map(k => S.P[k].i);
  if (!lot.length && !corps.ordre) { toast('Rien à exporter : tu n\'as encore rien changé.'); return; }
  const b = $('#sexport');
  try {
    b.disabled = true;
    await api('/api/refaire', {method: 'POST', body: JSON.stringify(corps)});
    toast(`Export lancé : ${lot.length ? lot.length + ' morceau' + (lot.length > 1 ? 'x' : '') + ' à refaire' : 'nouvel ordre'}. Suis-le dans Projets.`);
    if (window.jobs) jobs();
  } catch (e) { toast('Export impossible : ' + e.message); } finally { b.disabled = false; }
};
function toast(t, ko) { if ($('#studio').classList.contains('cache')) return window.toast(t, ko); const el = $('#setat'); el.textContent = t; el.classList.add('vu'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('vu'), 6000); }
})();
