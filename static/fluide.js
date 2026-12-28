/* Tout est prêt avant le clic : les onglets se remplissent pendant que la page ne fait rien, un projet se charge dès que la souris passe dessus. */
(() => {
const lus = {};  // projet survolé : sa liste de clips, gardée 5 s
const lire = d => { const x = lus[d]; if (x && Date.now() - x.t < 5000) return x.p; const p = api('/api/clips/' + d); p.catch(() => { delete lus[d]; }); lus[d] = {t: Date.now(), p}; return p; };
window.dejaLu = d => { const x = lus[d]; delete lus[d]; return x && Date.now() - x.t < 5000 ? x.p.catch(() => null) : null; };
const vise = e => { const d = e.target.closest?.('.job')?.getAttribute('onclick')?.match(/voir\('([^']+)'\)/)?.[1]; if (d && MAN?._d !== d) lire(d); };
addEventListener('pointerover', vise, {passive: true}); addEventListener('pointerdown', vise, {passive: true});

const libre = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 2500}) : setTimeout(f, 300);
const suite = ['histoAff', 'statsAff', 'exemplesAff', 'autoAff', 'actusAff'];
const preparer = async () => {
  const f = window[suite.shift()];
  try { await f?.(); } catch (e) {}
  if (suite.length) libre(preparer);
};
addEventListener('load', () => setTimeout(async () => { await window.CC_PRET; libre(preparer); }, 300), {once: true});
})();
