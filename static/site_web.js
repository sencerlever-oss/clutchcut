/* Couche « site » : la page est celle de l'app, mais ici aucun serveur. Rien n'est envoyé : ce qui demande le PC ouvre l'app installée (clutchcut://). */
(() => {
const SETUP = 'https://github.com/sencerlever-oss/clutchcut/releases/latest/download/Clutchcut-Setup.exe';
const VOD = /^https:\/\/(www\.|m\.)?(twitch\.tv|youtube\.com|youtu\.be)\/[\w\-./?=&%]{1,300}$/;
const windows = /Windows/.test(navigator.userAgent);
const jours = [...Array(14)].map((_, i) => [new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10), 0]);
const VIDE = {
  '/api/etat': window.CC_ETAT, '/api/fun/da': window.CC_FUN, '/api/publications': [], '/api/veille': [], '/api/stockage': {vod: 0, clips: 0},
  '/api/programme': {prefs: {mode: 'main', heures: [], notif: false, sujet: ''}, liste: [], demarrage: false},
  '/api/stats': {production: {projets: 0, duree_vod: 0, clips: 0, duree_clips: 0, jours, par_jeu: [], par_type: [], notes: [0, 0, 0, 0, 0]}, publications: []},
  '/api/effets': {types: {}, bonus: [], polices: [], mes_sons: [], visuels: [], musiques_edit: [], sons: [], durees: {}, memes: [], references: []},
};
const vrai = window.fetch.bind(window);
window.fetch = (u, o = {}) => {
  const c = String(u.url || u).split('?')[0];
  if (!c.startsWith('/api/')) return vrai(u, o);
  if ((o.method || 'GET') !== 'GET') { if (c !== '/api/config') demander(); return new Promise(() => {}); }
  return Promise.resolve(new Response(JSON.stringify(VIDE[c] ?? {detail: 'Disponible dans l\'app'}), {status: c in VIDE ? 200 : 404, headers: {'Content-Type': 'application/json'}}));
};

let d, lien = '', attente = 0;
function fenetre(titre, texte, installer) {
  d.querySelector('h2').textContent = titre;
  d.querySelector('p').textContent = texte;
  d.querySelector('.site-non').hidden = !installer;
  bouton.hidden = d.querySelector('.bas a').hidden = !windows;
  if (!d.open) d.showModal();
}
function lancer(v = '') {
  lien = v;
  if (!windows) return fenetre('Il te faut un PC Windows', 'Clutchcut fabrique les clips sur ton PC, avec Windows 10 ou 11. Ouvre cette page depuis ton PC.', false);
  bouton.textContent = 'Réessayer';
  fenetre('Clutchcut s\'ouvre sur ton PC', 'Si le navigateur demande l\'autorisation, accepte. Le premier lancement prend quelques secondes.', false);
  let f = document.getElementById('site-lanceur');
  if (!f) { f = document.createElement('iframe'); f.id = 'site-lanceur'; f.hidden = true; document.body.append(f); }
  f.src = 'clutchcut://ouvrir' + (v ? '?vod=' + encodeURIComponent(v) : '');
  clearTimeout(attente); attente = setTimeout(() => { d.querySelector('.site-non').hidden = false; }, 7000);
}
let bouton;
function demander() {
  if (!windows) return lancer();
  lien = ''; bouton.textContent = 'Ouvrir l\'app';
  fenetre('Ça se passe dans l\'app', 'Tes clips, tes clés et tes réglages restent sur ton PC. Ouvre Clutchcut pour continuer.', true);
}
function analyser(champ) {
  let v = champ.value.trim();
  if (!v) return champ.focus();
  if (!/^https?:/.test(v)) v = 'https://' + v;
  v = v.replace(/^http:/, 'https:');
  if (!VOD.test(v)) { toast('Colle un lien Twitch ou YouTube', 1); return champ.focus(); }
  lancer(v);
}

addEventListener('DOMContentLoaded', () => {
  const css = document.createElement('style');
  css.textContent = `#site-dlg{width:min(480px,92vw);border:1px solid var(--trait);border-radius:18px;background:var(--surf);color:var(--txt);padding:26px}
#site-dlg::backdrop{background:rgba(0,0,0,.6)}#site-dlg h2{margin:0 0 8px}#site-dlg p{margin:0;color:var(--doux);text-wrap:pretty}
#site-dlg .site-non{margin-top:18px;padding-top:18px;border-top:1px solid var(--trait)}#site-dlg .site-non[hidden]{display:none}#site-dlg .site-non b{display:block;margin-bottom:4px}
#site-dlg .bas{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}#site-dlg .bas [hidden]{display:none}#etatia{display:none!important}
.site-note{margin:14px auto 0!important;max-width:none!important;text-align:center;font-size:14px!important;color:var(--doux)}.site-note a{color:var(--txt)}
@media(max-width:900px){#app{grid-template-rows:auto minmax(0,1fr)!important}#barre{flex-wrap:wrap;height:auto!important;padding:10px 12px 0!important;row-gap:4px!important}#barre .hdroite{margin-left:auto}#barre nav{order:3;flex:1 0 100%;gap:2px!important}#barre nav button{flex:none;padding-inline:11px!important;font-size:14px!important}
.page{overflow-x:hidden!important}#p-clips:not(.cache){display:block;overflow:auto}#p-clips>aside,#p-clips>.media{height:auto!important;max-height:none!important;overflow:visible!important}
.cnx,.regs,.gd-s{grid-template-columns:minmax(0,1fr)!important}.cnx>*,.regs>*,.gd-s>*{min-width:0}}
@media(max-width:480px){#barre .hdroite{gap:3px!important}#site-dl{padding:0 11px}}
.site-legal{max-width:760px;margin:40px auto 0;font-size:12.5px;line-height:1.5;color:var(--doux);text-align:center}`;
  document.head.append(css);
  document.body.insertAdjacentHTML('beforeend', `<dialog id="site-dlg"><h2></h2><p></p><div class="site-non"><b>Pas encore installée ?</b><p>Installe l'app une seule fois (Windows 10 et 11, 46 Mo), puis reviens ici.</p></div>
<div class="bas"><button type="button" class="site-go"></button><a href="${SETUP}"><button type="button" class="sec">Télécharger</button></a><button type="button" class="sec site-x">Fermer</button></div></dialog>`);
  d = document.getElementById('site-dlg'); bouton = d.querySelector('.site-go');
  bouton.onclick = () => lancer(lien);
  d.querySelector('.site-x').onclick = () => d.close();
  d.onclose = () => clearTimeout(attente);

  const ia = $('#etatia'), dl = document.createElement('a');
  dl.href = SETUP; dl.innerHTML = '<button type="button" class="etatia" id="site-dl">Installer l\'app</button>';
  ia.after(dl);
  if (!windows) dl.onclick = e => { e.preventDefault(); lancer(); };
  $('.k-champ').insertAdjacentHTML('afterend', `<p class="site-note">Gratuit. Première fois ? <a href="${SETUP}">Installe l'app</a> (Windows 10 et 11, 46 Mo).</p>`);
  $('.k-fin').insertAdjacentHTML('afterend', '<p class="site-legal">Les images montrent des extraits de lives de Jetix, Oqald, Dralii et Hiro, montés à titre de démonstration. Ces streamers ne sont ni partenaires ni sponsors de Clutchcut. Retrait sur simple demande. Les noms et logos des jeux appartiennent à leurs éditeurs.</p>');

  $('#k-go').onclick = () => analyser($('#k-src-lien'));
  $('#k-src-lien').onkeydown = e => { if (e.key === 'Enter') analyser(e.target); };
  $('#go').onclick = () => analyser($('#source'));
  $('#maj-etat').textContent = `Dernière version : ${window.CC_VERSION}. L'app se met à jour toute seule.`;
  actusAff = async () => { $('#actus').innerHTML = '<div class="vide-pub"><b>Les actus se chargent dans l\'app</b><span>CS2, Valorant, League of Legends et Rocket League, mises à jour à chaque ouverture.</span></div>'; };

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
