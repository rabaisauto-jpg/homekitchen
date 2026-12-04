/* HomeKitchen 3D — live kitchen renderer (Three.js r128). window.HK3D.init(el) / .render(spec) */
(function(){
const T=window.THREE;if(!T)return;
let R,S,C,O,G,el,night=false,lastSpec=null,auto=true,texCache={};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
function rnd(seed){let s=seed%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647}
function noiseFn(seed){const P=new Uint8Array(512),r=rnd(seed);for(let i=0;i<256;i++)P[i]=P[i+256]=Math.floor(r()*256);const f=t=>t*t*(3-2*t);return(X,Y)=>{const xi=Math.floor(X)&255,yi=Math.floor(Y)&255,xf=X-Math.floor(X),yf=Y-Math.floor(Y);const v=(i,j)=>P[P[xi+i]+yi+j]/255,u=f(xf),w=f(yf);return(v(0,0)*(1-u)+v(1,0)*u)*(1-w)+(v(0,1)*(1-u)+v(1,1)*u)*w}}
function canvasTex(key,w,h,draw,rep){if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);return texCache[key]=t}
function woodTex(c1,c2,seed=3){return canvasTex('w'+c1+c2+seed,512,512,(x,W,H)=>{const a=hex(c1),b=hex(c2),n=noiseFn(seed),img=x.createImageData(W,H),d=img.data;for(let y=0;y<H;y++)for(let X=0;X<W;X++){const nx=X/W,ny=y/H;const tb=n(nx*5,ny*24)*.6+n(nx*14,ny*70)*.25;let ring=Math.abs(Math.sin((nx*22+tb*6+ny*.5)*Math.PI));ring=Math.pow(ring,.55);const fine=n(nx*70,ny*500)*.35;const k=Math.min(1,ring*.5+fine*.6+.04)*.78;const i=(y*W+X)*4;for(let c=0;c<3;c++)d[i+c]=a[c]*(1-k)+b[c]*k;d[i+3]=255}x.putImageData(img,0,0)})}
function stoneTex(base,vein,kind){return canvasTex('s'+base+vein+kind,1024,512,(x,W,H)=>{const a=hex(base),b=hex(vein),n=noiseFn(kind.length*31+5),img=x.createImageData(W,H),d=img.data;for(let y=0;y<H;y++)for(let X=0;X<W;X++){const nx=X/W*4,ny=y/H*2;let k;if(kind==='granite'){k=(n(nx*60,ny*60)>.72?.9:0)+n(nx*20,ny*20)*.25}else if(kind==='concrete'){k=n(nx*6,ny*6)*.35+n(nx*40,ny*40)*.15}else{const t=n(nx*2,ny*2)*4+n(nx*7,ny*7)*1.2;k=Math.pow(1-Math.abs(Math.sin((nx*1.3+ny*.7+t)*Math.PI)),kind==='marble'?14:22)*.9+n(nx*30,ny*30)*.05}k=Math.min(1,k);const i=(y*W+X)*4;for(let c=0;c<3;c++)d[i+c]=a[c]*(1-k)+b[c]*k;d[i+3]=255}x.putImageData(img,0,0)})}
function tileTex(kind){return canvasTex('t'+kind,512,512,(x,W,H)=>{const r=rnd(kind.length*97);x.fillStyle='#d9d4ca';x.fillRect(0,0,W,H);if(kind==='sb'){const th=32,tw=128;for(let y=0;y<H;y+=th)for(let X=-tw;X<W;X+=tw){const o=(y/th)%2?tw/2:0;const v=240+r()*12|0;x.fillStyle=`rgb(${v},${v},${v-2})`;x.fillRect(X+o+2,y+2,tw-4,th-4);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X+o+4,y+4,tw-8,4)}}
 else if(kind==='zl'){const s=64;for(let y=0;y<H;y+=s)for(let X=0;X<W;X+=s){const v=232+r()*20|0;x.fillStyle=`rgb(${v},${v-2},${v-6})`;x.fillRect(X+2,y+2,s-4,s-4);const g=x.createRadialGradient(X+s*.3,y+s*.3,2,X+s/2,y+s/2,s*.7);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(0,0,0,.06)');x.fillStyle=g;x.fillRect(X+2,y+2,s-4,s-4)}}
 else{const L=96,w=24;x.save();x.translate(W/2,H/2);x.rotate(Math.PI/4);for(let i=-20;i<20;i++)for(let j=-20;j<20;j++){const v=226+r()*18|0;x.fillStyle=`rgb(${v},${v-3},${v-8})`;const X=i*w*2+j*w,Y=j*w-i*0;x.fillRect(X+1,Y+1,L-2,w-2);x.fillRect(X+w*2+1-w,Y+w+1-w,w-2,L-2)}x.restore()}},[3,1.2])}
function floorTex(){return canvasTex('floor',1024,1024,(x,W,H)=>{const n=noiseFn(11),r=rnd(5);const pw=W/6;for(let i=0;i<6;i++){const off=r()*H;const a=hex('#c9a77a'),b=hex('#94703f');const img=x.createImageData(pw|0,H),d=img.data;const tone=.85+r()*.3;for(let y=0;y<H;y++)for(let X=0;X<(pw|0);X++){const nx=X/pw,ny=(y+off)/H;let k=Math.abs(Math.sin((nx*6+n(nx*3,ny*20)*3)*Math.PI));k=Math.pow(k,.7)*.5+n(nx*40,ny*300)*.3;const j=(y*(pw|0)+X)*4;for(let c=0;c<3;c++)d[j+c]=(a[c]*(1-k)+b[c]*k)*tone;d[j+3]=255}x.putImageData(img,i*pw,0);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(i*pw,0,2,H);const cut=r()*H;x.fillRect(i*pw,cut,pw,2)}},[5,5])}

function mat(o){o=Object.assign({},o);['color','emissive'].forEach(k=>{if(o[k]!=null&&!(o[k] instanceof T.Color))o[k]=new T.Color(o[k]).convertSRGBToLinear()});return new T.MeshStandardMaterial(o)}
function box(w,h,d,m,x,y,z,parent=G,cast=true){const me=new T.Mesh(new T.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.castShadow=cast;me.receiveShadow=true;parent.add(me);return me}

function init(container){el=container;R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(2,devicePixelRatio));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;el.appendChild(R.domElement);
 S=new T.Scene();C=new T.PerspectiveCamera(42,1,.05,60);C.position.set(3.4,2.3,5.2);
 O=new T.OrbitControls(C,R.domElement);O.target.set(1.6,1,0.8);O.enableDamping=true;O.maxPolarAngle=Math.PI/2.1;O.minPolarAngle=.35;O.minDistance=1.8;O.maxDistance=8.5;O.minAzimuthAngle=-1.15;O.maxAzimuthAngle=1.15;O.enablePan=false;
 O.addEventListener('start',()=>{auto=false});
 const ro=new ResizeObserver(size);ro.observe(el);size();loop()}
function size(){if(!el)return;const w=el.clientWidth,h=el.clientHeight||w*.62;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()}
let t0=performance.now(),base=null;
function home(){const s=lastSpec,run=Math.max(2.4,(s?s.len:16)*.3048),isl=s&&s.lay==='LI';O.target.set(run/2,.95,isl?1.5:1.1);base={r:Math.max(4.6,run*1.05+2.4),h:2.0};}
function loop(){requestAnimationFrame(loop);if(auto&&base){const a=.42*Math.sin((performance.now()-t0)/5200);C.position.set(O.target.x+Math.sin(a)*base.r,base.h,O.target.z+Math.cos(a)*base.r)}O.update();R.render(S,C)}

function build(sp){lastSpec=sp;if(G){S.remove(G);G.traverse(o=>{if(o.geometry)o.geometry.dispose()})}G=new T.Group();S.add(G);
 S.background=new T.Color(night?'#0b1220':'#e9e3d8');S.fog=null;
 const run=Math.max(2.4,sp.len*.3048),lay=sp.lay;const side=lay==='I'||lay==='G'?0:Math.min(3,run*.55);const roomW=run+1.8,roomD=4.2;
 // lights
 G.add(new T.HemisphereLight(night?0x223355:0xfff6ea,night?0x0a0a10:0x8a7a66,night?.25:.75));
 const sun=new T.DirectionalLight(night?0x6677aa:0xfff1dd,night?.15:1.6);sun.position.set(run+2,5,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-6;sun.shadow.camera.right=6;sun.shadow.camera.top=6;sun.shadow.camera.bottom=-6;sun.shadow.bias=-.0004;sun.shadow.radius=4;G.add(sun);
 // room
 const fl=new T.Mesh(new T.PlaneGeometry(roomW+4,roomD+4),mat({map:floorTex(),roughness:.55}));fl.rotation.x=-Math.PI/2;fl.position.set(run/2,0,roomD/2-.5);fl.receiveShadow=true;G.add(fl);
 const wallM=mat({color:night?'#cfc7bb':'#f3eee6',roughness:.95});const wb=new T.Mesh(new T.PlaneGeometry(roomW+4,3),wallM);wb.position.set(run/2,1.5,-.001);wb.receiveShadow=true;G.add(wb);
 const wl=new T.Mesh(new T.PlaneGeometry(roomD+4,3),wallM);wl.rotation.y=Math.PI/2;wl.position.set(-.001,1.5,roomD/2-.5);wl.receiveShadow=true;G.add(wl);
 if(lay==='U'){const wr=wl.clone();wr.rotation.y=-Math.PI/2;wr.position.x=run+.001;G.add(wr)}
 // window on back wall
 
 // materials
 const paint=sp.paint;const doorM=paint?mat({color:sp.color,roughness:sp.gloss?.12:sp.matte?.92:.45,metalness:0}):mat({map:woodTex(sp.wc,sp.wg),roughness:.55});
 const carcM=mat({color:'#efe6d6',roughness:.8});
 let topM;const tk=sp.topKind;if(tk==='wood')topM=mat({map:woodTex(sp.tc,sp.tv,9),roughness:.5});else topM=mat({map:stoneTex(sp.tc,sp.tv,tk),roughness:tk==='marble'||tk==='quartz'?.18:tk==='granite'?.25:.6,metalness:0});
 const hwM=sp.hw?mat({color:sp.hw,metalness:.9,roughness:.32}):null;
 const steel=mat({color:'#c9ccd0',metalness:.85,roughness:.28});
 let bsM;if(sp.bs==='sl')bsM=topM.clone();else bsM=mat({map:tileTex(sp.bs),roughness:sp.bs==='sb'?.15:.4});
 const H0=.1,BH=.77,CT=.04,BD=.6,UB=1.45,UH=.75,UD=.35;
 // run builder: along +x from (x0,z0) with direction dir ('x' or 'z')
 function run3(x0,z0,len,dir,opts={}){const n=Math.max(1,Math.round(len/.6)),w=len/n;const grp=new T.Group();
  for(let i=0;i<n;i++){const c=w*i+w/2;const isCook=opts.cook!=null&&Math.abs(c-opts.cook)<w*.6&&n>2;const isSink=opts.sink!=null&&Math.abs(c-opts.sink)<w*.6;
   box(w-.004,BH,BD-.02,carcM,c,H0+BH/2,BD/2-.01,grp);
   if(isCook){for(let k=0;k<3;k++){const dh=BH/3-.006;box(w-.006,dh,.02,doorM,c,H0+dh/2+k*(dh+.006)+.003,BD+.01,grp);if(hwM)box(.28,.014,.025,hwM,c,H0+dh-.04+k*(dh+.006),BD+.035,grp)}}
   else{box(w-.006,BH-.006,.02,doorM,c,H0+BH/2,BD+.01,grp);if(hwM)box(.014,.2,.025,hwM,c+(i%2?-1:1)*(w/2-.06),H0+BH-.17,BD+.035,grp)}
   if(isSink){box(.5,.02,.42,mat({color:'#9da3a8',metalness:.9,roughness:.25}),c,H0+BH+CT+.001,BD/2,grp,false);const fau=mat({color:sp.hw||'#c0c4c8',metalness:.9,roughness:.3});box(.03,.32,.03,fau,c,H0+BH+CT+.16,.08,grp);box(.03,.03,.2,fau,c,H0+BH+CT+.31,.17,grp);if(sp.tech.includes('tap')){const p=new T.PointLight(0x3ddc84,.4,.5);p.position.set(c,H0+BH+.3,.25);grp.add(p)}}
   if(isCook){const ck=box(Math.min(.76,w*1.2),.008,.5,mat({color:'#0c0c0e',roughness:.08,metalness:.2}),c,H0+BH+CT+.004,BD/2,grp,false);if(sp.tech.includes('chef')){[[-.17,-.1],[.17,.1]].forEach(([dx,dz],j)=>{const r=new T.Mesh(new T.RingGeometry(.07,.1,40),mat({color:'#ff4a2a',emissive:'#ff3a1a',emissiveIntensity:j?1.2:.5}));r.rotation.x=-Math.PI/2;r.position.set(c+dx,H0+BH+CT+.009,BD/2+dz);grp.add(r)})}}
  }
  box(len,H0,BD-.08,mat({color:'#202022',roughness:.7}),len/2,H0/2,(BD-.08)/2-.02,grp);
  if(sp.tech.includes('glow')){box(len,.008,.01,mat({color:'#ffd28a',emissive:'#ffc46b',emissiveIntensity:night?3:1}),len/2,.02,BD-.1,grp,false)}
  box(len+.02,CT,BD+.03,topM,len/2,H0+BH+CT/2,BD/2+.005,grp);
  if(!opts.noUpper){const bsH=UB-(H0+BH+CT);const bsm=new T.Mesh(new T.PlaneGeometry(len,bsH),bsM);bsm.position.set(len/2,H0+BH+CT+bsH/2,.003);bsm.receiveShadow=true;grp.add(bsm);
   for(let i=0;i<n;i++){const c=w*i+w/2;if(opts.cook!=null&&Math.abs(c-opts.cook)<w*.6&&n>2)continue;box(w-.004,UH,UD-.02,carcM,c,UB+UH/2,UD/2,grp);box(w-.006,UH-.006,.02,doorM,c,UB+UH/2,UD+.01,grp);if(hwM)box(.014,.2,.025,hwM,c+(i%2?-1:1)*(w/2-.06),UB+.14,UD+.035,grp)}
   if(sp.tech.includes('glow')){box(len,.01,.02,mat({color:'#ffe2ad',emissive:'#ffd08a',emissiveIntensity:night?3.5:1.2}),len/2,UB-.008,UD-.06,grp,false);if(night){const pl=new T.PointLight(0xffc77a,1.1,2.2,2);pl.position.set(len/2,UB-.2,.5);grp.add(pl)}}
   if(opts.cook!=null&&n>2){const hm=sp.tech.includes('air')?steel:doorM;const hood=new T.Mesh(new T.CylinderGeometry(.12,.45,.45,4,1),hm);hood.rotation.y=Math.PI/4;hood.scale.set(1.25,1,.75);hood.position.set(opts.cook,UB+.28,.3);hood.castShadow=true;grp.add(hood);box(.3,.9,.25,hm,opts.cook,UB+.95,.14,grp);if(sp.tech.includes('air')){const dl=new T.PointLight(0x3ddc84,.3,.4);dl.position.set(opts.cook+.3,UB+.1,.55);grp.add(dl)}}
   if(opts.hub&&sp.tech.includes('hub')){box(.42,.26,.02,mat({color:'#0b1524',roughness:.2}),opts.hub,H0+BH+CT+.2,.012,grp,false);box(.38,.22,.005,mat({color:'#16304f',emissive:'#1c3c66',emissiveIntensity:.9}),opts.hub,H0+BH+CT+.2,.025,grp,false);box(.2,.02,.004,mat({color:'#F5A33A',emissive:'#F5A33A',emissiveIntensity:.8}),opts.hub-.06,H0+BH+CT+.24,.03,grp,false)}
  }
  if(dir==='z'){grp.rotation.y=opts.flip?Math.PI/2:-Math.PI/2}else if(dir==='-x'){grp.rotation.y=Math.PI}
  grp.position.set(x0,0,z0);G.add(grp);return grp}
 // fridge at right end of back run
 const fW=.9,backLen=run-fW;
 const fm=sp.app==='pro'?doorM:steel;box(fW-.01,2.1,.7,fm,backLen+fW/2,1.05,.35);box(.006,1.1,.02,mat({color:'#333'}),backLen+fW/2,1.5,.705);
 if(sp.hw){box(.025,.5,.03,hwM||steel,backLen+fW/2-.06,1.25,.73);box(.025,.5,.03,hwM||steel,backLen+fW/2+.06,1.25,.73)}
 if(sp.tech.includes('pan')){const pc=box(.05,.05,.01,mat({color:'#111',emissive:'#3ddc84',emissiveIntensity:.8}),backLen+fW/2,1.95,.71,G,false)}
 // runs per layout
 const sinkOnBack=!(lay==='L'||lay==='U'||lay==='LI');
 run3(side>0?BD:0,0,backLen-(side>0?BD:0),'x',{cook:(backLen-(side>0?BD:0))*.55,sink:sinkOnBack?.6:null,hub:(backLen-(side>0?BD:0))*.85});
 if(side>0){if(side>0)box(BD,BH,BD,carcM,BD/2,H0+BH/2,BD/2);box(BD+.02,CT,BD+.02,topM,BD/2,H0+BH+CT/2,BD/2);
  run3(0,BD+side,side,'z',{sink:side*.5,noUpper:false,flip:true});}
 if(lay==='U'){run3(run,.75,side*.85,'z',{noUpper:true})}
 if(lay==='G'){const g=run3(backLen,2.5,backLen,'-x',{noUpper:true,sink:backLen*.5})}
 if(lay==='LI'){const iw=Math.min(2.4,run*.5),ix=run*.5,iz=2.2;const ig=new T.Group();
  box(iw,BH,.9,carcM,0,H0+BH/2,0,ig);const n=Math.round(iw/.6);for(let i=0;i<n;i++){const w=iw/n;box(w-.006,BH-.006,.02,doorM,-iw/2+w*i+w/2,H0+BH/2,-.46,ig);if(hwM)box(.28,.014,.025,hwM,-iw/2+w*i+w/2,H0+BH-.08,-.485,ig)}
  box(iw,H0,.8,mat({color:'#202022'}),0,H0/2,0,ig);box(iw+.3,CT,1.15,topM,0,H0+BH+CT/2,.1,ig);
  const stool=mat({color:'#2b2b2e',roughness:.4,metalness:.4}),seat=paint?mat({color:'#c9a56f',roughness:.6}):doorM;
  for(let i=0;i<3;i++){const sx=-iw/2+iw*(i+.5)/3;box(.04,.64,.04,stool,sx,.32,.75,ig);box(.36,.05,.36,seat,sx,.66,.75,ig)}
  for(let i=0;i<3;i++){const px=-iw/2+iw*(i+.5)/3;const cord=box(.008,.7,.008,mat({color:'#111'}),px,2.6,.1,ig,false);const sh=new T.Mesh(new T.SphereGeometry(.13,24,16,0,Math.PI*2,0,Math.PI/2),mat({color:sp.hw||'#222',metalness:.8,roughness:.3,side:T.DoubleSide}));sh.rotation.x=Math.PI;sh.position.set(px,2.2,.1);ig.add(sh);const bulb=new T.Mesh(new T.SphereGeometry(.05,16,12),mat({color:'#fff',emissive:'#ffd9a0',emissiveIntensity:night?3:1.2}));bulb.position.set(px,2.17,.1);ig.add(bulb);if(night){const pl=new T.PointLight(0xffcf8a,1.2,3,2);pl.position.set(px,2.1,.1);pl.castShadow=false;ig.add(pl)}}
  ig.position.set(ix,0,iz);G.add(ig)}
 if(sp.tech.includes('kid')){/* subtle lock indicator */box(.03,.03,.01,mat({color:'#3ddc84',emissive:'#3ddc84',emissiveIntensity:1}),side>0?BD+.3:.3,H0+BH-.05,BD+.025,G,false)}
 // ceiling light at night
 if(night){const cl=new T.PointLight(0xffe6c0,.5,8);cl.position.set(run/2,2.7,1.6);G.add(cl)}
 if(auto||!base)home();
}
window.HK3D={init,render:sp=>{if(!R)return;build(sp)},
 night:v=>{night=v;if(lastSpec)build(lastSpec)},
 view:v=>{auto=false;home();const T=O.target,r=base.r;if(v==='front'){C.position.set(T.x,1.55,T.z+r)}else if(v==='top'){C.position.set(T.x,7.2,T.z+1.6)}else{C.position.set(T.x+r*.75,2.2,T.z+r*.7)}O.update()},
 spin:v=>{auto=v;if(v)home()},
 shot:()=>{R.render(S,C);return R.domElement.toDataURL('image/jpeg',.92)}};
})();
