// Rushvod : présentation, transitions, thème, options d'import, automatisation. Chargé après le script de la page.
(function(){
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- petites formes du fond ---------- */
const F={cadre:'<svg viewBox="0 0 18 32"><rect x="1" y="1" width="16" height="30" rx="4"/></svg>',equerre:'<svg viewBox="0 0 32 32"><path d="M1 12V7a6 6 0 0 1 6-6h5M31 20v5a6 6 0 0 1-6 6h-5"/></svg>',
 lecture:'<svg viewBox="0 0 32 32"><path d="M9 6l18 10L9 26z"/></svg>',rond:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13"/></svg>',plus:'<svg viewBox="0 0 32 32"><path d="M16 4v24M4 16h24"/></svg>'};
$('#fond').insertAdjacentHTML('beforeend',[['cadre',6,16,34,-14,0],['lecture',14,78,26,10,1],['rond',47,9,18,0,0],['plus',31,88,18,0,0],['equerre',93,14,54,0,1],['cadre',88,70,44,18,0],['lecture',72,91,20,-20,0],['plus',96,46,16,0,1],['equerre',3,52,30,0,0],['rond',64,4,30,0,1],['cadre',52,94,20,30,0]]
 .map(([k,x,y,t,r,bl],i)=>`<span class="k-f${bl?' bl':''}" style="left:${x}%;top:${y}%;width:${t}px;height:${k==='cadre'?t*1.7:t}px;--r:${r}deg;--d:${7+i%5*1.6}s">${F[k]}</span>`).join(''));

/* ---------- transitions (View Transitions) ---------- */
let enVol=false,vt=null;
// un clic pendant une transition tombe sur l'image figée : on termine l'animation tout de suite et on le rejoue au même endroit
addEventListener('click',e=>{if(!enVol||!vt||e.target!==document.documentElement)return;const x=e.clientX,y=e.clientY;
 vt.finished.catch(()=>{}).then(()=>setTimeout(()=>{const c=document.elementFromPoint(x,y),b=c&&c.closest('button,a,input,textarea,select,[onclick]');if(b){b.focus({preventScroll:true});b.click()}}));vt.skipTransition()},true);
function morph(depuis,maj,vers){return morphs([[depuis,vers]],maj)}
function morphs(paires,maj){
 if(calme||enVol||document.hidden||innerWidth<=760||!document.startViewTransition)return Promise.resolve(maj());
 enVol=true;const cibles=[];const nomme=(e,n)=>{if(e)e.style.viewTransitionName=n};
 const vu=e=>e&&e.getClientRects().length?e:null,trouve=v=>vu(typeof v==='function'?v():typeof v==='string'?$(v):v);
 const src=paires.map(p=>trouve(p[0]));src.forEach((e,i)=>nomme(e,'kv'+i));document.body.classList.add('coupe');
 const t=vt=document.startViewTransition(async()=>{src.forEach(e=>nomme(e,''));await maj();paires.forEach((p,i)=>{const c=trouve(p[1]);nomme(c,'kv'+i);cibles.push(c)})});
 return t.finished.catch(()=>{}).finally(()=>{cibles.forEach(c=>nomme(c,''));enVol=false;document.body.classList.remove('coupe')})}

// trait bleu qui glisse sous l'onglet actif
const menu=$('#barre nav');menu.insertAdjacentHTML('beforeend','<i class="k-trait" aria-hidden="true"></i>');
const trait=()=>{const b=$('#barre nav button[data-p="'+PAGE+'"]'),t=$('.k-trait');if(!t)return;t.style.width=b?b.offsetWidth-24+'px':'0';if(b)t.style.left=b.offsetLeft+12+'px'};
addEventListener('resize',trait);new MutationObserver(()=>setTimeout(trait,0)).observe(menu,{subtree:true,attributes:true,attributeFilter:['class'],characterData:true,childList:false});
setTimeout(trait,400);document.fonts&&document.fonts.ready.then(trait);

// ce que tu touches devient l'écran suivant : l'onglet cliqué devient le bandeau (ou l'écran) de la page
const ARRIVE={accueil:'#k-large',clips:'#vclips'};
const clique=(sel='button,a')=>window.event&&window.event.type==='click'&&window.event.target.closest&&window.event.target.closest(sel);
const page0=page;
page=function(p){if(p===PAGE){page0(p);return trait()}
 const b=clique(),paires=PAGE==='accueil'&&p==='clips'?[['#k-large','#vclips'],['.k-champ','#champsource']]:[[b,()=>$(ARRIVE[p]||'#p-'+p+' .ptete')||$('#p-'+p+' h1')]];
 const maj=()=>{page0(p);trait();$$('.page,#p-clips').forEach(e=>e.classList.remove('vers-d','vers-g','entre'))};
 if(PAGE==='accueil'&&p==='clips')return morphs(paires,maj);
 return iris(b,maj)};
// nouvelle page : elle s'ouvre en rond à partir de l'onglet touché
function iris(depuis,maj){
 if(calme||enVol||document.hidden||innerWidth<=760||!document.startViewTransition)return maj();
 const h=document.documentElement,r=depuis&&depuis.getBoundingClientRect?depuis.getBoundingClientRect():null;
 h.style.setProperty('--ix',(r?r.left+r.width/2:innerWidth/2)+'px');h.style.setProperty('--iy',(r?r.top+r.height/2:0)+'px');
 enVol=true;h.classList.add('iris');
 vt=document.startViewTransition(maj);vt.finished.catch(()=>{}).finally(()=>{enVol=false;h.classList.remove('iris')})}
const voir0=window.voir;
// les données arrivent AVANT la transition : pendant qu'elle se prépare, l'écran est figé
window.voir=async(d,m)=>{const e=clique('.job');m=m||await api('/api/clips/'+d);await morph(e,()=>voir0(d,m),'.mhead');if(m.clips.length)document.dispatchEvent(new Event('projet'))};
let dernier=null;
if(window.editer){const ed=window.editer;window.editer=async(d,f,...r)=>{dernier=clique('.clip');const e=dernier&&dernier.querySelector('.ecran');if(window.preparerStudio&&!await preparerStudio())return;let q;await morph(e,()=>{q=ed(d,f,...r)},'#studio .scadre');return q}}
// retour du studio : le téléphone redevient la carte du clip
const fermer=window.fermerStudio;
if(fermer)window.fermerStudio=()=>morph('#studio .scadre',fermer,()=>dernier&&dernier.isConnected&&dernier.querySelector('.ecran'));
// publication : le clip part dans chaque réseau choisi
addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.clip');if(c)dernier=c;
 if(calme||!e.target.closest||!e.target.closest('#pubgo'))return;const dl=$('#pubdlg'),v=dernier&&dernier.querySelector('video'),img=dernier&&dernier.querySelector('img');
 const source=v?v.currentSrc||v.src:'';if(!source&&!img)return;const d=dl.getBoundingClientRect(),w=96,h=170,x=d.left+d.width/2-w/2,y=d.top+d.height/2-h/2;
 $$('#pubres button.on').forEach((r,i)=>{const q=r.getBoundingClientRect(),g=document.createElement(source?'video':'img');g.src=source||img.src;g.muted=true;g.className='k-vol';g.autoplay=true;
  Object.assign(g.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});dl.appendChild(g);const o=g.getBoundingClientRect();
  g.style.left=2*x-o.left+'px';g.style.top=2*y-o.top+'px';
  g.animate([{transform:'none',opacity:1},{transform:`translate(${q.left+q.width/2-x-w/2}px,${q.top+q.height/2-y-h/2}px) scale(.15)`,opacity:.7}],{duration:750,delay:i*160,easing:'cubic-bezier(.77,0,.14,1)',fill:'both'}).finished.then(()=>g.remove())})},true);

