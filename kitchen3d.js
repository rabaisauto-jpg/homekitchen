/* HomeKitchen 3D v2 — live kitchen renderer (Three.js r128). window.HK3D: init(el), render(spec), open(bool), night(bool), view(name), shot() */
(function(){
const T=window.THREE;if(!T)return;
let MK={},PART=null,TOD='day',walk=false,yaw=0,pitch=-.05,keys={},onPick=null,hl=null,R,S,C,O,G,el,night=false,lastSpec=null,auto=true,texCache={},anim=[],openT=0,openTarget=0,base=null,t0=performance.now();
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
function rnd(seed){let s=seed%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647}
function noiseFn(seed){const P=new Uint8Array(512),r=rnd(seed);for(let i=0;i<256;i++)P[i]=P[i+256]=Math.floor(r()*256);const f=t=>t*t*(3-2*t);return(X,Y)=>{const xi=Math.floor(X)&255,yi=Math.floor(Y)&255,xf=X-Math.floor(X),yf=Y-Math.floor(Y);const v=(i,j)=>P[P[xi+i]+yi+j]/255,u=f(xf),w=f(yf);return(v(0,0)*(1-u)+v(1,0)*u)*(1-w)+(v(0,1)*(1-u)+v(1,1)*u)*w}}
function canvasTex(key,w,h,draw,rep){if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);return texCache[key]=t}
function woodTex(c1,c2,seed=3){return canvasTex('w'+c1+c2+seed,512,512,(x,W,H)=>{const a=hex(c1),b=hex(c2),n=noiseFn(seed),img=x.createImageData(W,H),d=img.data;for(let y=0;y<H;y++)for(let X=0;X<W;X++){const nx=X/W,ny=y/H;const tb=n(nx*5,ny*24)*.6+n(nx*14,ny*70)*.25;let ring=Math.abs(Math.sin((nx*22+tb*6+ny*.5)*Math.PI));ring=Math.pow(ring,.55);const fine=n(nx*70,ny*500)*.35;const k=Math.min(1,ring*.5+fine*.6+.04)*.8;const i=(y*W+X)*4;for(let c=0;c<3;c++)d[i+c]=a[c]*(1-k)+b[c]*k;d[i+3]=255}x.putImageData(img,0,0)})}
function stoneTex(base,vein,kind){return canvasTex('s'+base+vein+kind,1024,512,(x,W,H)=>{const a=hex(base),b=hex(vein),n=noiseFn(kind.length*31+5),img=x.createImageData(W,H),d=img.data;const r=rnd(9);for(let y=0;y<H;y++)for(let X=0;X<W;X++){const nx=X/W*4,ny=y/H*2;let k;if(kind==='granite'){k=(n(nx*60,ny*60)>.72?.9:0)+n(nx*20,ny*20)*.25}else if(kind==='concrete'||kind==='sinter'){k=n(nx*6,ny*6)*.35+n(nx*40,ny*40)*.15}else if(kind==='terrazzo'){k=n(nx*45,ny*45)>.78?.85:n(nx*3,ny*3)*.08}else{const t=n(nx*2,ny*2)*4+n(nx*7,ny*7)*1.2;k=Math.pow(1-Math.abs(Math.sin((nx*1.3+ny*.7+t)*Math.PI)),kind==='marble'?14:22)*.9+n(nx*30,ny*30)*.05}k=Math.min(1,k);const i=(y*W+X)*4;for(let c=0;c<3;c++)d[i+c]=a[c]*(1-k)+b[c]*k;d[i+3]=255}x.putImageData(img,0,0);if(kind==='terrazzo'){for(let i=0;i<900;i++){x.fillStyle=['#d9a77f','#7f9c8f','#c9c4bb','#e2b8a8'][i%4];x.beginPath();x.ellipse(r()*W,r()*H,2+r()*6,2+r()*4,r()*3,0,7);x.fill()}}})}
function tileTex(kind){return canvasTex('t'+kind,512,512,(x,W,H)=>{const r=rnd(kind.length*97);x.fillStyle='#d9d4ca';x.fillRect(0,0,W,H);if(kind==='sb'){const th=32,tw=128;for(let y=0;y<H;y+=th)for(let X=-tw;X<W;X+=tw){const o=(y/th)%2?tw/2:0;const v=240+r()*12|0;x.fillStyle=`rgb(${v},${v},${v-2})`;x.fillRect(X+o+2,y+2,tw-4,th-4);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X+o+4,y+4,tw-8,4)}}
 else if(kind==='zl'){const s=64;for(let y=0;y<H;y+=s)for(let X=0;X<W;X+=s){const v=232+r()*20|0;x.fillStyle=`rgb(${v},${v-2},${v-6})`;x.fillRect(X+2,y+2,s-4,s-4);const g=x.createRadialGradient(X+s*.3,y+s*.3,2,X+s/2,y+s/2,s*.7);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(0,0,0,.06)');x.fillStyle=g;x.fillRect(X+2,y+2,s-4,s-4)}}
 else{const L=96,w=24;x.save();x.translate(W/2,H/2);x.rotate(Math.PI/4);for(let i=-20;i<20;i++)for(let j=-20;j<20;j++){const v=226+r()*18|0;x.fillStyle=`rgb(${v},${v-3},${v-8})`;const X=i*w*2+j*w,Y=j*w;x.fillRect(X+1,Y+1,L-2,w-2);x.fillRect(X+w+1,Y+1,w-2,L-2)}x.restore()}},[3,1.2])}
function floorTex(c1='#cfae82',c2='#9c7748'){return canvasTex('floor'+c1,1024,1024,(x,W,H)=>{const n=noiseFn(11),r=rnd(5);const pw=W/8;for(let i=0;i<8;i++){const off=r()*H;const a=hex(c1),b=hex(c2);const img=x.createImageData(pw|0,H),d=img.data;const tone=.88+r()*.24;for(let y=0;y<H;y++)for(let X=0;X<(pw|0);X++){const nx=X/pw,ny=(y+off)/H;let k=Math.abs(Math.sin((nx*3+n(nx*2,ny*30)*2)*Math.PI));k=Math.pow(k,.8)*.35+n(nx*30,ny*400)*.35;const j=(y*(pw|0)+X)*4;for(let c=0;c<3;c++)d[j+c]=(a[c]*(1-k)+b[c]*k)*tone;d[j+3]=255}x.putImageData(img,i*pw,0);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(i*pw,0,2,H);x.fillRect(i*pw,r()*H,pw,2)}},[4,4])}

function tileFloor(){return canvasTex('tilefl',1024,1024,(x,W,H)=>{const r=rnd(3),n=noiseFn(4);for(let j=0;j<2;j++)for(let i=0;i<4;i++){const v=214+r()*14|0;x.fillStyle=`rgb(${v},${v-2},${v-6})`;x.fillRect(i*W/4+2,j*H/2+2,W/4-4,H/2-4)}const img=x.getImageData(0,0,W,H),d=img.data;for(let y=0;y<H;y+=1)for(let X=0;X<W;X+=1){const k=Math.pow(1-Math.abs(Math.sin((X/W*3+n(X/200,y/200)*2)*Math.PI)),18)*40;const q=(y*W+X)*4;d[q]-=k;d[q+1]-=k;d[q+2]-=k}x.putImageData(img,0,0)},[3,3])}
function shade(h,k){const c=hex(h);return 'rgb('+c.map(v=>Math.max(0,Math.min(255,v*k|0))).join(',')+')'}
function plank(x,X,Y,w,h,base,r,vert){x.fillStyle=shade(base,.86+r()*.28);x.fillRect(X,Y,w,h);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.strokeStyle=shade(base,.6);x.lineWidth=1;for(let i=0;i<7;i++){x.globalAlpha=.1+r()*.15;x.beginPath();if(vert){const xx=X+r()*w;x.moveTo(xx,Y);x.bezierCurveTo(xx+(r()-.5)*w*.4,Y+h*.3,xx+(r()-.5)*w*.4,Y+h*.7,xx,Y+h)}else{const yy=Y+r()*h;x.moveTo(X,yy);x.bezierCurveTo(X+w*.3,yy+(r()-.5)*h*.4,X+w*.7,yy+(r()-.5)*h*.4,X+w,yy)}x.stroke()}x.restore();x.globalAlpha=1;x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.5;x.strokeRect(X+.5,Y+.5,w-1,h-1)}
function noiseFill(x,W,H,base,amp,sc,seed){const n=noiseFn(seed),a=hex(base),img=x.createImageData(W,H),d=img.data;for(let y=0;y<H;y++)for(let X=0;X<W;X++){const k=1+(n(X/sc,y/sc)*.7+n(X/sc*4,y/sc*4)*.3-.5)*amp;const j=(y*W+X)*4;d[j]=a[0]*k;d[j+1]=a[1]*k;d[j+2]=a[2]*k;d[j+3]=255}x.putImageData(img,0,0)}
function grid(x,W,H,cols,rows,base,grout,r,v,off){x.fillStyle=grout;x.fillRect(0,0,W,H);const tw=W/cols,th=H/rows;for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){const o=off&&j%2?tw/2:0;x.fillStyle=typeof base==='function'?base(i,j):shade(base,1+(r()-.5)*v);x.fillRect(i*tw+o+2,j*th+2,tw-4,th-4)}}
// returns {t:texture, m:[metres x, metres y], rough, metal, rot}
function surf(kind,col){const K='sf'+kind+(col||'');const mk=(w,h,fn)=>canvasTex(K,w,h,fn);
 switch(kind){
 case 'grey':return{t:floorTex('#b3ada4','#7e786f'),m:[2.6,2.6],rough:.5};
 case 'hick':return{t:floorTex('#c4955f','#7a5330'),m:[3.4,3.4],rough:.5};
 case 'lvp':return{t:floorTex('#cdb79b','#a48c6e'),m:[2.6,2.6],rough:.4};
 case 'hb':return{t:mk(512,512,(x,W)=>{const r=rnd(7),w=16,L=64;x.fillStyle='#3a2a1c';x.fillRect(0,0,W,W);for(let b=-9;b<=9;b++)for(let s0=-34;s0<=34;s0++){const ox=s0*w+b*L,oy=s0*w-b*L;{const dx=0,dy=0,hx=ox,hy=oy;if(hx<W&&hx+L>0&&hy<W&&hy+w>0)plank(x,hx,hy,L,w,'#c79c69',r,false);const vx=ox+L+dx,vy=oy+w-L+dy;if(vx<W&&vx+w>0&&vy<W&&vy+L>0)plank(x,vx,vy,w,L,'#c79c69',r,true)}}}),m:[1.3,1.3],rough:.45,rot:Math.PI/4};
 case 'chev':return{t:mk(512,512,(x,W)=>{const r=rnd(8),cw=64,ph=24;for(let c=0;c<W/cw;c++)for(let y=-ph*3;y<W+ph*3;y+=ph){const dir=c%2?1:-1;x.save();x.beginPath();const X=c*cw;x.moveTo(X,y);x.lineTo(X+cw,y+dir*cw*.6);x.lineTo(X+cw,y+dir*cw*.6+ph);x.lineTo(X,y+ph);x.closePath();x.clip();plank(x,X,y-cw,cw,ph+cw*2,'#bb8f5e',r,false);x.restore();x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(X,y);x.lineTo(X+cw,y+dir*cw*.6);x.stroke()}}),m:[1.4,1.4],rough:.45};
 case 'marble':return{t:mk(1024,1024,(x,W)=>{const st=stoneTex('#f2efe9','#a59e92','marble').image;x.drawImage(st,0,0,W,W);x.fillStyle='rgba(120,115,105,.55)';for(let i=0;i<=2;i++)x.fillRect(i*W/2-1,0,2,W);for(let j=0;j<=4;j++)x.fillRect(0,j*W/4-1,W,2)}),m:[1.2,1.2],rough:.15};
 case 'hex':return{t:mk(512,444,(x,W,H)=>{const r=rnd(4),R=W/8/Math.sqrt(3);x.fillStyle='#9d978c';x.fillRect(0,0,W,H);const dw=W/8,dh=H/4;for(let j=-1;j<=5;j++)for(let i=-1;i<=9;i++){const cx=i*dw+(j%2?dw/2:0),cy=j*dh;x.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;x.lineTo(cx+Math.cos(a)*(R*1.13-1.5),cy+Math.sin(a)*(R*1.13-1.5))}x.closePath();x.fillStyle=shade('#ebe7e0',.95+r()*.08);x.fill()}}),m:[.9,.78],rough:.3};
 case 'check':return{t:mk(512,512,(x,W)=>{const r=rnd(2);grid(x,W,W,4,4,(i,j)=>(i+j)%2?shade('#1a1a1c',1+r()*.15):shade('#efede8',.97+r()*.04),'#8d8a85',r,0)}),m:[1.2,1.2],rough:.25};
 case 'slate':return{t:mk(512,512,(x,W)=>{noiseFill(x,W,W,'#4c5157',.5,40,6);const r=rnd(6);x.fillStyle='rgba(20,20,22,.8)';for(let i=0;i<=4;i++){x.fillRect(i*W/4-1,0,3,W);x.fillRect(0,i*W/4-1,W,3)}for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.fillStyle=`rgba(${r()>.5?'110,90,70':'40,50,60'},${.15+r()*.2})`;x.fillRect(i*W/4+2,j*W/4+2,W/4-4,W/4-4)}}),m:[1.6,1.6],rough:.6};
 case 'terr':return{t:stoneTex('#e9e4db','#7d8a8f','terrazzo'),m:[1.6,1.6],rough:.25};
 case 'micro':return{t:mk(512,512,(x,W)=>noiseFill(x,W,W,col||'#cfc8bd',.18,60,9)),m:[2.5,2.5],rough:.6};
 // walls
 case 'shiplap':return{t:mk(512,512,(x,W)=>{const r=rnd(3);for(let i=0;i<8;i++){x.fillStyle=shade('#f4f2ec',.98+r()*.03);x.fillRect(0,i*64,W,64);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,i*64,W,4);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(0,i*64+4,W,2)}}),m:[1.2,1.2],rough:.8};
 case 'slats':return{t:mk(512,512,(x,W)=>{const r=rnd(5);x.fillStyle='#1e1a17';x.fillRect(0,0,W,W);for(let i=0;i<16;i++){plank(x,i*32+4,0,24,W,'#c29a6b',r,true);const g=x.createLinearGradient(i*32+4,0,i*32+28,0);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g;x.fillRect(i*32+4,0,24,W)}}),m:[.96,.96],rough:.55};
 case 'brick':case 'wbrick':{const wb=kind==='wbrick';return{t:mk(512,512,(x,W)=>{const r=rnd(wb?12:11);x.fillStyle=wb?'#d8d2c8':'#b9b2a6';x.fillRect(0,0,W,W);for(let j=0;j<16;j++)for(let i=-1;i<=4;i++){const o=j%2?64:0;x.fillStyle=wb?shade('#ece6dd',.92+r()*.1):shade(['#9c4a32','#8a3f2b','#a85a3c','#7d3a27'][r()*4|0],.9+r()*.2);x.fillRect(i*128+o+3,j*32+3,122,26);if(wb&&r()>.6){x.fillStyle='rgba(160,80,55,.25)';x.fillRect(i*128+o+3+r()*80,j*32+5,30,20)}}const img=x.getImageData(0,0,W,W),n=noiseFn(3);for(let k=0;k<img.data.length;k+=4){const p=k/4,X=p%W,Y=p/W|0;const v=(n(X/6,Y/6)-.5)*28;img.data[k]+=v;img.data[k+1]+=v;img.data[k+2]+=v}x.putImageData(img,0,0)}),m:[.86,1.2],rough:.9}}
 case 'stone':return{t:mk(512,512,(x,W)=>{const r=rnd(14);x.fillStyle='#3e3a35';x.fillRect(0,0,W,W);let y=0;while(y<W){const h=18+r()*22|0;let X=-r()*80;while(X<W){const w=60+r()*140|0;x.fillStyle=shade(['#8d877e','#a39c92','#6f6a63','#b3aa9c'][r()*4|0],.9+r()*.2);x.fillRect(X+2,y+2,w-3,h-3);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(X+2,y+2,w-3,3);X+=w}y+=h}}),m:[1.1,1.1],rough:.85};
 case 'coffer':return{t:canvasTex('sfcoffer'+(col||''),512,512,(x,W)=>{x.fillStyle=col||'#f3f0ea';x.fillRect(0,0,W,W);const c=W/2,b=22;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const X=i*c,Y=j*c;x.fillStyle='rgba(0,0,0,.16)';x.fillRect(X+b,Y+b,c-2*b,6);x.fillRect(X+b,Y+b,6,c-2*b);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X+b,Y+c-b-4,c-2*b,4);x.fillRect(X+c-b-4,Y+b,4,c-2*b);x.fillStyle='rgba(0,0,0,.05)';x.fillRect(X+b+6,Y+b+6,c-2*b-10,c-2*b-10)}}),m:[2.4,2.4],rough:.9};
 case 'mslab':return{t:stoneTex('#f3f0ea','#9a9286','marble'),m:[3,1.5],rough:.12};
 case 'slab':return{t:stoneTex('#2a2a2c','#6b6862','marble'),m:[3,1.5],rough:.15};
 case 'zellige':return{t:tileTex('zl'),m:[.6,.6],rough:.12};
 case 'plaster':return{t:mk(512,512,(x,W)=>noiseFill(x,W,W,col||'#d9cbb8',.22,80,21)),m:[3,3],rough:.35};
 case 'paper':return{t:mk(512,512,(x,W)=>{x.fillStyle=col||'#d8cdb7';x.fillRect(0,0,W,W);x.strokeStyle='rgba(170,130,60,.55)';x.lineWidth=3;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const cx=i*128+(j%2?64:0),cy=j*128;for(const dx of[0,-W,W]){x.beginPath();x.moveTo(cx+dx+24,cy+118);x.lineTo(cx+dx+24,cy+60);x.arc(cx+dx+64,cy+60,40,Math.PI,0);x.lineTo(cx+dx+104,cy+118);x.stroke()}}}),m:[1.2,1.2],rough:.8};
 case 'geo':return{t:mk(512,512,(x,W)=>{const s=64;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const X=i*s,Y=j*s,f=(i+j)%2;const tri=(a,b,c,v)=>{x.fillStyle=`rgb(${v},${v},${v-3})`;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(...c);x.fill()};const C=[X+s/2,Y+s/2];tri([X,Y],[X+s,Y],C,f?246:225);tri([X+s,Y],[X+s,Y+s],C,f?214:238);tri([X+s,Y+s],[X,Y+s],C,f?232:205);tri([X,Y+s],[X,Y],C,f?204:244)}}),m:[1.2,1.2],rough:.7};
 case 'moss':return{t:mk(512,512,(x,W)=>{noiseFill(x,W,W,'#56743a',.9,14,31);const r=rnd(9);for(let i=0;i<500;i++){x.fillStyle=`rgba(${r()>.5?'120,150,70':'40,60,30'},.5)`;x.beginPath();x.arc(r()*W,r()*W,2+r()*6,0,7);x.fill()}}),m:[1.2,1.2],rough:.95};
 }return null}
