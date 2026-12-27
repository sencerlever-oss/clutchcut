/* Onglet « Clip fun » : choix de la DA avant l'analyse, DA de chaque streamer, retouche par l'IA, clip refait.
   Côté serveur : da_fun.py (les DA), fun.py (moments + montage), routes /api/fun/*. */
(() => {
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = $('#optdlg'), HORS = ['opt-type', 'opt-minil', 'opt-mus'];
const css = document.createElement('style');
css.textContent = `
#optdlg [hidden]{display:none!important}
#optdlg.fun{overflow-x:hidden;width:min(1060px,calc(100vw - 32px))}
.da-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));align-items:start;gap:14px;margin:12px 0}
.da-g .da-c,.da-g .da-c:hover{display:block;text-align:left;white-space:normal;height:auto;padding:0;background:none;box-shadow:none;border:0;color:var(--txt);cursor:pointer;font:inherit;border-radius:14px;min-width:0;background:none!important}
.da-c .ec{display:block;aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:var(--trait);outline:2px solid transparent;outline-offset:3px;transition:outline-color .15s}
.da-c .ec>*{width:100%;height:100%;object-fit:cover;display:block}
.da-c.on .ec{outline-color:var(--or)}.da-c:focus-visible .ec{outline-color:var(--txt)}
.da-c b{display:block;margin:12px 2px 2px;font-size:15px}.da-c small{display:block;margin:0 2px;color:var(--doux);font-size:13px;line-height:1.4}
.da-bloc .da-auto,.da-bloc .da-auto:hover{display:flex;justify-content:flex-start;white-space:normal;height:auto;gap:12px;align-items:center;width:100%;text-align:left;padding:14px 16px;border:1px solid var(--trait);border-radius:14px;background:none!important;color:var(--txt);font:inherit;cursor:pointer}
.da-bloc .da-auto.on{border-color:var(--or);box-shadow:inset 0 0 0 1px var(--or)}.da-auto small{display:block;color:var(--doux);font-size:13px}
.da-auto i{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid var(--trait)}.da-auto.on i{border:6px solid var(--or)}
.da-bloc h3{margin:22px 0 0;font-size:17px}.da-act{display:flex;gap:10px;margin:4px 0 14px;flex-wrap:wrap}
#dadlg{width:min(860px,calc(100vw - 32px));max-height:calc(100dvh - 32px);background:var(--surf);color:var(--txt);border:1px solid var(--trait);border-radius:20px;padding:26px;margin:auto}
#dadlg::backdrop{background:#04050acc}#dadlg h2{margin:0 0 18px;font-weight:600}#dadlg h3{margin:0 0 8px;font-size:16px}
#dadlg .cols{display:grid;grid-template-columns:minmax(200px,300px) 1fr;gap:26px}
#dadlg .vue{position:sticky;top:0;align-self:start}#dadlg .vue img{width:100%;aspect-ratio:9/16;border-radius:16px;display:block;background:var(--trait);transition:opacity .15s}
#dadlg .vue.att img{opacity:.5}#dadlg section{margin:0 0 24px}#dadlg section[hidden]{display:none}
#dadlg textarea,#dadlg input[type=text],#dadlg select{width:100%;box-sizing:border-box}
#dadlg textarea{min-height:76px;resize:vertical}
#dadlg .rep{margin:10px 0 0;color:var(--doux);font-size:14px}#dadlg .idees{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
#dadlg .idees button{font-size:13px;padding:7px 12px}
#dadlg .regl{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px 16px}
#dadlg .regl label{display:block;font-size:14px}#dadlg .regl input[type=color]{width:100%;height:38px;padding:3px;border:1px solid var(--trait);border-radius:10px;background:none;cursor:pointer}
#dadlg .regl input[type=range]{width:100%;accent-color:var(--or)}#dadlg .regl label>*{margin-top:6px}
#dadlg .msg{display:flex;gap:10px;align-items:center;padding:8px 0}
#dadlg .bas{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:8px}
@media(max-width:700px){#dadlg,#optdlg{padding:18px}#dadlg .cols{grid-template-columns:1fr}#dadlg .vue{position:static;max-width:210px;margin:0 auto}.da-g{grid-template-columns:repeat(2,1fr)}}`;
document.head.append(css);

let L = null, choix = localStorage.cc_dafun || 'streamer';
const liste = async (frais) => (L && !frais) ? L : (L = await api('/api/fun/da'));
const trouve = id => [...L.miennes, ...L.bases].find(x => x.id === id);
const vues = {};
// image de la DA : dessinée par le vrai moteur de montage
async function image(da) {
  const k = JSON.stringify(da);
  if (!vues[k]) {
    const r = await fetch('/api/fun/apercu', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({da})});
    if (!r.ok) throw Error('Aperçu impossible');
    vues[k] = URL.createObjectURL(await r.blob());
  }
  return vues[k];
}

/* ---------- 1. choix avant l'analyse ---------- */
D.querySelector('.k-ligne').insertAdjacentHTML('beforebegin', `<div class="da-bloc" id="opt-da" hidden></div>`);
async function grille(boite, pris, clic) {
  await liste();
  if (pris !== 'streamer' && !trouve(pris)) pris = 'streamer';
  const carte = (x, ec, nom, texte) => `<button type="button" class="da-c ${x.id === pris ? 'on' : ''}" data-id="${esc(x.id)}" aria-pressed="${x.id === pris}"><span class="ec">${ec}</span><b>${esc(nom)}</b><small>${esc(texte)}</small></button>`;
  boite.innerHTML = `<h3>Habillage des clips</h3><p class="doux">${matchMedia('(hover:none)').matches ? 'Touche' : 'Passe la souris sur'} un exemple pour le voir bouger. Chacun prend les couleurs du streamer.</p>
   <button type="button" class="da-auto ${pris === 'streamer' ? 'on' : ''}" data-id="streamer" aria-pressed="${pris === 'streamer'}"><i></i><span><b>Automatique</b><small>La DA du streamer. S'il n'en a pas encore, elle est créée avec les couleurs de sa cam.</small></span></button>
   <div class="da-g">${L.bases.map(x => carte(x, `<video src="static/fun/${x.id}.mp4" poster="static/fun/${x.id}.jpg" muted loop playsinline preload="none"></video>`, x.da.nom, x.da.resume)).join('')}</div>
   ${L.miennes.length ? `<h3>DA de tes streamers</h3><div class="da-g">${L.miennes.map(x => carte(x, '<img alt="">', x.da.streamer, x.da.nom)).join('')}</div>` : ''}
   <div class="da-act"><button type="button" class="sec" data-mod>Modifier cette DA</button></div>`;
  const aff = id => {
    pris = id;
    $$('[data-id]', boite).forEach(b => { const o = b.dataset.id === id; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
    boite.querySelector('[data-mod]').hidden = id === 'streamer';
  };
  aff(pris);
  $$('[data-id]', boite).forEach(b => {
    const v = b.querySelector('video'), i = b.querySelector('img');
    b.onclick = () => { aff(b.dataset.id); clic(b.dataset.id); $$('video', boite).forEach(x => x !== v && x.pause()); v?.play().catch(() => {}); };  // sur téléphone, toucher remplace le survol
    if (v) { b.onmouseenter = b.onfocus = () => v.play().catch(() => {}); b.onmouseleave = b.onblur = () => v.pause(); }
    if (i) image(trouve(b.dataset.id).da).then(u => i.src = u).catch(() => {});
  });
  boite.querySelector('[data-mod]').onclick = () => editeur({da: trouve(pris).da, streamer: trouve(pris).da.streamer, apres: id => { clic(id); grille(boite, id, clic); }});
}
const garde = id => { choix = id; localStorage.cc_dafun = id; };
const doc = {lignes: () => $$('[data-o]', D).filter(i => i.dataset.o !== 'publication_auto').map(i => i.closest('.k-ligne'))};
window.funPrepare = () => {
  const oui = optM.fun, seul = !optM.jeu;  // seul : aucun réglage propre au jeu n'est utile
  if (seul) D.querySelector('.k-ligne').before($('#opt-da')); else $('#opt-note').before($('#opt-da'));
  D.classList.toggle('fun', oui);
  $('#opt-da').hidden = !oui;
  doc.lignes().forEach(l => l.hidden = seul);
  $('#opt-t').textContent = oui && seul ? 'Réglons tes clips fun' : 'Réglons l\'analyse';
  if (seul) HORS.forEach(i => $('#' + i).hidden = true);
  if (oui) { grille($('#opt-da'), choix, garde).catch(e => toast(e.message, 1)); }
};
window.funOptions = () => (optM.fun ? {da_fun: choix} : {});

/* ---------- 2. modifier une DA (IA ou à la main), ou refaire un clip ---------- */
document.body.insertAdjacentHTML('beforeend', `<dialog id="dadlg" aria-labelledby="da-t"><h2 id="da-t"></h2><div class="cols"><div class="vue"><img alt="Aperçu de la DA"></div><div>
 <section id="da-clip"><h3>Ce clip</h3><label>Titre affiché au début<input type="text" id="da-titre" maxlength="90"></label><div id="da-msgs"></div></section>
 <section id="da-base"><h3>Partir de</h3><select id="da-depart" aria-label="Partir de cette DA"></select></section>
 <section><h3>Demande à l'IA</h3><textarea id="da-dem" maxlength="600" placeholder="Ex. : des bulles violettes plus grosses, et une écriture plus ronde" aria-label="Ce que tu veux changer"></textarea>
  <div class="idees">${['Plus gros', 'Plus discret', 'Couleurs plus sombres', 'Une autre police', 'Apparition plus douce'].map(t => `<button type="button" class="sec">${t}</button>`).join('')}</div>
  <button type="button" id="da-ia">Modifier avec l'IA</button><p class="rep" aria-live="polite"></p></section>
 <section><h3>Ou règle à la main</h3><div class="regl"></div></section>
 <section id="da-garde"><h3>À qui est cette DA ?</h3><input type="text" id="da-qui" maxlength="30" placeholder="Nom du streamer" aria-label="Nom du streamer"><p class="rep">Ses prochains clips fun la prendront tout seuls.</p></section>
 </div></div><div class="bas"><button type="button" class="sec" id="da-oubli">Supprimer cette DA</button><button type="button" class="sec" id="da-non">Fermer</button><button type="button" id="da-ok">Enregistrer la DA</button><button type="button" id="da-refait">Refaire le clip</button></div></dialog>`);
const E2 = $('#dadlg'), q = s => E2.querySelector(s);
let etat = null, minuteur = 0;
const COUL = {couleur: 'Couleur 1', couleur2: 'Couleur 2', fond_couleur: 'Fond', carte_fond: 'Messages', carte_texte: 'Texte des messages', sous_titres_couleur: 'Sous-titres', titre_fond: 'Titre'},
      CHOIX = {police: 'Police des messages', police_titre: 'Police du titre', police_sous_titres: 'Police des sous-titres', carte: 'Forme des messages', fond: 'Décor', entree: 'Apparition'},
      NOMS = {bulle: 'Bulle', papier: 'Papier scotché', sms: 'Conversation', trait: 'Texte et trait', fenetre: 'Fenêtre de vieux PC', bd: 'Bulle de BD', flou: 'Jeu flouté', uni: 'Couleur unie',
        degrade: 'Dégradé', points: 'Trame de points', ressort: 'Avec rebond', glisse: 'Glisse', tampon: 'Tampon', coupe: 'D\'un coup'},
      TAILLE = {carte_taille: ['Taille des messages', 36, 110], sous_titres_taille: ['Taille des sous-titres', 56, 170], arrondi: ['Arrondi des messages', 0, 90], cam_arrondi: ['Arrondi de la cam', 0, 160], cam_marge: ['Marge de la cam', 0, 80], angle: ['Inclinaison', 0, 6]};
function vue() {
  clearTimeout(minuteur);
  const e = etat;
  minuteur = setTimeout(async () => {
    q('.vue').classList.add('att');
    try { const u = await image(e.da); if (etat === e) q('.vue img').src = u; } catch (x) { toast(x.message, 1); }
    q('.vue').classList.remove('att');
  }, 140);
}
function reglages() {
  const da = etat.da, op = (l, v) => l.map(x => `<option value="${esc(x)}" ${x === v ? 'selected' : ''}>${esc(NOMS[x] || x)}</option>`).join('');
  const src = {carte: L.cartes, fond: L.fonds, entree: L.entrees};
  q('.regl').innerHTML = Object.entries(COUL).map(([k, n]) => `<label>${n}<input type="color" data-k="${k}" value="${da[k]}"></label>`).join('')
    + Object.entries(CHOIX).map(([k, n]) => `<label>${n}<select data-k="${k}">${op(src[k] || L.polices, da[k])}</select></label>`).join('')
    + Object.entries(TAILLE).map(([k, [n, a, b]]) => `<label>${n}<input type="range" data-k="${k}" min="${a}" max="${b}" step="${k === 'angle' ? .5 : 1}" value="${da[k]}"></label>`).join('')
    + `<label>Bruit des messages<input type="range" data-k="son_commentaires" min="0" max="2" step=".25" value="${da.son_commentaires}"></label>`;
  $$('[data-k]', E2).forEach(i => i.oninput = () => { etat.da = {...etat.da, [i.dataset.k]: i.type === 'range' ? +i.value : i.value}; vue(); });
}
async function editeur({da, streamer, apres, clip, dossier}) {
  await liste();
  etat = {da: {...da}, apres, clip, dossier};
  q('#da-t').textContent = clip ? 'Modifier ce clip fun' : 'Modifier la DA';
  q('#da-clip').hidden = q('#da-base').hidden = !clip;
  q('#da-refait').hidden = !clip;
  q('#da-ok').classList.toggle('sec', !!clip);
  q('#da-qui').value = streamer || '';
  q('#da-oubli').hidden = !!clip || !da.streamer;
  q('#da-dem').value = ''; $$('.rep', E2)[0].textContent = '';
  if (clip) {
    const s = clip.fun.scene;
    q('#da-titre').value = s.titre || '';
    q('#da-msgs').innerHTML = s.messages.map((m, i) => `<label class="msg"><input type="checkbox" class="k-int" data-m="${i}" checked><span><b>${esc(m.auteur)}</b> ${esc(m.texte)}</span></label>`).join('') || '<p class="rep">Aucun message du chat dans ce clip.</p>';
    q('#da-msgs').innerHTML += (s.anims || []).map((a, i) => `<label class="msg"><input type="checkbox" class="k-int" data-an="${i}" checked><span><b>Animation</b> ${esc(a.objets.map(o => o.nom).join(', '))}</span></label>`).join('');
    const cr = [...new Set((s.anims || []).flatMap(a => a.objets.map(o => o.credit)).filter(Boolean))];
    if (cr.length) q('#da-msgs').innerHTML += `<p class="rep">Photos à créditer dans la description : ${esc(cr.join(' ; '))}</p>`;
    q('#da-depart').innerHTML = `<option value="">La DA actuelle du clip</option>` + [...L.miennes, ...L.bases].map(x => `<option value="${esc(x.id)}">${esc(x.da.streamer || x.da.nom)}</option>`).join('');
    q('#da-depart').onchange = e => { etat.da = {...(e.target.value ? trouve(e.target.value).da : clip.fun.da)}; reglages(); vue(); };
  }
  reglages(); vue(); E2.showModal();
  if (matchMedia('(pointer:coarse)').matches) document.activeElement?.blur();  // sinon le clavier du téléphone cache l'aperçu
}
$$('.idees button', E2).forEach(b => b.onclick = () => { q('#da-dem').value = b.textContent; q('#da-ia').click(); });
q('#da-ia').onclick = async () => {
  const b = q('#da-ia'), rep = $$('.rep', E2)[0], e = etat;
  if (!q('#da-dem').value.trim()) return q('#da-dem').focus();
  b.disabled = true; b.textContent = 'L\'IA réfléchit…';
  try { const r = await api('/api/fun/ia', {method: 'POST', body: JSON.stringify({da: e.da, demande: q('#da-dem').value})}); if (etat === e) { e.da = {...r.da, streamer: e.da.streamer}; rep.textContent = r.explication; reglages(); vue(); } }
  catch (x) { rep.textContent = x.message; }
  b.disabled = false; b.textContent = 'Modifier avec l\'IA';
};
q('#da-non').onclick = () => E2.close();
q('#da-ok').onclick = async () => {
  if (!q('#da-qui').value.trim()) { toast('Écris le nom du streamer', 1); return q('#da-qui').focus(); }
  try {
    const r = await api('/api/fun/da', {method: 'POST', body: JSON.stringify({streamer: q('#da-qui').value, da: etat.da})});
    await liste(true); toast('DA enregistrée pour ' + r.da.streamer);
    if (!etat.clip) { E2.close(); etat.apres && etat.apres(r.id); }
  } catch (x) { toast(x.message, 1); }
};
q('#da-oubli').onclick = async () => {
  if (!confirm('Supprimer la DA de ' + etat.da.streamer + ' ?')) return;
  const x = L.miennes.find(m => m.da.streamer === etat.da.streamer);
  try { await api('/api/fun/da/' + encodeURIComponent(x.id.slice(2)), {method: 'DELETE'}); await liste(true); E2.close(); etat.apres && etat.apres('streamer'); } catch (e) { toast(e.message, 1); }
};
q('#da-refait').onclick = async () => {
  const {clip, dossier, da} = etat, b = q('#da-refait');
  b.disabled = true;
  try {
    const j = await api('/api/fun/refaire', {method: 'POST', body: JSON.stringify({dossier, fichier: clip.fichier, da, titre: q('#da-titre').value, sans: $$('[data-m]', E2).filter(i => !i.checked).map(i => +i.dataset.m), sans_anims: $$('[data-an]', E2).filter(i => !i.checked).map(i => +i.dataset.an)})});
    E2.close(); toast('Le clip se refait, environ 1 minute');
    const t = setInterval(async () => {
      const e = await api('/api/etat').catch(() => null);
      if (!e) return;  // coupure passagère : on redemandera
      const x = (e.jobs || []).find(x => x.id === j.id);
      if (x && ['en cours', 'en attente'].includes(x.etat)) return;
      clearInterval(t);
      if (!x || x.etat !== 'terminé') return toast((x && x.etape) || 'Le clip n\'a pas pu être refait', 1);
      toast('Clip refait'); charger();
      if (MAN && MAN._d === dossier) { await voir(dossier); $$('#vclips video').forEach(v => { v.src += (v.src.includes('?') ? '&' : '?') + 't=' + Date.now(); v.poster += '&t=' + Date.now(); }); }
    }, 2000);
  } catch (x) { toast(x.message, 1); }
  b.disabled = false;
};
// « Modifier » sur un clip fun ouvre cette fenêtre, pas le Studio (fait pour les clips de jeu)
const ed = window.editer;
window.editer = (d, f, ...r) => {
  const c = ((MAN && MAN.clips) || []).find(x => x.fichier === f);
  return c && c.fun ? editeur({da: c.fun.da, streamer: MAN.streamer, clip: c, dossier: d}) : ed(d, f, ...r);
};
// Réglages : les DA hors analyse
{ const s = $('#styles'); if (s) { s.closest('.cnx').insertAdjacentHTML('afterbegin', `<div class="bloc-cnx large da-bloc" id="da-regl"></div>`);
  const p = page; page = x => { p(x); if (x === 'reglages') grille($('#da-regl'), choix, garde).then(() => $('#da-regl h3').outerHTML = '<h2>Habillage des clips fun</h2>').catch(() => {}); };
  $$('nav button').forEach(b => b.onclick = () => page(b.dataset.p)); } }
})();
