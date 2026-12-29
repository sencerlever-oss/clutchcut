/* Comptes Rushvod : e-mail + mot de passe + pseudo (projet Supabase « clutchcut »).
   En ligne : l'e-mail et le pseudo, rien d'autre. VOD, clips, réglages et clés restent sur le PC.
   La clé ci-dessous est publique par nature : ce sont les règles de la base qui limitent chacun à son propre profil.
   Site : l'accueil et le guide se visitent sans compte, tout le reste le demande (site_web.js). App : le compte se propose au premier lancement, on peut continuer sans.
   Tant que l'inscription ne peut pas aboutir (ni e-mails, ni Twitch côté Supabase), rien n'est demandé à personne. */
(() => {
const U = 'https://qigglzwslnkusjirdydx.supabase.co', CLE = 'sb_publishable_83OaWDqYM8jYckpwOWYUYQ_-MY9liaI';
const SITE = !!window.CC_SITE, RETOUR = SITE ? location.origin + location.pathname : 'https://sencerlever-oss.github.io/rushvod/';
const net = window.fetch.bind(window), html = document.documentElement;
let S = null;
const MAILS_PRETS = false;  // à passer à true quand un service d'envoi (SMTP) est branché dans Supabase
// « Rester connecté » coché : la session reste sur l'appareil ; sinon elle s'efface en fermant l'onglet
const lire = () => { try { const s = JSON.parse(sessionStorage.cc_compte || localStorage.cc_compte || 'null'); return s && s.id && s.refresh_token ? s : null; } catch (e) { return null; } };
const garder = s => { S = s; try { sessionStorage.removeItem('cc_compte'); if (!s || s.reste === false) localStorage.removeItem('cc_compte'); if (s) (s.reste === false ? sessionStorage : localStorage).cc_compte = JSON.stringify(s); } catch (e) {} };
const resteVoulu = () => { try { return localStorage.cc_reste !== '0'; } catch (e) { return true; } };
S = lire();
let porte = {mails: MAILS_PRETS, google: false, twitch: false, tiktok: ''}; try { porte = JSON.parse(localStorage.cc_porte || 'null') || porte; } catch (e) {}
// « ?essai-tiktok » sur le site : bouton relié à la Sandbox de TikTok, pour filmer la vidéo de vérification (seuls ses comptes de test passent)
let essai = false; try { if (SITE && new URLSearchParams(location.search).has('essai-tiktok')) sessionStorage.cc_essai = '1'; essai = SITE && sessionStorage.cc_essai === '1'; } catch (e) {}
// Google et Twitch passent par Supabase ; TikTok par la fonction « compte-tiktok » (porte.tiktok = sa clé publique, vide tant qu'il n'accepte pas cette adresse)
const TT_RETOUR = SITE ? 'https://sencerlever-oss.github.io/rushvod/' : 'http://127.0.0.1:8780/oauth/tiktok';
const autres = () => ['google', 'twitch', 'tiktok'].filter(k => porte[k]);
const ouverte = () => SITE || porte.mails || autres().length > 0;  // sur le site, le compte est obligatoire, quoi qu'il arrive
const ttPret = SITE || location.origin === 'http://127.0.0.1:8780' ? net(U + '/functions/v1/compte-tiktok', {signal: AbortSignal.timeout?.(5000)}).then(r => r.ok ? r.json() : null).then(j => essai ? String(j?.essai || '') : j && (SITE ? j.site : j.app) ? String(j.cle || '') : '').catch(() => porte.tiktok || '') : Promise.resolve('');
const pretes = Promise.all([net(U + '/auth/v1/settings', {headers: {apikey: CLE}, signal: AbortSignal.timeout?.(5000)}).then(r => r.ok ? r.json() : null), ttPret]).then(([j, tiktok]) => {
  if (!j) return;
  const avant = autres().join();
  porte = {mails: MAILS_PRETS || (!!j.mailer_autoconfirm && !!j.external?.email && !j.disable_signup), google: !!j.external?.google, twitch: !!j.external?.twitch, tiktok};
  if (avant !== autres().join() && d?.open && ['connexion', 'inscription'].includes(ecran) && ![...d.querySelectorAll('input:not([type=checkbox])')].some(i => i.value)) aller(ecran);
  try { localStorage.cc_porte = JSON.stringify(porte); } catch (e) {}
}).catch(() => {});

// ---------- langue ----------
const EN = {'C\'est quoi Rushvod ?': 'What is Rushvod?', 'Confidentialité': 'Privacy', 'Se connecter': 'Log in', 'Créer un compte': 'Create an account', 'Créer mon compte': 'Create my account', 'Content de te revoir': 'Good to see you again', 'Crée ton compte': 'Create your account',
  'Retrouve tes projets sur ton PC.': 'Get back to the projects on your PC.', 'Il te faut juste un e-mail et un pseudo.': 'All you need is an email and a username.',
  'E-mail': 'Email', 'Mot de passe': 'Password', 'Nouveau mot de passe': 'New password', 'Pseudo': 'Username', 'Afficher': 'Show', 'Masquer': 'Hide', '8 caractères minimum': '8 characters minimum',
  '3 à 20 lettres, chiffres, tirets': '3 to 20 letters, digits, dashes', 'Mot de passe oublié ?': 'Forgot your password?', 'Pas encore de compte ?': 'No account yet?', 'Déjà un compte ?': 'Already have an account?',
  'En ligne, on garde ton e-mail et ton pseudo. Tes VOD, tes clips et tes clés restent sur ton PC.': 'Online we keep your email and your username. Your VODs, clips and keys stay on your PC.',
  'Continuer sans compte': 'Continue without an account', 'Fermer': 'Close', 'Retour': 'Back', 'Vérifie tes e-mails': 'Check your email', 'Clique sur le lien envoyé à {0}, puis reviens ici.': 'Click the link sent to {0}, then come back here.',
  'J\'ai cliqué sur le lien': 'I clicked the link', 'Renvoyer l\'e-mail': 'Send the email again', 'E-mail renvoyé': 'Email sent again', 'Rien reçu ? Regarde dans les spams.': 'Nothing yet? Check your spam folder.',
  'Mot de passe oublié': 'Forgotten password', 'On t\'envoie un lien pour en choisir un nouveau.': 'We send you a link to choose a new one.', 'Envoyer le lien': 'Send the link',
  'Si un compte existe pour {0}, le lien vient de partir. Il ouvre le site pour choisir ton nouveau mot de passe.': 'If an account exists for {0}, the link is on its way. It opens the site so you can choose a new password.',
  'Choisis un nouveau mot de passe': 'Choose a new password', 'Enregistrer': 'Save', 'Choisis ton pseudo': 'Choose your username', 'C\'est le nom affiché sur ton compte.': 'It is the name shown on your account.', 'Valider': 'Confirm',
  'Changer de pseudo': 'Change username', 'Changer de mot de passe': 'Change password', 'Se déconnecter': 'Log out', 'Supprimer mon compte': 'Delete my account',
  'Supprimer ton compte ?': 'Delete your account?', 'Ton e-mail et ton pseudo seront effacés pour de bon. Les clips sur ton PC ne bougent pas.': 'Your email and username will be erased for good. The clips on your PC stay where they are.',
  'Mon compte': 'My account', 'Pseudo changé': 'Username changed', 'Mot de passe changé': 'Password changed',
  'Pseudo, e-mail ou mot de passe incorrect.': 'Wrong username, email or password.', 'Pseudo ou e-mail': 'Username or email', 'ou avec ton pseudo ou ton e-mail': 'or with your username or email', 'Clique d\'abord sur le lien reçu par e-mail.': 'Click the link in the email first.', 'Un compte existe déjà avec cet e-mail. Connecte-toi.': 'An account already uses this email. Log in.',
  'Ce mot de passe est trop simple. Choisis-en un plus long.': 'This password is too simple. Choose a longer one.', 'C\'est déjà ton mot de passe actuel.': 'This is already your current password.', 'Cet e-mail n\'est pas valable.': 'This email is not valid.',
  'Trop d\'essais. Attends quelques minutes.': 'Too many attempts. Wait a few minutes.', 'L\'e-mail n\'est pas parti. Réessaie plus tard.': 'The email was not sent. Try again later.', 'Ce pseudo est déjà pris.': 'This username is already taken.',
  'Pas de connexion internet. Réessaie.': 'No internet connection. Try again.', 'Ça n\'a pas marché. Réessaie dans un instant.': 'That did not work. Try again in a moment.', 'Ce lien ne marche plus. Demandes-en un nouveau.': 'This link no longer works. Ask for a new one.',
  'Ta session est terminée. Reconnecte-toi.': 'Your session has ended. Log in again.', 'Un instant…': 'One moment…',
  'Rester connecté sur cet appareil': 'Stay logged in on this device', 'ou avec ton e-mail': 'or with your email', 'Connecte-toi avec ton compte Twitch.': 'Log in with your Twitch account.',
  'La connexion n\'a pas été confirmée. Réessaie.': 'The login was not confirmed. Try again.', 'Continuer avec': 'Continue with', 'Continuer avec {0}': 'Continue with {0}', 'Tape ton pseudo pour confirmer': 'Type your username to confirm', 'Ce n\'est pas ton pseudo.': 'This is not your username.'};
const langue = () => { try { return localStorage.cc_lang || ((navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en'); } catch (e) { return 'fr'; } };
const T = (t, x) => ((langue() === 'en' && EN[t]) || t).replace('{0}', x || '');
const e_ = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// ---------- échanges avec la base ----------
const MSG = {invalid_credentials: 'Pseudo, e-mail ou mot de passe incorrect.', email_not_confirmed: 'Clique d\'abord sur le lien reçu par e-mail.', user_already_exists: 'Un compte existe déjà avec cet e-mail. Connecte-toi.', email_exists: 'Un compte existe déjà avec cet e-mail. Connecte-toi.',
  weak_password: 'Ce mot de passe est trop simple. Choisis-en un plus long.', same_password: 'C\'est déjà ton mot de passe actuel.', email_address_invalid: 'Cet e-mail n\'est pas valable.', validation_failed: 'Cet e-mail n\'est pas valable.',
  over_request_rate_limit: 'Trop d\'essais. Attends quelques minutes.', over_email_send_rate_limit: 'L\'e-mail n\'est pas parti. Réessaie plus tard.', email_address_not_authorized: 'L\'e-mail n\'est pas parti. Réessaie plus tard.', 23505: 'Ce pseudo est déjà pris.'};
class Refus extends Error { constructor(code, statut) { super(MSG[code] || (statut === 429 ? MSG.over_request_rate_limit : 'Ça n\'a pas marché. Réessaie dans un instant.')); this.code = String(code || ''); this.statut = statut; } }
async function demande(chemin, corps, {methode = 'POST', jeton = '', entetes = {}} = {}) {
  let r, j = null;
  try { r = await net(U + chemin, {method: methode, cache: 'no-store', signal: AbortSignal.timeout?.(20000), headers: {apikey: CLE, 'Content-Type': 'application/json', ...(jeton ? {Authorization: 'Bearer ' + jeton} : {}), ...entetes}, body: corps ? JSON.stringify(corps) : undefined}); }
  catch (e) { const x = Error('Pas de connexion internet. Réessaie.'); x.reseau = true; throw x; }
  try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const x = new Refus(j?.error_code || j?.code, r.status); x.email = j?.email; throw x; }
  return j;
}
const session = j => ({access_token: j.access_token, refresh_token: j.refresh_token, fin: Date.now() + (j.expires_in || 3600) * 1000, id: j.user.id, email: j.user.app_metadata?.tiktok ? '' : j.user.email, sansMdp: !!j.user.app_metadata?.tiktok || !(j.user.app_metadata?.providers || ['email']).includes('email'), voulu: voulu(j.user.user_metadata || {})});
const voulu = m => m.pseudo || String(m.nickname || m.slug || m.name || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20);  // Google, Twitch, TikTok : le nom affiché là-bas
// un seul onglet à la fois renouvelle la session ; une panne de réseau ne déconnecte personne
const seul = f => navigator.locks ? navigator.locks.request('cc_compte', f) : f();
const jeton = () => seul(async () => {
  S = lire();
  if (!S) throw Error('Ta session est terminée. Reconnecte-toi.');
  if (S.fin > Date.now() + 60000) return S.access_token;
  try { const j = await demande('/auth/v1/token?grant_type=refresh_token', {refresh_token: S.refresh_token}); garder({...session(j), pseudo: S.pseudo, reste: S.reste}); return S.access_token; }
  catch (e) { if (e.statut >= 400 && e.statut < 500 && e.statut !== 429) { garder(null); throw Error('Ta session est terminée. Reconnecte-toi.'); } throw e; }
});
const PSEUDO = /^[A-Za-z0-9_-]{3,20}$/;
async function profil(s) {  // le pseudo de la personne, créé à la première connexion ; '' s'il reste à choisir
  const l = await demande('/rest/v1/profils?select=pseudo&id=eq.' + s.id, null, {methode: 'GET', jeton: s.access_token});
  if (l[0]) return l[0].pseudo;
  if (!PSEUDO.test(s.voulu)) return '';
  try { await demande('/rest/v1/profils', {pseudo: s.voulu}, {jeton: s.access_token, entetes: {Prefer: 'return=minimal'}}); return s.voulu; }
  catch (e) { if (e.code === '23505') return ''; throw e; }
}
async function entrer(j) {
  const s = session(j); s.pseudo = await profil(s);
  if (!s.pseudo) { attente = s; return aller('pseudo', s.voulu ? 'Ce pseudo est déjà pris.' : ''); }
  finir(s);
}
function finir(s) {
  try {  // un autre compte sur le même navigateur : il devra faire autoriser le PC à son tour
    if (localStorage.cc_pc_de && localStorage.cc_pc_de !== s.id) localStorage.removeItem('cc_pc');
    localStorage.cc_pc_de = s.id; localStorage.removeItem('cc_sans_compte');
    if (SITE && !localStorage.cc_pc) sessionStorage.cc_suite = vod || sessionStorage.cc_suite || '';
  } catch (e) {}
  s.reste = resteVoulu();
  garder(s); location.reload();
}
// Google, Twitch : le secret tiré ici ne quitte pas cet onglet, le code renvoyé par Supabase ne sert à rien sans lui
const b64 = o => btoa(String.fromCharCode(...new Uint8Array(o))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function vers(par) {
  if (vod) sessionStorage.cc_suite = vod;
  if (par === 'tiktok') return versTiktok();
  const v = b64(crypto.getRandomValues(new Uint8Array(48))), h = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  sessionStorage.cc_twitch = v;
  location.href = U + '/auth/v1/authorize?' + new URLSearchParams({provider: par, redirect_to: location.origin + location.pathname, code_challenge: h, code_challenge_method: 's256', ...(par === 'google' ? {prompt: 'select_account'} : {})});
}
// TikTok : dans l'app, retour par /oauth/tiktok avec un secret gardé dans l'onglet (son empreinte s'écrit en hexadécimal chez TikTok) ; sur le site, retour direct sur la page
async function versTiktok() {
  const v = b64(crypto.getRandomValues(new Uint8Array(48))), etat = 'compte-' + b64(crypto.getRandomValues(new Uint8Array(24)));
  sessionStorage.cc_tiktok = JSON.stringify({v, etat, essai});
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))].map(o => o.toString(16).padStart(2, '0')).join('');
  location.href = 'https://www.tiktok.com/v2/auth/authorize/?' + new URLSearchParams({client_key: porte.tiktok, scope: 'user.info.basic', response_type: 'code', redirect_uri: TT_RETOUR, state: etat, ...(SITE ? {} : {code_challenge: h, code_challenge_method: 'S256'}), ...(essai ? {disable_auto_auth: '1'} : {})});
}
async function sortir() {
  try { await demande('/auth/v1/logout?scope=local', null, {jeton: await jeton()}); } catch (e) {}
  garder(null); location.reload();
}

// ---------- retour d'un lien reçu par e-mail ----------
let retour = null, attente = null, vod = '', souvenir = {email: '', qui: '', mdp: ''};
let code = null;
{ const q = new URLSearchParams(location.search); let v = ''; try { v = sessionStorage.cc_twitch || ''; } catch (e) {}
  if (v && (q.get('code') || q.get('error'))) { code = {auth_code: q.get('code') || '', code_verifier: v}; sessionStorage.removeItem('cc_twitch'); history.replaceState(null, '', location.pathname); }
  let tt = null; try { tt = JSON.parse(sessionStorage.cc_tiktok || 'null'); } catch (e) {}
  if (tt && q.get('state') === tt.etat) { code = {tiktok: true, auth_code: q.get('code') || '', verifieur: tt.v, essai: tt.essai}; sessionStorage.removeItem('cc_tiktok'); history.replaceState(null, '', location.pathname); } }
if (/(^#|&)(access_token|error_code)=/.test(location.hash)) {
  retour = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  history.replaceState(null, '', location.pathname);
}

// ---------- l'écran ----------
let d = null, ecran = '', fermable = true, occupe = false;
const champ = (nom, titre, type, auto, plus = '', aide = '') => `<label class="cc-ch"><span>${T(titre)}</span><span class="cc-in"><input name="${nom}" type="${type}" autocomplete="${auto}" required ${plus}>${type === 'password' ? `<button type="button" class="cc-voir">${T('Afficher')}</button>` : ''}</span>${aide ? `<small>${T(aide)}</small>` : ''}</label>`;
const cMail = () => champ('email', 'E-mail', 'email', 'username', `maxlength="200" value="${e_(souvenir.email)}"`);
// connexion : pseudo ou e-mail (un pseudo n'a jamais de @). Le pseudo passe par la fonction Supabase « connexion », qui seule connaît l'e-mail lié
const cQui = () => champ('qui', 'Pseudo ou e-mail', 'text', 'username', `maxlength="200" autocapitalize="none" spellcheck="false" value="${e_(souvenir.qui || souvenir.email)}"`);
const cMdp = (neuf, t = 'Mot de passe') => champ('mdp', t, 'password', neuf ? 'new-password' : 'current-password', neuf ? 'minlength="8" maxlength="72"' : 'maxlength="72"', neuf ? '8 caractères minimum' : '');
const cPseudo = v => champ('pseudo', 'Pseudo', 'text', 'nickname', `minlength="3" maxlength="20" pattern="[A-Za-z0-9_\\-]{3,20}" spellcheck="false" value="${e_(v)}"`, '3 à 20 lettres, chiffres, tirets');
const cReste = () => `<label class="cc-reste"><input type="checkbox" name="reste" value="1" ${resteVoulu() ? 'checked' : ''}><span>${T('Rester connecté sur cet appareil')}</span></label>`;
const TW = '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/></svg>';
const GO = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const TK = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true"><path fill="#25F4EE" transform="translate(-.8 -.5)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#FE2C55" transform="translate(.8 .5)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#fff" transform="translate(0 0)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>';
// à droite : un clip par jeu et un moment drôle, qui glissent l'un après l'autre
const CLIPS = ['val-s0m', 'cs2-jl-1v4', 'rl-rezears', 'lol-jezu', 'fun-oqald-philo'];
let tour = 0, minuteur = 0;
function montre(anime) {
  const n = CLIPS.length;
  d.querySelectorAll('.cc-scene video').forEach((v, i) => {
    const k = ((i - tour) % n + n + 2) % n - 2, avant = +(v.dataset.k ?? k);  // place par rapport au milieu : -2 à 2
    if (!v.dataset.k) { v.poster = 'static/ex/' + CLIPS[i] + '.jpg'; v.src = 'static/ex/' + CLIPS[i] + '.mp4'; }
    v.style.transition = anime && Math.abs(k - avant) < 2 ? '' : 'none';  // celui qui repasse de l'autre côté est invisible
    v.dataset.k = k; v.style.setProperty('--k', k);
    if (k === 0 && anime) v.play().catch(() => {}); else v.pause();
  });
}
function arreter() { clearInterval(minuteur); d.querySelectorAll('.cc-scene video').forEach(v => v.pause()); }
function tourner() {
  arreter(); montre(true);
  minuteur = setInterval(() => { if (!d.open) return arreter(); tour = (tour + 1) % CLIPS.length; montre(true); }, 6500);
}
const PAR = {google: ['Google', GO], twitch: ['Twitch', TW], tiktok: ['TikTok', TK]};
const cAutres = (t = 'ou avec ton e-mail') => autres().length ? `${autres().length > 1 ? `<p class="cc-avec" id="cc-avec">${T('Continuer avec')}</p>` : ''}<div class="cc-autres">${autres().map((k, i, l) => `<button type="button" class="cc-par cc-${k}" data-par="${k}" aria-label="${T('Continuer avec {0}', PAR[k][0])}">${PAR[k][1]}<span translate="no">${l.length > 1 ? PAR[k][0] : T('Continuer avec {0}', PAR[k][0])}</span></button>`).join('')}</div>${porte.mails ? `<p class="cc-ou"><span>${T(t)}</span></p>` : ''}` : '';
const lien = (vers, t) => `<button type="button" class="cc-lien" data-vers="${vers}">${T(t)}</button>`;
const ECRANS = {
  connexion: () => ({t: 'Content de te revoir', p: 'Retrouve tes projets sur ton PC.', c: cAutres('ou avec ton pseudo ou ton e-mail') + cQui() + cMdp(0) + `<div class="cc-rang">${cReste()}${lien('oubli', 'Mot de passe oublié ?')}</div>`, b: 'Se connecter', bas: `${T('Pas encore de compte ?')} ${lien('inscription', 'Créer un compte')}`,
    async f(v) { const mail = v.qui.includes('@'); if (mail) souvenir.email = v.qui;
      try { await entrer(await (mail ? demande('/auth/v1/token?grant_type=password', {email: v.qui, password: v.mdp}) : demande('/functions/v1/connexion', {pseudo: v.qui, password: v.mdp}))); }
      catch (e) { if (e.code !== 'email_not_confirmed') throw e; if (e.email) souvenir.email = e.email; aller('verifier'); } }}),
  inscription: () => ({t: 'Crée ton compte', p: 'Il te faut juste un e-mail et un pseudo.', c: cAutres() + cPseudo(souvenir.pseudo || '') + cMail() + cMdp(1) + cReste(), b: 'Créer mon compte', bas: `${T('Déjà un compte ?')} ${lien('connexion', 'Se connecter')}`, note: 'En ligne, on garde ton e-mail et ton pseudo. Tes VOD, tes clips et tes clés restent sur ton PC.',
    async f(v) {
      const j = await demande('/auth/v1/signup?redirect_to=' + encodeURIComponent(RETOUR), {email: v.email, password: v.mdp, data: {pseudo: v.pseudo}});
      if (j.access_token) return entrer(j);
      if (j.identities && !j.identities.length) throw new Refus('user_already_exists', 400);
      aller('verifier');
    }}),
  verifier: () => ({t: 'Vérifie tes e-mails', p: T('Clique sur le lien envoyé à {0}, puis reviens ici.', souvenir.email), c: `<p class="cc-aide">${T('Rien reçu ? Regarde dans les spams.')} <button type="button" class="cc-lien" data-fait="renvoyer">${T('Renvoyer l\'e-mail')}</button></p>`, b: 'J\'ai cliqué sur le lien', bas: lien('connexion', 'Retour'),
    async f() { await entrer(await demande('/auth/v1/token?grant_type=password', {email: souvenir.email, password: souvenir.mdp})); }}),
  oubli: () => ({t: 'Mot de passe oublié', p: 'On t\'envoie un lien pour en choisir un nouveau.', c: cMail(), b: 'Envoyer le lien', bas: lien('connexion', 'Retour'),
    async f(v) { await demande('/auth/v1/recover?redirect_to=' + encodeURIComponent(RETOUR), {email: v.email}); aller('envoye'); }}),
  envoye: () => ({t: 'Vérifie tes e-mails', p: T('Si un compte existe pour {0}, le lien vient de partir. Il ouvre le site pour choisir ton nouveau mot de passe.', souvenir.email), c: '', b: 'Retour', f: async () => aller('connexion')}),
  pseudo: () => ({t: 'Choisis ton pseudo', p: 'C\'est le nom affiché sur ton compte.', c: cPseudo(''), b: 'Valider', bas: '',
    async f(v) { await demande('/rest/v1/profils', {pseudo: v.pseudo}, {jeton: attente.access_token, entetes: {Prefer: 'return=minimal'}}); finir({...attente, pseudo: v.pseudo}); }}),
  mdp: () => ({t: 'Choisis un nouveau mot de passe', p: '', c: cMdp(1, 'Nouveau mot de passe'), b: 'Enregistrer', bas: '',
    async f(v) { await demande('/auth/v1/user', {password: v.mdp}, {methode: 'PUT', jeton: attente ? attente.access_token : await jeton()}); if (attente) return finir(attente); d.close(); dire('Mot de passe changé'); }}),
  renommer: () => ({t: 'Changer de pseudo', p: 'C\'est le nom affiché sur ton compte.', c: cPseudo(S.pseudo), b: 'Enregistrer', bas: '',
    async f(v) { await demande('/rest/v1/profils?id=eq.' + S.id, {pseudo: v.pseudo}, {methode: 'PATCH', jeton: await jeton(), entetes: {Prefer: 'return=minimal'}}); garder({...S, pseudo: v.pseudo}); puce(); d.close(); dire('Pseudo changé'); }}),
  supprimer: () => ({t: 'Supprimer ton compte ?', p: 'Ton e-mail et ton pseudo seront effacés pour de bon. Les clips sur ton PC ne bougent pas.', c: S.sansMdp ? champ('confirme', 'Tape ton pseudo pour confirmer', 'text', 'off', 'maxlength="20" spellcheck="false"') : cMdp(0), b: 'Supprimer mon compte', danger: true, bas: '',
    async f(v) {
      if (S.sansMdp && v.confirme.trim() !== S.pseudo) throw Error('Ce n\'est pas ton pseudo.');
      const j = S.sansMdp ? {access_token: await jeton()} : await demande('/auth/v1/token?grant_type=password', {email: S.email, password: v.mdp});
      await demande('/rest/v1/rpc/supprimer_mon_compte', {}, {jeton: j.access_token});
      try { localStorage.removeItem('cc_pc_de'); localStorage.removeItem('cc_pc'); } catch (e) {}
      garder(null); location.reload();
    }}),
};
const dire = t => window.toast ? toast(T(t)) : 0;
function erreur(t, bien) { const p = d.querySelector('.cc-err'); p.textContent = t ? T(t) : ''; p.classList.toggle('bien', !!bien); }
function aller(nom, msg = '') {
  ecran = nom;
  const x = ECRANS[nom]();
  d.querySelector('form').innerHTML = `<h2 id="cc-t">${T(x.t)}</h2>${x.p ? `<p class="cc-p">${e_(T(x.p))}</p>` : ''}${x.c}<p class="cc-err" role="alert"></p><button class="cc-go${x.danger ? ' danger' : ''}">${T(x.b)}</button>${x.bas ? `<p class="cc-bas">${x.bas}</p>` : ''}${x.note ? `<p class="cc-note">${T(x.note)}</p>` : ''}${['connexion', 'inscription'].includes(ecran) ? `<p class="cc-legal"><a href="${RETOUR}presentation.html" target="_blank" rel="noopener">${T('C\'est quoi Rushvod ?')}</a><a href="${RETOUR}confidentialite.html" target="_blank" rel="noopener">${T('Confidentialité')}</a></p>` : ''}`;
  d.classList.toggle('sans-mail', !porte.mails && autres().length > 0 && ['connexion', 'inscription'].includes(nom));
  d.querySelector('.cc-x').hidden = !fermable;
  d.querySelector('.cc-sans').hidden = SITE || !!S || !['connexion', 'inscription'].includes(nom);
  if (msg) erreur(msg);
  const vide = [...d.querySelectorAll('input:not([type=checkbox])')].find(i => !i.value) || d.querySelector('input'); vide?.focus();
}
async function valider(e) {
  e.preventDefault();
  if (occupe) return;
  const v = Object.fromEntries(new FormData(e.target)), b = e.target.querySelector('.cc-go'), nom = b.textContent, x = ECRANS[ecran]();
  if (v.email) { v.email = v.email.trim(); souvenir.email = v.email; }
  if (v.qui) { v.qui = v.qui.trim(); souvenir.qui = v.qui; }
  if (v.pseudo && ecran === 'inscription') souvenir.pseudo = v.pseudo;
  if (v.mdp) souvenir.mdp = v.mdp;
  if (e.target.querySelector('[name=reste]')) try { localStorage.cc_reste = v.reste ? '1' : '0'; } catch (x) {}
  occupe = true; b.disabled = true; b.textContent = T('Un instant…'); erreur('');
  try { await x.f(v); } catch (err) { erreur(err.message); }
  occupe = false; if (b.isConnected) { b.disabled = false; b.textContent = nom; }
}
function creer() {
  document.body.insertAdjacentHTML('beforeend', `<dialog id="cc-porte" aria-labelledby="cc-t"><div class="cc-gauche"><div class="cc-haut">${document.querySelector('#barre .marque')?.outerHTML || ''}<button type="button" class="cc-x sec">${T('Fermer')}</button></div><form></form><button type="button" class="cc-sans cc-lien">${T('Continuer sans compte')}</button></div>
<div class="cc-scene" aria-hidden="true">${CLIPS.map(() => '<video muted loop playsinline preload="none"></video>').join('')}</div></dialog>`);
  d = document.getElementById('cc-porte');
  d.querySelector('form').onsubmit = valider;
  d.oncancel = e => { if (!fermable) e.preventDefault(); };
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && !fermable) e.preventDefault(); });
  d.onclose = () => { arreter(); d.querySelector('form').innerHTML = ''; souvenir.mdp = ''; attente = null; if (!fermable && !S) ouvrir(premier(), {fermable: false}); };  // le navigateur laisse passer un 2e Échap : on rouvre
  d.querySelector('.cc-x').onclick = () => d.close();
  d.querySelector('.cc-sans').onclick = () => { try { localStorage.cc_sans_compte = '1'; } catch (e) {} fermable = true; d.close(); };
  d.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || occupe) return;
    if (b.dataset.vers) { const m = d.querySelector('[name=email]'); if (m) souvenir.email = m.value.trim(); const q = d.querySelector('[name=qui]')?.value.trim(); if (q) { souvenir.qui = q; if (q.includes('@')) souvenir.email = q; } aller(b.dataset.vers); }
    if (b.classList.contains('cc-voir')) { const i = b.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = T(on ? 'Masquer' : 'Afficher'); }
    if (b.dataset.par) { b.disabled = true; try { localStorage.cc_reste = d.querySelector('[name=reste]')?.checked === false ? '0' : '1'; await vers(b.dataset.par); } catch (x) { b.disabled = false; erreur('Ça n\'a pas marché. Réessaie dans un instant.'); } }
    if (b.dataset.fait === 'renvoyer') { b.disabled = true; try { await demande('/auth/v1/resend?redirect_to=' + encodeURIComponent(RETOUR), {type: 'signup', email: souvenir.email}); erreur('E-mail renvoyé', 1); } catch (x) { erreur(x.message); } setTimeout(() => { b.disabled = false; }, 60000); }
  });
}
function ouvrir(nom = 'connexion', o = {}) {
  if (!d) creer();
  vod = o.vod || ''; fermable = o.fermable !== false;
  d.classList.toggle('petit', !!S);  // déjà connecté (pseudo, mot de passe) : une simple fenêtre
  if (!d.open) d.showModal();
  aller(nom, o.msg);
  if (!S && !matchMedia('(prefers-reduced-motion:reduce)').matches && innerWidth > 900) tourner(); else if (!S) montre(false);
}

