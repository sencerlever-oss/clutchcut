/* Page « Exemples » : des clips finis, rangés par jeu. Les vidéos sont hébergées sur le site (static/ex/), jamais dans le zip de l'app.
   Une ligne = [jeu, fichier, streamer, ce qu'on voit]. Un lecteur : les jeux à gauche, un téléphone au milieu, les clips du jeu à droite. */
(() => {
const BASE = window.EX_BASE || (window.CC_VERSION ? 'static/ex/' : 'https://sencerlever-oss.github.io/rushvod/static/ex/');
const JEUX = [['cs2', 'Counter-Strike 2'], ['valorant', 'Valorant'], ['lol', 'League of Legends'], ['rocketleague', 'Rocket League'], ['r6', 'Rainbow Six Siege'], ['echecs', 'Échecs'], ['fortnite', 'Fortnite'], ['apex', 'Apex Legends'], ['cod', 'Call of Duty'], ['warzone', 'Warzone'], ['overwatch', 'Overwatch'], ['rivals', 'Marvel Rivals'], ['minecraft', 'Minecraft'], ['gta', 'GTA'], ['fc', 'EA Sports FC'], ['dbd', 'Dead by Daylight'], ['rust', 'Rust'], ['fun', 'Clips fun'], ['mini', 'Mini-jeux']];
const CLIPS = [
  ["cs2", "cs2-jl-1v4", "jL", "Il gagne un 1v4 à 10-9"],
  ["cs2", "cs2-jl-3kills", "jL", "Il gagne un 1v3 à 7-5"],
  ["cs2", "cs2-oqald-fini", "Oqald", "Menés 5-1, il répond avec 3 kills"],
  ["cs2", "cs2-oqald-gagne", "Oqald", "3 kills à 4-4 pour passer devant"],
  ["cs2", "cs2-oqald-dernier", "Oqald", "3 kills pour revenir à 12-12"],
  ["valorant", "val-tenz", "TenZ", "Un ace à 1 contre 5, avec 2 PV restants"],
  ["valorant", "val-remake", "Remake", "Un ace à 12-12"],
  ["valorant", "val-s0m", "s0m", "Un ace pour passer à 11-5"],
  ["valorant", "val-eggster", "Eggster", "5 kills pour passer à 11-4"],
  ["lol", "lol-ricadam", "Ricadam", "Un pentakill"],
  ["lol", "lol-jezu", "Jezu", "4 kills tout seul"],
  ["lol", "static/img/m-lol", "Hiro", "De 19 à 21 kills"],
  ["rocketleague", "rl-kaokor", "Kaokor", "Le but du 5-4 à 11 secondes de la fin"],
  ["rocketleague", "rl-paache", "Paache", "Il se lève pour fêter son but"],
  ["rocketleague", "rl-squishy", "SquishyMuffinz", "But 7 secondes après l'engagement"],
  ["rocketleague", "rl-coconut", "JamaicanCoconut", "Le 2-1 à 29 secondes de la fin, en Père Noël"],
  ["rocketleague", "rl-rezears", "Rezears", "Le but du 3-0, commenté en allemand"],
  ["rocketleague", "rl-nixus", "Nixus", "Un but préparé en l'air"],
  ["rocketleague", "rl-westy", "Westy", "Le but et la réaction à deux"],
  ["r6", "r6-double", "whiteshark67", "4 kills, mais la manche est perdue"],
  ["r6", "r6-1", "ricci", "Clutch 1 contre 4, manche gagnée"],
  ["echecs", "echecs-1", "Blitzstream", "« Mais putain, je suis nul »"],
  ["echecs", "echecs-2", "Anna Cramling", "Elle avance sa dame, sourire aux lèvres"],
  ["fortnite", "fortnite-victoire", "bewitching", "Victoire Royale après un dernier kill"],
  ["fortnite", "fortnite-triple", "bewitching", "3 kills d'affilée"],
  ["fortnite", "fortnite-1", "bewitching", "Victoire Royale dans la dernière zone"],
  ["fortnite", "fortnite-2", "peterbot", "Un duel de constructions"],
  ["apex", "apex-kills", "Genburten", "3 éliminations : toute l'équipe adverse"],
  ["apex", "apex-1", "immadness", "Il abat le meneur aux kills"],
  ["apex", "apex-2", "mande", "Combat sur les toits, un adversaire à terre"],
  ["cod", "cod-quad", "Shotzzy", "4 kills sur le point"],
  ["cod", "cod-double", "Shotzzy", "Un doublé sur le point"],
  ["warzone", "wz-triple", "joewo", "3 kills dans la même partie"],
  ["overwatch", "overwatch-quadra", "KSG", "4 éliminations d'affilée, avec le triplé"],
  ["overwatch", "overwatch-1", "CR_rion", "Action du match : les kills s'enchaînent"],
  ["overwatch", "overwatch-2", "emongg", "Un combat sur le point, commenté en direct"],
  ["rivals", "rivals-1", "zazzastack", "Série de 5 K.O."],
  ["minecraft", "minecraft-1", "savoolii", "Fou rire au fond d'une grotte"],
  ["minecraft", "minecraft-2", "camman18", "Une poursuite en bateau"],
  ["gta", "gta-1", "しーあーるとっぴー", "Un hélicoptère contre un yacht"],
  ["fc", "fc-1", "ligailive26", "Le but, avec le ralenti"],
  ["fc", "fc-2", "ligailive26", "Un beau but, avec le ralenti"],
  ["dbd", "dbd-1", "Otzdarva", "La poursuite avec le tueur"],
  ["dbd", "dbd-2", "hens", "Il hurle, puis accroche sa victime"],
  ["rust", "rust-1", "するがモンキー", "Une rencontre dans la neige"],
  ["fun", "fun-aunni-cafe", "Aunni", "34 ans contre 18 : même elo"],
  ["fun", "fun-aunni-grimaces", "Aunni", "Il ne sait pas pourquoi il a fait ça"],
  ["fun", "fun-aunni-smoke", "Aunni", "Personne ne sait à qui est la smoke"],
  ["fun", "fun-oqald-philo", "Oqald", "Son seul souvenir de philosophie"],
  ["fun", "fun-oqald-placards", "Oqald", "L'inventaire de ses placards vides"],
  ["fun", "fun-oqald-plus-rien", "Oqald", "Pourquoi il n'a plus rien à manger"],
  ["fun", "fun-oqald-bretagne", "Oqald", "Il s'énerve contre une connexion bretonne"],
  ["fun", "fun-oqald-velo", "Oqald", "Un viewer lui parle de vélo"],
];
const lien = f => f.includes('/') ? f : BASE + f; // un chemin complet : clip déjà livré avec l'app (accueil)
const S = {fun: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01', mini: 'M7 8h10a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6h-4A4 4 0 0 1 3 13v-1a4 4 0 0 1 4-4zM8 10.5v3M6.5 12h3M16 11h.01M17.5 13h.01'};
const logo = j => S[j] ? `<svg viewBox="0 0 24 24" class="ex-ic" aria-hidden="true"><path d="${S[j]}"/></svg>` : jlogo(j);
const dispo = JEUX.filter(([j]) => CLIPS.some(c => c[0] === j));
const page_ = document.getElementById('p-exemples'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fin = matchMedia('(hover:hover) and (pointer:fine)').matches;
document.getElementById('ex-jeux').remove(); document.getElementById('ex-liste').remove();
/* ---------- le lecteur : jeux à gauche, téléphone au milieu, file du jeu à droite ---------- */
page_.insertAdjacentHTML('beforeend', `<div id="xl">
  <div id="xl-fond" aria-hidden="true"></div>
  <nav id="xl-jeux" aria-label="Choisir un jeu"><span id="xl-curseur" aria-hidden="true"></span></nav>
  <div id="xl-milieu">
    <div id="xl-tel"><div id="xl-ecran"></div>
      <button type="button" id="xl-son" aria-pressed="false">Activer le son</button>
      <button type="button" id="xl-grand" aria-label="Voir en grand"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>
      <span id="xl-etat" aria-hidden="true"></span><span id="xl-temps" aria-hidden="true"><i></i></span></div>
    <div id="xl-pas"><button type="button" data-pas="-1" aria-label="Clip précédent"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" data-pas="1" aria-label="Clip suivant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>
  </div>
  <div id="xl-infos"><div id="xl-titre" aria-live="polite"></div><p id="xl-compte"></p><div id="xl-file"></div></div>
</div>`);
const $x = i => document.getElementById('xl' + i);
const boite = $x(''), fond = $x('-fond'), jeux = $x('-jeux'), curseur = $x('-curseur'), tel = $x('-tel'), ecran = $x('-ecran'), son = $x('-son'), etat = $x('-etat'), temps = $x('-temps').firstChild, titre = $x('-titre'), file = $x('-file');
const nom = j => JEUX.find(x => x[0] === j)[1];
const TEINTE = {cs2: '#e0a43a', valorant: '#ff4655', lol: '#c8aa6e', rocketleague: '#2b8cff', fortnite: '#a368ff', r6: '#8fa3b8', apex: '#da292a', echecs: '#7fa650', warzone: '#9bd65a'};
const TOUS = dispo.flatMap(([j]) => CLIPS.filter(c => c[0] === j)); // l'ordre de lecture : jeu après jeu
const image = f => lien(f) + '.jpg', film = f => lien(f) + '.mp4?v=12';
let ici = -1, jeu = '', arret = calme, muet = true, visible = false, film_ = null;

const ouverte = () => !page_.classList.contains('cache') && visible && !document.hidden && !document.querySelector('#loupe[open]');
const jouer = () => { if (!film_) return; if (ouverte() && !arret) film_.play().catch(() => {}); else film_.pause(); tel.classList.toggle('arret', arret); };

const poserCurseur = () => { const b = jeux.querySelector('[aria-current=true]'); if (!b) return; Object.assign(curseur.style, {width: b.offsetWidth + 'px', height: b.offsetHeight + 'px', transform: `translate(${b.offsetLeft}px,${b.offsetTop}px)`}); };
const montrer = (cadre, el) => { const d = el.getBoundingClientRect(), c = cadre.getBoundingClientRect(), comme = calme ? 'auto' : 'smooth';
  if (cadre.scrollHeight > cadre.clientHeight) cadre.scrollBy({top: d.top - c.top - (c.height - d.height) / 2, behavior: comme});
  if (cadre.scrollWidth > cadre.clientWidth) cadre.scrollBy({left: d.left - c.left - (c.width - d.width) / 2, behavior: comme}); };

const fileDe = j => {
  file.innerHTML = CLIPS.filter(c => c[0] === j).map(([, f, qui, quoi], k) => `<button type="button" data-f="${f}" style="--k:${k}"><img src="${image(f)}" alt="" loading="lazy" decoding="async"><span><b translate="yes">${quoi}</b><small>${qui}</small></span><i></i></button>`).join('');
  file.scrollTop = file.scrollLeft = 0; const n = file.children.length; $x('-compte').textContent = `${n} clip${n > 1 ? 's' : ''} ${nom(j)}`;
};

// le clip suivant glisse par-dessus l'ancien, comme quand on balaie sur TikTok
const aller = (i, sens) => {
  const n = TOUS.length; i = (i + n) % n; if (i === ici) return;
  sens = sens || (i > ici ? 1 : -1);
  const premier = ici < 0; ici = i;
  const [j, f, qui, quoi] = TOUS[i];
  const vue = document.createElement('div'); vue.className = 'xl-vue'; vue.style.backgroundImage = `url("${image(f)}")`;
  const v = Object.assign(document.createElement('video'), {muted: muet, playsInline: true, preload: 'auto', src: film(f)});
  v.onplaying = () => v.classList.add('la');
  v.ontimeupdate = () => { if (v !== film_ || !v.duration) return; const p = v.currentTime / v.duration; temps.style.transform = `scaleX(${p})`; const l = file.querySelector('[aria-current=true] i'); if (l) l.style.transform = `scaleX(${p})`; };
  v.onended = () => aller(ici + 1, 1);
  vue.append(v); film_ = v; temps.style.transform = 'scaleX(0)';
  const anciennes = [...ecran.children]; anciennes.forEach(a => a.querySelectorAll('video').forEach(x => x.pause()));
  ecran.append(vue);
  const oter = () => anciennes.forEach(a => { a.querySelectorAll('video').forEach(x => { x.removeAttribute('src'); x.load(); }); a.remove(); });
  if (premier || calme) oter(); else {
    const o = {duration: 460, easing: 'cubic-bezier(.32,.72,0,1)'};
    anciennes.forEach(a => a.animate([{transform: 'none', filter: 'brightness(1)'}, {transform: `translateY(${-sens * 28}%) scale(.92)`, filter: 'brightness(.35)'}], {...o, fill: 'forwards'}));
    vue.animate([{transform: `translateY(${sens * 101}%)`}, {transform: 'none'}], o); setTimeout(oter, o.duration + 40);
  }

  const halo = document.createElement('i'); halo.style.backgroundImage = `url("${image(f)}")`; fond.append(halo); while (fond.children.length > 2) fond.firstChild.remove();
  boite.style.setProperty('--teinte', TEINTE[j] || 'var(--or)');
  titre.innerHTML = `<span>${logo(j)}${nom(j)}</span><h2 translate="yes">${quoi}</h2><small>Clip de ${qui}</small>`;
  if (j !== jeu) { jeu = j; fileDe(j); jeux.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.j === j)); poserCurseur(); montrer(jeux, jeux.querySelector('[aria-current=true]')); }
  file.querySelectorAll('button').forEach(b => { const la = b.dataset.f === f; b.setAttribute('aria-current', la); if (la) montrer(file, b); else b.querySelector('i').style.transform = 'scaleX(0)'; });
  jouer();
};

const poserSon = () => { son.textContent = muet ? 'Activer le son' : 'Couper le son'; son.setAttribute('aria-pressed', !muet); if (film_) film_.muted = muet; };
son.onclick = () => { muet = !muet; arret = false; poserSon(); jouer(); };
ecran.onclick = () => { if (glisse) return; arret = !arret; jouer(); etat.className = ''; void etat.offsetWidth; etat.className = arret ? 'pause' : 'lecture'; };
$x('-grand').onclick = () => { loupe(film(TOUS[ici][1])); jouer(); };
$x('-pas').onclick = e => { const b = e.target.closest('button'); if (b) aller(ici + +b.dataset.pas, +b.dataset.pas); };
jeux.onclick = e => { const b = e.target.closest('button'); if (b) aller(TOUS.findIndex(c => c[0] === b.dataset.j)); };
file.onclick = e => { const b = e.target.closest('button'); if (!b) return; arret = false; aller(TOUS.findIndex(c => c[1] === b.dataset.f)); jouer(); };
boite.addEventListener('keydown', e => { const p = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (p) { e.preventDefault(); aller(ici + p, p); } });
let dernier = 0; // molette sur le téléphone : un cran, un clip
tel.addEventListener('wheel', e => { if (Math.abs(e.deltaY) < 20) return; e.preventDefault(); if (Date.now() - dernier > 600) { const p = Math.sign(e.deltaY); aller(ici + p, p); } dernier = Date.now(); }, {passive: false});
let x0 = null, glisse = false;
ecran.addEventListener('pointerdown', e => { x0 = e.clientX; glisse = false; });
ecran.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 45) { glisse = true; const p = d < 0 ? 1 : -1; aller(ici + p, p); } });
new IntersectionObserver(es => { visible = es[0].isIntersecting; jouer(); }, {threshold: .4}).observe(tel);
document.addEventListener('visibilitychange', jouer);
document.addEventListener('close', () => setTimeout(jouer), true);  // la loupe se referme
addEventListener('resize', () => { if (!page_.classList.contains('cache')) poserCurseur(); });
jeux.insertAdjacentHTML('beforeend', dispo.map(([j, n], k) => `<button type="button" data-j="${j}" style="--k:${k}">${logo(j)}<span translate="no">${n}</span><em>${CLIPS.filter(c => c[0] === j).length}</em></button>`).join(''));
poserSon();

const afficher = () => { if (ici < 0) aller(0); else jouer(); requestAnimationFrame(poserCurseur); };
window.exemplesAff = () => ici < 0 && afficher();
const avant = page; page = p => { avant(p); if (p !== 'exemples') { if (film_) film_.pause(); return; } requestAnimationFrame(afficher); };
})();