function surfMat(kind,col,w,h){const s=surf(kind,col);if(!s)return null;const t=s.t.clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/s.m[0],h/s.m[1]);if(s.rot){t.center.set(.5,.5);t.rotation=s.rot}return mat({map:t,roughness:s.rough,envMapIntensity:s.rough<.3?.9:.5})}

function kel(k){const t=k/100;let r,g,b;if(t<=66){r=255;g=99.47*Math.log(t)-161.12;b=t<=19?0:138.52*Math.log(t-10)-305.04}else{r=329.7*Math.pow(t-60,-.1332);g=288.12*Math.pow(t-60,-.0755);b=255}const c=v=>Math.max(0,Math.min(255,Math.round(v)));return '#'+[r,g,b].map(v=>c(v).toString(16).padStart(2,'0')).join('')}
function mat(o){o=Object.assign({},o);['color','emissive'].forEach(k=>{if(o[k]!=null&&!(o[k] instanceof T.Color))o[k]=new T.Color(o[k]).convertSRGBToLinear()});return new T.MeshStandardMaterial(o)}
const geoCache={};function bgeo(w,h,d){const k=w.toFixed(3)+'_'+h.toFixed(3)+'_'+d.toFixed(3);return geoCache[k]||(geoCache[k]=new T.BoxGeometry(w,h,d))}
function box(w,h,d,m,x,y,z,parent,cast=true){const me=new T.Mesh(bgeo(w,h,d),m);me.position.set(x,y,z);me.castShadow=cast;me.receiveShadow=true;me.userData.part=PART;(parent||G).add(me);return me}
function P(p,fn){const o=PART;PART=p;const r=fn();PART=o;return r}

