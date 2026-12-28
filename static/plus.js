/* Page « Auto » (chaînes suivies, place sur le disque) et, sur chaque clip, « Demander à l'IA » / « Supprimer ». */
(() => {
const go = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' Go' : Math.round(n / 1e6) + ' Mo';
const envoi = (u, corps, methode = 'POST') => api(u, {method: methode, body: corps ? JSON.stringify(corps) : undefined});
const quand = ts => new Date(ts * 1000).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'});

function chaines(liste) {
  vus.veille = '';
  $('#vl-liste').innerHTML = liste.length ? liste.map(c => `<div class="vl-ligne${c.actif ? '' : ' off'}"><div><b>${esc(c.nom)}</b>
   <span class="doux">${esc(c.jeu === 'auto' ? 'Jeu repéré tout seul' : E.jeux?.[c.jeu] || c.jeu)}${/fun/.test(c.avec) ? ' + clips fun' : ''}${/jeux/.test(c.avec) ? ' + mini-jeux' : ''}, ${c.nb ? c.nb + ' clips par VOD' : 'nombre de clips automatique'}${c.publier ? ', publiés tout seuls' : ''}.
   ${c.actif ? 'Vérifiée à ' + quand(c.dernier_passage) : 'En pause'}${c.erreur ? '. Erreur : ' + esc(c.erreur) : ''}</span></div>
   <button class="sec" data-actif="${c.id}">${c.actif ? 'Pause' : 'Reprendre'}</button><button class="sec" data-retirer="${c.id}">Retirer</button></div>`).join('')
    : '<p class="doux">Aucune chaîne suivie pour l\'instant.</p>';
  $$('#vl-liste [data-actif]').forEach(b => b.onclick = async () => chaines(await envoi(`/api/veille/${b.dataset.actif}/actif`)));
  $$('#vl-liste [data-retirer]').forEach(b => b.onclick = async () => chaines(await envoi('/api/veille/' + b.dataset.retirer, null, 'DELETE')));
}
async function disque() {
  const s = await api('/api/stockage');
  $('#st-etat').textContent = `VOD gardées : ${go(s.vod)}. Clips : ${go(s.clips)}.`;
}
const jour = ts => new Date(ts * 1000).toLocaleString('fr-FR', {weekday: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'});
const ETATS = {a_valider: () => 'À valider', programme: x => (x.essais ? 'Nouvel essai ' : 'Prévu ') + jour(x.quand), attente: () => 'En attente : reconnecte YouTube, il partira tout seul', envoi: () => 'Envoi en cours', publie: () => 'Publié', echec: x => 'Échec : ' + esc(x.message)};
function programme(r) {
  const p = r.prefs; vus.programme = '';
  $('#pg-mode').value = p.mode; $('#pg-heures').value = p.heures.join(', ');
  $('#pg-notif').checked = p.notif; $('#pg-demarrage').checked = r.demarrage;
  $('#pg-essai').disabled = !p.notif;
  $('#pg-sujet').innerHTML = p.notif ? `Installe l'application gratuite « ntfy » sur ton téléphone, touche « + » et abonne-toi à : <b>${esc(p.sujet)}</b>` : 'Gratuit, sans compte, avec l\'application « ntfy ».';
  const bouton = (x, a, t) => `<button class="sec" data-x="${x.id}" data-a="${a}">${t}</button>`;
  $('#pg-liste').innerHTML = r.liste.slice().reverse().map(x => `<div class="vl-ligne"><video src="/clips/${encodeURIComponent(x.dossier)}/${x.fichier.split('/').map(encodeURIComponent).join('/')}#t=0.5" preload="metadata" muted controls></video>
   <div><b>${esc(x.titre)}</b><span class="doux">${ETATS[x.etat](x)}</span></div>
   ${x.etat === 'a_valider' ? bouton(x, 'garder', 'Garder') + bouton(x, 'jeter', 'Jeter') : ''}
   ${x.etat === 'programme' || x.etat === 'echec' ? bouton(x, 'maintenant', x.etat === 'echec' ? 'Réessayer' : 'Publier maintenant') : ''}
   ${x.etat !== 'a_valider' && x.etat !== 'envoi' ? bouton(x, 'retirer', 'Retirer') : ''}</div>`).join('');
  $$('#pg-liste [data-x]').forEach(b => b.onclick = async () => {
    if (b.dataset.a === 'jeter' && !confirm('Jeter ce clip ? Il sera supprimé de ton PC.')) return;
    occupe(b, '…', async () => programme(await envoi(`/api/programme/${b.dataset.x}/${b.dataset.a}`)));
  });
}
const regle = async corps => { try { programme(await envoi('/api/programme/prefs', corps)); } catch (e) { alert(e.message); } };
$('#pg-mode').onchange = () => regle({mode: $('#pg-mode').value});
$('#pg-heures').onchange = () => regle({heures: $('#pg-heures').value});
$('#pg-notif').onchange = () => regle({notif: $('#pg-notif').checked});
$('#pg-essai').onclick = () => occupe($('#pg-essai'), 'Envoi…', () => envoi('/api/programme/essai-notif'));
$('#pg-demarrage').onchange = async () => { try { programme(await envoi('/api/demarrage', {actif: $('#pg-demarrage').checked})); } catch (e) { alert(e.message); } };

// rien n'est redessiné si rien n'a changé : l'onglet s'ouvre sur ce qu'il montrait déjà
const vus = {}, neuf = async (n, f) => { const j = await api('/api/' + n), c = JSON.stringify(j); if (vus[n] !== c) { f(j); vus[n] = c; } };
window.autoAff = () => auto();
async function auto() {
  $('#vl-jeu').innerHTML = '<option value="auto">Repéré tout seul</option>' + Object.entries(E.jeux || {}).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  $('#vl-jeu').value = 'auto';
  try { await Promise.all([neuf('veille', chaines), neuf('programme', programme), disque()]); } catch (e) { $('#vl-etat').textContent = e.message; }
}
const occupe = async (b, texte, f) => {
  const avant = b.textContent; b.disabled = true; b.textContent = texte;
  try { await f(); } catch (e) { alert(e.message); } finally { b.disabled = false; b.textContent = avant; }
};
$('#vl-ajouter').onclick = () => occupe($('#vl-ajouter'), 'Recherche de la chaîne…', async () => {
  await envoi('/api/veille', {lien: $('#vl-lien').value, jeu: $('#vl-jeu').value, avec: [$('#vl-mini').checked && 'jeux', $('#vl-fun').checked && 'fun'].filter(Boolean).join(','), nb: +$('#vl-nb').value || 0,
    publier: $('#vl-publier').checked, derniere: $('#vl-derniere').checked});
  $('#vl-lien').value = ''; chaines(await api('/api/veille'));
});
$('#vl-verifier').onclick = () => occupe($('#vl-verifier'), 'Vérification…', async () => chaines(await envoi('/api/veille/verifier')));
$('#st-vider').onclick = () => confirm('Supprimer toutes les VOD gardées ? Tes clips restent, mais tu ne pourras plus les retoucher.') &&
  occupe($('#st-vider'), 'Suppression…', async () => { const r = await envoi('/api/vods', null, 'DELETE'); await disque(); $('#st-etat').textContent += ` ${go(r.libere)} libérés.`; });

const p2 = page; page = function (p) { p2(p); if (p === 'auto') auto(); };

// suivi en direct : temps restant, une barre par étape, et la VOD entière avec ce qui y a été trouvé
const duree = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}` : `${Math.max(1, Math.round(s / 60))} min`;
let etapesOuvertes = false;
document.addEventListener('toggle', e => { if (e.target.className === 'etapes-d') etapesOuvertes = e.target.open; }, true);
// complète la page du suivi avant qu'elle soit affichée (directAff dans index.html)
window.enDirect = page => {
  const j = (E.jobs || []).find(x => x.id === DIRECT), bloc = page.querySelector('.direct');
  if (!j || !bloc) return;
  const d = j.direct || {}, total = d.duree || 0, enCoursJ = j.etat === 'en cours';
  page.querySelectorAll('.etapes-l li').forEach(li => {
    const p = li.classList.contains('fait') ? 1 : li.classList.contains('cour') ? j.progres : 0;
    li.querySelector('.barre-p')?.remove();
    li.children[1].insertAdjacentHTML('beforeend', `<div class="barre-p${p == null ? ' vague' : ''}"><i style="width:${p == null ? 30 : Math.round(p * 100)}%"></i></div>`);
    li.insertAdjacentHTML('beforeend', `<b class="et-pct">${p == null ? '' : Math.round(p * 100) + ' %'}</b>`);
  });
  if (!enCoursJ) return;
  // le haut (pourcentage, image, ce qu'il fait) est déjà affiché au-dessus : pas de deuxième en-tête
  bloc.querySelector('.tete')?.remove();
  const liste = bloc.querySelector('.etapes-l');
  if (liste) {
    const det = document.createElement('details'); det.className = 'etapes-d'; det.open = etapesOuvertes;
    det.innerHTML = '<summary>Voir le détail des étapes</summary>';
    liste.before(det); det.append(liste);
  }
  // estimation : au rythme suivi depuis le début ; affichée seulement quand elle veut dire quelque chose
  const ecoule = Date.now() / 1000 - (j.debut_ts || Date.now() / 1000), avancee = j.pct > 5 && ecoule > 45 ? ecoule * 100 / j.pct : null, prevu = total && j.ratio ? total * j.ratio : null;
  // total : d'abord les temps déjà mesurés sur ce PC, puis de plus en plus le rythme de ce traitement
  const w = Math.min(1, (j.pct || 0) / 100), brut = avancee && prevu ? w * avancee + (1 - w) * prevu : avancee || prevu;
  const tout = brut ? Math.max(brut, ecoule + 30) : null, reste = tout ? tout - ecoule : null;
  const detection = /^(Détection|Vérification)/.test(j.etape || '');
  const x = t => Math.min(100, Math.max(0, t / total * 100)).toFixed(2) + '%';
  const points = (l, c) => (l || []).map(t => `<i class="${c}" style="left:${x(t)}" title="${hms(t)}"></i>`).join('');
  const carte = !total ? '' : `<div class="vod-barre">${detection ? `<span class="lu" style="width:${x(d.de || 0)}"></span>` : ''}
    ${(d.passages || []).map(([a, b]) => `<span class="pris" style="left:${x(a)};width:max(3px,${x(b - a)})" title="${hms(a)}"></span>`).join('')}
    ${points(d.kills, 'kill')}${points(d.morts, 'mort')}<em style="left:${x(d.de || 0)}"></em></div>
    <p class="doux">${detection ? `${hms(d.de || 0)} analysées sur ${hms(total)}` : `VOD de ${hms(total)}`}${d.kills ? `. ${d.kills.length} actions trouvées` : ''}${d.passages ? `, ${d.passages.length} passages retenus` : ''}.</p>
    <div class="vod-legende"><span class="leg-kill">action</span><span class="leg-mort">mort</span><span class="leg-pris">passage retenu</span></div>`;
  bloc.insertAdjacentHTML('afterbegin', `<div class="vod"><div class="vod-tete"><b>${reste ? 'Encore environ ' + duree(reste) : 'Calcul du temps restant…'}</b><span>${tout ? 'environ ' + duree(tout) + ' au total · ' : ''}écoulé : ${hms(ecoule)}</span></div>${carte}</div>`);
};

// ---------- cam et rang tracés à la souris ----------
const zones = {facecam: null, rang_zone: null, killfeed_zone: null}, NOMS = {facecam: 'Cam', rang_zone: 'Rang', killfeed_zone: 'Kill feed'};
let studio = null;
const  imgCam = $('#cam-img'), scene = $('#cam-scene');
let zone = 'facecam', depart = null, video = null;
function dessine() {
  scene.querySelectorAll('.cam-rect').forEach(e => e.remove());
  for (const [k, z] of Object.entries(zones)) {
    if (!z) continue;
    const [x, y, w, h] = z, e = document.createElement('div');
    e.className = 'cam-rect' + (k === 'facecam' ? '' : ' rang'); e.textContent = NOMS[k];
    Object.assign(e.style, {left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%'});
    scene.append(e);
  }
}
const point = ev => { const r = imgCam.getBoundingClientRect(); return [Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height))]; };
scene.onpointerdown = ev => { if (!imgCam.naturalWidth) return; ev.preventDefault(); scene.setPointerCapture(ev.pointerId); depart = point(ev); };
scene.onpointermove = ev => { if (!depart) return; const [x, y] = point(ev); zones[zone] = [Math.min(x, depart[0]), Math.min(y, depart[1]), Math.abs(x - depart[0]), Math.abs(y - depart[1])]; dessine(); };
scene.onpointerup = () => { depart = null; if (zones[zone] && (zones[zone][2] < .02 || zones[zone][3] < .02)) { zones[zone] = null; dessine(); } };
$$('#cam-dlg [data-zone]').forEach(b => b.onclick = () => { zone = b.dataset.zone; $$('#cam-dlg [data-zone]').forEach(x => x.classList.toggle('on', x === b)); });

let dureeProjet = 0;
async function imageProjet() {
  const d = $('#cam-projet').value; if (!d) return;
  imgCam.src = `/api/image/${encodeURIComponent(d)}?t=${(dureeProjet * $('#cam-temps').value / 100).toFixed(1)}`;
}
$('#cam-projet').onchange = async () => {
  video = null; $('#cam-fichier').value = ''; $('#cam-etat').textContent = '';
  if (!$('#cam-projet').value) return;
  try { dureeProjet = (await api(`/api/image/${encodeURIComponent($('#cam-projet').value)}/info`)).duree; imageProjet(); }
  catch (e) { $('#cam-etat').textContent = e.message; }
};
$('#cam-fichier').onchange = () => {
  const f = $('#cam-fichier').files[0]; if (!f) return;
  $('#cam-projet').value = ''; $('#cam-etat').textContent = '';
  const url = URL.createObjectURL(f);  // le fichier reste dans le navigateur : rien n'est copié
  if (f.type.startsWith('image/')) { video = null; imgCam.src = url; return; }
  video = document.createElement('video'); video.muted = true; video.preload = 'auto';
  video.onloadeddata = () => { video.currentTime = video.duration * $('#cam-temps').value / 100; };
  video.onseeked = () => { const c = document.createElement('canvas'); c.width = video.videoWidth; c.height = video.videoHeight; c.getContext('2d').drawImage(video, 0, 0); imgCam.src = c.toDataURL('image/jpeg', .85); };
  video.onerror = () => { $('#cam-etat').textContent = 'Le navigateur ne lit pas cette vidéo : fais plutôt une capture d\'écran.'; };
  video.src = url;
};
$('#cam-temps').onchange = () => { if (video) video.currentTime = video.duration * $('#cam-temps').value / 100; else imageProjet(); };
imgCam.onerror = () => { if (imgCam.getAttribute('src')) $('#cam-etat').textContent = 'Image introuvable à ce moment.'; };

function choisirZone(z) { zone = z; $$('#cam-dlg [data-zone]').forEach(x => x.classList.toggle('on', x.dataset.zone === z)); }
function ouvrirCam(o) {
  studio = o && o.dossier ? o : null; choisirZone(studio ? studio.zone : 'facecam');
  $$('#cam-auto,#cam-rien,#cam-sansrang,#cam-fichier').forEach(e => (e.closest('label') || e).hidden = !!studio);
  const c = E.config, fr = z => Array.isArray(z) && z.every(v => v <= 1) ? [...z] : null;
  const st = studio ? studio.st : c;
  zones.facecam = fr(studio ? st.facecam_zone : c.facecam); zones.rang_zone = fr(st.rang_zone); zones.killfeed_zone = fr(st.killfeed_zone);
  // en mémoire : [x, y, l, h] pour la cam, [x0, y0, x1, y1] pour le rang et le kill feed
  for (const k of ['rang_zone', 'killfeed_zone']) if (zones[k]) zones[k] = [zones[k][0], zones[k][1], zones[k][2] - zones[k][0], zones[k][3] - zones[k][1]];
  dessine();
  const projets = [...new Map((E.jobs || []).filter(j => j.dossier && j.etat === 'terminé').map(j => [j.dossier, j.titre || j.nom])).entries()];
  $('#cam-projet').innerHTML = '<option value="">Choisir…</option>' + projets.map(([d, t]) => `<option value="${esc(d)}">${esc(t)}</option>`).join('');
  $('#cam-etat').textContent = ''; $('#cam-dlg').showModal();
  if (studio) { $('#cam-projet').value = studio.dossier; api(`/api/image/${encodeURIComponent(studio.dossier)}/info`).then(i => { dureeProjet = i.duree; $('#cam-temps').value = studio.t / i.duree * 100; video = null; imgCam.src = `/api/image/${encodeURIComponent(studio.dossier)}?t=${studio.t.toFixed(1)}`; }).catch(e => { $('#cam-etat').textContent = e.message; }); }
}
const poseCam = async (corps, texte) => {
  try { E.config = await envoi('/api/config', corps); regs(); $('#cam-etat').textContent = texte; } catch (e) { $('#cam-etat').textContent = e.message; }
};
$('#cam-ouvrir').onclick = () => ouvrirCam(); window.ouvrirCam = ouvrirCam;
$('#cam-ok').onclick = () => {
  const corps = {};
  for (const [k, z] of Object.entries(zones)) if (z) corps[k] = (k === 'facecam' ? z : [z[0], z[1], z[0] + z[2], z[1] + z[3]]).map(v => +v.toFixed(4));
  if (!Object.keys(corps).length) { $('#cam-etat').textContent = 'Trace d\'abord un rectangle sur l\'image.'; return; }
  if (studio) { studio.ok(corps); $('#cam-dlg').close(); return; }
  poseCam(corps, 'Enregistré : utilisé pour tes prochaines vidéos.');
};
$('#cam-auto').onclick = () => { zones.facecam = null; dessine(); poseCam({facecam: 'auto'}, 'La cam sera cherchée automatiquement.'); };
$('#cam-rien').onclick = () => { zones.facecam = null; dessine(); poseCam({facecam: 'aucune'}, 'Les clips seront montés sans cam.'); };
$('#cam-sansrang').onclick = () => { zones.rang_zone = zones.killfeed_zone = null; dessine(); poseCam({rang_zone: null, killfeed_zone: null}, 'Aucune zone tracée ne sera ajoutée.'); };
$('#cam-fermer').onclick = () => $('#cam-dlg').close();

// ---------- styles de montage prêts à l'emploi ----------
const BASE = {sous_titres: true, police_sous_titres: 'Poppins Black', couleur_mot: ''};
const STYLES = [
  ['Sobre', 'Petits sous-titres fixes, peu de sons', {...BASE, taille_sous_titres: 76, anim_sous_titres: false, pop_intro: false, coupes_dynamiques: false, volume_bruitage: .3, effets_ia: false, bruitages_situation: false, effets_max: 0}],
  ['Classique', 'Le montage de base', {...BASE, taille_sous_titres: 96, anim_sous_titres: true, pop_intro: true, coupes_dynamiques: true, volume_bruitage: .6, effets_ia: true, bruitages_situation: true, effets_max: 2}],
  ['Dynamique', 'Plus d\'effets et de sons, mot coloré', {...BASE, couleur_mot: '&H0000D7FF', taille_sous_titres: 104, anim_sous_titres: true, pop_intro: true, coupes_dynamiques: true, volume_bruitage: .8, effets_ia: true, bruitages_situation: true, effets_max: 4}],
  ['Texte géant', 'Sous-titres en grand', {...BASE, police_sous_titres: 'Anton', taille_sous_titres: 132, anim_sous_titres: true, pop_intro: true, coupes_dynamiques: true, volume_bruitage: .6, effets_ia: true, bruitages_situation: true, effets_max: 2}]];
function styles() {
  $('#styles').innerHTML = STYLES.map(([nom, texte, v], i) => `<button type="button" data-s="${i}" class="${Object.entries(v).every(([k, x]) => (E.config?.[k] ?? '') === x) ? 'on' : ''}">
    <span class="st-ecran"><em style="font-family:'${v.police_sous_titres}',system-ui;font-weight:900;font-size:${(v.taille_sous_titres / 9).toFixed(1)}cqw">QUEL <span style="color:${v.couleur_mot ? '#ffd700' : '#fff'}">CLUTCH</span></em></span><b>${nom}</b><small>${texte}</small></button>`).join('');
  $$('#styles button').forEach(b => b.onclick = async () => { E.config = await envoi('/api/config', STYLES[b.dataset.s][2]); regs(); });
}
const r0 = regs; regs = function () { r0(); styles(); };
if (E.config) styles();

// ---------- pourquoi ce clip a été choisi ----------
function raison(c) {
  const l = c.parts || [c], max = k => Math.max(0, ...l.map(p => +p[k] || 0)), r = [];
  const serie = Math.max(0, ...l.map(p => (p.kills || []).length));
  if (serie >= 2) r.push(['', '', 'doublé', 'triplé', 'quadruplé'][serie] || serie + ' actions d\'affilée');
  else if (serie === 1) r.push('une action');
  if (max('reaction_db') >= 18) r.push('réaction forte');
  if (max('rage') > 0) r.push('tu t\'énerves');
  if (max('rires') > 0) r.push('tu ris');
  if (l.some(p => p.chat || /chat/i.test(p.type || ''))) r.push('tu réponds au chat');
  if (l.some(p => p.type === 'moment' && !(p.kills || []).length)) r.push('moment fort au son');
  const f = c.faceit;
  if (f) for (const p of (f.pros_face || []).slice(0, 2)) {
    const n = (p.majors || []).length;
    r.push(`${(f.pros_tues || []).includes(p.nom) ? 'tu tues' : 'contre'} ${p.nom}, ${p.ancien ? 'ancien pro' : 'pro'}${p.equipe ? ' (' + p.equipe + ')' : ''}${n ? `, ${n} Major${n > 1 ? 's gagnés' : ' gagné'}` : p.nb_gros ? `, ${p.nb_gros} grand${p.nb_gros > 1 ? 's tournois gagnés' : ' tournoi gagné'}` : ''}`);
  }
  if (max('avis_ia') > 0) r.push(`note de l'IA ${max('avis_ia')}/5`);
  return r.join(', ');
}

// ---------- miniatures animées dans la liste des projets ----------
const vignettes = new Map();
let file = Promise.resolve();  // un projet à la fois : trente demandes d'un coup bloquaient le reste de la page
const tour = f => { const r = file.then(f); file = r.catch(() => {}); return r; };
async function vignette(dossier) {
  if (!vignettes.has(dossier)) vignettes.set(dossier, tour(() => api('/api/clips/' + encodeURIComponent(dossier))).then(m => {
    const c = m.clips[0]; if (!c) return null;
    return Object.assign(document.createElement('img'), {alt: '', src: `/api/vignette?f=${encodeURIComponent(dossier + '/' + c.fichier)}`});
  }).catch(() => null));
  return vignettes.get(dossier);
}
function miniatures() {
  const pris = new Set();
  $$('#jobs .job').forEach(j => {
    const d = (j.getAttribute('onclick') || '').match(/^voir\('(.+)'\)$/)?.[1];
    if (!d || pris.has(d)) return;  // un même projet modifié plusieurs fois : une seule miniature animée
    pris.add(d);
    vignette(d).then(v => { const z = j.querySelector('.vign'); if (v && z && j.isConnected && z.firstChild !== v) { z.classList.add('anim'); z.replaceChildren(v); } });
  });
}
const j0 = jobs; jobs = function () { j0(); miniatures(); };

// boutons ajoutés sous chaque clip
let cible = null;
function boutons() {
  $$('#vclips .clip .btns:not([data-plus])').forEach(z => {
    z.dataset.plus = 1;
    const a = z.querySelector('a[download]'); if (!a) return;
    const d = MAN._d, f = decodeURIComponent(a.getAttribute('href').split('/').pop());
    const ia = Object.assign(document.createElement('button'), {type: 'button', className: 'sec', textContent: 'Demander à l\'IA'});
    ia.onclick = () => { if (((MAN.clips || []).find(x => x.fichier === f) || {}).fun) return editer(d, f); cible = {d, f}; $('#ic-demande').value = ''; $('#ic-etat').textContent = ''; $('#ic-dlg').showModal(); };
    const sup = Object.assign(document.createElement('button'), {type: 'button', className: 'sec', textContent: 'Supprimer'});
    sup.onclick = async () => { if (!confirm('Supprimer ce clip pour de bon ?')) return; try { await envoi('/api/clip/supprimer', {dossier: d, fichier: f}); await voir(d); } catch (e) { alert(e.message); } };
    z.append(ia, sup);
    const clip = (MAN.clips || []).find(x => x.fichier.split('/').pop() === f), pourquoi = clip && raison(clip);
    if (pourquoi) z.insertAdjacentHTML('beforebegin', `<span class="pourquoi">Choisi pour : ${esc(pourquoi)}</span>`);
  });
}
new MutationObserver(boutons).observe($('#vclips'), {childList: true});
$('#ic-go').onclick = () => occupe($('#ic-go'), 'L\'IA réfléchit…', async () => {
  const r = await envoi('/api/ia/clip', {dossier: cible.d, fichier: cible.f, demande: $('#ic-demande').value});
  $('#ic-etat').textContent = r.explication + (r.lance ? ' Le clip est en train d\'être refait, suis-le dans Projets.' : ' Rien à refaire.');
  if (r.lance && window.charger) charger();
});
$('#ic-fermer').onclick = () => $('#ic-dlg').close();
})();
