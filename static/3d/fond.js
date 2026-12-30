// Fond de l'app : des objets de jeux en 3D qui flottent sur les bords, derrière le contenu.
import * as T from './three.module.min.js';
import {RoomEnvironment} from './RoomEnvironment.js';
import {charger} from './modeles.js?v=2';

// [partie de la page, objet/finition, x (-1 bord gauche … 1 bord droit), y (en hauteurs d'écran depuis le haut de la partie), taille, penché, tourné]
const ACCUEIL = [['.k-hero', 'akm/bleu', -.7, .52, 1.12, .42, .5], ['.k-hero', 'karambit/fade', .93, .26, .6, -.3, -.5], ['.k-hero', 'ballon', 1.04, 1, .62, 0, 0],
  ['#k-pasad', 'awp/fade', .66, .24, .95, .2, .4], ['#k-pasad', 'octane', -.86, .72, .62, .16, .7], ['#k-jeux', 'kazegiri', .86, .2, .8, .6, .3], ['#k-jeux', 'c4', -.98, .85, .42, .25, .5],
  ['#k-reseaux', 'spike', .82, .1, .42, .2, -.3], ['#k-reseaux', 'karambit/rubis', -.98, .62, .55, .4, .4],
  ['.k-fin', 'akm/trempe', .74, .22, .95, -.3, -.5], ['.k-fin', 'octane', -.8, .24, .62, -.1, -.7]];
const AUTRES = [['akm/bleu', 'ballon', 'karambit/fade'], ['awp/fade', 'c4', 'octane'], ['kazegiri', 'fumigene', 'akm/trempe'], ['octane', 'spike', 'awp/ddpat'], ['karambit/doppler', 'akm/bleu', 'ballon']];
const PLACES = [[-.9, .72, .9, .4, .5], [1, .36, .62, -.3, -.4], [.84, .92, .8, .3, .6]];

