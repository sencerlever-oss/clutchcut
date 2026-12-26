// Finitions des armes (Fade, Doppler, Case Hardened…), calculées par la carte graphique : motifs refaits pour Clutchcut, aucun fichier du jeu.
import * as T from './three.module.min.js';

// zone peinte : lame (métal, avant la garde), metal, bois, piece (toute la pièce, choisie par le nom de sa matière)
// [id, nom, aperçu css, motif, zone]
const f = (id, nom, vu, motif, zone) => ({id, nom, vu, motif, zone});
export const FINITIONS = {
  karambit: [f('', 'Origine', '#3a3a3e'),
    f('fade', 'Fade', 'linear-gradient(135deg,#f0b52a,#e23b80,#5b3ae0)', 'fadeLame', 'lame'),
    f('doppler', 'Doppler', 'linear-gradient(135deg,#14102a,#d0308c,#2b46d8)', 'doppler', 'lame'),
    f('rubis', 'Ruby', 'linear-gradient(135deg,#3a0008,#f0142c)', 'rubis', 'lame'),
    f('saphir', 'Sapphire', 'linear-gradient(135deg,#02103c,#1c5cff)', 'saphir', 'lame'),
    f('emeraude', 'Emerald', 'linear-gradient(135deg,#00301a,#10e070)', 'emeraude', 'lame'),
    f('perle', 'Black Pearl', 'linear-gradient(135deg,#08070c,#4a2a78)', 'perle', 'lame'),
    f('marbre', 'Marble Fade', 'linear-gradient(135deg,#e02020,#f4c020,#2050e0)', 'marbre', 'lame'),
    f('tigre', 'Tiger Tooth', 'repeating-linear-gradient(115deg,#f2a81c 0 4px,#7a3a06 4px 6px)', 'tigre', 'lame'),
    f('trempe', 'Case Hardened', 'linear-gradient(135deg,#d9b25a,#6a4a9c,#3a78d8)', 'trempe', 'lame')],
  akm: [f('', 'Origine', '#7a3a1e'),
    f('trempe', 'Case Hardened', 'linear-gradient(135deg,#d9b25a,#6a4a9c,#3a78d8)', 'trempe', 'metal'),
    f('bleu', 'Blue Gem', 'linear-gradient(135deg,#1c48c8,#58a0ff)', 'gemme', 'metal'),
    f('lamine', 'Blue Laminate', 'repeating-linear-gradient(0deg,#1c3c98 0 3px,#4c7ce0 3px 6px)', 'lamineBleu', 'bois'),
    f('laminr', 'Red Laminate', 'repeating-linear-gradient(0deg,#7c0c10 0 3px,#d83428 3px 6px)', 'lamineRouge', 'bois')],
  awp: [f('', 'Origine', '#4a523c'),
    f('fade', 'Fade', 'linear-gradient(135deg,#f0b52a,#e23b80,#5b3ae0)', 'fadeArme', 'piece'),
    f('ddpat', 'Pink DDPAT', 'conic-gradient(#f08cb8 25%,#b03c78 0 50%,#f8c8dc 0 75%,#d8609c 0)', 'ddpat', 'piece')],
};
const PIECE = {awp: ['Material.003']};

