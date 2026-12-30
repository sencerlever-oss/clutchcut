/* Accueil vivant : (1) aperçu en direct à côté des choix, (2) clip, halo et objet 3D selon le jeu, (3) clips des jeux en éventail. */
(() => {
const base = document.currentScript.src.replace(/scene\.js.*$/, '');
const EN = {'Aperçu en direct': 'Live preview', 'Allez, encore un': 'Come on, one more', 'quel clutch !': 'what a clutch!', 'Son': 'Sound', 'ton_pseudo': 'your_name'};
const T = t => (document.documentElement.lang === 'en' && EN[t]) || t;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, accueil = document.getElementById('p-accueil');

/* ---------- aperçu ---------- */
// cam et jeu = bande prise dans le clip d'exemple (y, hauteur en fractions), à l'écart des textes et du kill feed incrustés
const JEUX = {
  cs2: {v: 'img/m-cs2.mp4?v=5', cam: [0, .30], jeu: [.47, .53], kf: ['img/kf-cs2-a.png', 'img/kf-cs2-b.png'], rang: true, teinte: '#e0a43a'},
  valorant: {v: 'img/m-val.mp4?v=5', cam: [0, .30], jeu: [.53, .47], kf: ['img/kf-val.png'], teinte: '#ff4655'},
  rocketleague: {v: 'img/m-rl.mp4?v=5', cam: [0, .30], jeu: [.45, .55], teinte: '#2b8cff'},
  lol: {v: 'img/m-lol.mp4?v=5', cam: [0, .36], jeu: [.38, .62], teinte: '#c8a35a'},
  autre: {v: 'ex/fortnite-1.mp4', cam: [0, .35], jeu: [.40, .48], teinte: '#a368ff'}};
const P = document.getElementById('choix');
if (P) {
  const gauche = document.createElement('div'); gauche.className = 'sc-choix'; gauche.append(...P.childNodes); P.append(gauche);
  P.insertAdjacentHTML('beforeend', `<figure class="sc-tel"><div class="sc-ecran"><canvas width="360" height="640" aria-hidden="true"></canvas>
    <div class="sc-kf"></div><span class="sc-rang">FACEIT <b>10</b></span><p class="sc-sub">${T('Allez, encore un')}</p>
    <span class="sc-chat"><b>viewer42</b> ${T('quel clutch !')}</span><span class="sc-pseudo">${typeof ico === 'function' ? ico('twitch') : ''}${T('ton_pseudo')}</span>
    <span class="sc-son"><i></i><i></i><i></i>${T('Son')}</span></div><figcaption>${T('Aperçu en direct')}</figcaption></figure>`);
  const tel = P.querySelector('.sc-tel'), toile = tel.querySelector('canvas'), g = toile.getContext('2d'), L = toile.width, H = toile.height;
  const film = document.createElement('video'); film.muted = true; film.loop = true; film.playsInline = true;
  const coche = k => { const i = P.querySelector(`[data-el-accueil=${k}]`); return !!i && i.checked && !i.closest('label').hidden; };
  let jeu = '', cam = .36, dern = 0;
  const changer = k => {
    jeu = k; const j = JEUX[k];
    film.src = base + j.v; film.play().catch(() => {});
    P.style.setProperty('--teinte', j.teinte);
    tel.querySelector('.sc-kf').innerHTML = (j.kf || []).map(f => `<img alt="" src="${base}${f}">`).join('');
    tel.classList.remove('neuf'); void tel.offsetWidth; tel.classList.add('neuf');
    window.ccJeu = k; dispatchEvent(new CustomEvent('cc-jeu', {detail: k}));
  };
  const bande = (b, y, h) => {  // remplit la boîte sans déformer
    const W = film.videoWidth, Hf = film.videoHeight; let sy = b[0] * Hf, sh = b[1] * Hf, sx = 0, sw = W;
    if (sw / sh > L / h) { sw = sh * L / h; sx = (W - sw) / 2; } else { const n = sw * h / L; sy += (sh - n) / 2; sh = n; }
    g.drawImage(film, sx, sy, sw, sh, 0, y, L, h);
  };
  const image = t => {
    requestAnimationFrame(image);
    if (t - dern < 30 || document.hidden) return; dern = t;
    if (P.hidden || accueil.classList.contains('cache')) { if (!film.paused) film.pause(); return; }
    const choisi = P.querySelector('[data-j][aria-pressed=true]')?.dataset.j, k = JEUX[choisi] ? choisi : 'cs2';
    if (k !== jeu) changer(k); else if (film.paused) film.play().catch(() => {});
    for (const e of ['cam', 'sous_titres', 'killfeed_captures', 'faceit', 'sons_montage', 'chat_ecran', 'tag_twitch']) tel.classList.toggle('sans-' + e, !coche(e) || (e === 'faceit' && !JEUX[k].rang));
    const but = coche('cam') ? .36 : 0; cam = calme ? but : cam + (but - cam) * .22; if (Math.abs(cam - but) < .002) cam = but;
    tel.style.setProperty('--cam', (cam * 100).toFixed(2) + '%');
    if (film.readyState < 2) return;
    const c = Math.round(cam * H); if (c > 1) bande(JEUX[k].cam, c - H * .36, H * .36);  // la cam glisse vers le haut en partant
    bande(JEUX[k].jeu, c, H - c);
  };
  requestAnimationFrame(image);
}

/* ---------- clips des jeux en éventail ---------- */
const jg = document.getElementById('k-jg');
if (jg && !calme) {
  let attend = false;
  const ouvrir = () => { attend = false; const r = jg.getBoundingClientRect(), h = innerHeight; if (r.height) jg.style.setProperty('--p', Math.max(0, Math.min(1, (h - r.top) / (h * .7))).toFixed(3)); };
  accueil.addEventListener('scroll', () => { if (!attend) { attend = true; requestAnimationFrame(ouvrir); } }, {passive: true});
  addEventListener('resize', ouvrir); jg.classList.add('eventail'); ouvrir(); addEventListener('load', ouvrir);
  // celui qu'on survole se lance seul, les autres attendent
  const videos = () => [...jg.querySelectorAll('video')];
  jg.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) videos().forEach(v => b.contains(v) ? v.play().catch(() => {}) : v.pause()); });
  jg.addEventListener('pointerleave', () => videos().forEach(v => v.src && v.play().catch(() => {})));
}
})();
