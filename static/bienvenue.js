/* Page de bienvenue, à la première ouverture de l'app (jamais sur le site). La classe « bv » est posée dans l'en-tête d'index.html, avant le premier affichage.
   Pour la revoir : http://127.0.0.1:8780/?bienvenue */
(() => {
const html = document.documentElement, range = (k, v) => { try { sessionStorage[k] = v; } catch (e) {} };
const pret = f => typeof E !== 'undefined' && E.jeux ? f() : setTimeout(() => pret(f), 100);
// le lien collé ici attend la fin de la connexion (la page se recharge), puis part comme sur l'Accueil
const suite = () => {
  let v = ''; try { v = sessionStorage.cc_bv || ''; } catch (e) {}
  if (!v || html.classList.contains('bv') || document.querySelector('#cc-porte[open]')) return;
  sessionStorage.removeItem('cc_bv');
  pret(() => { document.getElementById('k-src-lien').value = v; document.getElementById('k-go').click(); });
};
document.addEventListener('close', e => { if (e.target.id === 'cc-porte') setTimeout(suite); }, true);
if (!html.classList.contains('bv')) return void addEventListener('load', () => setTimeout(suite, 300));

const JEUX = [['valorant', 'Valorant', 'm-val'], ['cs2', 'Counter-Strike 2', 'm-cs2'], ['rocketleague', 'Rocket League', 'm-rl'], ['lol', 'League of Legends', 'm-lol']];
const revoir = /[?&]bienvenue\b/.test(location.search), avant = localStorage.cc_theme || 'dark';
const z = document.createElement('main'); z.id = 'bienvenue';
z.innerHTML = `<div class="bv-haut">${document.querySelector('#barre .marque').outerHTML}<div><div class="bv-theme" role="group" aria-label="Couleurs de l'app"><button type="button" data-t="light">Jour</button><button type="button" data-t="dark">Nuit</button></div><button type="button" class="sec bv-lang"></button></div></div>
<div class="bv-mot"><h1>Bienvenue sur Rushvod</h1><p>C'est installé. Colle le lien de ta dernière VOD et choisis tes premiers clips.</p>
<form novalidate><input name="vod" type="url" autocomplete="off" placeholder="Lien d'une VOD Twitch ou YouTube" aria-label="Lien de la VOD" aria-describedby="bv-err"><button>Créer mes clips</button></form><div class="bv-err" id="bv-err" role="status"></div>
<div class="bv-sans"><span>Pas de VOD sous la main ?</span><button type="button">Découvrir l'app</button></div></div>
<div class="bv-clips">${JEUX.map(([j, n, f], i) => `<figure style="--i:${i}"><figcaption>${jlogo(j)}<span translate="no">${n}</span></figcaption><video src="static/img/${f}.mp4" poster="static/img/${f}.jpg" muted loop playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video></figure>`).join('')}</div>`;
document.body.append(z);
const q = s => z.querySelector(s), champ = q('input'), lang = document.getElementById('lang');

const theme = t => { html.dataset.theme = t; z.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#0a0b10' : '#eee3d1'; };
let choisi = false;
theme(html.dataset.theme);
q('.bv-theme').onclick = e => { const t = e.target.dataset.t; if (t) { choisi = true; theme(t); } };
const nomLang = () => { q('.bv-lang').textContent = lang.textContent; q('.bv-lang').setAttribute('aria-label', lang.getAttribute('aria-label')); };
nomLang(); q('.bv-lang').onclick = () => { lang.click(); nomLang(); };
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) z.querySelectorAll('video').forEach(v => v.play().catch(() => {}));

const finir = () => {
  if (revoir && !choisi) theme(avant); else try { localStorage.cc_theme = html.dataset.theme; } catch (e) {}
  try { localStorage.cc_bienvenue = '1'; } catch (e) {}
  if (revoir) history.replaceState(null, '', location.pathname);
  z.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });  // rend les connexions au serveur
  html.classList.remove('bv'); z.remove();
  let sans = false; try { sans = !!localStorage.cc_sans_compte; } catch (e) { sans = true; }
  if (!CC_COMPTE.connecte && !sans) CC_COMPTE.entrer({fermable: false}); else suite();
};
q('form').onsubmit = e => {
  e.preventDefault(); const v = champ.value.trim();
  if (!/^(https?:\/\/)?([\w-]+\.)*(twitch\.tv|youtube\.com|youtu\.be)\/\S+/i.test(v)) { q('.bv-err').textContent = v ? 'Ce lien ne vient pas de Twitch ou de YouTube.' : 'Colle d\'abord le lien de ta VOD.'; return champ.focus(); }
  range('cc_bv', v); finir();
};
champ.oninput = () => { q('.bv-err').textContent = ''; };
q('.bv-sans button').onclick = finir;
if (matchMedia('(pointer:fine)').matches) champ.focus({preventScroll: true});
if (!revoir) pret(() => { if ((E.jobs || []).length && html.classList.contains('bv')) finir(); });  // il a déjà des projets : ce n'est pas un nouveau venu
})();
