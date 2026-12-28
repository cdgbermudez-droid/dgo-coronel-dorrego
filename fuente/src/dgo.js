import {THREE,mergeGeometries,lienzo,tex,R,rr,fbm,aparte,foto} from './base.js';
import {RoundedBoxGeometry} from './tres.js';
/* Dgo, la aceituna, modelada en 3D a partir del personaje original */
const TW=2048,TH=1024,BX=512,BY=584; // textura de la piel y centro de la boca en ella
const PI={v:['#6f9327','#3c5c12','#9bb04a'],o:['#5d7a2c','#2b4212','#8a9a4a'],m:['#7c5f33','#43331a','#a08a52'],n:['#5b4a60','#2a1e33','#80708a']};
/* piel: verde con manchas suaves, zonas maduras y las pintitas claras de la aceituna */
const pintar=pk=>aparte(()=>{const[a,b,cl]=PI[pk].map(c=>new THREE.Color().setStyle(c,THREE.LinearSRGBColorSpace)),n=lienzo(512,256,(g,W,H)=>{const d=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x/W,an=u*6.2832,X=Math.cos(an)*2+5,Z=Math.sin(an)*2+5,v=y/H,m=fbm(X*.9+v*5,Z*.9+v*6),q=fbm(X*3+v*17,Z*3+v*21),t=Math.min(1,Math.max(0,v*.8-.1+(m-.5)*.6)),l=Math.max(0,q-.58)*.7,k=.93+q*.14,i=(y*W+x)*4;for(let c=0;c<3;c++){const e='rgb'[c];d.data[i+c]=255*k*((a[e]*(1-t)+b[e]*t)*(1-l)+cl[e]*l);}d.data[i+3]=255;}g.putImageData(d,0,0);});
  return lienzo(TW,TH,(g,W,H)=>{g.imageSmoothingQuality='high';g.drawImage(n,0,0,W,H);for(let i=0;i<5200;i++){const y=R()*H,s=1/Math.max(.25,Math.sin(y/H*3.14)),r=rr(.8,2.6);g.fillStyle=R()>.25?`rgba(222,226,160,${rr(.12,.42)})`:`rgba(30,34,8,${rr(.1,.3)})`;g.beginPath();g.ellipse(R()*W,y,r*s,r,0,0,7);g.fill();}
    for(const s of[-1,1]){const q=g.createRadialGradient(BX+s*236,BY-44,0,BX+s*236,BY-44,90);q.addColorStop(0,'#c8703a55');q.addColorStop(1,'#c8703a00');g.fillStyle=q;g.fillRect(BX+s*236-90,BY-134,180,180);}});});