const OUTILS = `
varying vec3 vFin;
vec3 rvb(float r, float g, float b) { return pow(vec3(r, g, b) / 255., vec3(2.2)); }
float hz(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float br(vec3 p) { vec3 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q);
  return mix(mix(mix(hz(i), hz(i + vec3(1,0,0)), q.x), mix(hz(i + vec3(0,1,0)), hz(i + vec3(1,1,0)), q.x), q.y), mix(mix(hz(i + vec3(0,0,1)), hz(i + vec3(1,0,1)), q.x), mix(hz(i + vec3(0,1,1)), hz(i + vec3(1,1,1)), q.x), q.y), q.z); }
float fbm(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * br(p); p = p * 2.03 + 17.1; a *= .5; } return s / .97; }
vec3 deg(float t) { vec3 c = mix(rvb(246., 190., 40.), rvb(240., 96., 60.), smoothstep(.0, .28, t)); c = mix(c, rvb(226., 40., 128.), smoothstep(.22, .5, t)); c = mix(c, rvb(128., 44., 214.), smoothstep(.48, .76, t)); return mix(c, rvb(44., 72., 232.), smoothstep(.74, 1., t)); }
// fumées du Doppler : du bruit étiré puis tordu par lui-même
float fumee(vec3 p, float g) { vec3 q = p * vec3(.055, .085, .06) + g; float a = fbm(q), b = fbm(q + 5.2); return fbm(q * 1.4 + 3.2 * vec3(a, b, a)); }
vec3 pierre(vec3 p, vec3 ombre, vec3 coeur, vec3 eclat, float g) { float n = fumee(p, g), v = fumee(p * 1.3, g + 9.); vec3 c = mix(ombre, coeur, smoothstep(.36, .56, n)); return mix(c, eclat, smoothstep(.5, .7, v) * .7) * (.6 + .8 * smoothstep(.25, .7, fbm(p * vec3(.16, .3, .2) + 4. * n))); }
vec3 acier(vec3 p, float bleu) { float n = fumee(p * .95, 3.) + bleu, d = fbm(p * .35);
  vec3 c = mix(rvb(214., 190., 138.), rvb(222., 168., 72.), smoothstep(.3, .42, n + d * .06)); c = mix(c, rvb(150., 84., 112.), smoothstep(.45, .505, n)); c = mix(c, rvb(66., 74., 176.), smoothstep(.49, .54, n)); c = mix(c, rvb(44., 118., 226.), smoothstep(.54, .62, n)); return mix(c, rvb(130., 190., 240.), smoothstep(.68, .8, n)); }
vec3 plis(vec3 p, vec3 a, vec3 b, vec3 j) { float y = p.y + p.x * .05 + (fbm(p * .12) - .5) * 2.6, k = floor(y * 1.25), l = fract(y * 1.25); vec3 c = mix(a, b, step(.5, hz(vec3(k, 3., 7.))) * .8 + .2 * hz(vec3(k, 1., 2.))); c *= .82 + .3 * fbm(p * vec3(.25, 6., 6.)); return mix(j, c, smoothstep(.0, .1, l) * smoothstep(1., .9, l)); }
`;
const MOTIFS = {  // p : position sur l'objet (longueur de -42 à 42), donne la couleur c, le brillant r (0 = miroir), le métal m
  fadeLame: 'c = deg(clamp((-13. - p.x + p.y * .35 + (fbm(p * .09) - .5) * 7.) / 27., 0., 1.)); r = .2;',
  fadeArme: 'c = deg(clamp((p.x * -1. + 13. + p.y * .5 + (fbm(p * .07) - .5) * 9.) / 48., 0., 1.)); r = .28; m = .75;',
  doppler: 'float n = fumee(p * .8, 2.), v = fumee(p * .75, 12.), l = fbm(p * vec3(.16, .3, .2) + 4. * n); c = mix(rvb(18., 14., 52.), rvb(210., 34., 138.), smoothstep(.36, .62, n)); c = mix(c, rvb(40., 70., 232.), smoothstep(.44, .64, v)); c *= .55 + .9 * smoothstep(.25, .7, l); r = .17;',
  rubis: 'c = pierre(p, rvb(52., 0., 8.), rvb(214., 6., 28.), rvb(255., 60., 70.), 4.); r = .15;',
  saphir: 'c = pierre(p, rvb(2., 12., 70.), rvb(12., 62., 236.), rvb(70., 150., 255.), 6.); r = .15;',
  emeraude: 'c = pierre(p, rvb(0., 44., 24.), rvb(4., 190., 88.), rvb(110., 255., 160.), 8.); r = .15;',
  perle: 'c = pierre(p, rvb(12., 10., 18.), rvb(34., 22., 62.), rvb(128., 60., 170.), 11.); r = .15;',
  marbre: 'float n = fumee(p * .7, 1.), v = fumee(p * .7, 21.); c = mix(rvb(222., 20., 24.), rvb(28., 70., 228.), smoothstep(.43, .57, n)); c = mix(c, rvb(248., 190., 26.), smoothstep(.49, .64, v)); c *= .7 + .6 * fbm(p * .3); r = .17;',
  tigre: 'float w = p.x * .34 + p.y * .2 + (fbm(p * .1) - .5) * 3.2, b = abs(fract(w) - .5) * 2., e = .34 * smoothstep(.25, .75, br(vec3(floor(w) * 5.1, (p.y - p.x) * .13, 2.))); c = mix(rvb(252., 200., 66.), rvb(236., 128., 12.), fbm(p * .11)); c = mix(c, rvb(112., 46., 6.), (1. - smoothstep(e - .1, e + .02, b)) * step(.02, e) * .85); r = .2;',
  trempe: 'c = acier(p, -.005); r = .3;',
  gemme: 'float n = fumee(p * .95, 3.); c = mix(rvb(30., 60., 176.), rvb(36., 112., 232.), smoothstep(.36, .52, n)); c = mix(c, rvb(120., 186., 244.), smoothstep(.54, .72, n)); c = mix(c, rvb(112., 78., 170.), (1. - smoothstep(.3, .37, n)) * .8); r = .25;',
  lamineBleu: 'c = plis(p, rvb(18., 44., 128.), rvb(62., 116., 222.), rvb(8., 14., 44.)); r = .32; m = 0.;',
  lamineRouge: 'c = plis(p, rvb(112., 8., 12.), rvb(214., 48., 34.), rvb(38., 4., 4.)); r = .32; m = 0.;',
  ddpat: 'vec3 g = floor(p / vec3(.5, .5, 3.)); float a = fbm(floor(g / 2.) * .3), b = fbm(g * .42 + 40.), k = br(floor(g / 3.) * .8 + 9.); c = rvb(238., 142., 184.); c = mix(c, rvb(250., 206., 224.), step(.56, b)); c = mix(c, rvb(206., 84., 146.), step(.52, a)); c = mix(c, rvb(126., 34., 88.), step(.62, k)); r = .5; m = 0.;',
};
const ZONES = {
  lame: 'smoothstep(.45, .6, metalnessFactor) * smoothstep(-12.6, -13., p.x - p.y * .3)',
  metal: 'max(smoothstep(.45, .6, metalnessFactor), 1. - smoothstep(.35, .6, 1. - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)) / max(max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), .001)))',
  bois: '(1. - smoothstep(.3, .5, metalnessFactor)) * smoothstep(1.7, 2.3, diffuseColor.r / max(diffuseColor.g, .002)) * step(.012, diffuseColor.r)',
  piece: '1.',
};
const cache = {};
function peindre(source, repere, fin) {
  const m = source.clone(); m.defaultAttributeValues = source.defaultAttributeValues;
  m.onBeforeCompile = s => {
    s.uniforms.uFin = {value: repere};
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uFin; varying vec3 vFin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFin = (uFin * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + OUTILS).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
{ vec3 p = vFin, c = vec3(0.); float r = .2, m = 1.; ${MOTIFS[fin.motif]}
  float z = ${ZONES[fin.zone]}; diffuseColor.rgb = mix(diffuseColor.rgb, c, z); roughnessFactor = mix(roughnessFactor, r + .12 * roughnessFactor, z); metalnessFactor = mix(metalnessFactor, m, z); }`);
  };
  m.customProgramCacheKey = () => 'fin-' + fin.motif + '-' + fin.zone;
  return m;
}
// objet : copie posée à l'origine, sans parent
export function habiller(id, objet, finId) {
  const fin = FINITIONS[id]?.find(x => x.id == finId); if (!fin?.motif) return;
  let i = 0; objet.updateMatrixWorld(true);
  objet.traverse(o => { if (!o.isMesh) return; const k = id + '/' + finId + '/' + i++; if (fin.zone == 'piece' && !PIECE[id].includes(o.material.name)) return; o.material = cache[k] ||= peindre(o.material, o.matrixWorld.clone(), fin); });
}
