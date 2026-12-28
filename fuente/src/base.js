import {THREE,mergeGeometries} from './tres.js';
export { THREE, mergeGeometries };
/* azar con semilla: el mundo es siempre el mismo */
let sem = 7; export const R = () => { sem = (sem*16807)%2147483647; return sem/2147483647; };
/* corre algo con su propio azar, sin alterar el resto del mundo */
export const aparte = f => { const s=sem; sem=4321; const r=f(); sem=s; return r; };
export const rr = (a,b)=>a+(b-a)*R();
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const H=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
export function ruido(x,y){const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
  return lerp(lerp(H(i,j),H(i+1,j),a),lerp(H(i,j+1),H(i+1,j+1),a),b);}
export const fbm=(x,y)=>ruido(x,y)*.55+ruido(x*2.1+9,y*2.1)*.28+ruido(x*4.3,y*4.3+5)*.17;

/* ---------- camino ---------- */
export const LLEGADA=70;
const PTS=[[-44,24],[-34,28],[-22,27],[-8,29],[8,27],[22,29],[35,26],[43,18],[36,9],[22,8],[8,10],[-8,8],[-22,10],[-35,8],[-43,-1],[-36,-10],[-22,-11],[-8,-9],[8,-11],[22,-9],[35,-11],[43,-20],[35,-29],[22,-30],[8,-28],[-8,-30],[-22,-28],[-34,-30]];
const curva=new THREE.CatmullRomCurve3(PTS.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'); curva.arcLengthDivisions=1500;
export const CAS=[]; for(let n=0;n<=LLEGADA;n++){const p=curva.getPointAt(n/LLEGADA),t=curva.getTangentAt(n/LLEGADA);CAS.push({x:p.x,z:p.z,a:Math.atan2(-t.z,t.x),y:.6});}
const FINO=curva.getSpacedPoints(420);
export const LUG={quebradas:[56,-46],dunas:[-112,29],francisca:[-72,-14],vikingos:[-91,-14],horno:[-110,-14],oliva:[-72,-46],despacho:[-91,-46],alborada:[-110,-46],esc:[4,-18.2],0:[-58,18],3:[-28,42],5:[-24,17.5],7:[-5,37.5],9:[5,16.5],12:[19.5,18.5],16:[55,25],18:[56,-4],21:[31.5,17.5],22:[17,-1],34:[-54,-9],40:[-21,-20],51:[27,-20],58:[21,-41],62:[0,-41],66:[-21,-41],69:[-42,-42]};
export const dCam=(x,z)=>{let m=1e9;for(const p of FINO){const d=(p.x-x)**2+(p.z-z)**2;if(d<m)m=d;}return Math.sqrt(m);};
const seg=(x,z,L)=>{let m=1e9;for(let i=0;i<L.length-1;i++){const[ax,az]=L[i],[bx,bz]=L[i+1],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz));m=Math.min(m,Math.hypot(ax+dx*t-x,az+dz*t-z));}return m;};
const RIO=[[5,18.5],[0,20],[-6,18],[-12,18.5],[-16,22],[-16,30],[-14,36],[-17,46]], RESC=[[4,-17.8],[4.6,-15.9],[9,-15.6],[13.5,-17.6],[16,-21]], DIQ=[[-29.4,21.5],[-22,21.8],[-15.4,22.2]], ARR=[[19.5,12.8],[19,18],[20,22.8]];
export const dRio=(x,z)=>Math.min(seg(x,z,RIO)-1.7,seg(x,z,ARR)-1.3,seg(x,z,RESC)-1.5,seg(x,z,DIQ)-2.3);
export const dLag=(x,z)=>(Math.hypot((x+21)/1.35,z+41.5)-4.6);
export const costa=x=>39+2.2*Math.sin(x*.09)+1.2*Math.sin(x*.23+1);
export const AGUA=-.55;
export function alto(x,z,dc=dCam(x,z)){
  let h=.35+(fbm(x*.05,z*.05)-.3)*2.2; h=lerp(.45,h,ss(3.5,11,dc));
  for(const k in LUG){const[lx,lz]=LUG[k];h=lerp(.42,h,ss(k==0?16:6.5,k==0?24:11,Math.hypot(x-lx,z-lz)));}
  const f=Math.max(x-92,-x-126,-z-62); if(f>0) h+=ss(0,85,f)*(3+22*fbm(x*.022,z*.022+3));
  const w=Math.min(dRio(x,z),dLag(x,z)); h=lerp(-1.7,h,ss(-.9,1.4,w));
  const s=z-costa(x); if(s>-5) h=lerp(h,-s*.14-.1,ss(-5,1,s)); return Math.max(h,-5);
}
/* ---------- texturas pintadas por código ---------- */
export function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);return c;}
export function tex(c,rep=true,srgb=true){const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
function grano(g,w,h,a,esc=1){const d=g.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const x=(i/4)%w,y=(i/4/w)|0,k=1+(R()-.5)*a+(fbm(x/w*8*esc,y/h*8*esc)-.5)*a*1.6;p[i]*=k;p[i+1]*=k;p[i+2]*=k;}g.putImageData(d,0,0);}
const T=512;
const cRev=lienzo(T,T,(g,w,h)=>{g.fillStyle='#e9e2d4';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=R()*w,y=R()*h,r=20+R()*70,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()>.6?'#b3a48c26':'#fff6');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,w,h);}
  g.strokeStyle='#6f624f38';for(let i=0;i<9;i++){g.beginPath();let x=R()*w,y=R()*h;g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+=rr(-22,22),y+=rr(4,26));g.stroke();}grano(g,w,h,.16);});