const poros=aparte(()=>tex(lienzo(1024,512,(g,W,H)=>{g.fillStyle='#808080';g.fillRect(0,0,W,H);for(let i=0;i<900;i++){const r=rr(8,34),x=R()*W,y=R()*H,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()>.5?'#9a9a9a55':'#66666655');q.addColorStop(1,'#80808000');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}for(let i=0;i<5200;i++){g.fillStyle=R()>.4?'#5a5a5a99':'#a5a5a577';g.beginPath();g.arc(R()*W,R()*H,rr(.5,1.7),0,7);g.fill();}}),true,false));
const trama=aparte(()=>tex(lienzo(256,256,(g,W,H)=>{const d=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=128+50*Math.sin(x*.785)*Math.cos(y*.785)+rr(-34,34),i=(y*W+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}g.putImageData(d,0,0);}),true,false));trama.repeat.set(5,5);
/* la luz se cuela un poco por el borde de la fruta */
const translucido=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float b=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,1.15,.5)*b*.42;}');};return m;};
const pielM=(map,o={})=>translucido(new THREE.MeshPhysicalMaterial({map,bumpMap:poros,bumpScale:1.1,roughness:.4,clearcoat:.38,clearcoatRoughness:.42,envMapIntensity:.62,...o}));
const mk=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.6,clearcoatRoughness:.25,...o});
const tela=c=>mk(c,{roughness:.95,clearcoat:0,bumpMap:trama,bumpScale:1.6,sheen:.8,sheenRoughness:.5,sheenColor:new THREE.Color(c).lerp(new THREE.Color('#fff'),.4)});
const M=(()=>{const c={};return(k,f)=>c[k]||(c[k]=f());})();
const pincel=k=>M('l'+k,()=>pintar(k)), lisa=k=>M('p'+k,()=>pielM(tex(pincel(k),false)));
/* boca: un hueco de verdad en la piel; k es cuánto se abre */
const contorno=k=>{const y=v=>-40+(v+40)*k,p=new THREE.Path();p.moveTo(-190,-44);p.quadraticCurveTo(0,46,190,-44);p.quadraticCurveTo(164,y(170),0,Math.max(18,y(182)));p.quadraticCurveTo(-164,y(170),-190,-44);return p.getPoints(18);};
const conBoca=(pk,k)=>M('b'+pk+k,()=>pielM(tex(lienzo(TW,TH,g=>{g.drawImage(pincel(pk),0,0);g.translate(BX,BY);const P=contorno(k);const t=()=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();};t();g.lineJoin='round';g.lineWidth=34;g.strokeStyle='#2c3d0c55';g.stroke();g.globalCompositeOperation='destination-out';t();g.fill();}),false),{alphaTest:.5}));
const forma=(x,y,z)=>{const k=1-.1*Math.max(0,-y)+.03*y;return new THREE.Vector3(x*.98*k,y*1.3,z*.92*k);};
const gB=(()=>{const g=new THREE.SphereGeometry(1,72,54),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=forma(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;})();
const enPiel=(dx,dy,s=1)=>{const u=(BX+dx)/TW*6.2832,t=(BY+dy)/TH*3.14159;return forma(-Math.cos(u)*Math.sin(t),Math.cos(t),Math.sin(u)*Math.sin(t)).multiplyScalar(s);};
const S=new THREE.SphereGeometry(1,28,20);
/* tubo que se afina de una punta a la otra */
const tubo=(pts,r0,r1=r0,n=20,cerrado=false)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new THREE.Vector3(...p)),cerrado),m=10,g=new THREE.TubeGeometry(c,n,1,m,cerrado),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<=n;i++){const o=c.getPointAt(cerrado?i/n%1:i/n),r=r0+(r1-r0)*i/n;for(let j=0;j<=m;j++){const k=i*(m+1)+j;v.fromBufferAttribute(p,k).sub(o).multiplyScalar(r).add(o);p.setXYZ(k,v.x,v.y,v.z);}}return g;};
const labio=k=>M('lab'+k,()=>tubo(contorno(k).filter((_,i,a)=>i<a.length-1).map(q=>enPiel(q.x*1.03,q.y*1.03,1.004)),.034,.034,72,true));
const ojoT=M('ojo',()=>tex(lienzo(1024,512,(g,W,H)=>{g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.fillStyle='#0b0a09';g.beginPath();g.ellipse(W/4,H/2,60,58,0,0,7);g.fill();}),false));
const ojoM=new THREE.MeshPhysicalMaterial({map:ojoT,roughness:.35,clearcoat:.6,clearcoatRoughness:.25,envMapIntensity:.6}),brillo=new THREE.MeshBasicMaterial({color:'#fff'}),oscuro=mk('#2a3410',{roughness:.7,clearcoat:.1}),lente=mk('#15171a',{roughness:.04,metalness:.55,envMapIntensity:1.6}),
  dentro=new THREE.MeshStandardMaterial({color:'#1c0706',roughness:.8,side:THREE.BackSide,envMapIntensity:.2}),cabM=new THREE.MeshStandardMaterial({color:'#6b5a34',map:foto('cort',0,true),normalMap:foto('cort',1),roughness:.95}),
  hojaM=mk('#5d7a34',{roughness:.55,clearcoat:.2,side:THREE.DoubleSide}),pasto=mk('#c9a058',{roughness:.9,clearcoat:0,bumpMap:trama,bumpScale:3});