/* ---------- présentation ---------- */
const JX=[['cs2','Counter-Strike 2','Kills, séries, clutchs','static/img/m-cs2.mp4?v=5'],['valorant','Valorant','Multi-kills et aces','static/img/m-val.mp4?v=5'],['rocketleague','Rocket League','Buts et arrêts (bêta)','static/img/m-rl.mp4?v=5'],['lol','League of Legends','Kills et teamfights (bêta)','static/img/m-lol.mp4?v=5']];
const video=(s,a='')=>`<video data-src="${s}" data-poster="${s.replace(/\.mp4.*/,'.jpg')}" muted loop playsinline preload="none" ${a}></video>`;
$('#k-logos').innerHTML=JX.map(j=>`<span>${jlogo(j[0])}${j[1]}</span>`).join('');
$('#k-jg').innerHTML=JX.map(j=>`<button type="button" data-j="${j[0]}"><span class="v k-eq">${j[3]?video(j[3]):jlogo(j[0])}</span><b>${j[1]}</b><small>${j[2]}</small></button>`).join('');
$('#k-res').innerHTML=[['youtube','Shorts'],['tiktok','Brouillon ou publication directe'],['instagram','Reels'],['facebook','Reels']].map(([k,f])=>`<span>${ico(k)}<b>${ICO[k].t}</b><small>${f}</small></span>`).join('');
// les vidéos ne se chargent que lorsqu'on les voit, et rendent leur connexion ensuite : le navigateur n'en a que 6, à court les autres pages restaient vides
const vu=new IntersectionObserver(es=>es.forEach(({isIntersecting:o,target:v})=>{if(o){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else if(v.src){v.pause();v.removeAttribute('src');v.load()}}));
// les images d'attente aussi, un peu avant d'arriver dessus : 500 Ko de moins à l'ouverture
const bientot=new IntersectionObserver(es=>es.forEach(({isIntersecting:o,target:v})=>{if(o){v.poster=v.dataset.poster;bientot.unobserve(v)}}),{root:$('#p-accueil'),rootMargin:'900px 0px'});
$$('#k-jg video').forEach(v=>{vu.observe(v);bientot.observe(v)});
// la démonstration de 20 s, dans la langue de la page ; un clic la met en pause (ou la lance si les animations sont réduites)
{const b=$('#k-film');let l='',voulu=!calme;
const oeil=new IntersectionObserver(es=>es.forEach(({isIntersecting:o,target:v})=>{if(!v.isConnected)return;if(o){if(!v.src)v.src=v.dataset.src;if(voulu)v.play().catch(()=>{})}else if(v.src){v.pause();v.removeAttribute('src');v.load()}}));
const film=()=>{let n;try{n=localStorage.cc_lang}catch(e){}n=n||((navigator.language||'fr').startsWith('fr')?'fr':'en');if(n===l)return;l=n;const a=b.querySelector('video');if(a)oeil.unobserve(a);b.innerHTML=video(`static/img/demo-${n==='en'?'en':'fr'}.mp4?v=1`);oeil.observe(b.firstChild);bientot.observe(b.firstChild)};
film();addEventListener('click',e=>{if(e.target.closest?.('#lang'))setTimeout(film,50)});b.onclick=()=>{const v=b.querySelector('video');voulu=v.paused;voulu?v.play().catch(()=>{}):v.pause()}}
/* démo : l'app repère le jeu, la cam et les kills (la zone s'éclaire) puis les place dans le clip vertical */
{const cv=$('#k-large'),g=cv.getContext('2d'),v=$('#k-src'),et=$('#k-etape');
// s = zone dans la VOD, d = place dans le clip vertical ([x,y,largeur,hauteur] en fractions), t = instant de repérage (s)
const ZONES=[
 {nom:'Jeu',t:.7,s:[.253,0,.494,1],d:[0,.36,1,.64],txt:'Le jeu est recadré sur le viseur, score compris.'},
 {nom:'Caméra',t:2.4,s:[19/1920,98/1080,470/1920,264/1080],d:[0,0,1,.36],txt:'Ta caméra est repérée et passe en haut.'},
 {nom:'Rang',t:3.2,s:[21/1920,375/1080,281/1920,66/1080],d:[.02,.306,.36,.048],txt:'Ton rang reste affiché sous la cam.'},
 {nom:'Kills',t:4.1,s:[1576/1920,95/1080,325/1920,38/1080],d:[.36,.43,.62,.04],txt:'Tes kills se placent à droite.'}];
const TOTAL=8.5,VOL=.85,doux=q=>(q=Math.max(0,Math.min(1,q)),q<.5?4*q*q*q:1-(-2*q+2)**3/2);
const t0=performance.now();let vue=true,dit='';
new IntersectionObserver(e=>{vue=e[0].isIntersecting;vue?v.play().catch(()=>{}):v.pause()}).observe(cv);
const rond=(x,y,l,h,r)=>{g.beginPath();g.roundRect(x,y,l,h,r)};
const image=(z,x,y,l,h)=>{ // remplit la boîte sans déformer (comme object-fit: cover)
 const W=v.videoWidth,H=v.videoHeight;let [sx,sy,sl,sh]=[z[0]*W,z[1]*H,z[2]*W,z[3]*H];
 if(sl/sh>l/h){const n=sh*l/h;sx+=(sl-n)/2;sl=n}else{const n=sl*h/l;sy+=(sh-n)/2;sh=n}
 g.drawImage(v,sx,sy,sl,sh,x,y,l,h)};
let dern=0,teintes={};const dessine=n=>{requestAnimationFrame(dessine);
 if(n-dern<15||PAGE!=='accueil'||document.hidden||!vue||enVol||v.readyState<2||document.querySelector('#cc-porte[open]:not(.petit)'))return;dern=n; // 60 images par seconde suffisent, même sur un écran 240 Hz
 if(v.currentTime>6.8||v.currentTime<2.1)v.currentTime=2.2; // après, la ligne du killfeed n'est plus la sienne
 const dpr=Math.min(2,devicePixelRatio||1),L=cv.clientWidth,Ht=cv.clientHeight;if(!L)return;
 if(cv.width!==Math.round(L*dpr)){cv.width=Math.round(L*dpr);cv.height=Math.round(Ht*dpr)}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,L,Ht);
 const t=calme?TOTAL-1.5:((performance.now()-t0)/1000)%TOTAL;
 // couleurs relues seulement quand le thème change : les demander à chaque image force un calcul des styles
 const th=document.documentElement.dataset.theme;if(teintes.th!==th){const c=getComputedStyle(cv),q=(k,d)=>c.getPropertyValue(k).trim()||d;teintes={th,or:q('--or','#5b7cfa'),voile:q('--voile','rgba(6,7,11,.74)'),ecran:q('--ecran','#11131a')}}
 const haut=Ht>L*.7,h=haut?L*9/16:Ht-12,w1=h*16/9,y=haut?0:6,y2=haut?h+12:y,h2=haut?Ht-y2-2:h,w2=h2*9/16,x2=haut?(L-w2)/2:L-w2-6,or=teintes.or;
 const fin=doux((t-(TOTAL-.6))/.6); // fondu avant de recommencer
 g.save();rond(0,y,w1,h,16);g.clip();image([0,0,1,1],0,y,w1,h);g.fillStyle=teintes.voile;g.fillRect(0,y,w1,h);
 ZONES.forEach(z=>{const q=doux((t-z.t)/.35)*(1-fin);if(!q)return;const [a,b,c,d]=z.s;g.globalAlpha=q;
  g.drawImage(v,a*v.videoWidth,b*v.videoHeight,c*v.videoWidth,d*v.videoHeight,a*w1,y+b*h,c*w1,d*h);g.globalAlpha=1});
 g.restore();
 g.fillStyle=teintes.ecran;rond(x2,y2,w2,h2,18);g.fill();
 g.save();rond(x2,y2,w2,h2,18);g.clip();
 let mot='Rushvod lit ta VOD.';
 const volent=[];
 ZONES.forEach(z=>{const q=doux((t-z.t-.45)/VOL);if(t>=z.t)mot=z.txt;if(!q)return;if(q<1){volent.push([z,q]);return}
  const [a,b,c,d]=z.d;g.globalAlpha=1-fin;image(z.s,x2+a*w2,y2+b*h2,c*w2,d*h2);g.globalAlpha=1});
 g.restore();
 volent.forEach(([z,q])=>{const [sa,sb,sc,sd]=z.s,[a,b,c,d]=z.d,m=(u,w)=>u+(w-u)*q;
  g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=24;
  image(z.s,m(sa*w1,x2+a*w2),m(y+sb*h,y2+b*h2)-Math.sin(Math.PI*q)*h*.09,m(sc*w1,c*w2),m(sd*h,d*h2));g.restore()});
 g.font='500 12px Geist,system-ui,sans-serif';g.textBaseline='middle';
 ZONES.forEach(z=>{const q=doux((t-z.t)/.35)*(1-fin);if(!q)return;const [a,b,c,d]=z.s,m=(1-q)*10;
  g.globalAlpha=q;g.strokeStyle=or;g.lineWidth=2;rond(a*w1-m+1,y+b*h-m+1,c*w1+2*m-2,d*h+2*m-2,6);g.stroke();
  const tl=g.measureText(z.nom).width+14,ex=Math.min(w1-tl-6,a*w1+6),ey=Math.min(y+h-26,y+(b+d)*h+(d>.2?-26:4));
  g.fillStyle=or;rond(ex,ey,tl,20,6);g.fill();g.fillStyle='#fff';g.fillText(z.nom,ex+7,ey+10.5);g.globalAlpha=1});
 if(mot!==dit)et.textContent=dit=mot};
requestAnimationFrame(dessine)}
// « Du live au clip » reprend les étapes illustrées de Projets
{const e=$('#p-clips .etapes'),l=$('#k-pasad .k-pas');if(e&&l)l.replaceWith(e.cloneNode(true))}
const versProjets=(depuis,vers,apres)=>{if(PAGE==='clips')return;morph(depuis,()=>{page0('clips');trait();apres&&apres()},vers)};
const analyser=()=>{const v=$('#k-src-lien').value.trim();
 morphs([[v?'.k-champ':'#k-large',v?'#optdlg':'#vclips']],()=>{page0('clips');trait();$('#source').value=v;v?ouvreOptions({lien:v}):$('#source').focus()})};
