// Accueil : la partie qui se démonte au défilement, puis les clips des moments. Chargé après da.js.
(function(){
const page=document.getElementById('p-accueil'),k=page&&page.querySelector('.k'),apres=document.getElementById('k-pasad');
if(!k||!apres)return;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const borne=v=>Math.max(0,Math.min(1,v)),doux=v=>(v=borne(v),v<.5?4*v*v*v:1-(-2*v+2)**3/2),mel=(a,b,q)=>a+(b-a)*q;
const IMG='static/img/da2/';

/* ---------- 1. la partie se démonte puis se remonte en vertical ---------- */
const ETAPES=[['Ta VOD de départ','Des heures de live, la cam dans un coin, les kills dans l\'autre.'],
 ['Chaque élément est repéré','Il repère ta caméra, le jeu, ton rang et tes kills, chacun à part.'],
 ['Puis replacé en vertical','Ta cam en haut avec ton rang, le jeu recadré sur le viseur, tes kills à droite.'],
 ['Prêt à publier','Avec les sous-titres, pour TikTok, Shorts et Reels.']];
// s = zone dans l'image de la VOD (1920x1080), d = place dans le clip vertical (fractions), z = hauteur quand ça se démonte
const C=[{nom:'Le jeu',s:[.253,0,.494,1],d:[0,.36,1,.64],z:40,e:[0,.02],r:0},
 {nom:'Ta cam',s:[0,366/1080,450/1920,289/1080],d:[0,0,1,.36],z:190,e:[-.035,-.05],r:.02},
 {nom:'Ton kill',s:[1590/1920,110/1080,318/1920,29/1080],d:[.2,.425,.78,.04],z:150,e:[-.02,-.12],r:.04},
 {nom:'Ton rang',s:[26/1920,658/1080,398/1920,108/1080],d:[.02,.303,.34,.052],z:230,e:[-.05,.05],r:.05}];
apres.insertAdjacentHTML('beforebegin',`<section class="d2" aria-label="Comment un clip est fabriqué"><div class="d2-colle">
 <div class="d2-texte">${ETAPES.map((e,i)=>`<div class="d2-pas"><h2>${e[0]}</h2><p>${e[1]}</p></div>`).join('')}<div class="d2-rail"><i></i><i></i><i></i><i></i></div></div>
 <div class="d2-scene" aria-hidden="true"><div class="d2-plan"><div class="d2-fond"><img src="${IMG}scene.jpg?v=2" alt="" loading="lazy" decoding="async"></div><div class="d2-tel"></div>
  ${C.map(c=>`<div class="d2-c"><div class="d2-vue"><img src="${IMG}scene.jpg?v=2" alt="" loading="lazy" decoding="async"></div><span>${c.nom}</span></div>`).join('')}</div></div></div></section>`);
const S=k.querySelector('.d2'),colle=S.querySelector('.d2-colle'),scene=S.querySelector('.d2-scene'),plan=S.querySelector('.d2-plan'),
 fond=S.querySelector('.d2-fond'),tel=S.querySelector('.d2-tel'),cs=[...S.querySelectorAll('.d2-c')],
 pas=[...S.querySelectorAll('.d2-pas')],rail=[...S.querySelectorAll('.d2-rail i')];
const boite=(el,x,y,l,h)=>{el.style.transform=`translate3d(${x}px,${y}px,0)`;el.style.width=l+'px';el.style.height=h+'px'};
function dessine(p){
 const W=scene.clientWidth,H=scene.clientHeight;if(!W||!H)return;
 const pt=W<560?.4:1; // sur un écran étroit, moins de relief : la cam sortait à gauche
 const fw=Math.min(W,H*.92*16/9),fh=fw*9/16,fx=(W-fw)/2,fy=(H-fh)/2,ph=H*.96,pw=ph*9/16,px=(W-pw)/2,py=(H-ph)/2;
 const leve=doux((p-.14)/.2)*(1-doux((p-.46)/.22)),vert=doux((p-.46)/.24);
 plan.style.transform=`rotateX(${14*leve}deg) rotateY(${-24*pt*leve}deg) rotateZ(${3*leve}deg) scale(${1-.1*leve})`;
 boite(fond,fx,fy,fw,fh);fond.style.opacity=1-doux((p-.48)/.18);fond.style.filter=`brightness(${1-.62*doux((p-.14)/.2)}) saturate(${1-.6*leve})`;
 boite(tel,px-10,py-10,pw+20,ph+20);tel.style.opacity=vert;
 C.forEach((c,i)=>{const q=doux((p-.46-c.r)/.24),[a,b,l,h]=c.s,[x,y,L,Ht]=c.d,el=cs[i];
  const g=i===2?leve:0; // la ligne du kill est minuscule : on la grossit et on la pose au-dessus du jeu
  const w0=mel(l*fw,fw*.46,g),h0=w0*h*fh/(l*fw),x0=mel(fx+a*fw+c.e[0]*pt*fw*leve,fx+fw*.5,g),y0=mel(fy+b*fh+c.e[1]*(i===1&&pt<1?4:1)*fh*leve,fy+fh*.17,g);
  const w=mel(w0,L*pw,q),ht=mel(h0,Ht*ph,q);
  el.style.width=w+'px';el.style.height=ht+'px';
  el.style.transform=`translate3d(${mel(x0,px+x*pw,q)}px,${mel(y0,py+y*ph,q)}px,${(i===2?150:c.z)*pt*leve+i*2}px)`;
  const im=el.querySelector('img');im.style.width=w/l+'px';im.style.height=ht/h+'px';im.style.transform=`translate(${-a*w/l}px,${-b*ht/h}px)`;
  el.classList.toggle('leve',leve>.05);el.querySelector('span').style.opacity=doux((leve-.5)/.5);
  el.style.opacity=i?1:Math.max(doux((p-.1)/.08),0)});
 const n=p<.16?0:p<.47?1:p<.76?2:3;
 pas.forEach((e,i)=>{e.classList.toggle('on',i===n);e.classList.toggle('avant',i<n)});
 rail.forEach((e,i)=>e.classList.toggle('on',i<=n))}

/* ---------- le défilement pilote la partie qui se démonte, avec un léger amorti ---------- */
let p=0,raf=0,hp=0;
function cible(){
 const h=page.clientHeight,haut=page.getBoundingClientRect().top;
 if(hp!==h)colle.style.height=(hp=h)+'px';
 const r=S.getBoundingClientRect();
 return borne((haut-r.top)/(r.height-h))}
function boucle(){
 raf=0;if(typeof PAGE!=='undefined'&&PAGE!=='accueil')return;
 let a=cible();if(calme)a=1;
 p+=(a-p)*.16;if(Math.abs(a-p)<.001)p=a;
 dessine(p);
 if(p!==a)lance()}
const lance=()=>{if(!raf)raf=requestAnimationFrame(boucle)};
page.addEventListener('scroll',lance,{passive:true});addEventListener('resize',lance);
new ResizeObserver(lance).observe(page);
if(calme)S.classList.add('calme');
lance();setTimeout(lance,600);
})();