const T=(x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
/* junta las piezas quietas por material: cada Dgo se dibuja en pocas pasadas */
const cache={};
function juntar(clave,f){if(!cache[clave]){const m=new Map(),a=(mat,g,t)=>{const q=(g.index?g.toNonIndexed():g.clone());for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(t)q.applyMatrix4(t);if(!m.has(mat))m.set(mat,[]);m.get(mat).push(q);};f(a);cache[clave]=[...m].map(([k,v])=>[k,mergeGeometries(v)]);}
  const G=new THREE.Group();for(const[m,g]of cache[clave]){const o=new THREE.Mesh(g,m);o.castShadow=m!==brillo&&m!==dentro;o.receiveShadow=true;G.add(o);}return G;}
/* esqueleto del brazo: hombro y codo; la piel se dobla de a poco en el codo */
function huesos(g,m,f,codos){const h=new THREE.Bone(),c=new THREE.Bone(),V=f.map(p=>new THREE.Vector3(...p));if(!g.attributes.skinIndex){const n=g.attributes.position.count,si=new Uint16Array(n*4),w=new Float32Array(n*4),p=new THREE.Vector3(),q=new THREE.Vector3(),l1=new THREE.Line3(V[0],V[1]),l2=new THREE.Line3(V[1],V[2]);for(let i=0;i<n;i++){p.fromBufferAttribute(g.attributes.position,i);const a=l1.closestPointToPoint(p,true,q).distanceTo(p),b=l2.closestPointToPoint(p,true,q).distanceTo(p),k=THREE.MathUtils.smoothstep(a/(a+b+1e-6),.25,.75);si[i*4+1]=1;w[i*4]=1-k;w[i*4+1]=k;}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));}
  const s=new THREE.SkinnedMesh(g,m);c.position.copy(V[1]);h.add(c);s.add(h);s.updateMatrixWorld(true);s.bind(new THREE.Skeleton([h,c]));s.castShadow=s.receiveShadow=true;s.frustumCulled=false;codos.push(c);return s;}
