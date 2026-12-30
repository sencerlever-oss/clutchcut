/* Page « Exemples » : des clips finis, rangés par jeu. Les vidéos sont hébergées sur le site (static/ex/), jamais dans le zip de l'app.
   Une ligne = [jeu, fichier, streamer, ce qu'on voit]. Scène « à la une » en arc, barre des jeux collante, rangées qui glissent. Survol : aperçu muet. Clic : en grand, avec le son. */
(() => {
const BASE = window.EX_BASE || (window.CC_VERSION ? 'static/ex/' : 'https://sencerlever-oss.github.io/rushvod/static/ex/');
const JEUX = [['cs2', 'Counter-Strike 2'], ['valorant', 'Valorant'], ['lol', 'League of Legends'], ['rocketleague', 'Rocket League'], ['r6', 'Rainbow Six Siege'], ['echecs', 'Échecs'], ['fortnite', 'Fortnite'], ['apex', 'Apex Legends'], ['cod', 'Call of Duty'], ['overwatch', 'Overwatch'], ['rivals', 'Marvel Rivals'], ['minecraft', 'Minecraft'], ['gta', 'GTA'], ['fc', 'EA Sports FC'], ['dbd', 'Dead by Daylight'], ['rust', 'Rust'], ['fun', 'Clips fun'], ['mini', 'Mini-jeux']];
const CLIPS = [
  ["cs2", "cs2-jl-1v4", "jL", "Il gagne un 1v4 à 10-9"],
  ["cs2", "cs2-jl-3kills", "jL", "Il gagne un 1v3 à 7-5"],
  ["cs2", "cs2-oqald-fini", "Oqald", "3 kills et il finit le round"],
  ["cs2", "cs2-oqald-gagne", "Oqald", "3 kills et son équipe gagne"],
  ["cs2", "cs2-oqald-dernier", "Oqald", "3 kills en fin de match"],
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
  ["r6", "r6-1", "ricci", "Clutch 1 contre 4, manche gagnée"],
  ["echecs", "echecs-1", "Jynxzi", "Le coup bloqué fait crier le streamer"],
  ["echecs", "echecs-2", "Jynxzi", "Il hurle devant son échiquier"],
  ["fortnite", "fortnite-1", "bewitching", "Victoire Royale dans la dernière zone"],
  ["fortnite", "fortnite-2", "peterbot", "Un duel de constructions"],
  ["apex", "apex-1", "immadness", "Il abat le meneur aux kills"],
  ["apex", "apex-2", "mande", "Combat sur les toits, un adversaire à terre"],
  ["cod", "cod-1", "joewo", "1 contre 4 dans la maison"],
  ["cod", "cod-2", "swagg", "Au sniper sur les toits"],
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
page_.insertAdjacentHTML('beforeend', `<div id="xp-scene" role="group" aria-roledescription="carrousel" aria-label="Clips à la une">
  <div id="xp-arc"></div>
  <div id="xp-legende" aria-live="polite"></div>
  <div id="xp-cmd"><button type="button" data-pas="-1" aria-label="Clip précédent">‹</button><button type="button" id="xp-pause" aria-label="Mettre en pause">❚❚</button><button type="button" data-pas="1" aria-label="Clip suivant">›</button></div>
</div>
<div id="xp-barre"><div id="xp-jeux" role="group" aria-label="Choisir un jeu"><span id="xp-pilule" aria-hidden="true"></span></div></div>
<div id="xp-liste"></div>`);
const scene = document.getElementById('xp-scene'), arc = document.getElementById('xp-arc'), legende = document.getElementById('xp-legende');
const choix = document.getElementById('xp-jeux'), pilule = document.getElementById('xp-pilule'), liste = document.getElementById('xp-liste');
const nb = j => CLIPS.filter(c => c[0] === j).length, nom = j => JEUX.find(x => x[0] === j)[1];
const TEINTE = {cs2: '#e0a43a', valorant: '#ff4655', lol: '#c8aa6e', rocketleague: '#2b8cff', fortnite: '#a368ff', r6: '#8fa3b8', apex: '#da292a', echecs: '#7fa650'};
const UNE = ['cs2-jl-1v4', 'val-tenz', 'rl-squishy', 'fortnite-1', 'lol-ricadam', 'cs2-oqald-gagne', 'echecs-1', 'apex-1', 'val-s0m'].map(f => CLIPS.find(c => c[1] === f)).filter(Boolean);
const image = f => lien(f) + '.jpg', film = f => lien(f) + '.mp4?v=4';
const video = (src, dans) => { const v = Object.assign(document.createElement('video'), {muted: true, loop: true, playsInline: true, src}); v.onplaying = () => v.classList.add('la'); dans.append(v); v.play().catch(() => {}); };
const retirer = dans => dans.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); });