$('#k-go').onclick=analyser;$('#k-src-lien').onkeydown=e=>{if(e.key==='Enter')analyser()};
$('#k-voir').onclick=()=>$('#k-pasad').scrollIntoView({behavior:'smooth'});
$('#k-fin').onclick=()=>versProjets($('#k-fin'),'#champsource',()=>setTimeout(()=>$('#source').focus(),400));
// les 4 clips en grand, avec le son, en boucle : clic sur la vidéo (le nom du jeu, lui, ouvre Projets)
document.body.insertAdjacentHTML('beforeend','<dialog id="loupe" aria-label="Clip en grand"><video controls loop playsinline></video><button type="button" aria-label="Fermer">✕</button></dialog>');
{const d=$('#loupe'),v=$('#loupe video');
window.loupe=src=>{if(!v.src.endsWith(src))v.src=src;v.currentTime=0;v.muted=false;d.showModal();v.play().catch(()=>{})};
$('#loupe button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>v.pause()}
$$('#k-jg button').forEach(b=>b.onclick=e=>e.target.closest('.v')&&b.querySelector('video')?loupe(b.querySelector('video').getAttribute('src')):versProjets(b.querySelector('.v'),()=>$(`#jeuxchips [data-j="${b.dataset.j}"]`),()=>$(`#jeuxchips [data-j="${b.dataset.j}"]:not(.on)`)?.click()));
$('.marque').onclick=()=>page('accueil');

/* ---------- options avant l'analyse ---------- */
document.body.insertAdjacentHTML('beforeend',`<dialog id="optdlg" aria-labelledby="opt-t"><h2 id="opt-t">Réglons l'analyse</h2><p class="src" id="opt-src"></p>
<div id="opt-modes"><b id="opt-mt">On cherche quoi ?</b><div role="group" aria-labelledby="opt-mt">${[['jeu','Moments de jeu'],['fun','Clips fun'],['jeux','Mini-jeux']].map(([k,t])=>`<button type="button" class="sec" data-m="${k}">${t}</button>`).join('')}</div><small id="opt-mn" aria-live="polite"></small></div>
<div class="k-ligne" id="opt-ljeu"><span><b>Jeu</b><small id="opt-jeut" aria-live="polite"></small></span><select id="opt-jeu" aria-label="Jeu de la VOD"></select></div>
<div class="k-ligne"><span><b>Nom du streamer</b><small>Vide : le nom de la chaîne du lien</small></span><input type="text" id="opt-nom" maxlength="30" placeholder="Automatique" aria-label="Nom du streamer"></div>
<div class="k-ligne" id="opt-type"><span><b>Type de clips</b><small id="opt-typet"></small></span><select id="opt-style" aria-label="Type de clips"><option value="highlights">Highlights</option><option value="edit">Edit 16:9</option></select></div>
<div class="k-ligne" id="opt-minil"><span><b>Mini-jeux en fin de VOD</b><small>Ajoutés aux highlights (devine le joueur, l'équipe...)</small></span><select id="opt-mini" aria-label="Mini-jeux en fin de VOD"><option value="3">Jusqu'à 3</option><option value="2">Jusqu'à 2</option><option value="1">1</option><option value="0">Aucun</option></select></div>
<div class="k-ligne" id="opt-mus" hidden><span><b>Musique de l'edit</b><small>Un de tes sons, ou aucune</small></span><select id="opt-musique" aria-label="Musique de l'edit"><option value="">Aucune</option></select></div>
<div class="k-ligne" id="opt-lookl" hidden><span><b>Style des clips</b><small>Sous-titres, killfeed, cam : enregistrés dans Réglages</small></span><select id="opt-look" aria-label="Style des clips"></select></div>
<div class="k-ligne" id="opt-essai" translate="no" hidden></div>
<div class="k-ligne" id="opt-choixl"><span><b>Choisir les moments avant le montage</b><small>On te montre ce qu'on a trouvé, tu coches, on monte</small></span><input type="checkbox" class="k-int" data-o="choisir" aria-label="Choisir les moments avant le montage"></div>
<div class="k-ligne"><span><b>Nombre de clips</b><small id="opt-nbt">Automatique</small></span><input type="range" id="opt-nb" min="0" max="30" value="0" aria-label="Nombre de clips"></div>
<div class="k-ligne"><span><b>Analyser toute la VOD</b><small>Décoche pour ne prendre qu'un passage</small></span><input type="checkbox" class="k-int" id="opt-tout" checked></div>
<div class="k-ligne" id="opt-plage" hidden><span><b>Passage</b><small>ex. 1:20:00</small></span><span>de <input type="text" id="opt-de" placeholder="0:00"> à <input type="text" id="opt-a" placeholder="fin"></span></div>
<div class="k-ligne"><span><b>Match esport</b><small>Compétition officielle ou watchparty : les temps forts du match, sans joueur à suivre</small></span><input type="checkbox" class="k-int" data-o="esport" aria-label="Match esport"></div>
<div class="k-ligne"><span><b>Anecdotes et explications</b><small>Plus long : on écoute le streamer</small></span><input type="checkbox" class="k-int" data-o="anecdotes"></div>
<div class="k-ligne"><span><b>Compilations</b></span><input type="checkbox" class="k-int" data-o="compilations"></div>
<div class="k-ligne"><span><b>Rocket League : réunir les buts</b><small>Sinon, un but = un clip</small></span><input type="checkbox" class="k-int" data-o="buts_compilation"></div>
<div class="k-ligne"><span><b>Sous-titres</b></span><input type="checkbox" class="k-int" data-o="sous_titres"></div>
<div class="k-ligne"><span><b>Publier automatiquement</b><small>Sur les réseaux reliés</small></span><input type="checkbox" class="k-int" data-o="publication_auto"></div>
<p class="k-note" id="opt-note" hidden>Ces choix seront actifs après le prochain redémarrage du logiciel. Pour l'instant, l'analyse utilise tes Réglages.</p>
<div class="k-bas"><button type="button" class="sec" id="opt-non">Annuler</button><button type="button" id="opt-ok">Lancer l'analyse</button></div></dialog>`);
const D=$('#optdlg');let demande=null;
const secondes=t=>String(t||'').trim().split(':').reduce((n,p)=>n*60+(+p||0),0);
function ouvreOptions(d){demande=d;const cfg=(E&&E.config)||{},actif=!!(E&&E.options_ok);
 $('#opt-src').textContent=d.lien||d.fichier.name;$$('[data-o]',D).forEach(i=>i.checked=!!cfg[i.dataset.o]);
 $('#opt-note').hidden=actif;$('#opt-nom').value='';$$('input',D).forEach(i=>i.disabled=!actif);
 $('#opt-ok').textContent='Lancer l\'analyse';$('#opt-ok').disabled=false;
 $('#opt-tout').checked=true;$('#opt-plage').hidden=true;$('#opt-de').value=$('#opt-a').value='';$('#opt-style').value='highlights';
 const auto=typeof jeuAuto!=='undefined'&&jeuAuto;
 $('#opt-jeu').innerHTML=(auto?'<option value="">Choisis le jeu</option>':'')+Object.entries(E.jeux).filter(([k])=>k!=='fun').map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('');
 Object.assign(M,{jeu:SEL.jeu!=='',fun:!!SEL.fun,jeux:!!SEL.jeux});passageAuto=false; $('#opt-jeut').textContent='';$('#opt-jeu').value=auto?'':SEL.jeu||(E.config.jeu!=='fun'&&E.jeux[E.config.jeu]?E.config.jeu:'autre');modesAff();window.stylesOptions&&stylesOptions();D.showModal();if(auto)jeuCherche(d)}
/* jeu de la VOD : repéré par le serveur (plateforme, titre, images), toujours modifiable ici */
let cherche=0,passageAuto=false;
const M=window.optM={jeu:true,fun:false,jeux:false}; // types de clips cherchés dans cette VOD : un, deux ou les trois
function modesAff(){const k=M.jeu?$('#opt-jeu').value:M.fun?'fun':'autre',n=M.jeu+M.fun+M.jeux;
 $$('#opt-modes [data-m]').forEach(b=>{const on=M[b.dataset.m];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $('#opt-mn').textContent=n>1?'Tout arrive dans le même projet. L\'analyse est plus longue.':M.jeux?'Devine le joueur, quiz : « Validé » quand il trouve.':'';
 $('#opt-ljeu').hidden=!M.jeu;$('#opt-ok').disabled=!n||!k;if(k)$('#jeu').value=k;typePrepare();nbAff();window.funPrepare&&funPrepare()}
$$('#opt-modes [data-m]').forEach(b=>b.onclick=()=>{const k=b.dataset.m;M[k]=!M[k];if(!M.jeu&&!M.fun&&!M.jeux)M[k]=true;modesAff()});
function jeuPris(k){if(k==='fun'){M.jeu=false;M.fun=true}else $('#opt-jeu').value=k;modesAff()}
$('#opt-jeu').onchange=e=>{cherche++;$('#opt-jeut').textContent='';if(passageAuto){passageAuto=false;$('#opt-tout').checked=true;$('#opt-plage').hidden=true;$('#opt-de').value=$('#opt-a').value=''}jeuPris(e.target.value)};
const hms=s=>new Date(s*1000).toISOString().slice(11,19).replace(/^0/,'');
async function imagesDe(f){ // 4 images du fichier, prises dans la page : rien n'est encore envoyé
 const v=document.createElement('video'),u=URL.createObjectURL(f),out=[],att=(e,ms)=>new Promise((o,n)=>{v.addEventListener(e,o,{once:true});v.addEventListener('error',n,{once:true});setTimeout(n,ms)});
 try{v.muted=true;v.preload='auto';v.src=u;await att('loadeddata',8000);
  const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*v.videoHeight/v.videoWidth);
  for(const p of [.2,.4,.6,.8]){v.currentTime=v.duration*p;await att('seeked',6000);c.getContext('2d').drawImage(v,0,0,c.width,c.height);out.push(c.toDataURL('image/jpeg',.8))}}catch(e){}
 URL.revokeObjectURL(u);return out}
async function jeuCherche(d){const n=++cherche,t=$('#opt-jeut');t.textContent='Je cherche le jeu…';$('#opt-ok').textContent='Je cherche le jeu…';
 let r={};try{r=await api('/api/jeu',{method:'POST',body:JSON.stringify(d.lien?{source:d.lien}:{nom:d.fichier.name,images:await imagesDe(d.fichier)})})}catch(e){}
 $('#opt-ok').textContent='Lancer l\'analyse';if(n!==cherche||demande!==d)return;
 if(!r.jeu||!E.jeux[r.jeu]){t.textContent='Je n\'ai pas reconnu le jeu : choisis-le, ou décoche « Moments de jeu ».';$('#opt-jeu').focus();return}
 jeuPris(r.jeu);t.textContent='Repéré tout seul'+(r.jeu==='autre'&&r.nom?' : '+r.nom:'')+'. Tu peux changer.';
 passageAuto=!!(r.de||r.a);if(passageAuto){$('#opt-tout').checked=false;$('#opt-plage').hidden=false;$('#opt-de').value=hms(r.de||0);$('#opt-a').value=r.a?hms(r.a):'';
  t.textContent='Repéré tout seul. Il a changé de jeu pendant le live : seul le passage sur ce jeu est analysé.'}}
const TYPES={highlights:'Kills, clutchs et réactions, en vertical',edit:'Un seul montage, uniquement des kills'};
function typeAff(){const v=$('#opt-style').value;$('#opt-typet').textContent=TYPES[v];$('#opt-mus').hidden=v!=='edit'||$('#opt-type').hidden;$('#opt-minil').hidden=!M.jeu||M.jeux||$('#jeu').value!=='cs2'||v!=='highlights';$('#opt-choixl').hidden=!M.jeu||(v==='edit'&&!$('#opt-type').hidden)}
$('#opt-style').onchange=typeAff;
async function typePrepare(){$('#opt-type').hidden=!M.jeu||!['cs2','valorant'].includes($('#jeu').value);typeAff();
 if($('#jeu').value==='fun'){$('#opt-minil').hidden=true;return}
 const c=await api('/api/effets');$('#opt-musique').innerHTML='<option value="">Aucune</option>'+[...(c.musiques_edit||[]),...(c.mes_sons||[])].map(n=>`<option>${esc(n)}</option>`).join('')}
function nbAff(){const v=+$('#opt-nb').value;$('#opt-nbt').textContent=v?v+' au maximum'+(M.jeu+M.fun+M.jeux>1?' pour chaque type':''):'Automatique'}
$('#opt-nb').oninput=nbAff;
$('#opt-tout').onchange=e=>$('#opt-plage').hidden=e.target.checked;
$('#opt-non').onclick=()=>D.close();
function options(){if(!(E&&E.options_ok))return{};const o={};$$('[data-o]',D).forEach(i=>o[i.dataset.o]=i.checked);
 if(+$('#opt-nb').value)o.nb_clips=+$('#opt-nb').value;if($('#opt-nom').value.trim())o.nom_streamer=$('#opt-nom').value.trim();if(!$('#opt-minil').hidden)o.mini_jeux=+$('#opt-mini').value;
 if($('#opt-choixl').hidden)delete o.choisir;if($('#opt-look').value)o.style_montage=$('#opt-look').value;
 if(!$('#opt-type').hidden&&$('#opt-style').value!=='highlights'){o.style=$('#opt-style').value;if(o.style==='edit')o.musique_edit=$('#opt-musique').value}
 if(!$('#opt-tout').checked){o.analyse_de=secondes($('#opt-de').value);o.analyse_a=secondes($('#opt-a').value)}
 if(M.jeu){o.avec=['jeux','fun'].filter(k=>M[k]).join(',');if(passageAuto&&!$('#opt-tout').checked)o.passage_jeu=true}else if(M.fun)o.avec=M.jeux?'jeux':'';else o.style='jeux';
 Object.assign(o,window.funOptions?funOptions():{});return o}
$('#opt-ok').onclick=async()=>{const o=options(),b=$('#opt-ok');
 if(o.analyse_a&&o.analyse_a<=(o.analyse_de||0))return toast('La fin du passage doit venir après le début',1);
 b.disabled=true;b.textContent='Envoi…';
 if(window.essaiIA)await essaiIA(demande.lien||demande.fichier.name+' '+demande.fichier.size);
 try{if(demande.lien){const nv=await api('/api/lancer',{method:'POST',body:JSON.stringify({source:demande.lien,jeu:$('#jeu').value,lien_chat:$('#lienchat').value,debut_chat:$('#debutchat').value,options:o})});$('#source').value='';E=await api('/api/etat');morph(D,()=>{D.close();if(nv&&nv.id)window.direct(nv.id)},'#vclips');charger()}
  else{D.close();const fd=new FormData();fd.append('f',demande.fichier);const q=new XMLHttpRequest();q.open('POST','/api/envoyer?jeu='+encodeURIComponent($('#jeu').value)+'&options='+encodeURIComponent(JSON.stringify(o)));
   q.upload.onprogress=e=>$('#envoi').textContent='envoi '+Math.round(e.loaded/e.total*100)+' %';
   q.onload=()=>{const ok=q.status<300;$('#envoi').textContent=ok?'envoyé':'';ok?charger():toast('Envoi refusé ('+q.status+')',1)};q.onerror=()=>{$('#envoi').textContent='';toast('Envoi interrompu',1)};q.send(fd);$('#fichier').value=''}}
 catch(e){toast(e.message,1);b.disabled=false;b.textContent='Lancer l\'analyse'}};
$('#go').onclick=()=>{const v=$('#source').value.trim();if(!v)return $('#source').focus();ouvreOptions({lien:v})};
$('#fichier').onchange=()=>{const f=$('#fichier').files[0];if(f)ouvreOptions({fichier:f})};

/* ---------- suivi en direct : pourcentage global, ce que le script fait, l'image qu'il regarde ---------- */
const DIT=[[/Téléchargement/,'Je télécharge la VOD'],[/Découpe/,'Je découpe le passage choisi'],[/facecam/i,'Je cherche ta webcam'],[/Détection des morts/,'Je repère tes morts'],
 [/Détection|Vérification/,'Je lis l\'écran image par image pour trouver tes actions'],[/son/i,'J\'écoute les cris et les réactions'],[/chat/i,'Je regarde si tu réponds au chat'],
 [/Écoute/,'J\'écoute ce que tu dis'],[/moments drôles/,'L\'IA choisit les moments les plus drôles'],[/IA/,'L\'IA choisit les meilleurs moments'],[/anecdotes/i,'Je cherche tes anecdotes'],[/sous-titres/i,'Je corrige les sous-titres'],
 [/killfeed|FACEIT/i,'Je prépare le montage'],[/Montage/,'Je monte le clip'],[/Compilation|Recollage/,'J\'assemble une compilation'],[/Histoire/,'Je cherche l\'histoire de la partie']];
$('#vclips').insertAdjacentHTML('beforebegin',`<div id="k-live" hidden><div class="kl-tete"><b class="kl-pct"></b><div><p class="kl-dit" aria-live="polite"></p><div class="kl-barre"><i></i></div></div></div>
 <div class="kl-scene"><div class="kl-ecran"><img class="kl-img" alt="Image de la VOD en cours d'analyse"><span class="kl-scan"></span><span class="kl-tc"></span></div>
 <div class="kl-tel"><img alt=""><span class="kl-ondes">${'<i></i>'.repeat(9)}</span><p class="kl-mots"></p></div></div><div class="kl-finis"></div></div>`);
const L=$('#k-live'),KL=s=>L.querySelector(s),hm=s=>new Date(Math.max(0,s)*1000).toISOString().slice(11,19);
let tic=0,charge=false,lus=0,dossierVu='';
const image=new Image();image.onload=()=>{charge=false;KL('.kl-img').src=KL('.kl-tel img').src=image.src;L.classList.add('vu')};image.onerror=()=>charge=false;
setInterval(async()=>{const j=PAGE==='clips'&&!MAN&&(E.jobs||[]).find(x=>x.id==DIRECT);const on=!!(j&&j.pct!=null&&j.etat==='en cours');
 L.hidden=!on;if(!on)return;tic++;const d=j.direct||{};
 KL('.kl-pct').textContent=Math.floor(j.pct)+' %';KL('.kl-barre i').style.width=j.pct+'%';
 const dit=(DIT.find(x=>x[0].test(j.etape))||[0,j.etape])[1],n=/(\d+)\/(\d+)/.exec(j.etape);
 KL('.kl-dit').textContent=(j.partie?`${j.partie[2]} (${j.partie[0]+1} sur ${j.partie[1]}) : `:'')+dit+(n?` (${n[1]} sur ${n[2]})`:'');
 L.classList.toggle('ecoute',/Écoute|chat|anecdotes|Histoire|sous-titres/i.test(j.etape));
 const mots=d.texte||'';if(KL('.kl-mots').textContent!==mots){KL('.kl-mots').textContent=mots;if(!calme)KL('.kl-mots').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],320)}
 // on fait défiler le passage regardé (de -> à) ; pendant la détection, c'est la position de lecture
 if(d.de!=null&&d.src&&!charge&&!document.hidden){const long=Math.max(0,(d.a||d.de)-d.de),t=d.de+(long?(tic*1.5)%long:0);
  charge=true;image.src=`/api/direct/${encodeURIComponent(j.id)}?t=${t.toFixed(1)}&n=${tic}`;KL('.kl-tc').textContent=hm(t)}
 if(dossierVu!==d.dossier){dossierVu=d.dossier;lus=0;KL('.kl-finis').innerHTML=''}
 if(d.dossier&&/Montage|Compilation|Recollage|Histoire|sous-titres|FACEIT|killfeed/i.test(j.etape)&&tic%4===0){
  try{const m=await api('/api/clips/'+encodeURIComponent(d.dossier));
   if(m.clips.length!==lus){lus=m.clips.length;KL('.kl-finis').innerHTML=m.clips.map(c=>`<video src="/clips/${encodeURIComponent(d.dossier)}/${c.fichier.split('/').map(encodeURIComponent).join('/')}" muted loop autoplay playsinline></video>`).join('')}}catch(e){}}
},750);

/* ---------- connexions : état de chaque service + automatisation ---------- */
$('#p-ia .cnx').insertAdjacentHTML('beforeend',`<div class="bloc-cnx large" id="k-auto"><h2>Automatisation</h2><p class="doux">Ce que Rushvod fait tout seul quand une analyse est finie.</p><div class="k-auto"></div></div>`);
function auto(){const cfg=E&&E.config,boite=$('#k-auto .k-auto');if(!cfg)return;const cib=cfg.publier_sur||[];
 boite.innerHTML=`<div class="k-ligne"><span><b>Publier les clips automatiquement</b><small>Dès qu'ils sont montés</small></span><input type="checkbox" class="k-int" data-a="publication_auto" ${cfg.publication_auto?'checked':''}></div>`+
  ['youtube','tiktok','instagram','facebook'].map(k=>`<div class="k-ligne"><span><b>${ICO[k].t}</b><small>${E.connexions[k]?'relié':'pas encore relié : voir plus haut'}</small></span><input type="checkbox" class="k-int" data-c="${k}" ${cib.includes(k)&&E.connexions[k]?'checked':''} ${E.connexions[k]?'':'disabled'} aria-label="Publier sur ${ICO[k].t}"></div>`).join('');
 $$('input',boite).forEach(i=>i.onchange=async()=>{const corps=i.dataset.a?{[i.dataset.a]:i.checked}:{publier_sur:$$('[data-c]:checked',boite).map(n=>n.dataset.c)};
  try{E.config=await api('/api/config',{method:'POST',body:JSON.stringify(corps)});toast('Enregistré')}catch(e){i.checked=!i.checked;toast(e.message,1)}})}
function etats(){if(!E||!E.connexions)return;const C=E.connexions;$$('#p-ia .four').forEach(b=>{const t=b.textContent.toLowerCase();
  const res=['youtube','tiktok','instagram','facebook'].find(k=>t.includes(k));
  const ia=t.includes('gemini')?'gemini':/openai|chatgpt/.test(t)?'openai':/claude|anthropic/.test(t)?'anthropic':'';
  const ok=res?!!C[res]:!!(ia&&(C.ia_cles||[]).includes(ia));
  const e=ok?'Relié':'Connecter';if(b.dataset.etat!==e)b.dataset.etat=e;b.classList.toggle('relie',ok)})}
new MutationObserver(etats).observe($('#p-ia'),{childList:true,subtree:true});
const p1=page;page=function(p){p1(p);if(p==='ia')setTimeout(()=>{auto();etats()},60)};
$$('nav button').forEach(b=>b.onclick=()=>page(b.dataset.p));
})();