function envMap(){const es=new T.Scene();const bg=new T.Mesh(new T.BoxGeometry(20,10,20),new T.MeshBasicMaterial({color:0x8d8478,side:T.BackSide}));es.add(bg);
 const L=(x,y,z,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,1,0);es.add(m)};
 L(0,4.9,0,8,4,0xffffff);L(9,3,0,4,3,0xfff2dc);L(-9,3,-2,3,2.5,0xdbe8ff);L(0,3,9,6,2,0xffffff);const pm=new T.PMREMGenerator(R);const t=pm.fromScene(es,.04).texture;pm.dispose();return t}

function init(container){el=container;R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(2,devicePixelRatio));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;el.appendChild(R.domElement);
 S=new T.Scene();try{S.environment=envMap()}catch(e){}C=new T.PerspectiveCamera(40,1,.05,60);C.position.set(3.4,2.1,5.2);
 O=new T.OrbitControls(C,R.domElement);O.enableDamping=true;O.maxPolarAngle=Math.PI/2.1;O.minPolarAngle=.3;O.minDistance=.7;O.maxDistance=8.5;O.minAzimuthAngle=-1.2;O.maxAzimuthAngle=1.2;O.enablePan=false;
 O.addEventListener('start',()=>{auto=false});
 const ro=new ResizeObserver(size);ro.observe(el);size();loop()}
function size(){if(!el)return;const w=el.clientWidth,h=el.clientHeight||w*.62;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()}
function home(){const s=lastSpec,run=Math.max(2.4,(s?s.len:16)*.3048),isl=s&&s.lay==='LI';O.target.set(run/2,.95,isl?1.5:1.1);base={r:Math.max(4.4,run*1.02+2.3),h:1.95}}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function loop(){requestAnimationFrame(loop);
 if(openT!==openTarget){openT+=Math.sign(openTarget-openT)*.025;if(Math.abs(openT-openTarget)<.03)openT=openTarget;const e=ease(openT);anim.forEach(a=>a(e))}
 if(walk){const sp2=.04,f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),st=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);if(f||st)move(f*sp2,st*sp2);C.rotation.set(pitch,yaw,0,'YXZ');R.render(S,C);return}
 if(auto&&base){const a=.42*Math.sin((performance.now()-t0)/5200);C.position.set(O.target.x+Math.sin(a)*base.r,base.h,O.target.z+Math.cos(a)*base.r)}
 O.update();R.render(S,C)}