/* ---------- à la une : l'arc ---------- */
arc.innerHTML = UNE.map(([j, f, qui, quoi], i) => `<button type="button" class="xp-u" data-i="${i}" aria-label="${quoi}, ${qui}"><img src="${image(f)}" alt="" decoding="async"></button>`).join('');
const cartes = [...arc.children];
let ici = 0, pause = calme, survol = false, visible = false, minuteur = 0;
const ouverte = () => !page_.classList.contains('cache') && visible && !document.hidden && !document.querySelector('#loupe[open]');
const jouer = () => { cartes.forEach((c, i) => { if (i !== ici || !ouverte() || calme || pause) retirer(c); }); if (ouverte() && !calme && !pause && !cartes[ici].querySelector('video')) video(film(UNE[ici][1]), cartes[ici]); };
const aller = i => {
  const n = UNE.length; ici = (i + n) % n;
  cartes.forEach((c, k) => {
    let d = k - ici; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    c.style.setProperty('--ed', d); c.style.setProperty('--ea', Math.abs(d));
    c.classList.toggle('centre', !d); c.classList.toggle('loin', Math.abs(d) > 3); c.tabIndex = Math.abs(d) > 2 ? -1 : 0;
  });
  const [j, , qui, quoi] = UNE[ici];
  scene.style.setProperty('--teinte', TEINTE[j] || 'var(--or)');
  legende.innerHTML = `<span>${logo(j)}${nom(j)}</span><b translate="yes">${quoi}</b><small>${qui}</small>`;
  jouer(); relancer();
};
const relancer = () => { clearTimeout(minuteur); if (!pause && !calme) minuteur = setTimeout(() => (survol || !ouverte() ? relancer() : aller(ici + 1)), 6000); };
arc.onclick = e => { const c = e.target.closest('.xp-u'); if (!c) return; const i = +c.dataset.i; if (i !== ici) return aller(i); retirer(c); loupe(film(UNE[i][1])); };
scene.addEventListener('click', e => { const b = e.target.closest('[data-pas]'); if (b) aller(ici + +b.dataset.pas); });
scene.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); aller(ici + (e.key === 'ArrowLeft' ? -1 : 1)); cartes[ici].focus({preventScroll: true}); } });
const bp = document.getElementById('xp-pause');
const poserPause = () => { bp.textContent = pause ? '▶' : '❚❚'; bp.setAttribute('aria-label', pause ? 'Reprendre' : 'Mettre en pause'); };
bp.hidden = calme; bp.onclick = () => { pause = !pause; poserPause(); jouer(); relancer(); }; poserPause();
arc.addEventListener('pointerenter', () => { survol = fin; }); arc.addEventListener('pointerleave', () => { survol = false; });
let x0 = null; arc.addEventListener('pointerdown', e => { x0 = e.clientX; });
addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 45) aller(ici + (d < 0 ? 1 : -1)); });
new IntersectionObserver(es => { visible = es[0].isIntersecting; jouer(); }, {threshold: .25}).observe(scene);
document.addEventListener('visibilitychange', jouer);
document.addEventListener('close', () => setTimeout(jouer), true);  // la loupe se referme

