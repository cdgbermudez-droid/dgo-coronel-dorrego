import {THREE,lienzo,tex,R,rr} from './base.js';
/* Dgo, la aceituna, modelada en 3D a partir del personaje original */
const piel=(b1,b2,k=1)=>{const yb=v=>-20+(v+20)*k;const c=lienzo(1024,512,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,b1);q.addColorStop(1,b2);g.fillStyle=q;g.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){g.fillStyle=R()>.5?'#e8f0a022':'#10200422';g.beginPath();g.arc(R()*W,R()*H,rr(1,3.5),0,7);g.fill();}
  const X=256,Y=292;g.save();g.translate(X,Y);g.beginPath();g.moveTo(-92,-20);g.quadraticCurveTo(0,22,92,-20);g.quadraticCurveTo(78,yb(84),0,Math.max(6,yb(88)));g.quadraticCurveTo(-78,yb(84),-92,-20);g.fillStyle='#2a0d0d';g.fill();g.lineWidth=7;g.strokeStyle='#1c2b08';g.stroke();g.clip();
  g.fillStyle='#d8524a';g.beginPath();g.ellipse(0,yb(88)-4,50,34*k,0,0,7);g.fill();g.fillStyle='#fffdf2';g.beginPath();g.moveTo(-84,-20);g.quadraticCurveTo(0,20,84,-20);g.lineTo(76,2);g.quadraticCurveTo(0,40,-76,2);g.fill();g.restore();
  for(const s of[-1,1]){const r=g.createRadialGradient(X+s*112,Y-14,0,X+s*112,Y-14,30);r.addColorStop(0,'#e0903a66');r.addColorStop(1,'#e0903a00');g.fillStyle=r;g.fillRect(X+s*112-32,Y-46,64,64);}});return tex(c,false);};
