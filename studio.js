/* HomeKitchen Studio layout — big 3D view, options always in reach (kitchen, bedroom, living room) */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const FR=()=>document.documentElement.lang==='fr';
const t=(e,f)=>FR()?f:e;
const view=$('#k3')||$('#k3d'),panel=$('#panel');
if(!view||!panel)return;
const left=view.closest('.left,.stage'),grid=panel.parentElement;
const css=`
body #builder .wrap.bgrid,body #builder .wrap:has(.bgrid){max-width:1580px}
body .bgrid{grid-template-columns:minmax(0,2.05fr) minmax(330px,1fr)!important;gap:20px}
body .k3{aspect-ratio:auto!important;height:clamp(440px,calc(100vh - var(--hh,64px) - var(--kx,150px)),920px);border-radius:20px}
body .k3 .cu{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;padding-bottom:2px;right:10px}
body .k3 .cu::-webkit-scrollbar{display:none}
.stu-side{position:sticky;top:calc(var(--hh,64px) + 12px);max-height:calc(100vh - var(--hh,64px) - 24px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(245,163,58,.5) transparent;border-radius:18px}
.stu-side>#panel{padding:0 4px 30px 0}
.stu-nav{position:sticky;top:0;z-index:5;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:8px 6px 10px;margin-bottom:6px;background:linear-gradient(#0C182A 82%,rgba(12,24,42,0));}
.stu-nav::-webkit-scrollbar{display:none}
.stu-nav button{flex:none;min-height:36px;border:1.5px solid rgba(255,255,255,.18);border-radius:99px;background:#13233c;color:#fff;font:600 12.5px Inter,sans-serif;padding:0 12px;cursor:pointer;white-space:nowrap}
.stu-nav button.on,.stu-nav button:hover{border-color:#F5A33A;background:#F5A33A;color:#0C182A}
.stu-side .grp{scroll-margin-top:58px}
.stu-pill,.stu-opt{display:none}
.cub.stu-fsb{background:#fff!important;color:#0C182A!important}
body.stu-fs{overflow:hidden}
body.stu-fs .k3{position:fixed!important;inset:0 var(--dw,400px) 0 0;height:auto!important;z-index:200;border-radius:0;transition:right .25s}
body.stu-fs .k3 .hint{display:none}
body.stu-fs header,body.stu-fs .fab,body.stu-fs #hkmu{visibility:hidden}
body.stu-fs .left,body.stu-fs .stage{z-index:300!important}
@media(max-width:600px){body .k3 .hint{display:none}}
body.stu-fs .stu-side{position:fixed;top:0;right:0;bottom:0;width:var(--dw,400px);max-height:none;z-index:210;background:#0C182A;border-radius:0;padding:0 10px;box-shadow:-20px 0 50px -20px #000;transition:transform .25s}
body.stu-fs.stu-closed{--dw:0px}
body.stu-fs.stu-closed .stu-side{transform:translateX(105%)}
body.stu-fs .stu-pill{display:flex;position:absolute;left:12px;bottom:12px;z-index:4;align-items:center;gap:10px;background:rgba(12,24,42,.9);color:#fff;border-radius:99px;padding:6px 6px 6px 14px;font:700 16px Inter,sans-serif}
.stu-pill a{background:#F5A33A;color:#0C182A;border-radius:99px;padding:7px 13px;font:700 13px Inter,sans-serif;text-decoration:none}
body.stu-fs .stu-opt{display:block;position:absolute;right:12px;bottom:12px;z-index:4;min-height:44px;border:0;border-radius:99px;background:#F5A33A;color:#0C182A;font:700 14px Inter,sans-serif;padding:0 16px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35)}
body.stu-fs .k3 .wk{bottom:66px}
@media(max-width:980px){
 body .bgrid{grid-template-columns:1fr!important}
 body .left,body .stage{display:contents!important}
 body .k3{position:sticky!important;top:var(--hh,60px);z-index:20;height:min(48svh,520px)!important;border-radius:0 0 18px 18px;margin:0 calc(-1*max(4vw,14px))}
 .stu-side{position:static;max-height:none;overflow:visible}
 .stu-nav{position:sticky;top:calc(var(--hh,60px) + min(48svh,520px));z-index:15;margin:0 calc(-1*max(4vw,14px)) 8px;padding:8px max(4vw,14px)}
 .stu-side .grp{scroll-margin-top:calc(var(--hh,60px) + min(48svh,520px) + 60px)}
 body.stu-fs .k3{inset:0 0 var(--dh,46svh) 0;margin:0;border-radius:0;top:0}
 body.stu-fs .stu-side{top:auto;left:0;width:auto;height:var(--dh,46svh);border-radius:18px 18px 0 0;overflow:auto;padding:0 10px}
 body.stu-fs.stu-closed{--dh:0px}
 body.stu-fs.stu-closed .stu-side{transform:translateY(105%)}
}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const hh=()=>{const h=document.querySelector('header');document.documentElement.style.setProperty('--hh',(h?h.offsetHeight:60)+'px')};hh();addEventListener('resize',hh);
// space taken by things around the viewer that should stay visible (kitchen has a toolbar above)
document.documentElement.style.setProperty('--kx',$('#k3d')?'200px':'150px');

// side column: quick-jump bar + options in their own scroll area
const side=document.createElement('div');side.className='stu-side';
const nav=document.createElement('div');nav.className='stu-nav';nav.setAttribute('aria-label','Jump to options');
grid.insertBefore(side,panel);side.appendChild(nav);side.appendChild(panel);

// which part of the room to fly to for each options group (first match wins)
const SP=[[/ceiling|plafond/i,['ceil','ceiling']],[/dining table|table à manger|chairs|chaises|table setting|mise de table/i,['dtab']],[/chandelier over|lustre au-dessus/i,['dlt']],[/buffet/i,['buf']],[/wine|vin et bar/i,['wine']],[/headboard|tête de lit/i,['hb']],[/nightstand|chevet/i,['ns']],[/wardrobe|garde-robe/i,['ward']],[/dresser|commode/i,['dress']],[/media|fireplace|foyer|tv\b/i,['media','fire']],[/sofa|seating|sièges/i,['sofa']],[/tables?\b.*rug|tables et/i,['table']],[/the bed|le lit/i,['bed']],[/floor|plancher/i,['floor']],[/window|curtain|fenêtre|rideau/i,['win']],[/sink|évier/i,['sink']],[/island|îlot/i,['island']],[/appliance|électro|range|hood|hotte|cuisson/i,['cook']],[/wall|mur/i,['wall','hb']]];
const label=h=>{const c=h.cloneNode(true);c.querySelectorAll('small,.ai').forEach(x=>x.remove());let s=c.textContent.replace(/\s+/g,' ').trim().replace(/^\d+\s*·\s*/,'');s=s.split(/ \/ | & | · | — | et | and /)[0];return s.length>24?s.slice(0,22)+'…':s};
const OPEN=new Set();let firstRun=true,busy=false;
const key=d=>(d.querySelector('summary')||d).textContent.replace(/\s+/g,' ').trim().slice(0,40);
function groups(){return $$('#panel .grp')}
function build(){busy=true;
 const ds=$$('#panel details');
 if(firstRun){ds.forEach(d=>{if(d.open)OPEN.add(key(d))});firstRun=false}else ds.forEach(d=>{const o=OPEN.has(key(d));if(d.open!==o)d.open=o});
 nav.innerHTML=groups().map((g,i)=>{const h=g.querySelector('h3');return h?`<button type="button" data-g="${i}">${label(h).replace(/</g,'&lt;')}</button>`:''}).join('');
 fsLabel();setTimeout(()=>{busy=false;active()},0)}
panel.addEventListener('toggle',e=>{if(busy||e.target.tagName!=='DETAILS')return;const k=key(e.target);e.target.open?OPEN.add(k):OPEN.delete(k)},true);
new MutationObserver(build).observe(panel,{childList:true});setTimeout(build,0);

const scroller=()=>getComputedStyle(side).overflowY==='auto'&&side.scrollHeight>side.clientHeight+4;
function jump(i){const g=groups()[i];if(!g)return;const d=g.querySelector('details');if(d&&!d.open){d.open=true}
 if(scroller()){side.scrollTo({top:side.scrollTop+g.getBoundingClientRect().top-side.getBoundingClientRect().top-nav.offsetHeight-6,behavior:'smooth'})}else g.scrollIntoView({behavior:'smooth',block:'start'});
 const txt=(g.querySelector('h3')||g).textContent;const m=SP.find(([re])=>re.test(txt));
 if(m){const b=m[1].map(s=>view.querySelector(`.cub[data-spot="${s}"]`)).find(Boolean);if(b)setTimeout(()=>b.click(),250)}
 nav.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j===i))}
nav.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)jump(+b.dataset.g)});
nav.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){nav.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
let at=0;function active(){cancelAnimationFrame(at);at=requestAnimationFrame(()=>{const gs=groups();if(!gs.length)return;const ref=scroller()?side.getBoundingClientRect().top+nav.offsetHeight+30:nav.getBoundingClientRect().bottom+30;let k=0;gs.forEach((g,i)=>{if(g.getBoundingClientRect().top<=ref)k=i});const bs=nav.querySelectorAll('button');bs.forEach((b,j)=>b.classList.toggle('on',j===k));const on=bs[k];if(on){const l=on.offsetLeft-nav.offsetLeft;if(l<nav.scrollLeft||l+on.offsetWidth>nav.scrollLeft+nav.clientWidth)nav.scrollTo({left:l-20,behavior:'smooth'})}})}
side.addEventListener('scroll',active,{passive:true});addEventListener('scroll',active,{passive:true});

// full-screen studio: room fills the screen, options slide in beside it
const cu=view.querySelector('.cu');
const fsb=document.createElement('button');fsb.type='button';fsb.className='cub stu-fsb';
if(cu)cu.insertBefore(fsb,cu.firstChild);
const pill=document.createElement('div');pill.className='stu-pill';pill.innerHTML='<span class="stu-pr"></span><a href="#quote"></a>';view.appendChild(pill);
const opt=document.createElement('button');opt.type='button';opt.className='stu-opt';view.appendChild(opt);
const pr=$('#pr');const syncPr=()=>{pill.querySelector('.stu-pr').textContent=pr?pr.textContent:''};if(pr){new MutationObserver(syncPr).observe(pr,{childList:true,characterData:true,subtree:true});syncPr()}
function fsLabel(){const on=document.body.classList.contains('stu-fs');fsb.innerHTML=on?'✕ '+t('Exit full screen','Quitter plein écran'):'⛶ '+t('Full screen','Plein écran');opt.textContent=document.body.classList.contains('stu-closed')?'🎨 '+t('Show options','Voir les options'):'▶ '+t('Hide options','Masquer les options');pill.querySelector('a').textContent=t('Get my quote →','Ma soumission →');nav.setAttribute('aria-label',t('Jump to options','Aller aux options'))}
function setFs(v){document.body.classList.toggle('stu-fs',v);if(v&&innerWidth<=980)document.body.classList.add('stu-closed');if(!v)document.body.classList.remove('stu-closed');fsLabel();if(!v)view.scrollIntoView({block:'nearest'})}
fsb.addEventListener('click',e=>{e.stopPropagation();setFs(!document.body.classList.contains('stu-fs'))});
opt.addEventListener('click',e=>{e.stopPropagation();document.body.classList.toggle('stu-closed');fsLabel()});
pill.querySelector('a').addEventListener('click',()=>setFs(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('stu-fs'))setFs(false)});
fsLabel();
})();