const cLad=lienzo(T,T,(g,w,h)=>{g.fillStyle='#cfc3b2';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const v=rr(.72,1.12);g.fillStyle=`rgb(${205*v|0},${190*v|0},${180*v|0})`;g.fillRect(x*64+(y%2)*32+2,y*32+2,60,28);}grano(g,w,h,.3);});
const cTej=lienzo(T,T,(g,w,h)=>{g.fillStyle='#6b5a50';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=rr(.75,1.15),X=x*64,Y=y*64,q=g.createLinearGradient(X,0,X+64,0);q.addColorStop(0,`rgb(${90*v|0},${80*v|0},${74*v|0})`);q.addColorStop(.5,`rgb(${245*v|0},${232*v|0},${224*v|0})`);q.addColorStop(1,`rgb(${90*v|0},${80*v|0},${74*v|0})`);g.fillStyle=q;g.beginPath();g.moveTo(X+2,Y);g.lineTo(X+62,Y);g.lineTo(X+62,Y+48);g.quadraticCurveTo(X+32,Y+70,X+2,Y+48);g.fill();}grano(g,w,h,.3);});
const cMad=lienzo(T,T,(g,w,h)=>{for(let x=0;x<8;x++){const v=rr(.75,1.08);g.fillStyle=`rgb(${225*v|0},${208*v|0},${190*v|0})`;g.fillRect(x*64,0,64,h);g.strokeStyle='#4b382844';for(let k=0;k<11;k++){const X=x*64+R()*64;g.lineWidth=R()*2;g.beginPath();g.moveTo(X,0);g.bezierCurveTo(X+6,h*.3,X-6,h*.6,X,h);g.stroke();}g.fillStyle='#2b1d14';g.fillRect(x*64,0,3,h);}grano(g,w,h,.2);});
const cPie=lienzo(T,T,(g,w,h)=>{g.fillStyle='#6d665d';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=rr(.7,1.15);for(const[ox,oy]of[[0,0],[w,0]]){g.fillStyle=`rgb(${212*v|0},${205*v|0},${194*v|0})`;g.beginPath();g.roundRect(x*64+(y%2)*32+3-ox,y*64+3-oy,57+rr(-5,2),57+rr(-5,2),16);g.fill();}}grano(g,w,h,.45,2);});
const cRoc=lienzo(T,T,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(X,Y)=>fbm(X/w*7,Y/h*16),a=x/w,b=y/h,v=lerp(lerp(p(x,y),p(x-w,y),a),lerp(p(x,y-h),p(x-w,y-h),a),b),k=.55+v*.75-(Math.abs(v-.5)<.012?.22:0)+(R()-.5)*.08,i=(y*w+x)*4;d.data[i]=228*k;d.data[i+1]=218*k;d.data[i+2]=204*k;d.data[i+3]=255;}g.putImageData(d,0,0);});
const cPas=lienzo(T,T,(g,w,h)=>{g.fillStyle='#c9c9b4';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const x=R()*w,y=R()*h,v=rr(.55,1.25);g.strokeStyle=`rgba(${190*v|0},${196*v|0},${160*v|0},.6)`;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-3,3),y-rr(3,10));g.stroke();}grano(g,w,h,.35);});
const mat=(c,o={})=>{const t=tex(c),b=tex(c,true,false);return new THREE.MeshStandardMaterial({map:t,bumpMap:b,bumpScale:o.b??2,roughnessMap:b,roughness:(o.r??.9)*1.12,vertexColors:true,envMapIntensity:.6});};
export const M={
  rev:mat(cRev,{b:1.2}),lad:mat(cLad,{b:3}),teja:mat(cTej,{b:5,r:.8}),mad:mat(cMad,{b:3,r:.75}),pie:mat(cPie,{b:5}),roca:mat(cRoc,{b:7}),
  liso:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62}),
  esmalte:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.8,clearcoatRoughness:.2}),
  metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.75}),
  vent:new THREE.MeshStandardMaterial({color:'#2a2018',emissive:'#ffab45',emissiveIntensity:.5,roughness:.2}),
  luz:new THREE.MeshStandardMaterial({color:'#fff2d0',emissive:'#ffbe62',emissiveIntensity:1.2}),
  tela:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}),
};
export const matSuelo=new THREE.MeshStandardMaterial({map:tex(cPas),bumpMap:tex(cPas,true,false),bumpScale:3,vertexColors:true,roughness:1,envMapIntensity:.35});
/* ---------- constructor de piezas: junta todo por material ---------- */
const _c=new THREE.Color(), _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler();
const ESC={rev:.12,lad:.4,teja:.35,mad:.3,pie:.28,roca:.2};
export class Obra{
  constructor(x=0,z=0,y=0,ry=0,s=1){this.p={};this.x=x;this.z=z;this.y=y;this.base=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(s,s,s));this.pila=[];}
  en(x,y,z,ry=0,s=1,f){this.pila.push(this.base.clone());this.base.multiply(_m.compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e.set(0,ry,0)),new THREE.Vector3(s,s,s)));f();this.base=this.pila.pop();return this;}
  g(geo,m,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    let q=geo.index?geo.toNonIndexed():geo.clone(); q.applyMatrix4(_m.compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));
    const P=q.attributes.position,N=q.attributes.normal,n=P.count,uv=new Float32Array(n*2),co=new Float32Array(n*3),e=ESC[m]||.2; _c.set(col);
    for(let i=0;i<n;i+=3){const j=i,ax=Math.abs(N.getX(j)+N.getX(j+1)+N.getX(j+2)),ay=Math.abs(N.getY(j)+N.getY(j+1)+N.getY(j+2)),az=Math.abs(N.getZ(j)+N.getZ(j+1)+N.getZ(j+2));
      for(let k=i;k<i+3;k++){const X=P.getX(k),Y=P.getY(k),Z=P.getZ(k);let u,v;if(ay>ax&&ay>az&&ay>2.4){u=X;v=Z;}else if(ax>az){u=Z;v=Y;}else{u=X;v=Y;}uv[k*2]=u*e;uv[k*2+1]=v*e;co[k*3]=_c.r;co[k*3+1]=_c.g;co[k*3+2]=_c.b;}}
    const o=new THREE.BufferGeometry();o.setAttribute('position',P);o.setAttribute('normal',N);o.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.setAttribute('color',new THREE.BufferAttribute(co,3));o.applyMatrix4(this.base);
    (this.p[m]||(this.p[m]=[])).push(o);return this;}
  caja(m,c,w,h,d,x,y,z,ry=0,rx=0,rz=0){return this.g(new THREE.BoxGeometry(w,h,d),m,c,x,y+h/2,z,rx,ry,rz);}
  cil(m,c,r1,r2,h,x,y,z,n=14,rx=0,rz=0){return this.g(new THREE.CylinderGeometry(r1,r2,h,n),m,c,x,y+h/2,z,rx,0,rz);}
  bola(m,c,r,x,y,z,sx=1,sy=1,sz=1,n=14){return this.g(new THREE.SphereGeometry(r,n,Math.ceil(n*.7)),m,c,x,y,z,0,0,0,sx,sy,sz);}
  barra(m,c,r,a,b,n=6){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);return this.g(new THREE.CylinderGeometry(r,r,d.length(),n),m,c,(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,e.x,e.y,e.z);}
  dosAguas(c,w,h,d,x,y,z,ry=0,m='teja'){const s=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(0,h)]);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return this.g(g,m,c,x,y,z,0,ry,0);}
  faro(x,z,h=3.6,y=0){this.cil('metal','#2d2a28',.06,.1,h,x,y,z,8).cil('metal','#2d2a28',.22,.26,.3,x,y,z,10).cil('metal','#2d2a28',.05,.32,.3,x,y+h+.52,z,6).cil('luz','#fff',.24,.16,.5,x,y+h,z,6);
    const v=new THREE.Vector3(x,y+h+.2,z).applyMatrix4(this.base);LAMP.push(v);return this;}
  ventana(x,y,z,w=.8,h=1.2,ry=0,marco='#5a3a24'){this.en(x,y,z,ry,1,()=>{this.caja('mad',marco,w+.26,h+.26,.12,0,-.13,0).caja('vent','#fff',w,h,.1,0,0,.05).caja('mad',marco,.07,h,.14,0,0,.05).caja('mad',marco,w,.07,.14,0,h/2,.05).caja('pie','#cfc6b4',w+.4,.12,.3,0,-.25,.08);});return this;}
  puerta(x,y,z,w=1.1,h=2.1,c='#6b3f22',ry=0){this.en(x,y,z,ry,1,()=>{this.caja('pie','#cfc6b4',w+.4,h+.25,.14,0,0,0).caja('mad',c,w,h,.16,0,0,.05).bola('metal','#d8b25a',.06,w*.32,h*.45,.17);});return this;}
  fin(esc,sombra=true){const G=new THREE.Group();for(const k in this.p){const me=new THREE.Mesh(mergeGeometries(this.p[k]),M[k]);me.castShadow=sombra&&k!=='luz';me.receiveShadow=true;G.add(me);}esc.add(G);this.p={};return G;}
}
export const LAMP=[];
/* todos los carteles del juego comparten este diseño: fondo claro, letra oscura, gruesa y grande */
export function cartel(txt,w,h){const c=lienzo(1024,Math.round(1024*h/w),(g,W,H)=>{const L=[].concat(txt),b=Math.min(W,H)*.045;g.fillStyle='#fff6df';g.fillRect(0,0,W,H);g.strokeStyle='#2f5d1e';g.lineWidth=b;g.strokeRect(b/2,b/2,W-b,H-b);g.fillStyle='#1d1006';g.textAlign='center';g.textBaseline='alphabetic';let s=(H-b*4)/L.length/.86;const f=()=>g.font=`900 ${s}px Nunito`;f();const mw=Math.max(...L.map(t=>g.measureText(t).width));if(mw>W-b*3.4)s*=(W-b*3.4)/mw;f();const paso=Math.min((H-b*3)/L.length,s*1.12);L.forEach((t,i)=>g.fillText(t,W/2,H/2+(i-(L.length-1)/2)*paso+s*.355));});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(c,false),color:'#c4beb0'}));return m;}
