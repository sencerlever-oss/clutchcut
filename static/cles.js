/* Connexions : plusieurs clés IA. Elles servent dans l'ordre ; quand l'une est à sa limite, la suivante prend le relais. */
(() => {
const EN = {'Tes clés': 'Your keys', 'Utilisée en premier': 'Used first', 'En relais': 'Backup', 'Limite atteinte, la suivante a pris le relais': 'Limit reached, the next one took over', 'Limite atteinte, réessayée dans quelques minutes': 'Limit reached, retried in a few minutes', 'Clé refusée : remplace-la': 'Key refused: replace it', 'Service saturé, réessayé bientôt': 'Service busy, retried soon',
  'Monter': 'Move up', 'Retirer': 'Remove', 'Sûr ?': 'Sure?', 'Ajouter la clé': 'Add key', 'Vérification…': 'Checking…', 'Clé ajoutée': 'Key added', 'Clé retirée': 'Key removed', 'Emplacement libre': 'Free slot',
  'Colle une clé': 'Paste a key', 'Aucune clé pour l\'instant : sans IA, les clips sont choisis seulement sur les kills.': 'No key yet: without AI, clips are picked from kills only.',
  'Le relais le plus sûr est un autre service. Chez Google, la limite gratuite compte par projet : deux clés du même projet s\'arrêtent en même temps. Tes clés restent chiffrées sur ton PC.': 'The safest backup is another service. Google counts the free limit per project, so two keys from the same project stop together. Your keys stay encrypted on your PC.'};
const T = t => (document.documentElement.lang === 'en' && EN[t]) || t;
const ETAT = {quota: 1, refusee: 'Clé refusée : remplace-la', saturee: 'Service saturé, réessayé bientôt'};
const champ = $('#iacle'), bouton = $('#sauvia'), etat = $('#iaetat');
champ.closest('.champ-lien').insertAdjacentHTML('afterend', '<div id="ia-liste" translate="no"></div>');
const z = $('#ia-liste');
etat.hidden = true; // la liste dit la même chose, clé par clé
let sur = '', dernier = '';
const envoi = o => api('/api/ia/cles', {method: 'POST', body: JSON.stringify(o)});
function dessine() {
  const L = E?.connexions?.ia_liste;
  if (!L) { z.hidden = true; etat.hidden = false; return; } // app d'une version précédente derrière le site
  z.hidden = false; etat.hidden = true;
  const vues = L.map((x, i) => {
    const suivante = L.some((y, j) => j !== i && !y.etat);
    const mot = x.etat === 'quota' ? (suivante ? 'Limite atteinte, la suivante a pris le relais' : 'Limite atteinte, réessayée dans quelques minutes') : ETAT[x.etat] || (i ? 'En relais' : 'Utilisée en premier');
    return `<li data-id="${esc(x.id)}" class="${x.etat ? 'arret' : ''}"><i>${i + 1}</i><b>${esc(FOUR[x.f]?.n || x.f)}</b><code>••••${esc(x.fin)}</code><span>${T(mot)}</span>${i ? `<button type="button" class="sec" data-f="monter" aria-label="${T('Monter')} : ${esc(FOUR[x.f]?.n)} ${esc(x.fin)}">${T('Monter')}</button>` : ''}<button type="button" class="sec" data-f="retirer" aria-label="${T('Retirer')} : ${esc(FOUR[x.f]?.n)} ${esc(x.fin)}">${T(sur === x.id ? 'Sûr ?' : 'Retirer')}</button></li>`;
  });
  for (let i = L.length; i < 5; i++) vues.push(`<li class="libre"><i>${i + 1}</i><button type="button" class="sec" data-f="libre">${T('Emplacement libre')}</button></li>`);
  const h = `<h3>${T('Tes clés')}</h3>${L.length ? '' : `<p>${T('Aucune clé pour l\'instant : sans IA, les clips sont choisis seulement sur les kills.')}</p>`}<ol>${vues.join('')}</ol><p>${T('Le relais le plus sûr est un autre service. Chez Google, la limite gratuite compte par projet : deux clés du même projet s\'arrêtent en même temps. Tes clés restent chiffrées sur ton PC.')}</p>`;
  if (h !== dernier) { z.innerHTML = dernier = h; }
}
z.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.f === 'libre') return champ.focus();
  const id = b.closest('li').dataset.id;
  if (b.dataset.f === 'retirer' && sur !== id) { sur = id; dessine(); z.querySelector(`[data-id="${id}"] [data-f=retirer]`)?.focus(); setTimeout(() => { if (sur === id) { sur = ''; dessine(); } }, 4000); return; }
  try { E.connexions.ia_liste = await envoi({action: b.dataset.f, id}); if (b.dataset.f === 'retirer') toast(T('Clé retirée')); sur = ''; await charger(); dessine(); } catch (x) { toast(x.message, 1); }
});
const avant = bouton.onclick;
bouton.onclick = async () => {
  if (!E?.connexions?.ia_liste) return avant();
  const cle = champ.value.trim(); if (!cle) return champ.focus();
  const t = bouton.textContent; bouton.disabled = true; bouton.textContent = T('Vérification…');
  try { E.connexions.ia_liste = await envoi({action: 'ajouter', f: $('[data-s=ia_fournisseur]').value, cle}); champ.value = ''; toast(T('Clé ajoutée')); await charger(); dessine(); }
  catch (x) { toast(x.message, 1); }
  bouton.disabled = false; bouton.textContent = t;
};
champ.addEventListener('keydown', e => { if (e.key === 'Enter') bouton.click(); });
new MutationObserver(dessine).observe($('#fournisseurs'), {childList: true});
new MutationObserver(dessine).observe(document.documentElement, {attributeFilter: ['lang']});
setInterval(() => { if (!$('#p-ia').classList.contains('cache')) dessine(); }, 3000); // l'état des clés bouge pendant un montage
if (typeof E !== 'undefined' && E) dessine();
})();
