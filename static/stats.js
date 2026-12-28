// Onglet Stats : production de l'app et résultats des clips publiés.
(() => {
  const RESEAUX = { tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook' };
  const TYPES = { action: 'Actions', manche: 'Manches', moment: 'Moments', montage: 'Montages', compilation: 'Compilations',
    anecdote: 'Anecdotes', explication: 'Explications', histoire: 'Histoires', chat: 'Chat', rage: 'Rage', edit: 'Edits' };
  const nb = n => Number(n || 0).toLocaleString('fr-FR');
  const duree = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : `${Math.round(s / 60)} min`;

  const barres = (titre, lignes, vide) => {
    const max = Math.max(1, ...lignes.map(l => l[1]));
    return `<div class="st-bloc"><h2>${titre}</h2>${lignes.some(l => l[1]) ? lignes.map(([n, v]) =>
      `<div class="st-ligne"><span>${esc(n)}</span><i><b style="width:${v / max * 100}%"></b></i><em>${nb(v)}</em></div>`).join('')
      : `<p class="doux">${vide}</p>`}</div>`;
  };

  window.statsAff = async () => {
    const el = $('#stats');
    let d;
    try { d = await api('/api/stats'); } catch (e) { if (!el._c) el.innerHTML = '<p class="doux">Stats indisponibles : redémarre Rushvod.</p>'; return; }
    const cle = JSON.stringify(d); if (el._c === cle) return; el._c = cle;
    const p = d.production, pubs = d.publications, avec = pubs.filter(x => x.vues != null);
    const vues = avec.reduce((t, x) => t + x.vues, 0);
    const parReseau = Object.entries(RESEAUX).map(([k, n]) => [n, avec.filter(x => x.reseau === k).reduce((t, x) => t + x.vues, 0)]);
    const top = [...avec].sort((a, b) => b.vues - a.vues).slice(0, 5).map(x => [x.titre, x.vues]);
    const maxJ = Math.max(1, ...p.jours.map(j => j[1]));
    el.innerHTML = `
    <div class="st-chiffres">${[[nb(p.projets), 'VOD montées'], [duree(p.duree_vod), 'de live analysé'], [nb(p.clips), 'clips créés'],
      [duree(p.duree_clips), 'de clips'], [nb(pubs.length), 'publications'], [avec.length ? nb(vues) : '–', 'vues']]
      .map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
    <div class="st-bloc large"><h2>Clips créés sur 14 jours</h2><div class="st-jours">${p.jours.map(([j, v]) =>
      `<div title="${j.slice(8)}/${j.slice(5, 7)} : ${v} clips"><b style="height:${v / maxJ * 100}%"></b><span>${j.slice(8)}</span></div>`).join('')}</div></div>
    <div class="st-grille">
      ${barres('Clips par jeu', p.par_jeu, 'Aucun clip pour le moment.')}
      ${barres('Clips par type', p.par_type.map(([k, v]) => [TYPES[k] || k, v]), 'Aucun clip pour le moment.')}
      ${barres('Tes notes', p.notes.map((v, i) => ['★'.repeat(i + 1), v]).reverse(), 'Note tes clips dans Projets pour voir la répartition.')}
      ${barres('Vues par réseau', parReseau, 'Aucune vue relevée pour le moment.')}
      ${barres('Tes 5 meilleurs clips', top, 'Ils apparaîtront quand des vues seront connues.')}
    </div>
    <div class="st-bloc large"><div class="st-tete"><h2>Publications</h2><button type="button" id="st-maj">Actualiser les vues</button></div>
      <p class="doux">YouTube, Facebook et Instagram se relèvent avec le bouton. Pour TikTok, écris le nombre de vues toi-même.</p>
      ${pubs.length ? `<table><thead><tr><th>Date</th><th>Réseau</th><th>Clip</th><th>Vues</th><th>J'aime</th></tr></thead><tbody>${pubs.slice(0, 100).map(x => `
        <tr><td>${new Date(x.ts * 1000).toLocaleDateString('fr-FR')}</td><td>${RESEAUX[x.reseau] || esc(x.reseau)}</td>
        <td>${x.lien?.startsWith('https://') ? `<a href="${esc(x.lien)}" target="_blank" rel="noopener">${esc(x.titre)}</a>` : esc(x.titre)}</td>
        <td><input type="number" min="0" data-cle="${esc(x.cle)}" value="${x.vues ?? ''}" placeholder="–" aria-label="Vues de ${esc(x.titre)}"></td>
        <td>${x.likes != null ? nb(x.likes) : '–'}</td></tr>`).join('')}</tbody></table>`
      : '<p class="doux">Rien de publié pour le moment. Publie un clip depuis Projets, ou ajoute ci-dessous un clip posté à la main.</p>'}
      <form id="st-ajout"><select name="reseau" aria-label="Réseau">${Object.entries(RESEAUX).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
        <input name="titre" required placeholder="Titre du clip posté" aria-label="Titre du clip">
        <input name="lien" type="url" placeholder="Lien (facultatif)" aria-label="Lien">
        <input name="vues" type="number" min="0" placeholder="Vues" aria-label="Vues">
        <button>Ajouter</button></form></div>`;

    const envoyer = (u, corps) => api(u, { method: 'POST', body: JSON.stringify(corps || {}) });
    el.querySelectorAll('input[data-cle]').forEach(i => i.onchange = async () => {
      if (i.value === '') return;
      try { await envoyer('/api/stats/vues', { cle: i.dataset.cle, vues: +i.value }); statsAff(); } catch (e) { alert(e.message); }
    });
    $('#st-ajout').onsubmit = async ev => {
      ev.preventDefault();
      try { await envoyer('/api/stats/ajouter', Object.fromEntries(new FormData(ev.target))); statsAff(); } catch (e) { alert(e.message); }
    };
    $('#st-maj').onclick = async () => {
      $('#st-maj').disabled = true;
      try {
        const r = await envoyer('/api/stats/actualiser');
        const err = Object.entries(r.erreurs).map(([k, v]) => `${k} : ${v}`).join('\n');
        await statsAff();
        toast(err || (r.maj ? `${r.maj} publications mises à jour` : 'Rien à relever pour le moment'), !!err);
      } catch (e) { alert(e.message); $('#st-maj').disabled = false; }
    };
  };
})();

// liste des clips : un clic lit le clip avec le son, sur place (le Studio reste sur « Modifier »)
window.lireClip = ecran => {
  if (ecran.classList.contains('joue')) return; // ensuite, les commandes de la vidéo font le travail
  document.querySelectorAll('#vclips .ecran.joue').forEach(e => { const v = e.querySelector('video'); v.pause(); v.controls = false; v.muted = true; e.classList.remove('joue'); });
  const v = ecran.querySelector('video');
  ecran.classList.add('joue');
  Object.assign(v, { muted: false, controls: true, currentTime: 0 });
  v.play().catch(() => {});
};
