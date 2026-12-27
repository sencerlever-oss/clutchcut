/* Couverture d'un clip : trois images proposées avec le titre en grand, la personne en choisit une (couverture.py). */
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
#couvdlg{background:var(--surf);color:var(--txt);border:0;border-radius:20px;padding:26px;box-sizing:border-box;width:min(720px,94vw);max-height:94dvh;overflow:auto;overscroll-behavior:contain;box-shadow:0 30px 80px -10px #14161f70}#couvdlg::backdrop{background:#0006;backdrop-filter:blur(3px)}#couvdlg h2{margin:0 0 4px;font-size:24px}
#couvdlg[open]{transition:opacity .22s cubic-bezier(.23,1,.32,1),transform .22s cubic-bezier(.23,1,.32,1)}@starting-style{#couvdlg[open]{opacity:0;transform:translateY(12px) scale(.98)}}#pubcouv{margin:4px 0 12px}
#couvdlg .cv-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}
#couvdlg .cv-g button{all:unset;cursor:pointer;position:relative;aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:var(--surf3);box-shadow:0 0 0 1px var(--trait);transition:transform .16s cubic-bezier(.23,1,.32,1)}
#couvdlg .cv-g button:active{transform:scale(.98)}#couvdlg .cv-g button:focus-visible{outline:2px solid var(--or);outline-offset:3px}
#couvdlg .cv-g button.on{box-shadow:0 0 0 3px var(--or)}#couvdlg .cv-g img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .18s ease-out}#couvdlg .cv-g img.vu{opacity:1}
#couvdlg label{display:block;font-weight:600;margin-bottom:6px}#couvdlg input{width:100%;box-sizing:border-box}
#couvdlg .cv-aide{margin:6px 0 0;font-size:13px;line-height:1.45;text-wrap:pretty}#couvdlg .ligne-btn{flex-wrap:wrap;margin-top:18px}
@media(max-width:640px){#couvdlg[open]{position:fixed;inset:auto 0 0;width:100%;max-width:none;max-height:92dvh;margin:0;border-radius:20px 20px 0 0;padding:20px 16px calc(16px + env(safe-area-inset-bottom))}#couvdlg .cv-g{gap:8px}#couvdlg .ligne-btn>*{flex:1 1 100%}}
@media(prefers-reduced-motion:reduce){#couvdlg *{transition:none!important}}</style>`);
document.body.insertAdjacentHTML('beforeend', `<dialog id="couvdlg" aria-labelledby="cv-t"><h2 id="cv-t">Couverture du clip</h2><p class="doux">L'image qu'on voit sur ton profil avant de cliquer.</p>
<div class="cv-g" role="group" aria-label="Couverture du clip"></div>
<label for="cv-titre">Titre sur l'image</label><input id="cv-titre" maxlength="80" autocomplete="off"><p class="doux cv-aide">Entoure un mot d'étoiles pour le mettre en jaune : *1V3* À 12-12</p>
<p class="doux cv-aide">TikTok et Instagram reprennent ce moment du clip. Pour avoir aussi le grand titre, télécharge l'image et ajoute-la dans « Modifier la couverture » au moment de publier.</p>
<div class="ligne-btn"><button type="button" id="cv-ok">Utiliser cette image</button><button type="button" class="sec" id="cv-dl">Télécharger l'image</button><button type="button" class="sec" id="cv-plus">D'autres images</button><button type="button" class="sec" id="cv-non">Annuler</button></div></dialog>`);
const D = document.getElementById('couvdlg'), q = s => D.querySelector(s);
let C = null, attente = 0;
const adresse = (t, l) => `/api/vignette/couverture?f=${encodeURIComponent(C.d + '/' + C.f)}&t=${t}&l=${l}&titre=${encodeURIComponent(q('#cv-titre').value.trim())}`;
function montre() {
  const trois = C.instants.slice(C.page * 3, C.page * 3 + 3);
  if (!trois.includes(C.t)) C.t = trois[0];
  q('.cv-g').innerHTML = trois.map((t, i) => `<button type="button" data-t="${t}" aria-label="Image ${C.page * 3 + i + 1}" aria-pressed="${t === C.t}" class="${t === C.t ? 'on' : ''}"><img alt="" src="${adresse(t, 420)}" onload="this.classList.add('vu')"></button>`).join('');
  q('#cv-plus').hidden = C.instants.length <= 3;
}
function charge(oui) { ['#cv-ok', '#cv-dl', '#cv-plus'].forEach(s => { q(s).disabled = oui; }); }
q('.cv-g').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; C.t = +b.dataset.t; q('.cv-g').querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); };
q('#cv-titre').oninput = () => { clearTimeout(attente); attente = setTimeout(() => { if (C?.instants) q('.cv-g').querySelectorAll('button').forEach(b => { b.firstChild.src = adresse(b.dataset.t, 420); }); }, 350); };
q('#cv-plus').onclick = () => { C.page = (C.page + 1) * 3 < C.instants.length ? C.page + 1 : 0; montre(); };
q('#cv-non').onclick = () => D.close();
async function garde() {
  charge(true);
  try {
    const c = await api('/api/couverture', {method: 'POST', body: JSON.stringify({dossier: C.d, fichier: C.f, t: C.t, titre: q('#cv-titre').value.trim()})});
    const clip = (window.MANIFESTE?.() || {clips: []}).clips.find(x => x.fichier === C.f); if (clip) clip.couverture = c;
    const url = `/clips/${C.d}/${c.image.split('/').map(encodeURIComponent).join('/')}`, v = C.b?.closest?.('.clip')?.querySelector('video');
    if (v) { v.poster = url + '?t=' + Date.now(); if (v.paused) v.load(); }
    return url;
  } finally { charge(false); }
}
q('#cv-ok').onclick = async () => { try { await garde(); D.close(); toast('Couverture enregistrée'); } catch (e) { toast(e.message, 1); } };
q('#cv-dl').onclick = async () => { try { const u = await garde(); document.body.insertAdjacentHTML('beforeend', `<a id="cv-a" href="${u}" download="couverture.jpg"></a>`); const a = document.getElementById('cv-a'); a.click(); a.remove(); } catch (e) { toast(e.message, 1); } };
window.couverture = async (d, f, b) => {
  const moi = C = {d, f, b, page: 0, instants: null};
  charge(true); q('#cv-titre').value = ''; q('.cv-g').innerHTML = '<p class="doux" style="grid-column:1/-1">Je cherche les meilleures images…</p>'; q('#cv-plus').hidden = true;
  if (!D.open) D.showModal();
  try {
    const r = await api('/api/couvertures?f=' + encodeURIComponent(d + '/' + f));
    if (C !== moi) return;
    q('#cv-titre').value = r.titre;
    C.instants = r.choisie != null ? [r.choisie, ...r.instants.filter(t => Math.abs(t - r.choisie) > 0.3)] : r.instants; C.t = C.instants[0];
    montre(); charge(false);
  } catch (e) { if (C === moi) { D.close(); toast(/^not found$/i.test(e.message) ? 'Mets Rushvod à jour sur ton PC pour choisir une couverture.' : e.message, 1); } }
};
document.getElementById('pubcouv').onclick = () => { const p = window.PUBLIE?.(); if (p) window.couverture(p.d, p.f, [...document.querySelectorAll('#vclips .clip')].find(x => x.querySelector('.monter')?.getAttribute('onclick')?.includes(`'${p.f}'`))?.querySelector('video')); };
})();