/* mano con palma, tres dedos de dos falanges y pulgar */
const dedos=(a,m,t)=>{a(m,S,t.clone().multiply(T(0,-.03,0,.135,.14,.085)));[[-.085,-.09,-.13,.05],[0,-.12,0,.05],[.085,-.09,.13,.048]].forEach(([x,y,d,r])=>{const p=[[x,y,0],[x+d*.45,y-.13,.02],[x+d*.75,y-.25,.05]];a(m,tubo(p,r*1.12,r*.92,8),t);a(m,S,t.clone().multiply(T(...p[2],r*.95)));a(m,S,t.clone().multiply(T(...p[0],r*1.12)));});const p=[[.1,-.01,.01],[.19,-.03,.05],[.23,-.12,.08]];a(m,tubo(p,.055,.047,8),t);a(m,S,t.clone().multiply(T(...p[2],.049)));};
export function crearDgo(o={}){
  const G=new THREE.Group(),C=new THREE.Group();G.add(C);C.position.y=1.27;const pk=o.piel||'v',sk=lisa(pk);
  const cuerpo=new THREE.Mesh(gB,conBoca(pk,1));cuerpo.castShadow=cuerpo.receiveShadow=true;C.add(cuerpo);
  C.add(juntar(JSON.stringify({...o,pose:0}),a=>{
    a(dentro,S,T(0,-.42,.36,.66,.52,.47));
    if(!o.habla)a(sk,labio(1));
    for(const s of[-1,1]){const E=T(s*.385,.42,.7,1,1,1,0,s*.2),q=t=>E.clone().multiply(t);
      if(!o.reza){a(ojoM,S,q(T(0,0,0,.4,.48,.28,o.color?-.2:0,-s*.42,0)));a(brillo,S,q(T(-s*.1+.045,o.color?.13:.06,.27,.026,.03,.012)));}
      else a(oscuro,tubo([[-.33,-.02,.2],[-.16,-.05,.32],[0,-.03,.355],[.16,-.05,.32],[.33,-.02,.2]],.02,.02,20),E);
      a(oscuro,tubo([[-.17,-.02,0],[-.03,.1,.03],[.15,.07,.01],[.24,-.08,-.03]].map(([x,y,z])=>[x*s,y,z]),.03,.045,14),T(s*.56,.99,.6));}
    a(cabM,tubo([[0,1.2,0],[.02,1.46,0],[.12,1.62,.01],[.2,1.74,.03]],.085,.055,14));a(cabM,S,T(.2,1.74,.03,.066));a(sk,S,T(0,1.24,0,.17,.06,.17));
    if(!o.sombrero&&!o.casco&&!o.vikingo)for(const[r,l,i]of[[.5,.62,.5],[2.5,.5,.35]]){const g=new THREE.PlaneGeometry(1,1,10,4),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)+.5,v=p.getY(k)*2,w=Math.sin(Math.pow(u,.8)*3.14)*.1;p.setXYZ(k,u*l,-u*u*.2*l+Math.abs(v)*w*.35,v*w);}g.computeVertexNormals();a(hojaM,g,T(.1,1.57,.01,1,1,1,0,r,i));}
    if(o.color){const c=M('t'+o.color,()=>tela(o.color)),pb=[[0,.2],[.35,.19],[.66,.13],[.86,.02],[.9,-.05],[.82,-.12],[.64,-.15]].map(v=>new THREE.Vector2(...v)).reverse();a(c,new THREE.LatheGeometry(new THREE.SplineCurve(pb).getPoints(22),40),T(.06,1.27,-.03,1,1,1,.04,0,-.1));a(c,new THREE.TorusGeometry(.625,.065,10,40),T(0,1.13,0,1,1,1.3,1.5708,0,0));
      a(c,new THREE.TorusGeometry(.795,.085,12,44),T(0,-.72,0,1,.95,1.15,1.5708));for(const s of[-1,1]){const g=new THREE.ConeGeometry(.17,.46,14,4);a(c,g,T(s*.15,-1,.76,1,1,.42,.1,0,s*.36));}a(c,S,T(0,-.76,.86,.135,.12,.1));}
    if(o.anteojos){for(const s of[-1,1]){a(lente,S,T(s*.36,.36,.99,.33,.27,.05,-.05,s*.2));a(oscuro,new THREE.TorusGeometry(1,.09,10,36),T(s*.36,.36,.99,.335,.275,.3,-.05,s*.2));a(oscuro,tubo([[s*.67,.44,.9],[s*.86,.46,.55],[s*.97,.44,.1]],.03),T());}a(oscuro,tubo([[-.08,.42,1.03],[0,.46,1.06],[.08,.42,1.03]],.035),T());}
    if(o.sombrero){const p=[[0,.62],[.28,.63],[.47,.55],[.54,.38],[.6,.06],[.72,0],[1.02,.0],[1.24,.09],[1.26,.06],[1.02,-.04],[.6,-.05]].map(v=>new THREE.Vector2(...v)).reverse();a(pasto,new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(44),48),T(0,1.1,0,1,1,.96,-.05));a(M('cinta',()=>tela('#6d1a14')),new THREE.CylinderGeometry(.585,.625,.13,40,1,true),T(0,1.24,0,1,1,.97,-.05));}
    if(o.vikingo){const cm=M('acero',()=>mk('#aeb4b9',{metalness:.85,roughness:.32,clearcoat:0,bumpMap:poros,bumpScale:3})),or=M('laton',()=>mk('#c8963a',{metalness:.85,roughness:.35,clearcoat:0})),cu=M('cuerno',()=>mk('#e6d6b0',{roughness:.45,bumpMap:poros,bumpScale:2}));a(cm,new THREE.SphereGeometry(1,36,16,0,6.2832,0,1.5),T(0,.98,0,.84,.66,.84));a(or,new THREE.TorusGeometry(.83,.07,12,44),T(0,1.03,0,1,1,1,1.5708));a(or,new THREE.TorusGeometry(.78,.05,8,30,3.1416),T(0,1.0,0,1,.84,1));for(const s of[-1,1])a(cu,tubo([[0,0,0],[s*.34,.06,0],[s*.52,.3,0],[s*.5,.66,0]],.13,.018,16),T(s*.72,1.22,0));}
    if(o.casco){const cm=M('casco',()=>mk('#e3d21c',{roughness:.25,clearcoat:1}));a(cm,new THREE.SphereGeometry(1,36,14,0,6.2832,0,1.5),T(0,.9,0,.88,.64,.97));for(const x of[-.34,0,.34])a(oscuro,new THREE.TorusGeometry(.74,.055,8,28,2.5),T(x,.86,0,1,.98,1.18,0,1.5708,0));a(oscuro,new THREE.TorusGeometry(.9,.04,8,40),T(0,.95,0,.97,1.06,1,1.5708));}
  }));
  G.userData={C,cuerpo,brazos:[],codos:[],suelto:!o.pose||o.pose==='saluda',par:[]};
  // sombra de apoyo: pega la aceituna al piso
  if(!o.habla&&o.pose!=='manubrio'){const a=new THREE.Mesh(M('apG',()=>new THREE.PlaneGeometry(1.9,1.7).rotateX(-Math.PI/2)),M('apM',()=>new THREE.MeshBasicMaterial({map:tex(lienzo(64,64,g=>{const q=g.createRadialGradient(32,32,3,32,32,32);q.addColorStop(0,'rgba(20,14,4,.72)');q.addColorStop(.45,'rgba(20,14,4,.32)');q.addColorStop(1,'rgba(20,14,4,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}),false),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));a.position.y=.05;G.add(a);G.userData.apoyo=a;}
  for(const s of[-1,1]){const l=new THREE.Mesh(M('parp',()=>new THREE.SphereGeometry(1,28,12,0,6.2832,0,1.32)),sk);const e=new THREE.Group();e.position.set(s*.385,.42,.7);e.scale.set(.415,.495,.33);e.rotation.set(0,s*.2,-s*.03);l.rotation.x=1.3;l.visible=!!o.reza;l.castShadow=true;e.add(l);C.add(e);if(!o.reza)G.userData.par.push(l);}
  for(const s of[-1,1]){const pose=o.pose||'saluda',B=new THREE.Group();B.position.set(s*.86,.0,.1);let f;
    if(pose==='reza')f=[[0,0,0],[s*.28,-.25,.45],[-s*.55,-.3,.98]];else if(s===1&&pose==='saluda')f=[[0,0,0],[.5,.05,.05],[.62,.6,.1]];else if(pose==='jarra')f=[[0,0,0],[s*.55,-.18,0],[s*.12,-.55,.22]];else if(pose==='manubrio')f=[[0,0,0],[s*.25,-.3,.5],[-s*.35,-.35,1.05]];else if(s===1&&pose==='asta')f=[[0,0,0],[.4,-.3,.34],[.46,.08,.62]];else if(s===1&&pose==='mastil')f=[[0,0,0],[.45,-.1,.3],[.5,.15,.75]];else f=[[0,0,0],[s*.42,-.22,.08],[s*.45,-.62,.18]];
    const br=juntar(['br',pk,pose,s].join(),a=>{a(sk,tubo(f,.1,.07,18));a(sk,S,T(0,0,0,.12));dedos(a,sk,T(...f[2],s===1&&pose==='saluda'?1:-s,1,1,0,0,s===1&&pose==='saluda'?3.1416:0));});B.add(huesos(br.children[0].geometry,sk,f,G.userData.codos));C.add(B);G.userData.brazos.push(B);}
  return G;
}
/* Dgo que habla: cuatro bocas que se alternan según el volumen de la voz */
export function crearHablador(){
  const G=crearDgo({sombrero:1,habla:1}),K=[.3,.55,.8,1.08],labios=K.map(k=>{const m=new THREE.Mesh(labio(k),lisa('v'));m.visible=false;G.userData.C.add(m);return m;}),mat=K.map(k=>conBoca('v',k));let v=0;
  G.userData.hablar=(n,t)=>{v+=(n-v)*.55;const b=v<.08?0:v<.26?1:v<.5?2:3;G.userData.cuerpo.material=mat[b];labios.forEach((l,i)=>l.visible=i===b);const{C,brazos}=G.userData;C.rotation.z=Math.sin(t*2.1)*.035+Math.sin(t*5.2)*.03*v;C.rotation.x=-.05*v;C.position.y=1.32+v*.09;brazos[0].rotation.z=Math.sin(t*3.1)*.18*(.3+v);brazos[1].rotation.z=Math.sin(t*4.3)*.28*(.35+v);};
  return G;
}
export function animarDgo(G,t,f=0,aire=0){const{C,par,brazos,codos,suelto,apoyo}=G.userData,s=Math.sin(t*2.4+f);C.scale.set(1-s*.012,1+s*.018,1-s*.012);const k=(t+f*1.7)%4.3,c=k<.16?Math.sin(k/.16*3.14):0;par.forEach(l=>{l.visible=c>.1;l.rotation.x=c*1.8-.5;});if(apoyo)apoyo.visible=aire<.05;if(suelto){brazos[0].rotation.z=Math.sin(t*1.7+f)*.05-aire*1.5;brazos[1].rotation.z=Math.sin(t*2+f)*.06+aire*.2;codos[0].rotation.z=Math.sin(t*2.1+f)*.14-aire*.5;codos[1].rotation.z=Math.sin(t*5+f)*.38;C.rotation.x=aire*.16;}}
