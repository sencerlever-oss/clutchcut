// Les objets 3D de l'app : de vrais modèles (Sketchfab, CC BY 4.0), allégés dans static/3d/objets. Auteurs à citer : voir LICENCE.txt.
import * as T from './three.module.min.js';
import {GLTFLoader} from './GLTFLoader.js';
import {habiller} from './finitions.js?v=2';

// tour : rotation (en quarts de tour x, y, z) qui met l'objet de profil, face à la caméra ; seul : la seule pièce gardée quand le fichier en montre plusieurs
export const MODELES = [
  {id: 'akm', nom: 'AK', jeu: 'Counter-Strike', titre: 'AKM | Free Lowpoly', auteur: 'Vlasov Daniil', uid: '409c8845a8034f92b860fdff752dc2dc', tour: [0, 1, 0]},
  {id: 'awp', nom: 'AWP', jeu: 'Counter-Strike', titre: 'Low-Poly L118A1', auteur: 'TastyTony', uid: '5e2f001d6e6245bcacf2b1e2de8892f4', tour: [0, 0, 0]},
  {id: 'karambit', nom: 'Karambit', jeu: 'Counter-Strike', titre: 'Karambit', auteur: 'Diamonddogkz', uid: 'dfd7606f189a413681305a39b8841ce8', tour: [0, 1, 0]},
  {id: 'c4', nom: 'C4', jeu: 'Counter-Strike', titre: 'C4 Explosive', auteur: 'ByapY', uid: 'cab0464cbbc44e249c458604e25463c5', tour: [1, 0, 0]},
  {id: 'fumigene', nom: 'Fumigène', jeu: 'Counter-Strike', titre: 'M18 Smoke Grenade', auteur: 'Vanillatography', uid: '46343925ad0e47cf927e66da7953c372', seul: 'SM_SmokeGrenade_PainterExport002', tour: [0, 1, 0]},
  {id: 'octane', nom: 'Octane', jeu: 'Rocket League', titre: 'Octane | Rocket League', auteur: 'Víctor Hernández', uid: '8c1bec6e9c1448a58a5007b1f21c8d21', tour: [0, 1, 0]},
  {id: 'ballon', nom: 'Ballon', jeu: 'Rocket League', titre: 'Rocket League - Ball', auteur: 'ROCKET LABS', uid: '887b833002d444d892d4bf542eb0629a', tour: [0, 0, 0]},
  {id: 'spike', nom: 'Spike', jeu: 'Valorant', titre: 'Valorant Spike', auteur: 'Revilo', uid: '7b4d046a63a34e8dbe6d9fef79565c1d', tour: [0, 0, 0]},
  {id: 'kazegiri', nom: 'Sabre de Yasuo', jeu: 'League of Legends', titre: 'Kazegiri', auteur: 'Reynard 3D', uid: 'a7e5e9e9e36b497fb86530aa33b4a68a', seul: 'yasuo001', tour: [0, 1, 0]},
];

// un modèle à squelette ne se copie pas simplement : on fige sa pose
function figer(racine) {
  const os = []; racine.updateMatrixWorld(true); racine.traverse(o => o.isSkinnedMesh && os.push(o));
  for (const o of os) {
    const g = o.geometry.clone(), p = g.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); o.applyBoneTransform(i, v); p.setXYZ(i, v.x, v.y, v.z); }
    g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.computeVertexNormals();
    const f = new T.Mesh(g, o.material); o.updateWorldMatrix(true, false); f.applyMatrix4(o.matrixWorld); o.parent.remove(o); racine.attach(f);
  }
}
const TAILLE = 84, prets = {}, lecteur = new GLTFLoader();
const preparer = async id => {
  const m = MODELES.find(x => x.id == id), {scene} = await lecteur.loadAsync(new URL(`./objets/${id}.glb`, import.meta.url).href);
  if (m.seul) { const reste = []; scene.traverse(o => { if (o.isMesh && o.parent.name != m.seul) reste.push(o); }); reste.forEach(o => o.removeFromParent()); }
  figer(scene); scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; else if (o.isLight || o.isCamera) o.visible = false; });
  const axe = new T.Group(); axe.add(scene); axe.rotation.set(...m.tour.map(q => q * Math.PI / 2)); axe.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(axe, true), c = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3()), k = TAILLE / Math.max(d.x, d.y, d.z);
  const objet = new T.Group(); axe.position.copy(c).multiplyScalar(-k); axe.scale.setScalar(k); objet.add(axe);
  return {objet, demi: [Math.hypot(d.x, d.z) * k / 2, d.y * k / 2], cote: d.toArray()};
};
// chaque appel rend une copie : le même objet peut être à plusieurs endroits, sans recharger ni dupliquer la mémoire
export async function charger(id, fin) {
  const n = await (prets[id] ||= preparer(id).catch(e => { delete prets[id]; throw e; }));
  const objet = n.objet.clone(true); if (fin) habiller(id, objet, fin);
  return {objet, demi: n.demi, cote: n.cote};
}
