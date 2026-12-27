/* Couche « site » : la page est celle de l'app, et le travail se fait sur le PC de la personne.
   Relié (html.pc) : la page parle à Rushvod sur http://127.0.0.1:8780, avec les clés données par la fenêtre Windows « Autoriser ».
   Pas relié : une vitrine vide ; tout ce qui demande le PC propose de le relier. Rien ne part ailleurs que sur ce PC. */
(() => {
if (window.top !== window.self) { document.documentElement.hidden = true; try { window.top.location = location.href; } catch (e) {} throw Error('Rushvod ne s\'affiche pas dans un autre site.'); }
const SETUP = 'https://github.com/sencerlever-oss/rushvod/releases/latest/download/Rushvod-Setup.exe';
const PC = window.CC_PC || 'http://127.0.0.1:8780';
const VOD = /^https:\/\/(www\.|m\.)?(twitch\.tv|youtube\.com|youtu\.be)\/[\w\-./?=&%]{1,300}$/;
const windows = /Windows/.test(navigator.userAgent), html = document.documentElement;
const jours = [...Array(14)].map((_, i) => [new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10), 0]);
const VIDE = {
  '/api/etat': window.CC_ETAT, '/api/fun/da': window.CC_FUN, '/api/publications': [], '/api/veille': [], '/api/stockage': {vod: 0, clips: 0},
  '/api/programme': {prefs: {mode: 'main', heures: [], notif: false, sujet: ''}, liste: [], demarrage: false}, '/api/liaison/acces': {site: '', nombre: 0},
  '/api/stats': {production: {projets: 0, duree_vod: 0, clips: 0, duree_clips: 0, jours, par_jeu: [], par_type: [], notes: [0, 0, 0, 0, 0]}, publications: []},
  '/api/effets': {types: {}, bonus: [], polices: [], mes_sons: [], visuels: [], musiques_edit: [], sons: [], durees: {}, memes: [], references: []},
};
const vrai = window.fetch.bind(window), dodo = ms => new Promise(r => setTimeout(r, ms));
let cles = null, pc = false, vieille = false;
try { cles = JSON.parse(localStorage.cc_pc || 'null'); } catch (e) {}
const garder = c => { cles = c; try { c ? localStorage.cc_pc = JSON.stringify(c) : localStorage.removeItem('cc_pc'); } catch (e) {} };
const entete = h => { const x = new Headers(h || {}); if (cles) x.set('X-Clutchcut', cles.cle); return x; };
// l'app répond-elle ? null si elle est éteinte ou si le navigateur bloque
const appel = ms => { const a = new AbortController(), t = setTimeout(() => a.abort(), ms);
  return vrai(PC + '/api/liaison', {headers: entete(), signal: a.signal, cache: 'no-store'}).then(r => r.ok ? r.json() : null).then(j => j?.app === 'clutchcut' ? j : null).catch(() => null).finally(() => clearTimeout(t)); };
const plusVieux = (a, b) => { const n = v => String(v).split('.').map(Number), [x, y] = [n(a), n(b)]; for (let i = 0; a && b && i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i]; return false; };
// jamais contactée avant que la personne ait relié son PC : le navigateur ne pose donc aucune question en arrivant sur le site
// sans compte connecté, le site reste une vitrine : les projets du PC ne s'affichent pas
const compte = window.CC_COMPTE;
const pret = cles && windows && compte.connecte ? appel(8000).then(j => { pc = !!j?.autorise; html.classList.toggle('pc', pc); vieille = pc && plusVieux(j.version, window.CC_VERSION); if (j && !pc) garder(null); return pc; }) : Promise.resolve(false);

html.classList.add('site'); window.CC_PRET = pret;

// ---------- ce que la page demande au « serveur » ----------
const chemin = u => typeof u === 'string' && /^\/(api|clips)\//.test(u);
// projet d'exemple : tout est sur le site (static/demo/), le Studio s'ouvre sans l'app. L'adresse sur le site, ou null.
const demo = u => {
  const [c, q] = u.split('?'), nom = n => encodeURIComponent(decodeURIComponent(n));
  if (c === '/api/clips/demo') return 'static/demo/clips.json';
  if (c === '/api/effets') return 'static/demo/effets.json';
  if (c.startsWith('/clips/demo/')) return 'static/demo/' + c.slice(12);
  if (c.startsWith('/api/son/')) return 'static/demo/sons/' + nom(c.slice(9)) + '.mp3';
  if (c.startsWith('/api/police/')) return 'static/demo/fonts/' + nom(c.slice(12));
  const f = (c === '/api/bande' || c === '/api/vignette') && new URLSearchParams(q).get('f');
  return f && f.startsWith('demo/') ? 'static/demo/' + f.slice(5).replace(/mp4$/, 'jpg') : null;
};
window.fetch = async (u, o = {}) => {
  if (!chemin(u)) return vrai(u, o);
  const c = u.split('?')[0];
  if (await pret) {
    let r;
    try { r = await vrai(PC + u, {...o, headers: entete(o.headers)}); }
    catch (e) { if (c !== '/api/maj' && o.signal?.aborted !== true) perdu(); throw c === '/api/maj' ? e : Error('Rushvod ne répond plus sur ton PC.'); }
    if (r.status === 401) { garder(null); location.reload(); return new Promise(() => {}); }
    return r;
  }
  if ((o.method || 'GET') !== 'GET') {
    if (c === '/api/refaire') { installerDemo(); throw Error('Installe Rushvod pour exporter.'); }
    if (c !== '/api/config') demander();
    return new Promise(() => {});
  }
  if (c === '/api/couvertures') { installerDemo(); throw Error('Installe Rushvod pour créer une couverture.'); }
  if (demo(u)) return vrai(demo(u));
  return new Response(JSON.stringify(VIDE[c] ?? {detail: 'Disponible une fois ton PC relié'}), {status: c in VIDE ? 200 : 404, headers: {'Content-Type': 'application/json'}});
};
const ouvrirXhr = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (m, u, ...r) { const x = chemin(u); ouvrirXhr.call(this, m, x ? PC + u : u, ...r); if (x && cles) this.setRequestHeader('X-Clutchcut', cles.cle); };

// ---------- images, vidéos, sons et polices du PC : mêmes adresses que dans l'app, complétées à la volée ----------
const media = u => pc && chemin(u) ? PC + u + (u.includes('?') ? '&' : '?') + 'cc_l=' + cles.lecture : !pc && chemin(u) && demo(u) || u;
const dansHtml = t => typeof t !== 'string' || !/\/(api|clips)\//.test(t) ? t : !pc ? t
  .replace(/\b(src|poster|href)=(["'])(\/(?:api|clips)\/[^"']*)\2/g, (_, a, q, u) => `${a}=${q}${media(u)}${q}`) : t
  .replace(/<a\b[^>]*>/g, a => /\sdownload\b/.test(a) ? a.replace(/href=(["'])(\/clips\/[^"']*)\1/, (_, q, u) => `href=${q}${media(u)}&telecharger=1${q}`) : a.replace(/href=(["'])(\/api\/[^"']*)\1/, (_, q, u) => `href=${q}${PC + u}${q}`))
  .replace(/<(img|video|audio)\b(?=[^>]*\/(?:api|clips)\/)/g, '<$1 crossorigin="anonymous"')
  .replace(/\b(src|poster)=(["'])(\/(?:api|clips)\/[^"']*)\2/g, (_, a, q, u) => `${a}=${q}${media(u)}${q}`)
  .replace(/url\((["']?)(\/(?:api|clips)\/[^"')]*)\1\)/g, (_, q, u) => `url(${q}${media(u)}${q})`);
const pose = (P, n, f) => { const d = Object.getOwnPropertyDescriptor(P, n); Object.defineProperty(P, n, {...d, set(v) { d.set.call(this, f(v, this)); }}); };
pose(Element.prototype, 'innerHTML', dansHtml);
const inserer = Element.prototype.insertAdjacentHTML;
Element.prototype.insertAdjacentHTML = function (ou, t) { inserer.call(this, ou, dansHtml(t)); };
const source = (v, e) => { if (!chemin(v)) return v; if (!pc) return media(v); e.crossOrigin = 'anonymous'; return media(v); };
pose(HTMLImageElement.prototype, 'src', source); pose(HTMLMediaElement.prototype, 'src', source); pose(HTMLVideoElement.prototype, 'poster', media);
window.Audio = class { constructor(u) { const a = document.createElement('audio'); if (u !== undefined) { a.preload = 'auto'; a.src = u; } return a; } };
const Police = window.FontFace;
window.FontFace = function (n, s, d) { return new Police(n, typeof s === 'string' ? s.replace(/url\((\/api\/[^)]*)\)/, (_, u) => `url(${media(u)})`) : s, d); };

// ---------- la fenêtre qui relie le PC ----------
let d, lien = '', tour = 0, suite = null;
const $d = q => d.querySelector(q);
function fenetre(titre, texte, {bouton = '', action = null, installer = false, planB = false, etapes = null} = {}) {
  $d('h2').textContent = titre; $d('p').textContent = texte;
  $d('.site-non').hidden = !installer;
  const b = $d('.site-go'); b.hidden = !bouton; b.textContent = bouton; suite = action;
  $d('.site-b').hidden = !planB; $d('.site-tele').hidden = !installer;
  $d('ol').hidden = !etapes; $d('ol').innerHTML = (etapes || []).map(x => `<li>${x}</li>`).join('');
  if (!d.open) d.showModal();
}
async function envoyerLien() {
  const url = location.origin + location.pathname;
  try { if (navigator.share) await navigator.share({title: 'Rushvod', url}); else { await navigator.clipboard.writeText(url); toast('Lien copié'); } } catch (e) { if (e.name !== 'AbortError') toast(url); }
}
function protocole(u) {
  let f = document.getElementById('site-lanceur');
  if (!f) { f = document.createElement('iframe'); f.id = 'site-lanceur'; f.hidden = true; document.body.append(f); }
  f.src = u;
}
// plan B : le navigateur bloque la liaison -> la même interface, servie par l'app dans un onglet
function planB() { tour++; protocole('clutchcut://ouvrir' + (lien ? '?vod=' + encodeURIComponent(lien) : '')); fenetre('Rushvod s\'ouvre dans un onglet', 'C\'est la même interface, servie par ton PC. Si le navigateur demande l\'autorisation, accepte.', {installer: true}); }
const NAV = navigator.brave ? 'brave' : /OPR\//.test(navigator.userAgent) ? 'opera' : /Edg\//.test(navigator.userAgent) ? 'edge' : /Firefox\//.test(navigator.userAgent) ? 'firefox' : 'chrome';
const AIDE = {
  chrome: ['Clique sur l\'icône à gauche de l\'adresse du site.', 'Autorise l\'accès au <b>réseau local</b> ou aux <b>applis de cet appareil</b>.', 'Reviens ici et clique sur Réessayer.'],
  firefox: ['Clique sur l\'icône à gauche de l\'adresse du site.', 'Si l\'accès à <b>cet appareil</b> est bloqué, retire le blocage.', 'Reviens ici et clique sur Réessayer.'],
  brave: ['Clique sur l\'icône à gauche de l\'adresse du site, puis sur les paramètres du site.', 'Autorise l\'accès à <b>localhost</b> ou au <b>réseau local</b>.', 'Si ça bloque encore, clique sur le lion et baisse la protection pour ce site.', 'Reviens ici et clique sur Réessayer.'],
};
AIDE.edge = AIDE.opera = AIDE.chrome;
async function permission() {
  let vu = '';
  for (const n of ['loopback-network', 'local-network-access', 'local-network']) try { const s = (await navigator.permissions.query({name: n})).state; if (s === 'denied') return s; vu = vu || s; } catch (e) {}
  return vu;
}
const bloqueAff = () => fenetre('Ton navigateur bloque la liaison', 'Il empêche ce site de parler à Rushvod sur ton PC.', {bouton: 'Réessayer', action: () => relier(lien), planB: true, etapes: AIDE[NAV]});
async function relier(v = '') {
  if (!compte.connecte) { d.close(); return compte.entrer({vod: v}); }
  lien = v; const n = ++tour, fini = () => n !== tour || !d.open;
  if (!windows) return fenetre('Continue sur ton PC', 'Rushvod fabrique les clips sur un PC avec Windows 10 ou 11. Envoie-toi le lien, puis ouvre-le sur ton PC.', {bouton: 'Envoyer le lien', action: envoyerLien});
  fenetre('Je cherche Rushvod sur ton PC', 'Si le navigateur demande l\'accès à ton appareil ou à ton réseau local, accepte.');
  let j = await appel(60000);
  if (fini()) return;
  if (!j && await permission() === 'denied') return bloqueAff();
  if (!j) {
    protocole('clutchcut://fond');
    fenetre('Rushvod démarre sur ton PC', 'Si le navigateur demande d\'ouvrir Rushvod, accepte. Ça prend quelques secondes.');
    for (let i = 0; !j && i < 90; i++) {
      await dodo(1000); if (fini()) return;
      j = await appel(3000); if (fini()) return;
      if (!j && i === 9) fenetre('Rushvod ne répond pas encore', 'S\'il est déjà installé, ferme-le puis rouvre-le : il se mettra à jour.', {bouton: 'Réessayer', action: () => relier(lien), installer: true, planB: true});
      if (!j && i % 5 === 4 && await permission() === 'denied') return bloqueAff();
    }
    if (!j) return;
  }
  if (!j.autorise) {
    fenetre('Autorise le site sur ton PC', 'Une fenêtre Rushvod vient de s\'ouvrir sur ton PC. Clique sur « Oui ».');
    let r, c = {};
    try { r = await vrai(PC + '/api/liaison/demander', {method: 'POST'}); c = await r.json(); } catch (e) {}
    if (fini()) return;
    if (!r?.ok) return fenetre('Ton PC n\'est pas relié', c.detail && c.detail !== 'refus' ? c.detail : 'Tu n\'as pas donné l\'autorisation. Sans elle, le site ne peut rien faire sur ton PC.', {bouton: 'Réessayer', action: () => relier(lien), planB: true});
    garder(c);
  }
  location.hash = lien ? 'vod=' + encodeURIComponent(lien) : ''; location.reload();
}
const demander = (v = '') => !compte.connecte ? compte.entrer() : fenetre('Relie ton PC pour continuer', 'Tes clips, tes clés et tes réglages restent sur ton PC. Le site s\'en sert pour travailler, sans rien envoyer ailleurs.', {bouton: 'Relier mon PC', action: () => relier(v), installer: true});
const installerDemo = () => fenetre('Exporte tes propres clips', 'Tu viens d\'essayer le Studio avec un clip d\'exemple. Installe Rushvod, colle ta VOD, et tu exportes les tiens.', {installer: true});
let verifie = false;
async function perdu() {  // une seule demande ratée ne veut rien dire (PC chargé, sortie de veille) : on insiste avant d'alerter
  if (!d || d.open || verifie || window.CC_MAJ) return;
  verifie = true;
  try {
    for (let i = 0; i < 3; i++) { if (await appel(5000)) return; await dodo(1500); }
    if (d.open || window.CC_MAJ) return;
    fenetre('Rushvod s\'est arrêté', 'Il ne répond plus sur ton PC. Un montage en cours pourra être relancé depuis Projets.', {bouton: 'Redémarrer', action: () => relier()});
    const n = tour;
    while (d.open && n === tour) { await dodo(3000); if (n === tour && d.open && await appel(5000)) { d.close(); charger().catch(() => {}); } }  // revenu tout seul
  } finally { verifie = false; }
}
function analyser(champ) {
  let v = champ.value.trim();
  if (!v) return champ.focus();
  if (!/^https?:/.test(v)) v = 'https://' + v;
  v = v.replace(/^http:/, 'https:');
  if (!VOD.test(v)) { toast('Colle un lien Twitch ou YouTube', 1); return champ.focus(); }
  relier(v);
}

// sans compte : l'accueil et le guide se visitent librement, tout le reste demande d'abord le compte
addEventListener('click', e => {
  if (compte.connecte || e.target.closest?.('dialog:not(#tel-plus)')) return;
  const b = e.target.closest?.('[data-p], #k-fin, #k-res button, #k-jg button');
  if (!b || ['accueil', 'guide'].includes(b.dataset.p) || (b.closest('#k-jg') && e.target.closest('.v'))) return;
  e.preventDefault(); e.stopImmediatePropagation(); document.getElementById('tel-plus')?.close(); compte.entrer();
}, true);

// « Analyser » et « Créer » relient d'abord le PC. Posé tout de suite : un clic pendant le chargement compte aussi
const charge = new Promise(r => addEventListener('DOMContentLoaded', () => setTimeout(r)));
const intercepte = (e, bouton, champ) => { if (pc) return; e.preventDefault(); e.stopImmediatePropagation(); Promise.all([pret, charge]).then(([ok]) => ok ? document.querySelector(bouton).click() : analyser(document.querySelector(champ))); };
addEventListener('click', e => { const b = e.target.closest?.('#k-go,#go'); if (b) intercepte(e, '#' + b.id, b.id === 'go' ? '#source' : '#k-src-lien'); }, true);
addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'k-src-lien') intercepte(e, '#k-go', '#k-src-lien'); }, true);

addEventListener('DOMContentLoaded', async () => {
  const css = document.createElement('style');
  css.textContent = `#site-dlg{width:min(480px,92vw);border:1px solid var(--trait);border-radius:18px;background:var(--surf);color:var(--txt);padding:26px}
#site-dlg::backdrop{background:rgba(0,0,0,.6)}#site-dlg h2{margin:0 0 8px}#site-dlg p{margin:0;color:var(--doux);text-wrap:pretty}
#site-dlg .site-non{margin-top:18px;padding-top:18px;border-top:1px solid var(--trait)}#site-dlg .site-non[hidden]{display:none}#site-dlg .site-non b{display:block;margin-bottom:4px}
#site-dlg .bas{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}#site-dlg .bas [hidden]{display:none}html:not(.pc) #etatia,html.pc #site-dl,html.pc .site-note{display:none!important}
.site-note{margin:14px auto 0!important;max-width:none!important;text-align:center;font-size:14px!important;color:var(--doux)}.site-note a{color:var(--txt)}.site-note .site-demo{all:unset;background:none!important;cursor:pointer;color:var(--txt);text-decoration:underline;text-underline-offset:3px;padding:8px 4px}.site-note .site-demo:hover{background:none;transform:none}.site-note .site-demo:focus-visible{outline:2px solid var(--acc,#5b6cff);border-radius:6px}
@media(min-width:761px) and (max-width:900px){#app{grid-template-rows:auto minmax(0,1fr)!important}#barre{flex-wrap:wrap;height:auto!important;padding:10px 12px 0!important;row-gap:4px!important}#barre .hdroite{margin-left:auto}#barre nav{order:3;flex:1 0 100%;gap:2px!important}#barre nav button{flex:none;padding-inline:11px!important;font-size:14px!important}
.page{overflow-x:hidden!important}#p-clips:not(.cache){display:block;overflow:auto}#p-clips>aside,#p-clips>.media{height:auto!important;max-height:none!important;overflow:visible!important}
.cnx,.regs,.gd-s{grid-template-columns:minmax(0,1fr)!important}.cnx>*,.regs>*,.gd-s>*{min-width:0}}
@media(max-width:480px){#barre .hdroite{gap:3px!important}#site-dl{padding:0 11px}#barre:has(.cc-entrer) #site-dl{display:none!important}}
.site-legal{max-width:760px;margin:40px auto 0;font-size:12.5px;line-height:1.5;color:var(--doux);text-align:center}
#site-dlg ol{margin:12px 0 0;padding-left:20px;color:var(--doux);line-height:1.55}#site-dlg ol b{color:var(--txt);font-weight:600}#site-dlg ol[hidden]{display:none}
#site-barre{position:fixed;left:50%;bottom:20px;translate:-50% 0;z-index:55;display:flex;align-items:center;gap:14px;padding:10px 10px 10px 18px;border-radius:14px;background:var(--surf);color:var(--txt);box-shadow:0 0 0 1px var(--trait),0 18px 50px rgba(0,0,0,.35);max-width:calc(100vw - 32px)}`;
  document.head.append(css);
  document.body.insertAdjacentHTML('beforeend', `<dialog id="site-dlg"><h2></h2><p></p><ol hidden></ol><div class="site-non"><b>Pas encore installé ?</b><p>Installe Rushvod une seule fois (Windows 10 et 11, 49 Mo), puis reviens ici.</p></div>
<div class="bas"><button type="button" class="site-go"></button><a class="site-tele" href="${SETUP}"><button type="button" class="sec">Télécharger</button></a><button type="button" class="sec site-b">Ouvrir dans un onglet</button><button type="button" class="sec site-x">Fermer</button></div></dialog>`);
  d = document.getElementById('site-dlg');
  $d('.site-go').onclick = () => suite && suite();
  $d('.site-b').onclick = planB; $d('.site-x').onclick = () => d.close();
  d.onclose = () => { tour++; };

  const dl = document.createElement('a');
  dl.href = SETUP; dl.innerHTML = '<button type="button" class="etatia" id="site-dl">' + (windows ? 'Installer l\'app' : 'Ouvrir sur mon PC') + '</button>';
  $('#etatia').after(dl);
  if (!windows) dl.onclick = e => { e.preventDefault(); relier(); };
  $('.k-champ').insertAdjacentHTML('afterend', windows ? `<p class="site-note">Gratuit. Première fois ? <a href="${SETUP}">Installe l'app</a> (Windows 10 et 11, 49 Mo).</p>` : `<p class="site-note">Gratuit. Les clips se fabriquent sur ton PC Windows.</p>`);
  $('.k-fin').insertAdjacentHTML('afterend', '<p class="site-legal">Les images montrent des extraits de lives de Jetix, Oqald, Dralii et Hiro, montés à titre de démonstration. Ces streamers ne sont ni partenaires ni sponsors de Rushvod. Retrait sur simple demande. Les noms et logos des jeux appartiennent à leurs éditeurs.</p>');

  // projet d'exemple : à ouvrir et modifier avant d'installer quoi que ce soit
  const essayer = async () => {
    if (!compte.connecte) { try { sessionStorage.cc_demo = '1'; } catch (e) {} return compte.entrer(); }
    if (typeof page === 'function') page('clips');
    await window.voir('demo');
  };
  if (!await pret) {
    $('.site-note').insertAdjacentHTML('beforeend', ' <button type="button" class="site-demo">Essayer la démo</button>');
    $('.site-demo').onclick = () => essayer().catch(() => toast('La démo ne s\'ouvre pas, réessaie.', 1));
    let reprend = false; try { reprend = compte.connecte && !!sessionStorage.cc_demo; if (compte.connecte) sessionStorage.removeItem('cc_demo'); if (reprend) sessionStorage.removeItem('cc_suite'); } catch (e) {}
    if (reprend) setTimeout(() => essayer().catch(() => {}), 400);
  }

  if (await pret) { if (vieille) window.fetch('/api/maj/chercher', {method: 'POST', body: '{}', headers: {'Content-Type': 'application/json'}}).then(() => window.majLire?.()).catch(() => {}); return; }  // app plus ancienne que le site : elle se met à jour. Relié : la page fonctionne comme dans l'app, sans rien de plus

  if (cles && windows && compte.connecte) {  // déjà relié, mais Rushvod est éteint
    document.body.insertAdjacentHTML('beforeend', '<div id="site-barre" role="status"><span>Rushvod est éteint sur ton PC.</span><button type="button">Démarrer</button></div>');
    $('#site-barre button').onclick = () => relier();
  }
  const v0 = new URLSearchParams(location.hash.slice(1)).get('vod');
  if (v0 && VOD.test(v0)) { $('#k-src-lien').value = v0; history.replaceState(null, '', location.pathname); }
  let suiteCompte = null; try { suiteCompte = sessionStorage.getItem('cc_suite'); sessionStorage.removeItem('cc_suite'); } catch (e) {}
  if (suiteCompte !== null && compte.connecte) { if (VOD.test(suiteCompte)) $('#k-src-lien').value = suiteCompte; demander(VOD.test(suiteCompte) ? suiteCompte : ''); }  // il vient de se connecter
  $('#maj-etat').textContent = `Dernière version : ${window.CC_VERSION}. L'app se met à jour toute seule.`;
  actusAff = async () => { $('#actus').innerHTML = '<div class="vide-pub"><b>Les actus s\'affichent une fois ton PC relié</b><span>CS2, Valorant, League of Legends et Rocket League, mises à jour à chaque ouverture.</span></div>'; };

  // Auto, Réglages, Connexions : visibles comme dans l'app, mais rien ne se tape ni ne s'enregistre ici
  const LIBRE = '#onglets *, .four, .four *, a.lien, a.lien *, summary, summary *';
  const ZONE = '#p-auto, #p-reglages, #p-ia, #st-maj, .depose, #p-refs';
  const bloque = e => {
    const t = e.target.closest?.('button, input, select, textarea, label, a');
    if (!t || !t.closest(ZONE) || t.matches(LIBRE)) return;
    if (e.type === 'mousedown' && !t.matches('select, input[type=range]')) return;
    if (e.type === 'keydown' && (e.key === 'Tab' || !t.matches('select, input[type=range]'))) return;
    if (e.type === 'click' && t.matches('input:not([type]), input[type=text], input[type=password], input[type=number], input[type=url], textarea')) return;
    e.preventDefault(); e.stopImmediatePropagation(); demander();
  };
  for (const n of ['click', 'mousedown', 'keydown', 'beforeinput']) addEventListener(n, bloque, true);
  addEventListener('dragover', e => e.preventDefault(), true);
  addEventListener('drop', e => { e.preventDefault(); e.stopImmediatePropagation(); demander(); }, true);
});
})();