// ---------- le coin « compte » de la barre ----------
function puce() {
  const h = document.querySelector('#barre .hdroite'); if (!h) return;
  document.getElementById('cc-compte')?.remove();
  const z = document.createElement('div'); z.id = 'cc-compte';
  if (!S && !ouverte()) return;
  if (!S) { z.innerHTML = `<button type="button" class="cc-entrer sec">${T('Se connecter')}</button>`; z.firstChild.onclick = () => ouvrir(); }
  else {
    z.innerHTML = `<button type="button" class="cc-puce" aria-haspopup="true" aria-expanded="false" title="${T('Mon compte')}"><i>${e_(S.pseudo[0].toUpperCase())}</i><span translate="no">${e_(S.pseudo)}</span></button>
<div class="cc-menu" hidden><p><b translate="no">${e_(S.pseudo)}</b><span translate="no">${e_(S.email || 'TikTok')}</span></p><button type="button" data-c="renommer">${T('Changer de pseudo')}</button>${S.sansMdp ? '' : `<button type="button" data-c="mdp">${T('Changer de mot de passe')}</button>`}<button type="button" data-c="sortir">${T('Se déconnecter')}</button><button type="button" data-c="supprimer" class="cc-rouge">${T('Supprimer mon compte')}</button></div>`;
    const b = z.querySelector('.cc-puce'), m = z.querySelector('.cc-menu'), voir = o => { m.hidden = !o; b.setAttribute('aria-expanded', o); };
    b.onclick = () => voir(m.hidden);
    z.onkeydown = e => { if (e.key === 'Escape' && !m.hidden) { voir(false); b.focus(); } };
    z.addEventListener('focusout', e => { if (e.relatedTarget && !z.contains(e.relatedTarget)) voir(false); });
    addEventListener('click', e => { if (!z.contains(e.target)) voir(false); });
    m.onclick = e => { const c = e.target.dataset.c; if (!c) return; voir(false); c === 'sortir' ? sortir() : ouvrir(c); };
  }
  h.append(z);
}