function build(sp){lastSpec=sp;const SC=sp.scene||'auto';const TODx=(SC==='dinner'||SC==='party'||SC==='night')?'night':TOD;const K=kel(sp.kelvin||3000);if(G){S.remove(G)}anim=[];MK={};G=new T.Group();S.add(G);
 night=TODx==='night'||TODx==='evening';const LTb={morning:'#efe2cf',day:'#e9e3d8',evening:'#3a2c33',night:'#0b1220'};S.background=new T.Color(LTb[TODx]||'#e9e3d8').convertSRGBToLinear();R.toneMappingExposure=night?1.12:1.0;
 const has=k=>sp.tech.includes(k),ng=k=>(sp.ng||[]).includes(k),isl=k=>(sp.isl||[]).includes(k);
 const run=Math.max(2.4,sp.len*.3048),lay=sp.lay;const side=lay==='I'||lay==='G'?0:Math.min(3,run*.55);const roomW=run+1.8,roomD=4.4;
 const LT={morning:{h:[0xfff0dc,0x8a7a66,.5],s:[0xffd9a8,1.6],p:[run+4,2.6,3]},day:{h:[0xfff6ea,0x8a7a66,.55],s:[0xfff1dd,1.5],p:[run+2.5,5.5,5]},evening:{h:[0x5a4a6a,0x1a1410,.28],s:[0xff9a5a,.75],p:[run+4,1.6,2]},night:{h:[0x223355,0x0a0a10,.18],s:[0x6677aa,.12],p:[run+2.5,5.5,5]}}[TODx]||{h:[0xfff6ea,0x8a7a66,.55],s:[0xfff1dd,1.5],p:[run+2.5,5.5,5]};
 G.add(new T.HemisphereLight(LT.h[0],LT.h[1],LT.h[2]));
 const sun=new T.DirectionalLight(LT.s[0],LT.s[1]);sun.position.set(...LT.p);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-6;sc.right=6;sc.top=6;sc.bottom=-6;sun.shadow.bias=-.0004;sun.shadow.radius=4;G.add(sun);
 const FL={oak:()=>mat({map:floorTex(),roughness:.5}),walnut:()=>mat({map:floorTex('#7a5236','#3f2716'),roughness:.45}),tile:()=>mat({map:tileFloor(),roughness:.2,envMapIntensity:.8}),concrete:()=>mat({map:stoneTex('#a9a7a2','#8c8a85','concrete'),roughness:.55})};const fl=new T.Mesh(new T.PlaneGeometry(roomW+4,roomD+4),(FL[sp.floor]?FL[sp.floor]():(surfMat(sp.floor,null,roomW+4,roomD+4)||FL.oak())));fl.userData.part='floor';fl.rotation.x=-Math.PI/2;fl.position.set(run/2,0,roomD/2-.5);fl.receiveShadow=true;G.add(fl);
 const wallM=mat({color:sp.wall||'#f2ede5',roughness:.95});const wf=sp.wf||'paint';const wbM=wf==='paint'?wallM:(surfMat(wf,sp.wall,roomW+4,3)||wallM);const wb=new T.Mesh(new T.PlaneGeometry(roomW+4,3),wbM);wb.position.set(run/2,1.5,-.001);wb.receiveShadow=true;wb.userData.part='wall';G.add(wb);{const m=new T.Object3D();m.position.set(run/2,1.55,0);G.add(m);MK.wall=m;const f=new T.Object3D();f.position.set(run/2,0,1.7);G.add(f);MK.floor=f}
 const wf2=sp.wf2||'paint';const wlM=wf2==='paint'?mat({color:sp.wall2||sp.wall||'#f2ede5',roughness:.95}):(surfMat(wf2,sp.wall2,roomD+4,3)||wallM);const wl=new T.Mesh(new T.PlaneGeometry(roomD+4,3),wlM);wl.rotation.y=Math.PI/2;wl.position.set(-.001,1.5,roomD/2-.5);wl.receiveShadow=true;wl.userData.part='wall2';G.add(wl);
 {const cf=sp.cf||'keep',cc=sp.ceil||'#f7f4ef';const ceM=cf==='keep'?mat({color:'#f7f4ef',roughness:.95}):cf==='paint'?mat({color:cc,roughness:.95}):cf==='stretch'?mat({color:cc,roughness:.06,metalness:.1,envMapIntensity:1.3}):cf==='beams'?mat({color:cc,roughness:.95}):cf==='wood'?(surfMat('hick',null,roomW+4,roomD+4)||mat({color:cc})):(surfMat(cf==='coffer'?'coffer':cf,cc,roomW+4,roomD+4)||mat({color:cc}));const ce=new T.Mesh(new T.PlaneGeometry(roomW+4,roomD+4),ceM);ce.userData.part='ceiling';if(cf==='beams'){const bm=mat({map:woodTex('#7a5236','#3f2716',4),roughness:.6});for(let bx=.2;bx<run+1.6;bx+=.9){const b=new T.Mesh(new T.BoxGeometry(.16,.2,roomD+4),bm);b.position.set(bx,2.84,roomD/2-.5);b.userData.part='ceiling';b.castShadow=true;G.add(b)}}ce.rotation.x=Math.PI/2;ce.position.set(run/2,2.95,roomD/2-.5);G.add(ce);
 if((sp.lt||[]).includes('pots')){const potOn=SC==='cook'||SC==='dinner'||(SC==='auto'&&night);const n=Math.max(3,Math.round(run/1.1));let sl=0;const pts=[];for(let i=0;i<n;i++)pts.push([run*(i+.5)/n,1.15]);if(lay==='LI')for(let i=0;i<3;i++)pts.push([run*.5-0.9+i*.9,2.35]);pts.forEach(([x,z])=>{const d=new T.Mesh(new T.CircleGeometry(.055,24),mat({color:'#fff',emissive:K,emissiveIntensity:potOn?2.2:.2}));d.rotation.x=Math.PI/2;d.position.set(x,2.945,z);G.add(d);const rim=new T.Mesh(new T.RingGeometry(.055,.075,24),mat({color:'#dedad3',metalness:.4,roughness:.4,side:T.DoubleSide}));rim.rotation.x=Math.PI/2;rim.position.set(x,2.944,z);G.add(rim);if(potOn&&sl<5){sl++;const spt=new T.SpotLight(K,SC==='dinner'?.5:1.1,5,.7,.6,1.5);spt.position.set(x,2.9,z);spt.target.position.set(x,0,z);G.add(spt);G.add(spt.target)}})}
 if((sp.lt||[]).includes('cove')){box(run,.02,.04,mat({color:'#fff',emissive:ledCol,emissiveIntensity:night?2.4:.9}),run/2,2.9,.05,G,false);if(night){const cl2=new T.PointLight(LC,.6,4);cl2.position.set(run/2,2.7,.6);G.add(cl2)}}}
 if(lay==='U'){const wr=wl.clone();wr.rotation.y=-Math.PI/2;wr.position.x=run+.001;G.add(wr)}
 const paint=sp.paint;const doorM=paint?mat({color:sp.color,roughness:sp.gloss?.08:sp.matte?.9:.42,metalness:0,envMapIntensity:sp.gloss?1.2:.5}):mat({map:woodTex(sp.wc,sp.wg),roughness:.5,envMapIntensity:.5});
 const paintM=c=>mat({color:c,roughness:sp.gloss?.08:sp.matte?.9:.42,envMapIntensity:.5});const doorLo=sp.lo?paintM(sp.lo):doorM,doorUp=sp.up?paintM(sp.up):doorM,doorIsl=sp.il?paintM(sp.il):doorLo;
 const carcM=mat({color:'#efe6d6',roughness:.8}),innerM=mat({color:'#e6dccb',roughness:.85}),shelfM=paint?mat({color:'#f1e9dc',roughness:.7}):doorM;
 const tk=sp.topKind;const topM=tk==='wood'?mat({map:woodTex(sp.tc,sp.tv,9),roughness:.45}):mat({map:stoneTex(sp.tc,sp.tv,tk),roughness:tk==='marble'||tk==='quartz'?.12:tk==='granite'?.2:.5,envMapIntensity:1});
 const hwM=sp.hw?mat({color:sp.hw,metalness:1,roughness:.3}):null;const steel=mat({color:'#cfd3d7',metalness:1,roughness:.25});const black=mat({color:'#111214',roughness:.3,metalness:.3});
 const bsM=sp.bs==='sl'?topM:mat({map:tileTex(sp.bs),roughness:sp.bs==='sb'?.12:.35});
 const glassM=new T.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.18,roughness:.05,metalness:.1,envMapIntensity:1.5});
 const ledCol=SC==='party'?(sp.rgb||'#7a5cff'):(sp.rgbOn&&night?(sp.rgb||'#7a5cff'):K);const ledI={cook:2.2,dinner:.8,party:2.8,night:1.1,auto:night?3:1.4}[SC]||1.4;const pendI={cook:1.8,dinner:2.6,party:.5,night:0,auto:night?3:1.3}[SC];const LC=new T.Color(ledCol).getHex(),KC=new T.Color(K).getHex();
 const ledM=mat({color:'#ffffff',emissive:ledCol,emissiveIntensity:ledI});
 const oakM=mat({map:woodTex('#c9a56f','#8c6a3c',5),roughness:.5});
 const H0=.1,BH=.77,CT=.04,BD=.6,UB=1.45,UH=.75,UD=.35,style=sp.door||'shaker';

 function front(g,w,h,ox,oy,oz,opt={}){const st=opt.style||style;const DM=PART==='upper'?doorUp:PART==='island'?doorIsl:doorLo;
  if(st==='glass'){const f=.05;box(w,f,.02,DM,ox,oy+h/2-f/2,oz,g);box(w,f,.02,DM,ox,oy-h/2+f/2,oz,g);box(f,h,.02,DM,ox-w/2+f/2,oy,oz,g);box(f,h,.02,DM,ox+w/2-f/2,oy,oz,g);box(w-2*f,h-2*f,.006,glassM,ox,oy,oz,g,false)}
  else if(st==='fluted'){box(w,h,.012,DM,ox,oy,oz-.004,g);const n=Math.max(6,Math.round(w/.028));const fw=w/n;for(let i=0;i<n;i++){const m=new T.Mesh(new T.CylinderGeometry(fw/2,fw/2,h-.01,10,1,false,0,Math.PI),DM);m.rotation.y=-Math.PI/2;m.position.set(ox-w/2+fw*(i+.5),oy,oz+.002);m.castShadow=true;m.userData.part=PART;g.add(m)}}
  else if(st==='shaker'&&h>.12){const f=Math.min(.07,w*.14);box(w-2*f,h-2*f,.012,DM,ox,oy,oz-.004,g);box(w,f,.02,DM,ox,oy+h/2-f/2,oz,g);box(w,f,.02,DM,ox,oy-h/2+f/2,oz,g);box(f,h-2*f,.02,DM,ox-w/2+f/2,oy,oz,g);box(f,h-2*f,.02,DM,ox+w/2-f/2,oy,oz,g)}
  else box(w,h,.02,DM,ox,oy,oz,g);
  if(hwM&&opt.handle){const [hx,hy,vert]=opt.handle;P('hardware',()=>box(vert?.014:.24,vert?.2:.014,.025,hwM,hx,hy,oz+.022,g))}}
 function cabinet(grp,c,w,y0,h,d,kind,i){if(PART!=='island')PART=kind==='upper'?'upper':'lower';box(w-.004,h,d-.02,carcM,c,y0+h/2,d/2-.01,grp);
  box(w-.05,h-.05,.005,innerM,c,y0+h/2,d-.022,grp,false);
  if(kind==='base'){box(w-.05,.018,d-.06,shelfM,c,y0+h*.5,d/2,grp)}
  if(kind==='upper'){box(w-.05,.018,d-.05,shelfM,c,y0+h*.36,d/2,grp);box(w-.05,.018,d-.05,shelfM,c,y0+h*.68,d/2,grp);
   const pm=mat({color:'#fafafa',roughness:.3});for(let p=0;p<3;p++){const pl=new T.Mesh(new T.CylinderGeometry(.11,.09,.015,24),pm);pl.position.set(c-w/4+p*.02,y0+h*.36+.02+p*.016,d/2);grp.add(pl)}
   const cups=mat({color:'#ffffff',roughness:.3});for(let p=0;p<3;p++){const cu=new T.Mesh(new T.CylinderGeometry(.035,.03,.09,16),cups);cu.position.set(c-w/3+p*.1,y0+h*.68+.055,d/2);grp.add(cu)}
   if(style==='glass'){box(w-.06,.006,.01,ledM,c,y0+h-.04,d-.06,grp,false);if(night){const pl=new T.PointLight(0xffd59a,.5,1.2);pl.position.set(c,y0+h*.6,d/2);grp.add(pl)}}}
  const fz=d+.01;const left=i%2===0;
  if(kind==='upper'&&ng('lift')){const p=new T.Group();p.position.set(c,y0+h,fz);grp.add(p);front(p,w-.006,h-.006,0,-h/2,0,{style:style,handle:hwM?[0,-h+.05,false]:null});anim.push(e=>{p.rotation.x=-1.35*e;p.position.y=y0+h+.04*e})}
  else{const p=new T.Group();p.position.set(c+(left?-w/2+.003:w/2-.003),y0+h/2,fz);grp.add(p);const st=kind==='upper'?style:(style==='glass'?'shaker':style);front(p,w-.006,h-.006,left?w/2-.003:-w/2+.003,0,0,{style:st,handle:hwM?[left?w-.06:-w+.06,kind==='upper'?-h/2+.13:h/2-.13,true]:null});const sg=left?-1:1;anim.push(e=>{p.rotation.y=sg*1.75*e})}}
 function drawers(grp,c,w,y0,h,d){if(PART!=='island')PART='lower';const n=3;const dh=h/n-.006;for(let k=0;k<n;k++){const g=new T.Group();g.position.set(c,y0+dh/2+k*(dh+.006)+.003,d+.01);grp.add(g);
   box(w-.08,dh-.06,.012,innerM,0,-.01,-d+.12,g,false);box(.012,dh-.06,d-.12,innerM,-w/2+.045,-.01,-d/2+.06,g,false);box(.012,dh-.06,d-.12,innerM,w/2-.045,-.01,-d/2+.06,g,false);box(w-.08,.01,d-.12,innerM,0,-dh/2+.03,-d/2+.06,g,false);
   if(k===2){for(let q=0;q<4;q++)box(.012,.05,d-.16,oakM,-w/2+.1+q*(w-.2)/3,-dh/2+.06,-d/2+.06,g,false)}
   front(g,w-.006,dh,0,0,0,{style:style==='glass'?'shaker':style,handle:hwM?[0,dh/2-.05,false]:null});const dist=.42-k*.04,dl=k*.08;anim.push(e=>{const ee=Math.max(0,Math.min(1,(e-dl*.6)/(1-dl*.6)));g.position.z=d+.01+dist*ee})}}

 const SKM={ss:['#c3c8cc',1,.25],ssd:['#c3c8cc',1,.25],work:['#c3c8cc',1,.22],comp:['#232427',0,.55],fire:['#f4f3ef',0,.1],copper:['#b8734a',1,.33],gun:['#4f5257',1,.28],quartz:[sp.tc||'#ece9e3',0,.3]};
 function basinTex(c,dbl){return canvasTex('basin'+c+dbl,256,256,(x,W)=>{const a=hex(c);const wells=dbl?[[6,6,140,244],[152,6,98,244]]:[[6,6,244,244]];x.fillStyle=`rgb(${a.join(',')})`;x.fillRect(0,0,W,W);wells.forEach(([X,Y,w,h])=>{const g=x.createLinearGradient(X,Y,X,Y+h);g.addColorStop(0,`rgba(0,0,0,.42)`);g.addColorStop(.18,'rgba(0,0,0,.12)');g.addColorStop(.85,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(255,255,255,.18)');x.fillStyle=g;x.fillRect(X,Y,w,h);const g2=x.createLinearGradient(X,0,X+w,0);g2.addColorStop(0,'rgba(0,0,0,.25)');g2.addColorStop(.12,'rgba(0,0,0,0)');g2.addColorStop(.88,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=g2;x.fillRect(X,Y,w,h);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=3;x.strokeRect(X,Y,w,h);const cx=X+w/2,cy=Y+h*.62;x.fillStyle='rgba(20,20,22,.85)';x.beginPath();x.arc(cx,cy,11,0,7);x.fill();x.strokeStyle='rgba(200,200,205,.9)';x.lineWidth=2.5;x.beginPath();x.arc(cx,cy,12,0,7);x.stroke()})})}
 function faucet(par,cx,ty,zb,style,fm){const cyl=(r1,r2,h,x,y,z)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,24),fm);m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
  const arc=(R,tube,x,y,z,ang)=>{const m=new T.Mesh(new T.TorusGeometry(R,tube,12,32,ang||Math.PI),fm);m.rotation.y=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
  if(style==='bridge'){[-.09,.09].forEach(dx=>{cyl(.016,.018,.12,cx+dx,ty+.06,zb);const h=box(.07,.012,.012,fm,cx+dx,ty+.135,zb,par)});cyl(.012,.012,.18,cx,ty+.11,zb).rotation.z=Math.PI/2;cyl(.014,.016,.12,cx,ty+.17,zb);arc(.09,.012,cx,ty+.23,zb+.09);cyl(.013,.011,.06,cx,ty+.2,zb+.18);return}
  const H=style==='pro'?.44:.34;cyl(.024,.028,.03,cx,ty+.015,zb);cyl(.016,.017,H,cx,ty+H/2,zb);
  if(style==='pro'){for(let i=0;i<11;i++){const r=new T.Mesh(new T.TorusGeometry(.03,.005,8,20),fm);r.rotation.x=Math.PI/2;r.position.set(cx,ty+.14+i*.022,zb);par.add(r)}box(.022,.022,.24,fm,cx,ty+H,zb+.12,par);cyl(.018,.014,.09,cx,ty+H-.05,zb+.24)}
  else{arc(.1,.014,cx,ty+H,zb+.1);cyl(.017,.014,.08,cx,ty+H-.04,zb+.2)}
  const lv=box(.012,.012,.08,fm,cx+.035,ty+H*.55,zb+.02,par);lv.rotation.x=-.5;
  if(style==='touch'||style==='voice'){const g=new T.Mesh(new T.TorusGeometry(.026,.004,8,24),mat({color:style==='voice'?'#4aa3ff':'#3ddc84',emissive:style==='voice'?'#4aa3ff':'#3ddc84',emissiveIntensity:1.8}));g.rotation.x=Math.PI/2;g.position.set(cx,ty+.035,zb);par.add(g)}
  if(style==='voice'){box(.03,.045,.006,mat({color:'#0b0f14',emissive:'#2a6cff',emissiveIntensity:.6}),cx,ty+H*.45,zb+.018,par)}}
 function sinkUnit(par,cx,ty,zb,sw,sd,kind,frontZ,fstyle,fm,extras){const k=SKM[kind]||SKM.ss;const dbl=kind==='ssd';const bm=mat({map:basinTex(k[0],dbl),metalness:k[1]*.9,roughness:k[2],envMapIntensity:1.1});
  P('sink',()=>{const b=new T.Mesh(new T.PlaneGeometry(sw,sd),bm);b.rotation.x=-Math.PI/2;b.position.set(cx,ty+.0015,zb+sd/2);b.userData.part='sink';par.add(b);
   if(kind==='work'||kind==='gun'){box(sw*.42,.03,sd*.95,mat({map:woodTex('#c9a56f','#8c6a3c',9),roughness:.5}),cx-sw*.2,ty+.017,zb+sd/2,par);for(let i=0;i<6;i++)box(.008,.008,sd*.95,mat({color:k[0],metalness:1,roughness:.3}),cx+sw*.08+i*.045,ty+.02,zb+sd/2,par,false)}
   if((kind==='fire'||kind==='copper')&&frontZ!=null){const am=mat({color:k[0],metalness:k[1]*.9,roughness:k[2]});box(sw,.24,.035,am,cx,ty-.12,frontZ+.012,par);box(sw,.006,.035,am,cx,ty+.003,frontZ+.012,par)}
   faucet(par,cx,ty,zb-.035,fstyle,fm);
   if(extras.includes('boil')){const bm2=mat({color:'#e6e8ea',metalness:1,roughness:.2});const c2=new T.Mesh(new T.CylinderGeometry(.012,.014,.26,20),bm2);c2.position.set(cx+sw/2+.08,ty+.13,zb-.035);par.add(c2);box(.016,.016,.09,bm2,cx+sw/2+.08,ty+.26,zb+.01,par)}
   if(extras.includes('soap')){const s1=new T.Mesh(new T.CylinderGeometry(.011,.013,.1,16),fm);s1.position.set(cx-sw/2-.06,ty+.05,zb-.03);par.add(s1)}
   if(extras.includes('ro')){const r1=new T.Mesh(new T.CylinderGeometry(.009,.011,.2,16),fm);r1.position.set(cx-sw/2-(extras.includes('soap')?.13:.07),ty+.1,zb-.03);par.add(r1)}})}
 function gridTex(){return canvasTex('fsgrid',256,256,(x,W)=>{x.fillStyle='#1a1b1e';x.fillRect(0,0,W,W);x.fillStyle='rgba(255,255,255,.10)';for(let j=8;j<W;j+=16)for(let i=8;i<W;i+=16){x.beginPath();x.arc(i,j,1.6,0,7);x.fill()}})}
 function cooktop(par,cx,ty,cz,kind,chef){const K=kind||'ind';const add=(m)=>{m.userData.part='cooktop';par.add(m);return m};
  const glass=(w,d,c)=>{const g=box(w,.008,d,mat({color:c||'#0c0c0e',roughness:.05,metalness:.3,envMapIntensity:1.4}),cx,ty+.004,cz,par,false);g.userData.part='cooktop';return g};
  const ring=(dx,dz,r1,r2,col,ei)=>{const r=new T.Mesh(new T.RingGeometry(r1,r2,48),mat({color:col,emissive:col,emissiveIntensity:ei,transparent:ei===0,opacity:ei===0?.5:1}));r.rotation.x=-Math.PI/2;r.position.set(cx+dx,ty+.0095,cz+dz);add(r)};
  const burners4=[[-.18,-.11],[.18,-.11],[-.18,.11],[.18,.11]];
  if(K==='glass'){glass(.76,.52);burners4.forEach(([dx,dz],i)=>ring(dx,dz,.06,.095,i<2&&chef?'#ff4a2a':'#5a2a22',i<2&&chef?1.2:.25))}
  else if(K==='ind'||K==='ind36'){const w=K==='ind36'?.9:.76;glass(w,.52);const pts=K==='ind36'?[[-.28,-.11],[0,-.11],[.28,-.11],[-.18,.12],[.18,.12]]:burners4;pts.forEach(([dx,dz],i)=>ring(dx,dz,.07,.078,'#d9d9d9',0));if(chef)[[pts[0],1.4],[pts[1],.6]].forEach(([[dx,dz],k])=>ring(dx,dz,.07,.1,'#ff4a2a',k));box(.22,.002,.03,mat({color:'#fff',emissive:'#ffffff',emissiveIntensity:.5}),cx,ty+.0092,cz+.23,par,false)}
  else if(K==='free'||K==='flex'){const w=K==='free'?.92:.76;box(w,.008,.53,mat({map:gridTex(),roughness:.06,metalness:.3,envMapIntensity:1.4}),cx,ty+.004,cz,par,false).userData.part='cooktop';box(.2,.002,.07,mat({color:'#0b1830',emissive:'#2a7bff',emissiveIntensity:.9}),cx,ty+.0092,cz+.2,par,false);if(chef){ring(-.2,-.05,.05,.13,'#ff6a2a',1.1);ring(.18,-.02,.04,.09,'#ff6a2a',.6)}}
  else if(K==='invis'){[[-.2,-.05],[.2,-.05],[0,.12]].forEach(([dx,dz])=>ring(dx,dz,.085,.09,'#9c958a',0));if(chef)ring(-.2,-.05,.06,.1,'#ff7a3a',.9);const dot=new T.Mesh(new T.CircleGeometry(.012,20),mat({color:'#4fc3ff',emissive:'#4fc3ff',emissiveIntensity:1.5}));dot.rotation.x=-Math.PI/2;dot.position.set(cx+.36,ty+.0095,cz+.2);add(dot)}
  else if(K==='bora'){glass(.83,.52);box(.11,.003,.5,mat({color:'#2c2e31',roughness:.4,metalness:.6}),cx,ty+.0095,cz,par,false);[[-.27,-.1],[.27,-.1],[-.27,.12],[.27,.12]].forEach(([dx,dz],i)=>ring(dx,dz,.07,.078,'#d9d9d9',0));if(chef)ring(-.27,-.1,.07,.1,'#ff4a2a',1.2);const kb=new T.Mesh(new T.CylinderGeometry(.025,.025,.012,24),mat({color:'#1a1b1d',metalness:.6,roughness:.3}));kb.position.set(cx,ty+.014,cz+.22);add(kb)}
  else if(K==='gas'||K==='dual48'){const w=K==='dual48'?1.22:.91;const st=mat({color:'#c9cdd1',metalness:1,roughness:.28});box(w,.012,.56,st,cx,ty+.006,cz,par).userData.part='cooktop';const gm=mat({color:'#151515',roughness:.6,metalness:.4});const cols=K==='dual48'?4:3;const bw=K==='dual48'?.78:w;for(let i=0;i<cols;i++)for(let j=0;j<2;j++){const bx=cx-w/2+bw/cols*(i+.5),bz=cz-.13+j*.26;const b=new T.Mesh(new T.CylinderGeometry(.045,.05,.02,24),gm);b.position.set(bx,ty+.022,bz);add(b);if(chef&&i===0&&j===1){const f=new T.Mesh(new T.TorusGeometry(.05,.008,8,24),mat({color:'#4aa3ff',emissive:'#3a8bff',emissiveIntensity:2}));f.rotation.x=Math.PI/2;f.position.set(bx,ty+.035,bz);add(f)}}
   for(let i=0;i<=cols*2;i++)box(.012,.02,.5,gm,cx-w/2+(bw/(cols*2))*i,ty+.035,cz,par,false);box(bw,.02,.012,gm,cx-w/2+bw/2,ty+.035,cz-.25,par,false);box(bw,.02,.012,gm,cx-w/2+bw/2,ty+.035,cz+.25,par,false);
   if(K==='dual48'){box(w-bw-.04,.006,.5,mat({color:'#2a2a2a',metalness:.8,roughness:.35}),cx+w/2-(w-bw)/2,ty+.016,cz,par,false)}
   return {w,front:true}}
  return {w:.8}}
 function rangeFront(par,cx,w,frontZ){const st=mat({color:'#c9cdd1',metalness:1,roughness:.28});const H=H0+BH;box(w,H-.02,.03,st,cx,H/2+.01,frontZ+.02,par).userData.part='cooktop';const dk=mat({color:'#141414',roughness:.2,metalness:.4});box(w*.44,.42,.006,dk,cx-w*.24,H*.42,frontZ+.04,par,false);box(w*.44,.42,.006,dk,cx+w*.24,H*.42,frontZ+.04,par,false);[-.24,.24].forEach(o=>box(w*.36,.02,.02,st,cx+o*w,H*.72,frontZ+.07,par));for(let i=0;i<8;i++){const k=new T.Mesh(new T.CylinderGeometry(.018,.018,.03,20),mat({color:'#e04a2a',metalness:.2,roughness:.4}));k.rotation.x=Math.PI/2;k.position.set(cx-w/2+.1+i*(w-.2)/7,H*.86,frontZ+.05);par.add(k)}}
 function hoodBuild(par,hx,kind,hc,airLed){const K=kind||'chimney';const P0=PART;PART='hood';const st=mat({color:'#cfd3d7',metalness:1,roughness:.25});
  const taper=(m,r1,r2,h,y,round)=>{const g=new T.Mesh(new T.CylinderGeometry(r1,r2,h,round?40:4,1),m);g.userData.part='hood';if(!round)g.rotation.y=Math.PI/4;g.scale.set(round?1.5:1.25,1,round?.9:.75);g.position.set(hx,y,.3);g.castShadow=true;par.add(g);return g};
  if(K==='chimney'){taper(st,.12,.45,.45,UB+.28);box(.3,.9,.25,st,hx,UB+.95,.14,par)}
  else if(K==='slim'){box(.78,.1,.48,st,hx,UB+.05,.25,par);box(.78,UH-.1,UD,mat({color:'#e9e6df',roughness:.6}),hx,UB+.1+(UH-.1)/2,UD/2,par);box(.6,.004,.02,mat({color:'#fff',emissive:'#fff',emissiveIntensity:1.2}),hx,UB-.002,.45,par,false)}
  else if(K==='glass'){box(.3,1.1,.25,st,hx,UB+.85,.14,par);const g=box(.9,.012,.5,mat({color:'#a8c8d8',transparent:true,opacity:.35,roughness:.05,metalness:.2}),hx,UB+.3,.3,par,false);g.rotation.x=-.12;box(.5,.08,.4,st,hx,UB+.34,.22,par)}
  else if(K==='custom'){const m=mat({color:hc||'#f2ede5',roughness:.55});taper(m,.2,.48,.6,UB+.3);box(.42,.85,.3,m,hx,UB+1.0,.16,par);box(1.0,.06,.56,m,hx,UB+.03,.3,par);box(.5,.05,.34,m,hx,UB+1.4,.18,par)}
  else if(K==='plaster'){const m=mat({color:hc||'#e8e1d4',roughness:.95});taper(m,.22,.5,.75,UB+.38,true);box(.44,.7,.3,m,hx,UB+1.1,.16,par)}
  else if(K==='brass'){const m=mat({color:'#b8935a',metalness:1,roughness:.3});taper(m,.16,.48,.55,UB+.3);box(.34,.85,.26,m,hx,UB+1.0,.15,par);const sm=mat({color:'#3a2f22',metalness:.8,roughness:.4});[UB+.1,UB+.5].forEach(y=>box(.96,.02,.02,sm,hx,y,.58-(y-UB)*.5,par,false))}
  else if(K==='ceil'){box(.9,.04,.55,mat({color:'#f2f2f0',roughness:.4}),hx,2.93,.45,par);box(.84,.004,.49,mat({color:'#fff',emissive:'#fff',emissiveIntensity:.6}),hx,2.906,.45,par,false)}
  else if(K==='down'){box(.76,.24,.03,mat({color:'#0c0c0e',roughness:.05,metalness:.3}),hx,H0+BH+CT+.12,.04,par);box(.7,.02,.004,mat({color:'#2a2c2f',metalness:.6}),hx,H0+BH+CT+.2,.058,par,false)}
  if(airLed&&K!=='down'&&K!=='ceil')box(.06,.01,.01,mat({color:'#3ddc84',emissive:'#3ddc84',emissiveIntensity:2}),hx+.3,UB+.06,.56,par,false);
  PART=P0}
 function run3(x0,z0,len,dir,opts={}){const n=Math.max(1,Math.round(len/.6)),w=len/n;const grp=new T.Group();const skipU=opts.skipU||[];
  for(let i=0;i<n;i++){const c=w*i+w/2;const isCook=opts.cook!=null&&Math.abs(c-opts.cook)<w*.6&&n>2;const si=opts.sink!=null?Math.min(n-1,Math.max(0,Math.floor(opts.sink/w))):-1;const isSink=i===si;
   if(isCook&&!MK.cook){const m=new T.Object3D();m.position.set(c,H0+BH+CT,BD/2);grp.add(m);MK.cook=m}if(isSink&&!MK.sink){const m=new T.Object3D();m.position.set(c,H0+BH+CT,BD/2);grp.add(m);MK.sink=m}
   if(isCook)drawers(grp,c,w,H0,BH,BD);else cabinet(grp,c,w,H0,BH,BD,'base',i);
   if(isSink){{const fc=sp.fcol||'#141416';const dk=new T.Color(fc).getHSL({}).l<.2;const fm=mat({color:fc,metalness:dk?.3:1,roughness:dk?.45:.22});const sk=sp.sink||'work';const sw=(sk==='work'||sk==='gun'||sk==='fire'||sk==='copper'||sk==='ssd')?.82:.72;sinkUnit(grp,c,H0+BH+CT,.08,sw,.44,sk,BD+.02,sp.fau||'pull',fm,sp.plx||[])}
    if(has('tap')){const r=new T.Mesh(new T.TorusGeometry(.022,.004,8,24),mat({color:'#3ddc84',emissive:'#3ddc84',emissiveIntensity:1.5}));r.position.set(c,H0+BH+CT+.3,.095);grp.add(r)}
    if(ng('step')){const sg=new T.Group();sg.position.set(c,H0/2,BD-.1);grp.add(sg);box(w-.04,H0-.01,.4,oakM,0,0,-.2,sg);anim.push(e=>{sg.position.z=BD-.1+.38*e})}}
   if(isCook){const ck=cooktop(grp,c,H0+BH+CT,BD/2,sp.stove,has('chef'));if(ck.front&&sp.stove==='dual48')rangeFront(grp,c,ck.w,BD)}
  }
  box(len,H0,BD-.08,mat({color:'#1d1d20',roughness:.7}),len/2,H0/2,(BD-.08)/2-.02,grp);
  if(!sp.hw)box(len,.028,.02,mat({color:'#151515',roughness:.6,metalness:.4}),len/2,H0+BH-.015,BD+.012,grp,false);
  if(has('glow')){box(len,.008,.01,ledM,len/2,.025,BD-.1,grp,false)}
  P('counter',()=>box(len+.02,CT,BD+.03,topM,len/2,H0+BH+CT/2,BD/2+.005,grp));
  if(!opts.noUpper){const bsH=UB-(H0+BH+CT);const bsm=new T.Mesh(new T.PlaneGeometry(len,bsH),bsM);bsm.position.set(len/2,H0+BH+CT+bsH/2,.003);bsm.receiveShadow=true;bsm.userData.part='backsplash';grp.add(bsm);
   for(let i=0;i<n;i++){const c=w*i+w/2;if(opts.cook!=null&&Math.abs(c-opts.cook)<w*.6&&n>2)continue;
    if(skipU.some(s=>Math.abs(c-s)<w*.6)){[0,1].forEach(k=>{box(w-.02,.04,.26,oakM,c,UB+.12+k*.36,.13,grp);const pm=mat({color:['#e9e4da','#6f8f72','#c8794f'][(i+k)%3],roughness:.4});const v=new T.Mesh(new T.CylinderGeometry(.05,.06,.16,18),pm);v.position.set(c-.12,UB+.22+k*.36,.13);v.castShadow=true;grp.add(v);box(.16,.2,.03,mat({color:'#2b3a55'}),c+.1,UB+.24+k*.36,.08,grp);if(has('glow'))box(w-.06,.004,.01,ledM,c,UB+.098+k*.36,.2,grp,false)});continue}
    cabinet(grp,c,w,UB,UH,UD,'upper',i)}
   if(has('glow')){box(len,.01,.02,ledM,len/2,UB-.008,UD-.06,grp,false);if(night){const pl=new T.PointLight(LC,ledI/2,2.4,2);pl.position.set(len/2,UB-.2,.5);grp.add(pl)}}
   if(opts.cook!=null&&n>2&&sp.stove!=='bora')hoodBuild(grp,opts.cook,sp.hood,sp.hoodc,has('air')||(sp.hx||[]).includes('sensor'));
   if(opts.cook!=null&&n>2&&has('potf')){const pf=steel;box(.03,.03,.12,pf,opts.cook,UB-.12,.06,grp);box(.3,.025,.025,pf,opts.cook+.15,UB-.12,.12,grp);box(.025,.08,.025,pf,opts.cook+.3,UB-.16,.12,grp)}
   if(opts.hub&&has('wch')){const r=new T.Mesh(new T.RingGeometry(.05,.065,32),mat({color:'#7ad1ff',emissive:'#4fc3ff',emissiveIntensity:1.6}));r.rotation.x=-Math.PI/2;r.position.set(opts.hub-.4,H0+BH+CT+.002,.4);grp.add(r)}
   if(opts.hub&&has('hub')){box(.42,.26,.02,black,opts.hub,H0+BH+CT+.2,.012,grp,false);box(.38,.22,.005,mat({color:'#16304f',emissive:'#1c3c66',emissiveIntensity:1}),opts.hub,H0+BH+CT+.2,.025,grp,false);box(.2,.02,.004,mat({color:'#F5A33A',emissive:'#F5A33A',emissiveIntensity:1}),opts.hub-.06,H0+BH+CT+.24,.03,grp,false)}
   if(opts.garage&&ng('garage')){const gx=opts.garage,gw=.62,gh=.46;box(gw,gh,.04,doorM,gx,H0+BH+CT+gh/2,.02,grp);box(.02,gh,.38,doorM,gx-gw/2+.01,H0+BH+CT+gh/2,.19,grp);box(.02,gh,.38,doorM,gx+gw/2-.01,H0+BH+CT+gh/2,.19,grp);box(gw,.02,.38,doorM,gx,H0+BH+CT+gh-.01,.19,grp);
    box(.2,.32,.26,black,gx-.12,H0+BH+CT+.16,.17,grp);box(.12,.2,.2,steel,gx+.15,H0+BH+CT+.1,.17,grp);box(gw-.06,.006,.01,ledM,gx,H0+BH+CT+gh-.03,.3,grp,false);
    const gd=new T.Group();gd.position.set(gx,H0+BH+CT,.39);grp.add(gd);front(gd,gw,gh-.01,0,gh/2,0,{style:style==='fluted'?'fluted':'slab'});anim.push(e=>{gd.position.y=H0+BH+CT+(gh-.03)*e;gd.position.z=.39-.02*e})}
   if(opts.herb&&ng('herb')){const hx=opts.herb;box(.9,.012,.012,steel,hx,H0+BH+CT+.36,.06,grp);for(let k=0;k<5;k++){const pot=new T.Mesh(new T.CylinderGeometry(.05,.04,.08,16),mat({color:'#e8e2d6'}));pot.position.set(hx-.36+k*.18,H0+BH+CT+.3,.07);grp.add(pot);const leaf=new T.Mesh(new T.SphereGeometry(.07,12,10),mat({color:['#4f7d3a','#6a9a48','#3f6b31'][k%3],roughness:.8}));leaf.scale.set(1,.85,1);leaf.position.set(hx-.36+k*.18,H0+BH+CT+.39,.07);grp.add(leaf)}box(.9,.008,.01,mat({color:'#f0d8ff',emissive:'#d79bff',emissiveIntensity:night?2.5:1.2}),hx,UB-.01,.2,grp,false);if(night){const pl=new T.PointLight(0xd8a0ff,.6,1.2);pl.position.set(hx,UB-.1,.3);grp.add(pl)}}
  }
  if(dir==='z'){grp.rotation.y=opts.flip?Math.PI/2:-Math.PI/2}else if(dir==='-x'){grp.rotation.y=Math.PI}
  grp.position.set(x0,0,z0);G.add(grp);return grp}

 const fW=.9,pW=ng('pantry')?.62:0,backLen=run-fW-pW;
 const fm=sp.app==='pro'?doorM:steel;PART='fridge';box(fW-.01,2.15,.68,fm,run-fW/2,1.075,.34);box(.006,1.15,.02,black,run-fW/2,1.5,.685);
 [-.06,.06].forEach(dx=>box(.025,.5,.03,hwM||steel,run-fW/2+dx,1.25,.71));
 PART=null;if(has('pan'))box(.05,.05,.01,mat({color:'#111',emissive:'#3ddc84',emissiveIntensity:1}),run-fW/2,1.95,.692,G,false);
 if(pW){const px=backLen+pW/2;box(pW-.006,2.15,.6,carcM,px,1.075,.3);box(pW-.06,2.05,.005,innerM,px,1.08,.587,G,false);
  const jarM=new T.MeshStandardMaterial({color:0xeef6ff,transparent:true,opacity:.35,roughness:.05});[.45,.85,1.25,1.65].forEach((y,k)=>{box(pW-.06,.02,.5,oakM,px,y,.3);box(pW-.08,.005,.01,ledM,px,y+.36,.52,G,false);for(let j=0;j<3;j++){const jar=new T.Mesh(new T.CylinderGeometry(.045,.045,.16,16),jarM);jar.position.set(px-.17+j*.17,y+.09,.32);G.add(jar);const fill=new T.Mesh(new T.CylinderGeometry(.04,.04,.09,14),mat({color:['#d9a441','#7a4b2a','#efe3c8','#5b7f3a'][(k+j)%4]}));fill.position.set(px-.17+j*.17,y+.055,.32);G.add(fill)}});
  if(night){const pl=new T.PointLight(0xffd59a,.8,1.8);pl.position.set(px,1.3,.5);G.add(pl)}
  const pg=new T.Group();pg.position.set(backLen+.003,1.075,.61);G.add(pg);front(pg,pW-.006,2.14,pW/2,0,0,{handle:hwM?[pW-.06,0,true]:null});anim.push(e=>pg.rotation.y=-1.8*e)}
 const sinkOnBack=!(lay==='L'||lay==='U'||lay==='LI');const bx0=side>0?BD:0,bl=backLen-bx0;
 run3(bx0,0,bl,'x',{cook:bl*.52,sink:sinkOnBack?.6:null,hub:bl*.86,garage:bl>2.2?bl*.17:null,skipU:ng('shelves')?[bl*.86]:[]});
 if(side>0){box(BD,BH,BD,carcM,BD/2,H0+BH/2,BD/2);P('counter',()=>box(BD+.02,CT,BD+.02,topM,BD/2,H0+BH+CT/2,BD/2));run3(0,BD+side,side,'z',{sink:side*.5,flip:true,herb:side*.5})}
 if(lay==='U')run3(run,.75,side*.85,'z',{noUpper:true});
 if(lay==='G')run3(backLen,2.5,backLen,'-x',{noUpper:true,sink:backLen*.5});
 if(lay==='LI'){PART='island';const iw=Math.min(2.6,run*.52),ig=new T.Group(),iD=.95;{const m=new T.Object3D();m.position.set(0,H0+BH+CT,.12);ig.add(m);MK.island=m}
  const sub=new T.Group();sub.rotation.y=Math.PI;ig.add(sub);const n=Math.max(2,Math.round(iw/.6)),w=iw/n;
  for(let i=0;i<n;i++){const c=-iw/2+w*i+w/2;if(i%2)drawers(sub,c,w,H0,BH,iD/2);else cabinet(sub,c,w,H0,BH,iD/2,'base',i)}
  box(iw,BH,iD/2,carcM,0,H0+BH/2,iD/4,ig);box(iw,H0,iD-.1,mat({color:'#1d1d20'}),0,H0/2,0,ig);
  const tw=iw+(isl('wf')?.04:.3);P('counter',()=>box(tw,CT,1.2,topM,0,H0+BH+CT/2,.12,ig));
  if(isl('wf')){PART='counter';[-1,1].forEach(sg=>box(.04,H0+BH,1.2,topM,sg*(tw/2-.02),(H0+BH)/2,.12,ig));PART='island'}
  if((sp.plx||[]).includes('prep')){const fc=sp.fcol||'#141416';const dk=new T.Color(fc).getHSL({}).l<.2;const fm=mat({color:fc,metalness:dk?.3:1,roughness:dk?.45:.22});sinkUnit(ig,isl('cook')?iw*.32:iw*.25,H0+BH+CT,-.28,.42,.36,(sp.sink==='fire'||sp.sink==='copper')?'ss':(sp.sink||'ss'),null,sp.fau==='bridge'?'pull':(sp.fau||'pull'),fm,[])}
  if(isl('cook')){cooktop(ig,0,H0+BH+CT,-.05,sp.stove==='dual48'?'gas':sp.stove,true);
   const dd=new T.Group();dd.position.set(0,H0+BH+CT,.22);ig.add(dd);box(.78,.3,.04,steel,0,-.14,0,dd);box(.7,.01,.03,black,0,.005,0,dd);anim.push(e=>dd.position.y=H0+BH+CT+.28*e)}
  const stool=mat({color:'#2b2b2e',roughness:.4,metalness:.5}),seat=paint?oakM:doorM;
  for(let i=0;i<3;i++){const sx=-iw/2+iw*(i+.5)/3;box(.04,.64,.04,stool,sx,.32,.82,ig);box(.36,.05,.36,seat,sx,.66,.82,ig)}
  {const st=sp.pend||'dome';if(st!=='none'){const n=st==='linear'?1:3;const showL=pendI>0&&(night||SC!=='auto');
   for(let i=0;i<n;i++){const px=n===1?0:-iw/2+iw*(i+.5)/3;let by=2.17;
    if(st==='linear'){[-iw*.35,iw*.35].forEach(cx=>box(.006,.62,.006,black,cx,2.63,.1,ig,false));box(iw*.8,.05,.09,mat({color:sp.hw||'#1b1b1d',metalness:.8,roughness:.3}),0,2.3,.1,ig);box(iw*.78,.008,.07,mat({color:'#fff',emissive:K,emissiveIntensity:pendI}),0,2.272,.1,ig,false);if(showL){[-iw*.25,iw*.25].forEach(cx=>{const pl=new T.PointLight(KC,pendI*.45,3,2);pl.position.set(cx,2.2,.1);ig.add(pl)})}continue}
    box(.008,.7,.008,black,px,2.6,.1,ig,false);
    if(st==='dome'){const sh=new T.Mesh(new T.SphereGeometry(.13,24,16,0,Math.PI*2,0,Math.PI/2),mat({color:sp.hw||'#c79a45',metalness:.9,roughness:.3,side:T.DoubleSide}));sh.rotation.x=Math.PI;sh.position.set(px,2.2,.1);ig.add(sh)}
    else if(st==='cone'){const m=new T.Mesh(new T.ConeGeometry(.14,.26,28,1,true),mat({color:'#1b1b1d',metalness:.6,roughness:.4,side:T.DoubleSide}));m.position.set(px,2.2,.1);ig.add(m);by=2.1}
    else if(st==='globe'){const m=new T.Mesh(new T.SphereGeometry(.16,28,20),new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.25,roughness:.05}));m.position.set(px,2.12,.1);ig.add(m);by=2.12}
    else if(st==='rattan'){const m=new T.Mesh(new T.SphereGeometry(.2,16,10,0,Math.PI*2,0,Math.PI*.62),mat({color:'#a57c4c',roughness:.95,wireframe:true}));m.rotation.x=Math.PI;m.position.set(px,2.28,.1);ig.add(m);by=2.2}
    const bulb=new T.Mesh(new T.SphereGeometry(.05,16,12),mat({color:'#fff',emissive:K,emissiveIntensity:pendI}));bulb.position.set(px,by,.1);ig.add(bulb);
    if(showL){const pl=new T.PointLight(KC,pendI*.4,3,2);pl.position.set(px,by-.1,.1);ig.add(pl)}}}}
  ig.position.set(run*.5,0,2.25);G.add(ig);PART=null}
 if(ng('waste'))box(.05,.01,.01,mat({color:'#3aa0ff',emissive:'#3aa0ff',emissiveIntensity:2}),side>0?.62:.9,H0+.06,BD+.03,G,false);
 if(night){const cl=new T.PointLight(0xffe6c0,.45,9);cl.position.set(run/2,2.75,1.8);G.add(cl)}
 if(auto||!base)home();
 const e=ease(openT);anim.forEach(a=>a(e));
}
function bounds(){const run=Math.max(2.4,(lastSpec?lastSpec.len:16)*.3048);return{x0:.45,x1:run-.2,z0:.72,z1:4.2}}
function move(f,st){const dx=-Math.sin(yaw)*f+Math.cos(yaw)*st,dz=-Math.cos(yaw)*f-Math.sin(yaw)*st;const b=bounds();C.position.x=Math.min(b.x1,Math.max(b.x0,C.position.x+dx));C.position.z=Math.min(b.z1,Math.max(b.z0,C.position.z+dz))}
function setWalk(v){walk=v;O.enabled=!v;if(v){auto=false;const run=Math.max(2.4,(lastSpec?lastSpec.len:16)*.3048);C.position.set(run*.55,1.62,lastSpec&&lastSpec.lay==='LI'?3.6:2.6);yaw=0;pitch=-.12;C.fov=62}else{C.fov=40;home();C.position.set(O.target.x+base.r*.3,1.9,O.target.z+base.r*.9);C.lookAt(O.target)}C.updateProjectionMatrix()}
function focus(n){const m=MK[n];if(!m)return false;setWalk(true);G.updateMatrixWorld(true);const p=m.getWorldPosition(new T.Vector3());const run=Math.max(2.4,(lastSpec?lastSpec.len:16)*.3048);let cam;
 if(n==='floor'){cam=new T.Vector3(p.x,1.7,p.z+1.9)}else if(n==='wall'){cam=new T.Vector3(p.x,1.6,p.z+3.2)}else{const a=m.localToWorld(new T.Vector3(0,0,1)).sub(p);a.y=0;a.normalize();const ctr=new T.Vector3(run/2,0,2.1);const D=n==='island'?1.9:1.1;const c1=p.clone().addScaledVector(a,D),c2=p.clone().addScaledVector(a,-D);c1.y=c2.y=0;cam=(c1.distanceTo(ctr)<=c2.distanceTo(ctr)?c1:c2);cam.y=n==='island'?1.75:1.58}
 C.position.copy(cam);const d=p.clone().sub(cam);yaw=Math.atan2(-d.x,-d.z);pitch=Math.max(-1.1,Math.atan2(d.y,Math.hypot(d.x,d.z)));return true}
function pick(cx,cy){const r=R.domElement.getBoundingClientRect();const v=new T.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);const rc=new T.Raycaster();rc.setFromCamera(v,C);const hits=rc.intersectObjects(G.children,true);for(const h of hits){let o=h.object;while(o&&!o.userData.part)o=o.parent;if(o&&o.userData.part){flash(h.object);onPick&&onPick(o.userData.part,cx-r.left,cy-r.top);return}}}
function flash(m){const mt=m.material;if(!mt||!mt.emissive)return;if(hl)hl();const e=mt.emissive.clone(),k=mt.emissiveIntensity;mt.emissive.set(0xF5A33A);mt.emissiveIntensity=.35;const t=setTimeout(()=>{mt.emissive.copy(e);mt.emissiveIntensity=k;hl=null},700);hl=()=>{clearTimeout(t);mt.emissive.copy(e);mt.emissiveIntensity=k}}
let pd=null;function bind(){const d=R.domElement;d.style.touchAction='none';d.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY,yaw,pitch}});
 d.addEventListener('pointermove',e=>{if(walk&&pd){yaw=pd.yaw-(e.clientX-pd.x)*.005;pitch=Math.max(-1,Math.min(.6,pd.pitch-(e.clientY-pd.y)*.004))}});
 d.addEventListener('pointerup',e=>{if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)<6)pick(e.clientX,e.clientY);pd=null});
 d.addEventListener('wheel',e=>{if(walk){e.preventDefault();move(-e.deltaY*.002,0)}},{passive:false});
 addEventListener('keydown',e=>{if(walk&&/^(w|a|s|d|arrow)/i.test(e.key)){keys[e.key.toLowerCase()]=1;e.preventDefault()}});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0})}
window.HK3D={focus,spots:()=>Object.keys(MK),init:c=>{init(c);bind()},walk:setWalk,move:(f,st)=>move(f*.35,st*.35),turn:a=>{yaw+=a},onPick:f=>{onPick=f},light:v=>{TOD=v;if(lastSpec)build(lastSpec)},isWalk:()=>walk,render:sp=>{if(!R)return;build(sp)},
 open:v=>{openTarget=v?1:0;if(v&&auto){auto=false;home();C.position.set(O.target.x+base.r*.35,1.7,O.target.z+base.r*.85)}},
 night:v=>{TOD=v?'night':'day';if(lastSpec)build(lastSpec)},
 view:v=>{if(walk)setWalk(false);auto=false;home();const Tg=O.target,r=base.r;if(v==='front'){C.position.set(Tg.x,1.55,Tg.z+r)}else if(v==='top'){C.position.set(Tg.x,7.2,Tg.z+1.6)}else{C.position.set(Tg.x+r*.75,2.2,Tg.z+r*.7)}O.update()},
 spin:v=>{auto=v;if(v)home()},
 shot:()=>{R.render(S,C);return R.domElement.toDataURL('image/jpeg',.92)}};
})();
