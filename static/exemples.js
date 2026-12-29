/* Page « Exemples » : des clips finis, rangés par jeu. Les vidéos sont hébergées sur le site (static/ex/), jamais dans le zip de l'app.
   Une ligne = [jeu, fichier, streamer, ce qu'on voit]. Survol : aperçu muet. Clic : en grand, avec le son. */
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
const choix = document.getElementById('ex-jeux'), liste = document.getElementById('ex-liste'), dispo = JEUX.filter(([j]) => CLIPS.some(c => c[0] === j));
let vu = '';
// les jeux qui n'ont qu'un ou deux exemples sont réunis en une seule rangée, chaque clip portant le logo de son jeu
const nb = j => CLIPS.filter(c => c[0] === j).length, nom = j => JEUX.find(x => x[0] === j)[1];
const carte = ([j, f, qui, quoi], marque) => `<button type="button" class="ex-c" data-f="${f}"><span class="ex-v"><img src="${lien(f)}.jpg" alt="" loading="lazy" decoding="async" width="360" height="640">${marque ? `<em>${logo(j)}<span>${nom(j)}</span></em>` : ''}<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></i></span><b translate="yes">${quoi}</b><small>${qui}</small></button>`;
const section = (tete, clips, marque) => `<section class="ex-s"><h2>${tete}</h2><div class="ex-g">${clips.map(c => carte(c, marque)).join('')}</div></section>`;
const afficher = () => {
  choix.innerHTML = [['', 'Tous'], ...dispo].map(([j, n]) => `<button type="button" data-j="${j}" aria-pressed="${j === vu}">${j ? logo(j) : ''}<span>${n}</span></button>`).join('');
  const seul = ([j]) => nb(j) <= 2, grands = dispo.filter(x => (!vu && !seul(x)) || x[0] === vu), petits = vu ? [] : dispo.filter(seul);
  liste.innerHTML = grands.map(([j, n]) => section(`${logo(j)}<span>${n}</span>`, CLIPS.filter(c => c[0] === j))).join('')
    + (petits.length ? section('<span>D\'autres jeux</span>', petits.flatMap(([j]) => CLIPS.filter(c => c[0] === j)), true) : '');
};
choix.onclick = e => { const b = e.target.closest('button'); if (!b) return; vu = b.dataset.j; afficher(); choix.querySelector(`[data-j="${vu}"]`).focus({preventScroll: true}); };
liste.onclick = e => { const b = e.target.closest('.ex-c'); if (b) { arreter(); loupe(lien(b.dataset.f) + '.mp4?v=4'); } };

// aperçu : une seule vidéo à la fois, posée après un court arrêt de la souris et retirée dès qu'elle repart
let sur = null, attente = 0;
const arreter = () => { clearTimeout(attente); const v = sur && sur.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } sur = null; };
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  liste.addEventListener('pointerover', e => {
    const b = e.target.closest('.ex-c'); if (b === sur) return;
    arreter(); if (!b) return; sur = b;
    attente = setTimeout(() => {
      const v = Object.assign(document.createElement('video'), {muted: true, loop: true, playsInline: true, src: lien(b.dataset.f) + '.mp4?v=4'});
      v.onplaying = () => v.classList.add('la'); b.querySelector('.ex-v').append(v); v.play().catch(() => {});
    }, 140);
  });
  liste.addEventListener('pointerleave', arreter);
}
window.exemplesAff = () => liste.firstChild || afficher();
const avant = page; page = p => { arreter(); avant(p); if (p === 'exemples' && !liste.firstChild) afficher(); };
})();