const boite = document.getElementById('fond'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
function lancer() {
  const rendu = new T.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'low-power'});
  rendu.setPixelRatio(Math.min(1.25, devicePixelRatio)); rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = .9;
  rendu.domElement.className = 'objets3d'; boite.append(rendu.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 900);
  scene.environment = new T.PMREMGenerator(rendu).fromScene(new RoomEnvironment(rendu), .04).texture;
  const a = new T.DirectionalLight(0xfff1e0, 2.2), b = new T.DirectionalLight(0x7a94ff, 2.4); a.position.set(30, 60, 70); b.position.set(-50, 25, -40); scene.add(a, b);
  const Z = 200; cam.position.z = Z;
  let H = 0, L = 0, page = '', defile = 0, lisse = 0, sx = 0, sy = 0, mx = 0, my = 0, places = [], avant = 0, bouge = true;
  // PC ou téléphone lent : d'abord moins de pixels, puis un fond immobile qui ne suit plus que le défilement
  let fige = calme, niveau = 0, moy = 16, dern = 0, depuis = 0, sFige = 0;
  const alleger = t => {
    const dt = t - dern; dern = t; if (dt <= 0 || dt > 250) return;
    moy += (dt - moy) * .03; depuis ||= t;
    if (niveau > 1 || moy < 27 || t - depuis < 3000) return;
    if (++niveau == 1) rendu.setPixelRatio(.75); else { fige = true; sFige = t / 1000; }
    depuis = t; moy = 16; bouge = true;
  };
  // connexion, Studio ou transition en cours : le fond ne se voit pas ou l'image est figée, toute la puissance va au reste
  const couvert = () => document.documentElement.classList.contains('iris') || document.body.classList.contains('coupe') || document.querySelector('#cc-porte[open]:not(.petit), #studio:not(.cache)');
  const cadrer = () => { rendu.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); H = 2 * Z * Math.tan(cam.fov * Math.PI / 360); L = H * cam.aspect; ancrer(); };
  // la hauteur des parties change avec l'écran et le contenu : on relit où elles commencent
  const ancrer = () => { const P = document.getElementById('p-accueil'); for (const x of places) if (x.sel) { const e = P.querySelector(x.sel); x.y = x.dy + (e ? (e.getBoundingClientRect().top + P.scrollTop) / innerHeight : 99); } bouge = true; };
  const cache = () => { const d = page == 'accueil' && document.querySelector('.d2')?.getBoundingClientRect(); return d && d.top <= 70 && d.bottom >= innerHeight; };
  const poser = () => {
    const p = document.querySelector('nav button.on')?.dataset.p || 'accueil'; if (p == page) return;
    page = p; for (const x of places) x.g && scene.remove(x.g);
    const n = [...document.querySelectorAll('nav button')].findIndex(x => x.dataset.p == p);
    places = (p == 'accueil' ? ACCUEIL : PLACES.map((q, i) => ['', AUTRES[n % AUTRES.length][i], ...q])).map(([sel, id, x, dy, t, rz, ry]) => ({sel, id, x, dy, y: dy, t, rz, ry}));
    boite.classList.toggle('calme', p != 'accueil'); ancrer();
    defile = lisse = document.getElementById('p-' + p)?.scrollTop || 0; bouge = true;
  };
  // un objet n'est chargé que lorsqu'il approche de l'écran, un seul à la fois
  let occupe = false;
  const fabriquer = async x => {
    occupe = x.vu = true;
    try { const id = x.id, n = await charger(...id.split('/')); if (x.id !== id) { x.vu = false; return; } await rendu.compileAsync(n.objet, cam, scene); if (!places.includes(x)) return; x.g = new T.Group(); x.g.add(n.objet); x.demi = Math.max(...n.demi); x.g.visible = false; scene.add(x.g); x.ne = performance.now(); bouge = true; }
    catch (e) { console.warn('Objet 3D absent :', x.id, e); } finally { occupe = false; }
  };
  // accueil : l'objet du haut suit le jeu choisi (scene.js)
  const suivreJeu = () => {
    const [id, taille, gauche] = {cs2: ['akm/bleu', 1.12, -.7], valorant: ['spike', .5, -.97], rocketleague: ['octane', .55, -.98], lol: ['kazegiri', .7, -.95], autre: ['ballon', .55, -1]}[window.ccJeu] || [], x = places.find(p => p.sel === '.k-hero');
    if (!id || !x || x.id === id) return;
    if (x.g) scene.remove(x.g); x.id = id; x.t = taille; x.x = gauche; x.g = null; x.vu = false; bouge = true;
  };
  addEventListener('cc-jeu', suivreJeu);
  const image = t => {
    suivreJeu(); alleger(t); if (t - avant < 32 || document.hidden || couvert()) return; avant = t;  // 30 images par seconde suffisent
    if (t > 8000 && typeof E !== 'undefined' && (E.jobs || []).some(j => j.etat == 'en cours')) return;  // un montage tourne : la carte graphique est pour lui, le fond se fige
    lisse += (defile - lisse) * .16; sx += (mx - sx) * .06; sy += (my - sy) * .06;
    if (fige && !bouge && Math.abs(defile - lisse) < .5) return; bouge = false;
    if (cache()) return;  // la démo claire couvre tout : rien à dessiner
    const s = calme ? 0 : fige ? sFige : t / 1000, petit = innerWidth < 900 ? .6 : 1;
    places.forEach((x, i) => {
      const y = x.y - lisse / innerHeight, pres = y > -.6 && y < 1.6;
      if (pres && !x.g && !x.vu && !occupe) fabriquer(x);
      if (!x.g) return; x.g.visible = pres; if (!pres) return;
      const k = Math.min(1, Math.max(0, t - x.ne) / 900); if (k < 1) bouge = true; const e = calme ? 1 : 1 - (1 - k) ** 3, prof = .6 + (i % 3) * .3;
      x.g.position.set(x.x * L / 2 + sx * 5 * prof, (.5 - y) * H + Math.sin(s * .5 + i * 1.7) * 1.8 - sy * 4 * prof - (1 - e) * 14, 0);
      x.g.scale.setScalar(H * .42 * x.t * petit / x.demi * (.85 + .15 * e));
      x.g.rotation.set(.18 + Math.sin(s * .32 + i) * .12 + sy * .12, x.ry + Math.sin(s * .24 + i * 2) * .38 + sx * .25, x.rz + Math.sin(s * .28 + i) * .05);
    });
    rendu.render(scene, cam);
  };
  document.addEventListener('scroll', e => { if (e.target.id == 'p-' + page) defile = e.target.scrollTop; }, {capture: true, passive: true});
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, {passive: true});
  addEventListener('resize', cadrer); new MutationObserver(poser).observe(document.querySelector('nav'), {subtree: true, attributes: true, attributeFilter: ['class']});
  poser(); cadrer(); setInterval(() => page == 'accueil' && !document.hidden && ancrer(), 2500); rendu.setAnimationLoop(image);
}
// l'app s'affiche d'abord, le fond arrive ensuite ; sans 3D, le fond reste simplement uni
// une seconde après le chargement : la mise en route de la 3D bloque la page un instant, autant que ce ne soit pas au premier clic
const demarrer = () => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { try { lancer(); } catch (e) { console.warn('Fond 3D indisponible :', e); } }, {timeout: 1500}), 900);
document.readyState == 'complete' ? demarrer() : addEventListener('load', demarrer, {once: true});