/* ---------- barre des jeux et rangées ---------- */
let vu = '';
const carte = ([j, f, qui, quoi], k, marque) => `<button type="button" class="xp-c" data-f="${f}" style="--k:${k}"><span class="xp-v"><img src="${image(f)}" alt="" loading="lazy" decoding="async" width="360" height="640">${marque ? `<em>${logo(j)}<span>${nom(j)}</span></em>` : ''}<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></i></span><b translate="yes">${quoi}</b><small>${qui}</small></button>`;
const section = (tete, clips, marque, seule) => `<section class="xp-s${seule ? ' seule' : ''}"><header><h2>${tete}</h2>${seule ? '' : '<span><button type="button" data-g="-1" aria-label="Faire défiler vers la gauche">‹</button><button type="button" data-g="1" aria-label="Faire défiler vers la droite">›</button></span>'}</header><div class="xp-r">${clips.map((c, k) => carte(c, k, marque)).join('')}</div></section>`;
const entree = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); entree.unobserve(e.target); } }), {threshold: .12});
const fleches = () => liste.querySelectorAll('.xp-s:not(.seule)').forEach(s => { const r = s.querySelector('.xp-r'); s.querySelector('header>span').hidden = r.scrollWidth <= r.clientWidth + 4; });
const poserPilule = () => { const b = choix.querySelector('[aria-pressed=true]'); if (b && b.offsetWidth) { pilule.style.width = b.offsetWidth + 'px'; pilule.style.transform = `translateX(${b.offsetLeft}px)`; } };
const rangees = () => {
  const seul = ([j]) => nb(j) <= 2, grands = dispo.filter(x => (!vu && !seul(x)) || x[0] === vu), petits = vu ? [] : dispo.filter(seul);
  liste.innerHTML = grands.map(([j, n]) => section(`${logo(j)}<span>${n}</span>`, CLIPS.filter(c => c[0] === j), false, !!vu)).join('')
    + (petits.length ? section('<span>D\'autres jeux</span>', petits.flatMap(([j]) => CLIPS.filter(c => c[0] === j)), true, false) : '');
  liste.querySelectorAll('.xp-s').forEach(s => entree.observe(s)); fleches();
};
const afficher = () => {
  if (!choix.querySelector('button')) choix.insertAdjacentHTML('beforeend', [['', 'Tous'], ...dispo].map(([j, n]) => `<button type="button" data-j="${j}" aria-pressed="${j === vu}">${j ? logo(j) : ''}<span>${n}</span></button>`).join(''));
  rangees(); aller(ici); requestAnimationFrame(poserPilule);
};
choix.onclick = e => {
  const b = e.target.closest('button'); if (!b) return; vu = b.dataset.j;
  choix.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); poserPilule(); arreter(); rangees();
  b.scrollIntoView({behavior: calme ? 'auto' : 'smooth', block: 'nearest', inline: 'center'});
};
liste.onclick = e => {
  const g = e.target.closest('[data-g]'); if (g) { const r = g.closest('.xp-s').querySelector('.xp-r'); return r.scrollBy({left: +g.dataset.g * r.clientWidth * .8, behavior: calme ? 'auto' : 'smooth'}); }
  const b = e.target.closest('.xp-c'); if (b) { arreter(); loupe(film(b.dataset.f)); }
};
addEventListener('resize', () => { if (!page_.classList.contains('cache')) { poserPilule(); fleches(); } });

// survol : la carte s'incline sous la souris et son aperçu démarre (une seule vidéo à la fois)
let sur = null, attente = 0;
const arreter = () => { clearTimeout(attente); if (sur) { retirer(sur); sur.style.removeProperty('--rx'); sur.style.removeProperty('--ry'); } sur = null; };
if (fin && !calme) {
  liste.addEventListener('pointerover', e => {
    const b = e.target.closest('.xp-c'); if (b === sur) return;
    arreter(); if (!b) return; sur = b;
    attente = setTimeout(() => video(film(b.dataset.f), b.querySelector('.xp-v')), 140);
  });
  liste.addEventListener('pointermove', e => {
    if (!sur) return; const r = sur.querySelector('.xp-v').getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    sur.style.setProperty('--ry', (x * 12).toFixed(1) + 'deg'); sur.style.setProperty('--rx', (-y * 10).toFixed(1) + 'deg');
  });
  liste.addEventListener('pointerleave', arreter);
}
window.exemplesAff = () => liste.firstChild || afficher();
const avant = page; page = p => { arreter(); avant(p); if (p !== 'exemples') { clearTimeout(minuteur); cartes.forEach(retirer); return; } if (!liste.firstChild) afficher(); else requestAnimationFrame(() => { poserPilule(); fleches(); relancer(); jouer(); }); };
})();
