/* Styles enregistrés : l'apparence des clips sous un nom, un par streamer si on veut. */
(() => {
const EN = {'Mes styles': 'My styles', 'Garde l\'apparence de tes clips (sous-titres, killfeed, cam, couleurs) sous un nom. Relie-la à un streamer : ses VOD la prennent toutes seules.': 'Save how your clips look (subtitles, kill feed, cam, colours) under a name. Link it to a streamer and their VODs use it on their own.',
  'Nom du style': 'Style name', 'Enregistrer mes réglages actuels': 'Save my current settings', 'Reprendre': 'Load', 'Supprimer': 'Delete', 'Streamer relié (facultatif)': 'Linked streamer (optional)', 'Style enregistré': 'Style saved', 'Style repris dans tes réglages': 'Style loaded into your settings', 'Style supprimé': 'Style deleted', 'Sûr ?': 'Sure?',
  'Style des clips': 'Clip style', 'Automatique (celui du streamer)': 'Automatic (the streamer\'s)', 'Mes réglages actuels': 'My current settings', 'Streamer relié': 'Streamer linked', 'Il existe déjà : clique encore pour le remplacer': 'It already exists: click again to replace it'};
const T = t => (document.documentElement.lang === 'en' && EN[t]) || t;
const poste = (ou, o) => api('/api/styles' + ou, {method: 'POST', body: JSON.stringify(o)});
let L = {}, remplace = '';
document.querySelector('#p-reglages .regs').insertAdjacentHTML('beforebegin', '<div id="mes-styles" translate="no"></div>');
const z = document.getElementById('mes-styles');
function dessine() {
  const nom = z.querySelector('.ms-n input')?.value || '';
  z.innerHTML = `<h3>${T('Mes styles')}</h3><p>${T('Garde l\'apparence de tes clips (sous-titres, killfeed, cam, couleurs) sous un nom. Relie-la à un streamer : ses VOD la prennent toutes seules.')}</p>
<div class="ms-l">${Object.entries(L).map(([n, x]) => `<div data-n="${esc(n)}"><b>${esc(n)}</b><input type="text" maxlength="30" value="${esc(x.streamer || '')}" placeholder="${T('Streamer relié (facultatif)')}" aria-label="${T('Streamer relié (facultatif)')} : ${esc(n)}"><button type="button" class="sec" data-f="appliquer">${T('Reprendre')}</button><button type="button" class="sec" data-f="supprimer">${T('Supprimer')}</button></div>`).join('')}</div>
<form class="ms-n"><input type="text" maxlength="30" placeholder="${T('Nom du style')}" aria-label="${T('Nom du style')}" required><button>${T('Enregistrer mes réglages actuels')}</button></form>`;
  z.querySelector('.ms-n input').value = nom;
}
async function charge() { try { L = await api('/api/styles'); } catch (e) { return; } dessine(); }
z.addEventListener('submit', async e => {
  e.preventDefault(); const i = z.querySelector('.ms-n input'), n = i.value.trim().replace(/\s+/g, ' '); if (!n) return;
  if (L[n] && remplace !== n) { remplace = n; return toast(T('Il existe déjà : clique encore pour le remplacer'), 1); }
  try { L = await poste('', {nom: n}); i.value = remplace = ''; dessine(); toast(T('Style enregistré')); } catch (x) { toast(x.message, 1); }
});
z.addEventListener('change', async e => {
  const l = e.target.closest('[data-n]'); if (!l) return;
  try { L = await poste('/relier', {nom: l.dataset.n, streamer: e.target.value}); dessine(); toast(T('Streamer relié')); } catch (x) { toast(x.message, 1); }
});
z.addEventListener('click', async e => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  const nom = b.closest('[data-n]').dataset.n;
  if (b.dataset.f === 'supprimer' && !b.dataset.sur) { b.dataset.sur = 1; b.textContent = T('Sûr ?'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sur; b.textContent = T('Supprimer'); } }, 3000); return; }
  try {
    const r = await poste('/' + b.dataset.f, {nom});
    if (b.dataset.f === 'supprimer') { L = r; dessine(); toast(T('Style supprimé')); } else { E.config = r; regs(); toast(T('Style repris dans tes réglages')); }
  } catch (x) { toast(x.message, 1); }
});
// fenêtre avant l'analyse
window.stylesOptions = async () => {
  const s = document.getElementById('opt-look'); await charge();
  document.getElementById('opt-lookl').hidden = !Object.keys(L).length;
  s.innerHTML = `<option value="">${T('Automatique (celui du streamer)')}</option><option value="-">${T('Mes réglages actuels')}</option>` + Object.keys(L).map(n => `<option>${esc(n)}</option>`).join('');
};
const pageAvant = window.page;
if (pageAvant) window.page = (p, ...a) => { if (p === 'reglages') charge(); return pageAvant(p, ...a); };
document.getElementById('lang')?.addEventListener('click', () => setTimeout(dessine));
charge();
})();
