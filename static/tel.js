/* Téléphone : barre d'onglets en bas, feuille « Plus », retour à la liste des projets, volets du Studio. Tout est caché par tel.css sur un grand écran. */
(() => {
const ic = p => document.querySelector(`#barre nav [data-p=${p}] svg`)?.outerHTML || '', nom = p => document.querySelector(`#barre nav [data-p=${p}]`)?.textContent.trim() || p;
const bouton = p => `<button type="button" data-p="${p}">${ic(p)}<span>${nom(p)}</span></button>`;
const BAS = ['accueil', 'clips', 'stats', 'ia'], SUITE = ['exemples', 'histo', 'auto', 'reglages', 'guide', 'actus'];
const rs = [...document.querySelectorAll('#barre .rs')];
document.body.insertAdjacentHTML('beforeend', `<nav id="tel-nav" aria-label="Menu">${BAS.map(bouton).join('')}<button type="button" id="tel-b" aria-haspopup="dialog"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Plus</span></button></nav>
<dialog id="tel-plus" aria-label="Plus"><nav class="tel-l">${SUITE.map(bouton).join('')}</nav><div class="tel-bas"><button type="button" data-clic="#theme">Changer de thème</button><button type="button" data-clic="#lang" translate="no"></button></div><div class="tel-bas" id="tel-rs"></div></dialog>`);
const f = $('#tel-plus');
rs.forEach(a => { const c = a.cloneNode(true); c.removeAttribute('id'); c.className = ''; c.addEventListener('click', e => { if (a.tagName !== 'A') { e.preventDefault(); a.click(); f.close(); } }); $('#tel-rs').append(c); });
$('#tel-b').onclick = () => { f.querySelector('[data-clic="#lang"]').textContent = document.documentElement.lang === 'en' ? 'Français' : 'English'; f.showModal(); };
f.addEventListener('click', e => {
  if (e.target === f) return f.close();
  const b = e.target.closest('[data-clic]'); if (b) { document.querySelector(b.dataset.clic)?.click(); f.close(); }
});
const P = $('#p-clips'), liste = () => { P.classList.remove('tel-ouvert'); P.scrollTop = 0; };
document.querySelectorAll('#tel-nav [data-p], #tel-plus [data-p]').forEach(b => b.onclick = () => { f.close(); if (b.dataset.p === 'clips') liste(); page(b.dataset.p); });
const actif = () => $('#tel-b').classList.toggle('on', SUITE.includes(PAGE));
const p0 = page; page = p => { p0(p); actif(); };
document.querySelectorAll('#tel-nav [data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === PAGE)); actif();

// projets : ouvrir un projet (ou suivre une analyse) remplace la liste
P.querySelector('.media').insertAdjacentHTML('afterbegin', '<button type="button" class="tel-retour"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>Tous les projets</span></button>');
P.querySelector('.tel-retour').onclick = liste;
for (const n of ['voir', 'direct']) { const avant = window[n]; if (avant) window[n] = (...a) => { P.classList.add('tel-ouvert'); P.scrollTop = 0; return avant(...a); }; }
if (matchMedia('(pointer:coarse)').matches) { const d = $('.depose'); d.querySelector('b').textContent = 'Choisir une vidéo'; const t = d.querySelector('span').firstChild; if (t?.nodeType === 3) t.nodeValue = 'depuis cet appareil '; }

// un clip se regarde en plein écran : dans la liste il fait la moitié de l'écran. Sur iPhone, la lecture le fait toute seule
const lire0 = window.lireClip, petit = matchMedia('(max-width:760px),(max-height:500px) and (pointer:coarse)');
window.lireClip = ecran => {
  lire0(ecran); const v = ecran.querySelector('video');
  if (petit.matches && v.requestFullscreen && !document.fullscreenElement) v.requestFullscreen().catch(() => {});
};
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) return;
  document.querySelectorAll('#vclips .ecran.joue').forEach(e => { const v = e.querySelector('video'); v.pause(); v.controls = false; v.muted = true; e.classList.remove('joue'); });
});

// Studio : un volet à la fois. Toucher un bloc de la timeline ouvre ses réglages
const S0 = $('#studio');
S0.querySelector('.smain').insertAdjacentHTML('afterend', '<div id="tel-volets">' + [['effets', 'Effets'], ['regler', 'Régler'], ['pistes', 'Timeline']].map(([k, t]) => `<button type="button" data-v="${k}">${t}</button>`).join('') + '</div>');
const volet = v => { S0.dataset.volet = v; S0.querySelectorAll('#tel-volets button').forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); }); };
S0.querySelectorAll('#tel-volets button').forEach(b => b.onclick = () => volet(b.dataset.v)); volet('pistes');
let depart = null;
S0.addEventListener('pointerdown', e => { depart = e.target.closest('#stl .bloc') ? [e.clientX, e.clientY] : null; }, true);
addEventListener('pointerup', e => { if (depart && Math.hypot(e.clientX - depart[0], e.clientY - depart[1]) < 6) volet('regler'); depart = null; }, true);
})();
