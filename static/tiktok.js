/* Fenêtre « Publier ce clip », partie TikTok : compte visé, aperçu, visibilité, interactions, contenu commercial et accord.
   Tout ce bloc est imposé par TikTok (Content Sharing Guidelines) : rien n'est coché ni choisi d'avance, sauf l'envoi en brouillon. */
(() => {
const en = () => { try { return (localStorage.cc_lang || ((navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en')) === 'en'; } catch (e) { return false; } };
const T = (fr, a) => en() ? a : fr;
const MUSIQUE = 'https://www.tiktok.com/legal/page/global/music-usage-confirmation/en', MARQUE = 'https://www.tiktok.com/legal/page/global/bc-policy/en';
const VUES = () => ({PUBLIC_TO_EVERYONE: T('Tout le monde', 'Everyone'), FOLLOWER_OF_CREATOR: T('Mes abonnés', 'Followers'), MUTUAL_FOLLOW_FRIENDS: T('Mes amis (abonnés que tu suis aussi)', 'Friends (followers you follow back)'), SELF_ONLY: T('Moi uniquement', 'Only me')});
const boite = document.createElement('div'); boite.id = 'pubtt'; boite.hidden = true;
$('#pubt').after(boite);
let tt = null;
const q = s => boite.querySelector(s);

function creer() {
  const moi = tt = {pub: PUB, mode: E.connexions.tiktok_mode === 'direct' ? 'direct' : 'brouillon', compte: null};
  const v = `/clips/${encodeURIComponent(PUB.d)}/${PUB.f.split('/').map(encodeURIComponent).join('/')}`;
  boite.innerHTML = `<div class="tt-haut"><video src="${v}#t=0.5" controls playsinline preload="metadata" aria-label="${T('Aperçu du clip', 'Clip preview')}"></video>
   <div><div class="tt-compte"><span>${T('Compte TikTok', 'TikTok account')}</span><b role="status">${T('Je demande à TikTok…', 'Asking TikTok…')}</b></div>
    <div class="chips tt-mode"><button type="button" data-m="direct">${T('Publier directement', 'Post now')}</button><button type="button" data-m="brouillon">${T('Envoyer en brouillon', 'Send as a draft')}</button></div>
    <p class="doux tt-note"></p></div></div>
   <div class="tt-direct">
    <label class="tt-l">${T('Qui peut voir cette vidéo', 'Who can view this video')}<select class="tt-vue"><option value="" selected disabled>${T('Choisis…', 'Select…')}</option></select></label>
    <fieldset><legend>${T('Autoriser', 'Allow users to')}</legend>${[['comment', T('Commentaires', 'Comment')], ['duet', T('Duo', 'Duet')], ['stitch', 'Stitch']].map(([k, n]) => `<label><input type="checkbox" data-i="${k}"> ${n}</label>`).join('')}</fieldset>
    <label class="tt-com"><input type="checkbox" class="tt-promo"> <span><b>${T('Contenu commercial', 'Disclose video content')}</b><small>${T('À activer si la vidéo fait la promotion de toi, d\'une marque, d\'un produit ou d\'un service.', 'Turn on if this video promotes yourself, a brand, a product or a service.')}</small></span></label>
    <div class="tt-marques" hidden><label><input type="checkbox" data-b="organique"> <span><b>${T('Ta marque', 'Your brand')}</b><small>${T('Tu fais ta propre promotion ou celle de ton activité.', 'You are promoting yourself or your own business.')}</small></span></label>
     <label><input type="checkbox" data-b="partenariat"> <span><b>${T('Contenu de marque', 'Branded content')}</b><small>${T('Tu es payé par une autre marque.', 'You are in a paid partnership with another brand.')}</small></span></label></div>
    <p class="tt-etiq" role="status"></p><p class="tt-accord"></p></div>`;
  boite.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { tt.mode = b.dataset.m; maj(); });
  boite.querySelectorAll('input,select').forEach(i => i.onchange = maj);
  q('video').onloadedmetadata = maj;
  maj();
  api('/api/tiktok/compte').then(c => {
    if (tt !== moi) return;
    tt.compte = c; const b = q('.tt-compte b'); b.textContent = c.nom;
    if (c.avatar) { const i = new Image(); i.alt = ''; i.src = c.avatar; i.onerror = () => i.remove(); q('.tt-compte').prepend(i); }
    q('.tt-vue').insertAdjacentHTML('beforeend', c.vues.filter(k => VUES()[k]).map(k => `<option value="${k}">${VUES()[k]}</option>`).join(''));
    for (const k of ['comment', 'duet', 'stitch']) if (c.bloque[k]) { const i = q(`[data-i=${k}]`); i.disabled = true; i.closest('label').title = T('Désactivé dans les réglages de ton compte TikTok', 'Turned off in your TikTok account settings'); }
    maj();
  }).catch(e => { if (tt !== moi) return; tt.erreur = e.message; q('.tt-compte b').textContent = e.message; maj(); });
}

function maj() {
  const go = $('#pubgo'), actif = !!(PUB && PUB.sel.has('tiktok') && tt && tt.pub === PUB);
  boite.hidden = !actif; go.title = '';
  if (!actif) { go.disabled = false; return; }
  const direct = tt.mode === 'direct', vue = q('.tt-vue'), promo = q('.tt-promo').checked, org = q('[data-b=organique]'), part = q('[data-b=partenariat]'), prive = vue.querySelector('[value=SELF_ONLY]');
  boite.querySelectorAll('[data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === tt.mode); b.setAttribute('aria-pressed', b.dataset.m === tt.mode); });
  q('.tt-direct').hidden = !direct; q('.tt-marques').hidden = !promo;
  if (!promo) org.checked = part.checked = false;
  part.disabled = vue.value === 'SELF_ONLY'; if (part.disabled) part.checked = false;
  part.closest('label').title = part.disabled ? T('Un contenu de marque ne peut pas être privé.', 'Branded content visibility cannot be set to private.') : '';
  if (prive) { prive.disabled = part.checked; prive.title = part.checked ? T('Un contenu de marque ne peut pas être privé.', 'Branded content visibility cannot be set to private.') : ''; }
  q('.tt-etiq').textContent = part.checked ? T('Ta vidéo portera la mention « Partenariat rémunéré ».', 'Your video will be labeled as "Paid partnership".') : org.checked ? T('Ta vidéo portera la mention « Contenu promotionnel ».', 'Your video will be labeled as "Promotional content".') : promo && part.disabled ? T('Un contenu de marque ne peut pas être privé.', 'Branded content visibility cannot be set to private.') : '';
  const m = `<a href="${MUSIQUE}" target="_blank" rel="noopener">${T('Confirmation d\'utilisation de la musique', 'Music Usage Confirmation')}</a>`, p = `<a href="${MARQUE}" target="_blank" rel="noopener">${T('Politique sur les contenus de marque', 'Branded Content Policy')}</a>`;
  q('.tt-accord').innerHTML = en() ? `By posting, you agree to TikTok's ${part.checked ? p + ' and ' : ''}${m}.` : `En publiant, tu acceptes ces règles de TikTok : ${part.checked ? p + ' et ' : ''}${m}.`;
  const max = tt.compte && tt.compte.duree_max, long = direct && max && q('video').duration > max + .5;
  q('.tt-note').textContent = long ? T(`Ce clip est trop long : ton compte accepte ${max} secondes au plus.`, `This clip is too long: your account allows up to ${max} seconds.`)
    : direct ? T('Après l\'envoi, TikTok peut mettre quelques minutes à traiter la vidéo avant de l\'afficher sur ton profil.', 'After posting, it may take a few minutes for TikTok to process the video and show it on your profile.')
    : T('Le clip arrive dans tes notifications TikTok. Tu termines et tu publies là-bas, légende comprise.', 'The clip arrives in your TikTok notifications. You finish and post it there, caption included.');
  const vide = direct && promo && !org.checked && !part.checked;
  go.disabled = !!(!direct ? 0 : !tt.compte || long || !vue.value || vide);
  go.title = vide ? T('Indique si ta vidéo fait ta promotion, celle d\'une autre marque, ou les deux.', 'You need to indicate if your content promotes yourself, a third party, or both.') : direct && !vue.value ? T('Choisis qui peut voir cette vidéo.', 'Choose who can view this video.') : '';
  if (vide) q('.tt-etiq').textContent = go.title;
}

const avant = pubRes;
pubRes = function () { avant(); if (PUB.sel.has('tiktok') && (E.connexions || {}).tiktok && (!tt || tt.pub !== PUB)) creer(); maj(); };
$('#pubdlg').addEventListener('close', () => { boite.querySelector('video')?.pause(); });
window.ttMaj = maj;
window.ttChoix = () => tt.mode === 'direct' ? {mode: 'direct', vue: q('.tt-vue').value, ...Object.fromEntries(['comment', 'duet', 'stitch'].map(k => [k, q(`[data-i=${k}]`).checked])), organique: q('[data-b=organique]').checked, partenariat: q('[data-b=partenariat]').checked} : {mode: 'brouillon'};
})();