const mk=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.6,clearcoatRoughness:.25,...o});
const cuerpoM={}; const verdeO=mk('#36520f'),blanco=mk('#ffffff',{roughness:.15,clearcoat:1}),negro=mk('#0c0b0a',{roughness:.1,clearcoat:1}),brillo=new THREE.MeshBasicMaterial({color:'#fff'}),oscuro=mk('#1f2d08'),lente=mk('#111',{roughness:.05,metalness:.4});
const gB=(()=>{const g=new THREE.SphereGeometry(1,48,36),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1-.1*Math.max(0,-y)+.03*y;p.setXYZ(i,p.getX(i)*.98*k,y*1.3,p.getZ(i)*.92*k);}g.computeVertexNormals();return g;})();
const S=new THREE.SphereGeometry(1,24,18);
const malla=(g,m,x,y,z,sx=1,sy=sx,sz=sx)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;return o;};
const tubo=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),16,r,8);
export function mano(){const g=new THREE.Group();[[-.13,.1,.16],[0,.16,.19],[.13,.1,.17]].forEach(([x,y,l])=>g.add(malla(S,verdeO,x,-y-.05,0,.085,l,.085)));g.add(malla(S,verdeO,0,.02,0,.17,.13,.12));return g;}
export function crearDgo(o={}){
  const G=new THREE.Group(),C=new THREE.Group();G.add(C);C.position.y=1.32;
  const pk=o.piel||'v';const PI={v:['#7fa62c','#3f6410'],o:['#6b8a34','#2f4a14'],m:['#8a6f3c','#4a3a1c'],n:['#6f5a70','#35263a']};
  const m=cuerpoM[pk]||(cuerpoM[pk]=new THREE.MeshPhysicalMaterial({map:piel(...PI[pk]),roughness:.32,clearcoat:.75,clearcoatRoughness:.22}));
  C.add(malla(gB,m,0,0,0));
  const ojos=new THREE.Group();C.add(ojos);
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.37,.42,.72);e.rotation.y=s*.22;ojos.add(e);
    if(o.reza){e.add(malla(S,mk('#56801b'),0,0,0,.4,.46,.24));const l=new THREE.Mesh(new THREE.TorusGeometry(.33,.03,6,18,Math.PI),oscuro);l.position.set(0,-.04,.235);l.rotation.z=Math.PI;l.scale.y=.5;e.add(l);}
    else{e.add(malla(S,blanco,0,0,0,.4,.47,.26));const p=malla(S,negro,-s*.07,-.02,.21,.17,.2,.08);e.add(p);e.add(malla(S,brillo,-s*.07+.06,.07,.285,.05));}
    const b=new THREE.Mesh(tubo([[-.24,0,0],[0,.13,.03],[.24,.02,0]],.045),oscuro);b.position.set(s*.42,1.04,.62);b.rotation.z=-s*.12;b.castShadow=true;C.add(b);}
  G.userData={C,ojos,brazos:[]};
  const cabo=new THREE.Mesh(tubo([[0,1.22,0],[.02,1.5,0],[.2,1.72,.02]],.07),oscuro);cabo.castShadow=true;C.add(cabo);
  for(const s of[-1,1]){const pose=o.pose||'saluda',B=new THREE.Group();B.position.set(s*.86,.0,.1);let f;
    if(pose==='reza')f=[[0,0,0],[s*.28,-.25,.45],[-s*.55,-.3,.98]];else if(s===1&&pose==='saluda')f=[[0,0,0],[.5,.05,.05],[.62,.6,.1]];else if(pose==='jarra')f=[[0,0,0],[s*.55,-.18,0],[s*.12,-.55,.22]];else if(pose==='manubrio')f=[[0,0,0],[s*.25,-.3,.5],[-s*.35,-.35,1.05]];else if(s===1&&pose==='mastil')f=[[0,0,0],[.45,-.1,.3],[.5,.15,.75]];else f=[[0,0,0],[s*.42,-.22,.08],[s*.45,-.62,.18]];
    const t=new THREE.Mesh(tubo(f,.075),verdeO);t.castShadow=true;B.add(t);const h=mano();h.position.set(...f[2]);if(s===1&&pose==='saluda')h.rotation.z=Math.PI;B.add(h);C.add(B);G.userData.brazos.push(B);}
  if(o.color){const cm=mk(o.color,{roughness:.8,clearcoat:0});const bo=new THREE.Group();bo.add(malla(S,cm,.06,1.27,-.04,.88,.2,.86));const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.085,8,28),cm);r.rotation.x=Math.PI/2;r.position.y=1.13;bo.add(r);bo.rotation.z=-.1;C.add(bo);
    const p=new THREE.Mesh(new THREE.TorusGeometry(.79,.1,8,32),cm);p.rotation.x=Math.PI/2;p.position.y=-.72;p.scale.y=.95;p.castShadow=true;C.add(p);for(const s of[-1,1]){const k=malla(new THREE.ConeGeometry(.17,.42,8),cm,s*.14,-.98,.74,1,1,.5);k.rotation.z=s*.35;C.add(k);}C.add(malla(S,cm,0,-.76,.84,.13));}
  if(o.anteojos){for(const s of[-1,1])C.add(malla(S,lente,s*.37,.22,.95,.33,.25,.08));const v=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.5,6),lente);v.rotation.z=Math.PI/2;v.position.set(0,.34,.95);C.add(v);}
  if(o.sombrero){const sm=mk('#8a5a2c',{roughness:.9,clearcoat:0});C.add(malla(S,sm,0,1.14,0,1.25,.09,1.2));C.add(malla(new THREE.CylinderGeometry(.55,.66,.5,20),sm,0,1.38,0));const c=new THREE.Mesh(new THREE.TorusGeometry(.65,.05,6,24),mk('#7a1c14'));c.rotation.x=Math.PI/2;c.position.y=1.2;C.add(c);}
  if(o.vikingo){const cm=mk('#b9bfc4',{metalness:.7,roughness:.3}),or=mk('#d8a83c',{metalness:.6});C.add(malla(new THREE.SphereGeometry(1,24,12,0,7,0,1.5),cm,0,.98,0,.84,.66,.84));const r=new THREE.Mesh(new THREE.TorusGeometry(.83,.07,8,30),or);r.rotation.x=Math.PI/2;r.position.y=1.03;C.add(r);for(const s of[-1,1]){const h=new THREE.Mesh(tubo([[0,0,0],[s*.38,.1,0],[s*.52,.55,0]],.1),mk('#f3e8cc'));h.position.set(s*.72,1.22,0);h.castShadow=true;C.add(h);}}
  if(o.casco){const cm=mk('#e8e02a');C.add(malla(new THREE.SphereGeometry(1,20,10,0,7,0,1.5),cm,0,.9,0,.86,.62,.95));for(const x of[-.3,0,.3]){const t=new THREE.Mesh(new THREE.TorusGeometry(.72,.05,6,20,Math.PI),oscuro);t.rotation.y=Math.PI/2;t.position.set(x,.86,0);C.add(t);}}
  G.traverse(q=>{if(q.isMesh)q.receiveShadow=true;}); return G;
}
/* Dgo que habla: cuatro bocas que se alternan según el volumen de la voz */
export function crearHablador(){
  const G=crearDgo({sombrero:1}),bocas=[.3,.55,.8,1.12].map(k=>piel('#7fa62c','#3f6410',k)),m=new THREE.MeshPhysicalMaterial({map:bocas[0],roughness:.32,clearcoat:.75,clearcoatRoughness:.22});
  G.userData.C.children[0].material=m;let v=0;
  G.userData.hablar=(n,t)=>{v+=(n-v)*.55;const b=bocas[v<.08?0:v<.26?1:v<.5?2:3];if(m.map!==b)m.map=b;const{C,brazos}=G.userData;C.rotation.z=Math.sin(t*2.1)*.035+Math.sin(t*5.2)*.03*v;C.rotation.x=-.05*v;C.position.y=1.32+v*.09;brazos[0].rotation.z=Math.sin(t*3.1)*.18*(.3+v);brazos[1].rotation.z=Math.sin(t*4.3)*.28*(.35+v);};
  return G;
}
export function animarDgo(G,t,f=0){const{C,ojos,brazos}=G.userData,s=Math.sin(t*2.4+f);C.scale.set(1-s*.018,1+s*.025,1-s*.018);const k=(t+f*1.7)%4.3;ojos.scale.y=k<.13?.12:1;brazos[1].rotation.z=Math.sin(t*3+f)*.1;}
