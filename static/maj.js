/* Mises à jour : bloc dans Réglages, et bandeau quand une version est prête ou vient d'être installée. */
(() => {
let M = null, minuteur = 0;
const envoi = (a, corps) => api('/api/maj/' + a, {method: 'POST', body: JSON.stringify(corps || {})});
const liste = l => l.length ? '<ul>' + l.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '';

function bandeau() {
  let b = $('#maj-bandeau');
  const f = M.faite, oblige = !f && M.bloque, voir = f || oblige || (M.prete && sessionStorage.majPlusTard !== M.prete);
  if (!voir) { b?.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'maj-bandeau'; b.setAttribute('role', 'status'); document.body.append(b); }
  b.innerHTML = f
    ? `<div><b>${f.ok ? `Clutchcut est à jour : version ${esc(f.version)}` : `La version ${esc(f.version)} n'a pas démarré`}</b>${f.ok ? liste(f.nouveautes) : '<p>Tu as retrouvé la version précédente. Rien n\'est perdu.</p>'}</div><button type="button" data-m="vu">OK</button>`
    : oblige ? `<div><b>Mise à jour obligatoire</b><p>${M.prete ? `La version ${esc(M.prete)} est prête. Installe-la pour refaire des clips. Tes clips et tes réglages restent.`
      : M.etat === 'erreur' ? 'Le téléchargement a échoué. Vérifie ta connexion, puis réessaie.' : `Téléchargement de la version ${esc(M.bloque)} : ${M.progres} %. Tes clips restent accessibles.`}</p></div>${M.prete ? '<button type="button" data-m="installer">Mettre à jour</button>' : M.etat === 'erreur' ? '<button type="button" data-m="reessayer">Réessayer</button>' : ''}`
    : `<div><b>Version ${esc(M.prete)} prête</b>${liste(M.nouveautes)}<p>Elle s'installe à la prochaine ouverture de l'app.</p></div><button type="button" class="sec" data-m="tard">Plus tard</button><button type="button" data-m="installer">Installer maintenant</button>`;
  b.onclick = async e => {
    const a = e.target.closest('button')?.dataset.m;
    if (a === 'vu') { M = await envoi('vu'); afficher(); }
    if (a === 'tard') { sessionStorage.majPlusTard = M.prete; bandeau(); }
    if (a === 'installer') installer();
    if (a === 'reessayer') { envoi('chercher').then(r => { M = r; afficher(); }); setTimeout(lire, 800); }
  };
}
async function installer() {
  try { await envoi('installer'); } catch (e) { alert(e.message); return; }
  window.CC_MAJ = true;  // l'app va se couper un instant : c'est voulu
  const b = $('#maj-bandeau') || document.body.appendChild(Object.assign(document.createElement('div'), {id: 'maj-bandeau'}));
  b.innerHTML = '<div><b>Installation en cours</b><p>L\'app se ferme et se rouvre toute seule. Garde cette page ouverte.</p></div>';
  await new Promise(r => setTimeout(r, 3000));
  for (let i = 0; i < 300; i++) {  // la page revient dès que la nouvelle version répond
    try { if ((await fetch('/api/maj', {cache: 'no-store'})).ok) return location.reload(); } catch (e) {}
    await new Promise(r => setTimeout(r, 1500));
  }
  b.innerHTML = '<div><b>L\'app ne répond pas</b><p>Ouvre-la avec l\'icône Clutchcut du Bureau.</p></div>';
}
function afficher() {
  const t = $('#maj-etat'); if (!t) return;
  $('#maj-auto').checked = M.auto;
  $('#maj-auto').disabled = $('#maj-chercher').disabled = !M.version;
  t.textContent = !M.version ? 'Version de développement : pas de mise à jour automatique.'
    : `Version ${M.version}. ` + (M.prete ? `La version ${M.prete} est prête : elle s'installe à la prochaine ouverture.`
      : M.etat === 'telechargement' ? `Téléchargement de la nouvelle version : ${M.progres} %.`
      : M.etat === 'erreur' ? 'La vérification a échoué. L\'app réessaiera toute seule.' : 'Tu as la dernière version connue.');
  $('#maj-installer').hidden = !M.prete;
  bandeau();
}
async function lire() {
  try { M = await api('/api/maj'); afficher(); } catch (e) {}
  clearTimeout(minuteur); minuteur = setTimeout(lire, M?.etat === 'telechargement' || (M?.bloque && !M.prete) ? 1500 : 10 * 60000);
}
$('#maj-auto').onchange = async () => { M = await envoi('auto', {actif: $('#maj-auto').checked}); afficher(); };
$('#maj-installer').onclick = installer;
$('#maj-chercher').onclick = async () => {
  const b = $('#maj-chercher'); b.disabled = true; b.textContent = 'Vérification…'; clearTimeout(minuteur); minuteur = setTimeout(lire, 1200);
  try { M = await envoi('chercher'); afficher(); } catch (e) { alert(e.message); } finally { b.textContent = 'Vérifier maintenant'; b.disabled = false; }
};
window.majLire = lire;
const liaison = r => { $('#li-etat').textContent = r.nombre ? `Le site ${r.site.replace('https://', '')} peut utiliser Clutchcut sur ce PC, depuis ${r.nombre} navigateur${r.nombre > 1 ? 's' : ''}.` : 'Aucun site ne peut utiliser Clutchcut sur ce PC.'; $('#li-retirer').hidden = !r.nombre; };
api('/api/liaison/acces').then(liaison).catch(() => {});
$('#li-retirer').onclick = () => confirm('Retirer l\'accès du site ? Il redemandera ton accord la prochaine fois.') && api('/api/liaison/retirer', {method: 'POST'}).then(liaison).catch(e => alert(e.message));
lire();

(window.CC_PRET || Promise.resolve()).then(() => {
// arrivée depuis le site : le lien de la VOD est déjà rempli, la personne n'a plus qu'à choisir
const vod = new URLSearchParams(location.hash.slice(1)).get('vod');
if (vod && !document.documentElement.matches('.site:not(.pc)')) {
  history.replaceState(null, '', location.pathname);
  if (/^https:\/\/(www\.|m\.)?(twitch\.tv|youtube\.com|youtu\.be)\/[\w\-./?=&%]{1,300}$/.test(vod)) {
    const ouvrir = () => { if (!E.jeux) return setTimeout(ouvrir, 100); $('#k-src-lien').value = vod; $('#k-go').click(); };  // l'état de l'app doit être arrivé
    ouvrir();
  }
}
});
})();
