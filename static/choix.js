/* Choix personnalisés : dès qu'un lien de VOD est collé sur l'accueil, on choisit le jeu et ce qu'on veut voir dans les clips.
   Les mêmes choix sont repris (et modifiables) dans « Réglons l'analyse ». Gardés sur cet appareil. */
(() => {
const EN = {'Personnalise tes clips': 'Customize your clips', 'Jeu': 'Game', 'Dans tes clips': 'In your clips', 'Automatique': 'Automatic', 'Autre jeu ou IRL': 'Other game or IRL',
  'Ta cam': 'Your webcam', 'Sous-titres': 'Subtitles', 'Kill feed': 'Kill feed', 'Rang FACEIT': 'FACEIT rank', 'Sons et mèmes': 'Sounds and memes', 'Messages du chat': 'Chat messages', 'Ton pseudo Twitch': 'Your Twitch name'};
const T = t => (document.documentElement.lang === 'en' && EN[t]) || t;
const JEUX = [['auto', 'Automatique'], ['cs2', 'CS2'], ['valorant', 'Valorant'], ['rocketleague', 'Rocket League'], ['lol', 'League of Legends'], ['autre', 'Autre jeu ou IRL']];
const EL = [['cam', 'Ta cam'], ['sous_titres', 'Sous-titres'], ['killfeed_captures', 'Kill feed'], ['faceit', 'Rang FACEIT'], ['sons_montage', 'Sons et mèmes'], ['chat_ecran', 'Messages du chat'], ['tag_twitch', 'Ton pseudo Twitch']];
const lire = (s, k) => { try { return JSON.parse(s.getItem(k)) || {}; } catch (e) { return {}; } };
const garde = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch (e) {} };
const el = lire(localStorage, 'cc_elements');
let jeu = lire(sessionStorage, 'cc_jeu').k || '';  // vide : rien choisi ici, le choix de Projets reste
const cases = attr => EL.map(([k, t]) => `<label class="ch-puce" data-el="${k}"><input type="checkbox" ${attr}="${k}"${el[k] === false ? '' : ' checked'}><span>${T(t)}</span></label>`).join('');
const utiles = (racine, j) => {  // le rang FACEIT n'existe que sur CS2, Rocket League n'a pas de kill feed
  racine.querySelector('[data-el=faceit]').hidden = !['', 'auto', 'cs2'].includes(j);
  racine.querySelector('[data-el=killfeed_captures]').hidden = j === 'rocketleague';
};

/* ---------- accueil : sous le champ du lien ---------- */
const champ = document.getElementById('k-src-lien');
const P = document.createElement('div'); P.id = 'choix'; P.hidden = true; P.translate = false;
P.setAttribute('role', 'group'); P.setAttribute('aria-label', T('Personnalise tes clips'));
P.innerHTML = `<b>${T('Jeu')}</b><div class="ch-l">${JEUX.map(([k, t]) => `<button type="button" class="ch-puce" data-j="${k}">${k === 'auto' || typeof jlogo !== 'function' ? '' : jlogo(k)}${T(t)}</button>`).join('')}</div>
  <b>${T('Dans tes clips')}</b><div class="ch-l">${cases('data-el-accueil')}</div>`;
champ.closest('.k-champ').after(P);
const pose = () => {
  P.querySelectorAll('[data-j]').forEach(b => b.setAttribute('aria-pressed', b.dataset.j === (jeu || 'auto')));
  P.querySelectorAll('[data-el-accueil]').forEach(i => { i.checked = el[i.dataset.elAccueil] !== false; });
  utiles(P, jeu);
};
const voir = () => { P.hidden = !/(twitch\.tv|youtube\.com|youtu\.be|kick\.com|tiktok\.com)\/\S/i.test(champ.value); };
P.addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (!b) return; jeu = b.dataset.j; garde(sessionStorage, 'cc_jeu', {k: jeu}); pose(); });
P.addEventListener('change', e => { el[e.target.dataset.elAccueil] = e.target.checked; garde(localStorage, 'cc_elements', el); });
champ.addEventListener('input', voir);
pose(); voir();
addEventListener('load', () => { voir(); setTimeout(voir, 800); });  // lien rempli par le script (retour après connexion)

/* ---------- « Réglons l'analyse » : les mêmes choix ---------- */
const D = document.getElementById('optdlg');
if (!D) return;
D.querySelector('[data-o=sous_titres]')?.closest('.k-ligne').remove();
const bloc = document.createElement('div'); bloc.id = 'opt-el'; bloc.className = 'k-ligne'; bloc.translate = false;  // k-ligne : fun.js la masque avec les autres
bloc.innerHTML = `<b>${T('Dans tes clips')}</b><div class="ch-l">${cases('data-o')}</div>`;
D.querySelector('#opt-ljeu').after(bloc);
bloc.addEventListener('change', e => { el[e.target.dataset.o] = e.target.checked; garde(localStorage, 'cc_elements', el); pose(); });
D.querySelector('#opt-jeu').addEventListener('change', e => utiles(bloc, e.target.value));
window.choixAvant = () => { if (jeu) { SEL.jeu = jeu; selPose(); } };  // appelés par da.js à l'ouverture de la fenêtre
window.choixApres = () => {
  const cfg = (E && E.config) || {};
  bloc.querySelectorAll('input').forEach(i => { i.checked = el[i.dataset.o] ?? cfg[i.dataset.o] ?? true; });
  utiles(bloc, D.querySelector('#opt-jeu').value);
};
})();