// déjà venu sur ce navigateur : on lui propose de se connecter, pas de créer un compte
const premier = () => { try { return localStorage.cc_pc_de ? 'connexion' : 'inscription'; } catch (e) { return 'inscription'; } };
window.CC_COMPTE = {puce: () => puce(), ia: async corps => S ? demande('/functions/v1/ia', corps, {jeton: await jeton()}) : null, get connecte() { return !!S || !ouverte(); }, pret: pretes, ouvrir, entrer: o => ouvrir(premier(), o)};
const sansCompte = () => { try { return !!localStorage.cc_sans_compte; } catch (e) { return true; } };
const bienvenue = () => html.classList.contains('bv');  // la page de bienvenue passe d'abord, elle ouvre la connexion en partant
if (!S && !SITE && !sansCompte() && !bienvenue()) html.classList.add('cc-attend');  // pas d'éclair de l'accueil avant l'écran de connexion
addEventListener('DOMContentLoaded', () => setTimeout(async () => {
  if (!S && !SITE && !('cc_porte' in localStorage)) await pretes;  // première visite dans l'app : on attend la réponse ; ensuite la dernière connue suffit
  puce();
  document.getElementById('lang')?.addEventListener('click', () => setTimeout(puce));
  if (code) {
    ouvrir('connexion');
    try { if (!code.auth_code) throw Error(); await entrer(await (code.tiktok ? demande('/functions/v1/compte-tiktok', {code: code.auth_code, verifieur: code.verifieur, retour: TT_RETOUR, essai: code.essai}) : demande('/auth/v1/token?grant_type=pkce', code))); } catch (e) { erreur(e.reseau ? e.message : 'La connexion n\'a pas été confirmée. Réessaie.'); }
  }
  else if (retour?.error_code) ouvrir('connexion', {msg: 'Ce lien ne marche plus. Demandes-en un nouveau.'});
  else if (retour) {
    ouvrir();
    try {
      const user = await demande('/auth/v1/user', null, {methode: 'GET', jeton: retour.access_token});
      const j = {...retour, expires_in: +retour.expires_in, user};
      if (retour.type === 'recovery') { const s = session(j); s.pseudo = await profil(s); attente = s; aller('mdp'); } else await entrer(j);
    } catch (e) { erreur(e.reseau ? e.message : 'Ce lien ne marche plus. Demandes-en un nouveau.'); }
  }
  else if (!S && ouverte() && !SITE && !sansCompte() && !bienvenue()) ouvrir(premier(), {fermable: false});
  html.classList.remove('cc-attend');
  pretes.then(() => { if (S || document.getElementById('cc-compte') || !ouverte()) return; puce(); if (!d?.open && !SITE && !sansCompte() && !bienvenue()) ouvrir(premier(), {fermable: false}); });
  if (S) jeton().catch(e => { if (!e.reseau && !lire()) { puce(); ouvrir('connexion', {msg: e.message}); } });
}));
addEventListener('storage', e => { if (e.key === 'cc_compte' && S?.reste === false) return; if (e.key === 'cc_compte' && lire()?.id !== S?.id) location.reload(); else if (e.key === 'cc_compte') { S = lire(); puce(); } });  // connexion ou déconnexion dans un autre onglet
})();
