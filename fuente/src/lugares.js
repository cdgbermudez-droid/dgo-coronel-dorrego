import {matSuelo,THREE,Obra,M,R,rr,cartel,LUG,CAS,LAMP,alto,AGUA,lienzo,tex} from './base.js';
import {ss,lerp,aparte} from './base.js';
import {crearDgo} from './dgo.js';
import {letras} from './letras.js';
export const anim=[]; export const actores=[];
export function lugares(esc,V){
  const pon=(o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);esc.add(o);return o;};
  const dgo=(o,x,z,ry=0,s=1,y=.42)=>{const g=pon(crearDgo(o),x,y,z,ry,s);actores.push({g,f:R()*6});return g;};
  const signo=(t,w,h,x,y,z,ry=0,o)=>pon(cartel(t,w,h,o),x,y,z,ry);
  const poste=(o,t,x,z,w=3,h=.9,alt=1.6)=>{w*=1.18;h*=1.3;o.barra('mad','#6b4a30',.09,[x-w*.38,0,z],[x-w*.38,alt+h,z]).barra('mad','#6b4a30',.09,[x+w*.38,0,z],[x+w*.38,alt+h,z]).caja('mad','#5a3a22',w+.2,h+.2,.12,x,alt-.1,z+.1);signo(t,w,h,o.x+x,o.y+alt+h/2,o.z+z+.18);};
  const banderines=(a,b,n=12,c=['#d9382c','#f2c230','#3c8fd0','#5a9e34','#f2f0e6'])=>{const o=new Obra(),A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);let q=null;for(let i=0;i<=n;i++){const t=i/n,p=A.clone().lerp(B,t);p.y-=Math.sin(t*Math.PI)*A.distanceTo(B)*.09;if(q)o.barra('liso','#3b2f27',.025,q.toArray(),p.toArray(),4);if(i&&i<n){const s=new THREE.Shape([new THREE.Vector2(-.24,0),new THREE.Vector2(.24,0),new THREE.Vector2(0,-.6)]);o.g(new THREE.ShapeGeometry(s),'tela',c[i%c.length],p.x,p.y,p.z,0,-Math.atan2(B.z-A.z,B.x-A.x),0);}q=p;}o.fin(esc);};
  const luces=(a,b,n=12)=>{const o=new Obra(),A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);let q=null;for(let i=0;i<=n;i++){const t=i/n,p=A.clone().lerp(B,t);p.y-=Math.sin(t*Math.PI)*A.distanceTo(B)*.08;if(q)o.barra('liso','#2b241f',.02,q.toArray(),p.toArray(),4);if(i&&i<n)o.bola('luz','#fff',.12,p.x,p.y-.14,p.z,1,1.2,1,8);q=p;}o.fin(esc);LAMP.push(A.lerp(B,.5).add(new THREE.Vector3(0,-1.2,0)));};
  const casa=(o,x,z,w,d,h,c,ry=0,techo='plano',f=true)=>o.en(x,0,z,ry,1,()=>{
    o.caja('pie','#b7ab98',w+.3,.35,d+.3,0,-.15,0).caja('rev',c,w,h,d,0,0,0);
    if(techo==='plano'){o.caja('rev',c,w+.3,.22,d+.3,0,h-.45,0).caja('rev',c,w+.16,.5,.2,0,h,d/2).caja('rev',c,w+.16,.4,.2,0,h,-d/2).caja('rev',c,.2,.4,d,w/2,h,0).caja('rev',c,.2,.4,d,-w/2,h,0).caja('lad','#a55a3c',.6,.9,.6,w*.3,h,-d*.2);}
    else{o.dosAguas('#c0603c',d+1,h*.5,w+.8,0,h-.03,0,Math.PI/2).caja('lad','#a55a3c',.6,1.5,.6,w*.28,h+.1,-d*.15);}
    const n=Math.max(1,Math.floor(w/1.9));for(let i=0;i<n;i++){const X=(i-(n-1)/2)*w/n;if(i===(n>>1)&&f)o.puerta(X,0,d/2+.02,1,2,['#6b3f22','#2f5d4a','#3c5a7a'][(R()*3)|0]);else o.ventana(X,1,d/2+.02,.75,1.1);}
    for(const s of[-1,1])o.ventana(s*(w/2+.02),1,0,.75,1.1,s*Math.PI/2);});
  const olivar=(o,cx,cz,nx,nz,p,s=1)=>{for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=cx+(i-(nx-1)/2)*p+rr(-.3,.3),z=cz+(j-(nz-1)/2)*p+rr(-.3,.3);V.arbol(o,'olivo',o.x+x,alto(o.x+x,o.z+z),o.z+z,s*rr(.85,1.1));}};
  // los árboles usan coordenadas del mundo
  const A=new Obra(); const arb=(t,x,z,s=1)=>V.arbol(A,t,x,alto(x,z),z,s);
  const Y=.42;

  /* 0 · Ciudad cabecera */ {
    const [x,z]=LUG[0],o=new Obra(x,z,Y);
    const p=['#efe0c2','#e3c9a4','#d9d8cc','#e8b98c','#c9d2c4','#f0e6d6'];
    [[-13,-10],[-15,-3],[-16,5],[-21,-10],[-23,-2],[-15,13],[-23,6],[-22,14],[-29,-9],[-30,1],[-30,10],[-9,14.5]].forEach(([a,b],i)=>casa(o,a,b,rr(4.4,5.8),rr(4,5),rr(2.9,3.8),p[i%6],a<-12&&b>-8?.0:0,i%3===1?'teja':'plano'));
    // palacio municipal con torre
    o.en(0,0,-9,0,1,()=>{o.caja('pie','#bdb3a2',11,.6,5.4,0,0,0).caja('rev','#f1e7d3',10,4.2,4.6,0,.6,0).caja('rev','#fff6e4',10.6,.35,5.1,0,4.7,0).caja('rev','#f1e7d3',10.2,.6,4.7,0,5.05,0);
      o.caja('rev','#f6ecd9',3,9.4,3,0,.6,1).caja('rev','#fff6e4',3.5,.3,3.5,0,7.4,1).caja('rev','#fff6e4',3.5,.35,3.5,0,10,1).caja('rev','#f6ecd9',2.1,1.5,2.1,0,10.3,1).g(new THREE.ConeGeometry(1.7,1.8,4),'teja','#a8502f',0,12.7,1,0,Math.PI/4);
      o.cil('luz','#fff',.72,.72,.12,0,8.55,2.5,24,Math.PI/2).barra('metal','#222',.05,[0,8.6,2.6],[0,9.1,2.6]).barra('metal','#222',.05,[0,8.6,2.6],[.3,8.5,2.6]);
      for(const s of[-1,1])for(let i=0;i<2;i++){o.ventana(s*(2.5+i*1.7),1.6,2.32,.9,1.9);o.cil('rev','#fff6e4',.17,.2,4,s*(1.75+i*1.7),.6,2.5,12);}
      o.puerta(0,.6,2.52,1.5,2.7).ventana(0,4.6,2.52,.9,1.6);for(let i=0;i<3;i++)o.caja('pie','#cfc6b6',4-i*.4,.2,.5,0,i*.2,3.7-i*.35);});
    // plaza
    o.cil('pie','#c9bda8',6.3,6.3,.12,0,-.02,1.5,40).cil('pie','#e6dcc8',2,2.2,.6,0,0,1.5,24).cil('liso','#5fa8c4',1.75,1.75,.06,0,.58,1.5,24).cil('pie','#e6dcc8',.3,.5,1.6,0,.5,1.5,12).cil('pie','#e6dcc8',.95,.3,.3,0,1.9,1.5,18);
    [[-5,-2],[5,-2],[-5,5],[5,5]].forEach(([a,b])=>o.faro(a,b)); [[-7,.5],[7,.5],[-3.6,6.6],[3.6,6.6]].forEach(([a,b])=>arb('arbol',x+a,z+b,.75));
    [[-3,4.4],[3,4.4]].forEach(([a,b])=>o.caja('mad','#8a5a34',1.5,.1,.5,a,.45,b).caja('mad','#8a5a34',1.5,.5,.08,a,.6,b-.22).caja('metal','#333',.08,.45,.4,a-.6,0,b).caja('metal','#333',.08,.45,.4,a+.6,0,b));
    [[-10,8],[10,-7],[-11,-7],[12,8]].forEach(([a,b])=>o.faro(a,b)); o.fin(esc);
    // letras gigantes DGO
    const L=letras(); pon(L,-51,.5,35.2,.12,1.12); const b=new Obra(-49.2,35,.1,.12); b.caja('pie','#cdbfa6',13,.55,2.4,0,0,0); for(let i=0;i<110;i++){const a=rr(-9,9),z=rr(2.1,3);b.barra('liso','#4d7a2c',.03,[a,0,z],[a,.5,z],4).bola('liso',['#e8483a','#f4c430','#e87fb0','#fff'][i%4],.16,a,.55,z,1,.7,1,8);}b.faro(8.4,.4,3); b.fin(esc);
    const d=dgo({},-58.6,35.6,.25,1.55,.4);d.userData.portada=true;
  }
  /* 3 · Marisol */ {
    const [x,z]=LUG[3],o=new Obra(x,z,0); const y0=(a,b)=>alto(x+a,z+b);
    const sombri=(a,b,c1,c2)=>{const y=y0(a,b);o.barra('mad','#e8dcc0',.06,[a,y-.2,b],[a+.25,y+2.7,b]);for(let k=0;k<8;k++)o.g(new THREE.ConeGeometry(1.6,.8,3,1,true,k*Math.PI/4,Math.PI/4),'tela',k%2?c1:c2,a+.25,y+2.6,b);};
    const repo=(a,b,c,r)=>o.en(a,y0(a,b),b,r,1,()=>{o.caja('tela',c,.8,.08,1.1,0,.35,.2).caja('tela',c,.8,1.1,.08,0,.35,-.4,0,-.55);for(const s of[-.4,.4])o.barra('mad','#c89b62',.04,[s,0,.7],[s,.4,-.3]).barra('mad','#c89b62',.04,[s,0,-.5],[s,.4,.6]);});
    sombri(-4,-1.2,'#e2402f','#fff4dc');sombri(1.2,-2,'#f0b429','#fff4dc');sombri(5.4,-1.4,'#2f86c4','#fff4dc');
    repo(-2.6,-.6,'#f2c94c',.2);repo(2.8,-1.2,'#eb5757',-.25);repo(6.9,-.6,'#56a8d8',-.3);
    // puesto de guardavidas
    o.en(-7.4,y0(-7.4,-1),-1,.25,1,()=>{for(const a of[-.8,.8])for(const b of[-.7,.7])o.barra('mad','#d8c7a4',.09,[a*1.3,-.3,b*1.3],[a,2.4,b]);o.caja('mad','#c94b34',2.1,.15,1.9,0,2.4,0).caja('mad','#f4e8cf',1.7,1.2,.1,0,2.55,-.8).caja('mad','#f4e8cf',.1,1.2,1.6,-.85,2.55,0).caja('mad','#f4e8cf',.1,1.2,1.6,.85,2.55,0).dosAguas('#c94b34',2.6,.8,2.4,0,3.9,0,0,'mad');for(const a of[-.8,.8])o.barra('mad','#d8c7a4',.06,[a,2.5,.7],[a,3.95,.7]);});
    o.bola('esmalte','#ef4a3a',.42,4.2,y0(4.2,.6)+.4,.6);
    o.en(9.6,y0(9.6,.4)+.05,.4,.5,1,()=>{o.bola('esmalte','#2b6ca3',1,0,.35,0,1.9,.55,.72,20).caja('mad','#e9d6ae',2.6,.1,.9,0,.72,0).caja('mad','#7a4d2b',.3,.12,1.2,-.4,.82,0).caja('mad','#7a4d2b',.3,.12,1.2,.6,.82,0);});
    o.fin(esc); dgo({anteojos:1,pose:'saluda'},x-.8,z-1.6,.1,.85,y0(-.8,-1.6)); const w=new Obra(x+13,z-3.4,alto(x+13,z-3.4));poste(w,'MARISOL',0,0,3.4,1);w.fin(esc);
    // recuerdo de los veranos de Maradona: cartel, arco y pelota en la arena
    const q=new Obra(x+2.6,z-5.2,alto(x+2.6,z-5.2));poste(q,['LA PLAYA QUE','ELIGIÓ MARADONA'],0,0,3.7,1.15,2.1);q.fin(esc);const ar=new Obra(x-2,z-4,alto(x-2,z-4));for(const s of[-1.5,1.5])ar.barra('esmalte','#fff',.08,[s,-.1,0],[s,1.9,0]).barra('esmalte','#fff',.045,[s,1.9,0],[s,0,-1]);ar.barra('esmalte','#fff',.08,[-1.5,1.9,0],[1.5,1.9,0]);for(let i=0;i<=10;i++)ar.barra('tela','#f4f0e6',.014,[-1.5+i*.3,1.9,0],[-1.5+i*.3,0,-1],3);for(let i=1;i<6;i++)ar.barra('tela','#f4f0e6',.014,[-1.5,1.9-i*.32,-i*.167],[1.5,1.9-i*.32,-i*.167],3);ar.fin(esc);
    const pb=lienzo(256,128,(g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#1a1a1a';for(let j=0;j<4;j++)for(let i=0;i<6;i++){g.beginPath();for(let k=0;k<5;k++)g.lineTo(i*43+(j%2)*21+Math.cos(k*1.257-1.57)*9,14+j*33+Math.sin(k*1.257-1.57)*9);g.fill();}}),pe=pon(new THREE.Mesh(new THREE.SphereGeometry(.34,24,16),new THREE.MeshPhysicalMaterial({map:tex(pb,false),roughness:.35,clearcoat:.5})),x+1.4,y0(1.4,-.3)+.32,z-.3);pe.castShadow=true;
  }
  /* 7 · Vivero */ {
    const [x,z]=LUG[7],o=new Obra(x,z-3.4,Y);
    for(const s of[-1,1])o.caja('lad','#a65f42',.8,3,.8,s*2.6,0,0).caja('pie','#d9cdb8',1,.2,1,s*2.6,3,0); o.caja('mad','#5a3a22',6.2,1,.25,0,3.2,0);signo('VIVERO MUNICIPAL',5.8,.8,x,Y+3.7,z-3.26);o.faro(-4,.2,2.6).faro(4,.2,2.6);
    o.en(-5.6,0,1.4,.3,1,()=>o.caja('mad','#9a6b40',2.4,.12,1,0,.95,0).caja('mad','#9a6b40',2.4,.1,.4,0,.5,.95).caja('mad','#9a6b40',2.4,.1,.4,0,.5,-.95).barra('mad','#6b4a30',.07,[-.8,0,-.9],[-.8,1,.4]).barra('mad','#6b4a30',.07,[.8,0,.9],[.8,1,-.4]));
    // juegos infantiles: tobogán y hamacas
    o.en(-2.3,-.1,2.1,.5,.8,()=>{for(const a of[-.45,.45])for(const c of[-1.5,-.7])o.barra('metal','#2c7fc0',.05,[a,0,c],[a,2.5,c]);o.caja('mad','#e9b93a',1,.1,.9,0,1.6,-1.1);for(let i=0;i<5;i++)o.barra('metal','#e9b93a',.04,[-.42,.3+i*.32,-1.55],[.42,.3+i*.32,-1.55]);o.caja('esmalte','#d8402f',.8,.07,2.5,0,.86,.55,0,.62);for(const a of[-.42,.42])o.caja('esmalte','#b52f20',.06,.22,2.5,a,.88,.55,0,.62);});
    o.en(1.9,-.1,1.9,-.15,.85,()=>{for(const a of[-1.4,1.4]){o.barra('metal','#3f8a3a',.06,[a,0,-.7],[a,2.3,0]).barra('metal','#3f8a3a',.06,[a,0,.7],[a,2.3,0]);}o.barra('metal','#3f8a3a',.07,[-1.4,2.3,0],[1.4,2.3,0]);for(const a of[-.6,.6]){for(const d of[-.24,.24])o.barra('metal','#777',.018,[a+d,2.3,0],[a+d,.62,.15],4);o.caja('mad','#d8402f',.6,.07,.3,a,.56,.15);}});
    // fogón y aro de básquet
    o.en(-4.1,-.05,3.1,.35,.9,()=>{o.caja('lad','#a65f42',1.5,.75,.9,0,0,0).caja('lad','#a65f42',1.5,.8,.2,0,.75,-.35).caja('luz','#fff',.9,.1,.4,0,.76,.1);for(let i=0;i<7;i++)o.barra('metal','#333',.02,[-.6+i*.2,1,-.2],[-.6+i*.2,1,.4],4);});
    o.en(-7.7,-.05,1.2,.55,.95,()=>{o.barra('metal','#4a4f55',.09,[0,0,0],[0,3.1,0]).barra('metal','#4a4f55',.07,[0,3,0],[0,3.2,.6]).caja('mad','#f6f2e6',1.7,1.1,.08,0,2.8,.6).caja('mad','#d8402f',.6,.06,.1,0,3.45,.62).caja('mad','#d8402f',.6,.06,.1,0,3,.62).g(new THREE.TorusGeometry(.34,.035,6,20),'metal','#e0661f',0,3,1.02,Math.PI/2);for(let i=0;i<8;i++){const a=i*.785;o.barra('tela','#fff',.014,[Math.cos(a)*.33,3,1.02+Math.sin(a)*.33],[Math.cos(a)*.2,2.5,1.02+Math.sin(a)*.2],3);}o.bola('liso','#d9702a',.24,.9,.24,1.3);});
    o.fin(esc); dgo({pose:'saluda'},x+4.6,z-2.2,-.2,.85,alto(x+4.6,z-2.2));
    [['pino',-5,-6.2],['eucalipto',7.6,-2.4],['pino',10.4,-1.2],['pino',6,-5.4],['eucalipto',11.4,-3.4],['arbusto',-7.6,.2]].forEach(([t,a,b])=>arb(t,x+a,z+b,.92));
  }
  let cAgua,caballo,biciF;
  /* 9 · Cascada */ {
    const [x,z]=LUG[9],o=new Obra(x,z,0);
    const roca=(a,y,b,s,c='#9a8c7a')=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;const k=R()*50;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i),n=1+.32*Math.sin(v.x*3+k)*Math.cos(v.y*4+k)*Math.sin(v.z*3.4)+.12*Math.sin(v.y*9+k);p.setXYZ(i,v.x*n,Math.round(v.y*n*4)/4*.5+v.y*n*.5,v.z*n);}g.computeVertexNormals();o.g(g,'roca',c,a,y,b,0,R()*6,0,s,s*rr(.75,1),s);};
    for(let i=0;i<9;i++)roca(-6+i*1.5,rr(.6,1.4),-2.4+rr(-.3,.3),rr(1.6,2.2),i%2?'#a39482':'#8e8272'); for(let i=0;i<7;i++)roca(-4.6+i*1.5,rr(3,3.4),-3,rr(1.3,1.8),'#ab9c88'); [[-4.6,1.2],[4.4,.8],[3.6,2.4],[-3.4,3],[5.6,-.6],[-6.2,-.4]].forEach(([a,b])=>roca(a,-.1,b,rr(.5,.95))); o.fin(esc);
    const cAg=lienzo(256,512,(g,W,H)=>{g.fillStyle='#9fd0de';g.fillRect(0,0,W,H);for(let i=0;i<420;i++){const X=R()*W,l=rr(40,200),Yy=R()*H;for(const d of[0,-H]){const q=g.createLinearGradient(0,Yy+d,0,Yy+d+l);q.addColorStop(0,'#fff0');q.addColorStop(.5,R()>.35?'#ffffffcc':'#5b9fb8aa');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(X,Yy+d,rr(1.5,6),l);}}});
    cAgua=cAg;const t1=tex(cAg),mA=new THREE.MeshStandardMaterial({map:t1,transparent:true,opacity:.92,roughness:.2,emissive:'#7fb6c8',emissiveIntensity:.18,side:THREE.DoubleSide});t1.repeat.set(1.4,.8);
    const pl=new THREE.PlaneGeometry(4.6,5.4,16,16),p=pl.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Yy=p.getY(i)/5.4+.5;p.setXYZ(i,X*(1+.18*(1-Yy)),p.getY(i),Math.cos(X*1.3)*.25+(1-Yy)*.9+(Yy>.93?-(Yy-.93)*18:0));}pl.computeVertexNormals();const ca=pon(new THREE.Mesh(pl,mA),x,2,z-.1);ca.receiveShadow=true;anim.push(t=>{t1.offset.y=t*.75;});
    const nb=lienzo(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#ffffffaa');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);}),mn=new THREE.SpriteMaterial({map:tex(nb,false),transparent:true,opacity:.35,depthWrite:false});
    for(let i=0;i<9;i++){const s=new THREE.Sprite(mn),a=rr(-2.4,2.4),f=R()*3;esc.add(s);anim.push(t=>{const k=(t*.35+f)%1;s.position.set(x+a,-.4+k*1.8,z+.6+k*.7);s.scale.setScalar((.8+k*2)*Math.sin(k*3.14));});}
    {const w=new Obra(x+1.3,z+4.3,Math.max(.3,alto(x+1.3,z+4.3)));poste(w,['CASCADA','CIFUENTES'],0,0,1.9,.75,.95);w.fin(esc);}
    dgo({anteojos:1},x-5.2,z+4.6,.35,.85,alto(x-5.2,z+4.6));[['arbusto',-7,1],['arbusto',6.6,-2.4],['arbol',-8.6,-1.6]].forEach(([t,a,b])=>arb(t,x+a,z+b,.8));
  }
  /* Paseo · Cascada La Escondida, escalonada, cerca de Irene */ {
    const [x,z]=LUG.esc,o=new Obra(x,z,0);
    const laja=(w,h,d,a,y,b,c)=>{const g=new THREE.BoxGeometry(w,h,d,16,3,6),p=g.attributes.position,k=R()*40;for(let i=0;i<p.count;i++){const X=p.getX(i),Y1=p.getY(i),Z=p.getZ(i),n=Math.sin(X*1.7+k)*.16+Math.sin(X*4.1+Y1*3+k)*.09;p.setXYZ(i,X+Math.sin(Z*2+Y1*4+k)*.14,Y1+Math.sin(X*2.3+Z*1.9+k)*.05,Z+n*(Z>0?1:.4));}g.computeVertexNormals();o.g(g,'roca',c,a,y+h/2,b);};
    [[10.4,1.5,3.4,0,2.1,-3.6,'#a89a86'],[9.4,1.5,3.6,.2,1,-2.5,'#97897a'],[8.6,1.7,3.6,-.1,-.4,-1.3,'#a39482'],[7.4,1.2,3,.2,-1.3,-.1,'#8b7f70']].forEach(v=>laja(...v));
    for(const s of[-1,1])for(let i=0;i<4;i++)o.bola('roca','#9a8d7b',rr(.7,1.2),s*rr(4.4,5.6),rr(0,.6),-3.6+i*1.5,1.2,.8,1,10);
    for(let i=0;i<9;i++)o.bola('roca','#8d8172',rr(.25,.5),rr(-3.6,4),-.45,rr(1.6,3),1.3,.6,1,9);
    o.fin(esc);
    // manto de agua que baja por los escalones
    const E=[[3.64,-5],[3.66,-1.95],[2.56,-1.62],[2.55,-.78],[1.36,-.42],[1.34,.42],[-.02,.8],[-.04,1.35],[-.62,1.62]],v=[],uv=[],ix=[],N=14;let l=0;E.forEach(([y,b],j)=>{if(j)l+=Math.hypot(y-E[j-1][0],b-E[j-1][1]);for(let i=0;i<=N;i++){const u=i/N*2-1,w=2.7+.14*j;v.push(u*w,y+.03*Math.sin(u*9+j),b+.14*Math.sin(u*5+j*1.3)+(j%2===0&&j?.1:0));uv.push((u+1)*.75,-l*.2);if(j&&i<N){const q=j*(N+1)+i,p=q-N-1;ix.push(p,q,p+1,p+1,q,q+1);}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const t2=tex(cAgua),m=pon(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t2,transparent:true,opacity:.93,roughness:.2,emissive:'#7fb6c8',emissiveIntensity:.18,side:THREE.DoubleSide})),x,0,z);m.receiveShadow=true;anim.push(t=>{t2.offset.y=t*.5;});
    const w=new Obra(x+1,z+4.1,Y);poste(w,['CASCADA','LA ESCONDIDA'],0,0,2.4,.9,.3);w.fin(esc);dgo({anteojos:1,pose:'saluda'},x-3.6,z+3.4,.3,.8,alto(x-3.6,z+3.4));
    [['arbol',-7.4,-2.6,.7],['arbusto',6.8,-1.4,.9],['arbusto',-6.4,-.4,.8]].forEach(([t,a,b,s])=>arb(t,x+a,z+b,s));for(let i=0;i<26;i++)V.mata(x+rr(3,6.6),.1,z+rr(4.2,5),rr(.8,1.4),.4,'#a9a45a');
  }
  /* 12 · Puente de Fierro y bici */ {
    const [x,z]=LUG[12],o=new Obra(x,z,Y);
    const bici=(o)=>{const az='#2a8fd0';for(const a of[-1.05,1.05]){o.g(new THREE.TorusGeometry(.68,.075,8,28),'liso','#161412',a,.72,0);for(let k=0;k<8;k++)o.barra('metal','#c8ccd0',.012,[a,.72,0],[a+Math.cos(k*.785)*.66,.72+Math.sin(k*.785)*.66,0],3);}
      [[[-1.05,.72,0],[-.2,.72,0]],[[-.2,.72,0],[-.5,1.7,0]],[[-1.05,.72,0],[-.45,1.55,0]],[[-.45,1.55,0],[.75,1.65,0]],[[-.2,.72,0],[.78,1.55,0]],[[1.05,.72,0],[.7,2,0]]].forEach(([a,b])=>o.barra('esmalte',az,.06,a,b,8));o.barra('metal','#ddd',.04,[.68,2,-.42],[.68,2,.42]).bola('liso','#1c1816',.2,-.52,1.78,0,1.5,.5,.8);};
    biciF=bici;
    for(const s of[-1.3,1.3]){const f='#8c4a34';o.barra('metal',f,.13,[-4.6,.2,s],[4.6,.2,s]).barra('metal',f,.11,[-3.4,2.6,s],[3.4,2.6,s]).barra('metal',f,.11,[-4.6,.2,s],[-3.4,2.6,s]).barra('metal',f,.11,[4.6,.2,s],[3.4,2.6,s]);
      for(let i=0;i<4;i++){const a=-3.4+i*1.7;o.barra('metal',f,.07,[a,.2,s],[a,2.6,s]).barra('metal',f,.07,[a,2.6,s],[a+1.7,.2,s]).barra('metal',f,.07,[a+1.7,2.6,s],[a,.2,s]);}o.barra('metal',f,.07,[3.4,.2,s],[3.4,2.6,s]);}
    for(let i=0;i<5;i++)o.barra('metal','#8c4a34',.07,[-3.4+i*1.7,2.6,-1.3],[-3.4+i*1.7,2.6,1.3]);for(let i=0;i<20;i++)o.caja('mad','#7a5a40',.34,.12,2.5,-4.6+i*.485,.25,0);
    for(const s of[-1,1])o.caja('pie','#b3a894',1.2,1.8,3.4,s*4.4,-1.6,0);
    // vías del tren: cruzan el puente y siguen sobre un terraplén a cada lado
    for(const r of[-.7,.7])o.caja('metal','#b4b7ba',14.6,.15,.13,0,.36,r);
    for(const s of[-1,1]){o.caja('pie','#a89c88',2.7,.32,3,s*5.95,-.07,0);for(let i=0;i<6;i++)o.caja('mad','#6b4e38',.3,.12,2.3,s*(4.95+i*.46),.24,0);}
    o.en(2.2,.37,.1,0,.95,()=>{});o.en(-5.9,-.05,3,.35,1,()=>bici(o));o.fin(esc);
    dgo({casco:1,anteojos:1,pose:'jarra'},x-3.9,z+3.3,.15,.85);const w=new Obra(x-.6,z+1.32,Y+2.5);poste(w,'PARAJE LA FE',0,0,3,.65,.3);w.fin(esc);
  }
  /* 16 · Parroquia */ {
    const [x,z]=LUG[16],o=new Obra(x,z,Y),c='#ece0c6';
    o.caja('pie','#c4b8a4',9,.5,11,0,-.1,-1).caja('rev',c,6.4,4.6,8.6,0,.4,-1.6).dosAguas('#a8553a',7.4,2.6,8.9,0,5,-1.6);
    for(const s of[-1,1]){o.caja('rev',c,2,3,7,s*4,.4,-1.6);for(let i=0;i<3;i++){o.ventana(s*5.02,1.3,-3.6+i*2,.6,1.4,s*Math.PI/2);o.caja('rev','#fff4dc',.35,4.4,.5,s*3.3,.4,-4.4+i*2.6);}}
    o.caja('rev','#f4e9d2',3.4,8,3,0,.4,2.4).caja('rev','#fff8e8',3.9,.3,3.5,0,5.2,2.4).caja('rev','#fff8e8',3.9,.35,3.5,0,8.3,2.4);for(const a of[-1.55,1.55])for(const b of[1.05,3.75])o.g(new THREE.ConeGeometry(.28,1.3,6),'rev','#fff4dc',a,9.3,b);
    o.g(new THREE.ConeGeometry(1.75,5.6,8),'teja','#7d8f88',0,11.4,2.4).barra('metal','#e0b84e',.07,[0,14,2.4],[0,15.6,2.4]).barra('metal','#e0b84e',.07,[-.45,15,2.4],[.45,15,2.4]);
    o.g(new THREE.CylinderGeometry(1,1,.3,24,1,false,0,Math.PI*2),'mad','#5a3420',0,2.6,3.85,Math.PI/2).caja('mad','#5a3420',2,2.2,.3,0,.4,3.85).cil('vent','#fff',.75,.75,.12,0,4.25,3.95,20,Math.PI/2);o.ventana(0,6.1,3.92,.8,1.5).ventana(-1.72,6.1,2.4,.7,1.4,-Math.PI/2);
    for(let i=0;i<4;i++)o.caja('pie','#d4c9b5',5-i*.5,.16,.6,0,-.05+i*.15,5.6-i*.42);o.faro(-3.6,4.6).faro(3.6,4.6);o.fin(esc);
    const d=dgo({reza:1,pose:'reza'},x-4.4,z+6,.35,.9);const r=new Obra();for(let i=0;i<14;i++){const a=i/14*6.28;r.bola('esmalte','#f3ecd0',.07,Math.cos(a)*.24,Math.sin(a)*.34-.35,0,1,1,1,8);}r.caja('esmalte','#e6d69c',.09,.5,.07,0,-1.25,0).caja('esmalte','#e6d69c',.32,.09,.07,0,-1,0);const g=new THREE.Group();r.fin(g);g.position.set(0,-.3,1.22);d.userData.C.add(g);arb('pino',x+7.4,z-1,1);arb('pino',x-7.4,z-3,1);
  }
  /* 18 · Fiesta del Olivo */ {
    const [x,z]=LUG[18],o=new Obra(x,z,Y);
    const puesto=(a,b,c,r=0)=>o.en(a,0,b,r,1,()=>{for(const X of[-1.3,1.3])for(const Z of[-.8,.8])o.barra('mad','#6f4d30',.07,[X,0,Z],[X,2.5+(Z<0?.4:0),Z]);for(let k=0;k<8;k++)o.g(new THREE.BoxGeometry(.38,.06,2.3),'tela',k%2?c:'#fff3dc',-1.33+k*.38,2.75,.1,.2);o.caja('mad','#9a6b40',2.7,.95,.8,0,0,.5);for(let k=0;k<6;k++)o.cil('esmalte',k%2?'#7f8f1c':'#b9a81e',.1,.11,.4,-1.1+k*.42,.95,.5,8).cil('liso','#4a2e18',.04,.04,.12,-1.1+k*.42,1.35,.5,6);});
    puesto(-3.6,1.6,'#3f8f3a',.12);puesto(0,2.2,'#c93a2c');puesto(3.6,1.6,'#d8a020',-.12);
    // botella gigante de aceite
    o.cil('pie','#d9cdb8',1.5,1.7,.5,0,0,-2.6,20).cil('esmalte','#8d9a1e',1,1,2.9,0,.5,-2.6,24).g(new THREE.CylinderGeometry(.32,1,.9,24),'esmalte','#8d9a1e',0,3.85,-2.6).cil('esmalte','#8d9a1e',.32,.32,.9,0,4.3,-2.6,16).cil('mad','#6b4326',.36,.36,.45,0,5.2,-2.6,14).cil('rev','#fff3d0',1.02,1.02,1.4,0,1.1,-2.6,24);
    o.fin(esc);const cs=cartel('OLIVO',1.6,.8,{f:'#fff3d0',c:'#4b6a14',marco:0});pon(cs,x,Y+1.85,z-1.55);const w=new Obra(x-2.4,z+4,Y);poste(w,['FIESTA PROVINCIAL','DEL OLIVO'],0,0,2.8,.9,.3);w.fin(esc);
    luces([x-7,4.6,z+3.4],[x,4.4,z+3.6],12);luces([x,4.4,z+3.6],[x+7,4.6,z+3.4],12);const q=new Obra();for(const a of[-7,0,7])q.barra('mad','#5b4029',.08,[x+a,0,z+3.5],[x+a,4.7,z+3.5]);q.fin(esc);
    dgo({sombrero:1},x+1.9,z+4,-.15,.85);[[-6,-2],[-3.4,-4],[3.4,-4],[6.4,-1.6],[8.6,2.4],[-9,-.6]].forEach(([a,b])=>arb('olivo',x+a,z+b,1.05));
  }
  /* 21 · Aniversario: la bandera sobre el empedrado */ {
    const [x,z]=LUG[21],o=new Obra(x,z,Y);for(let i=0;i<90;i++){const a=R()*6.28,d=Math.sqrt(R())*3.6;o.bola('pie',R()>.5?'#aaa59c':'#8d8982',rr(.35,.62),Math.cos(a)*d*1.15,(1-d/3.6)*1.1-.05,Math.sin(a)*d*.8,1.2,.6,1,8);}
    o.barra('mad','#8a5a30',.09,[1.3,.8,.6],[2.1,8,.2]).bola('metal','#e8c24a',.2,2.12,8.1,.2,1,1.5,1);o.faro(-5.6,-1).faro(5.4,-1.4);o.fin(esc);dgo({pose:'mastil'},x+.35,z+.1,.1,1,1.25);
    const cb=lienzo(1000,666,(g,W,H)=>{ // bandera distrital: franjas verticales y Cruz del Sur
      g.fillStyle='#033180';g.fillRect(0,0,W/3+1,H);g.fillStyle='#fefffb';g.fillRect(W/3,0,W/3+1,H);g.fillStyle='#33c9ff';g.fillRect(W*2/3,0,W/3+1,H);
      g.strokeStyle='#ffff1e';g.lineWidth=8;for(const[x1,y1,x2,y2]of[[166,110,892,528],[758,220,558,564]]){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}
      const e=(X,Y2,giro)=>{g.fillStyle='#cc9933';g.beginPath();for(let i=0;i<10;i++){const a=-1.5708+giro+i*.6283,q=i%2?14:36;g.lineTo(X+Math.cos(a)*q,Y2+Math.sin(a)*q);}g.fill();};e(166,110,0);e(758,220,.5);e(558,564,0);e(892,528,0);});
    const bg=new THREE.PlaneGeometry(4,2.6,24,8),b0=bg.attributes.position.array.slice(),bm=pon(new THREE.Mesh(bg,new THREE.MeshStandardMaterial({map:tex(cb,false),side:THREE.DoubleSide,roughness:.85})),x+4.05,Y+6.4,z+.25);bm.castShadow=true;
    anim.push(t=>{const p=bg.attributes.position;for(let i=0;i<p.count;i++){const X=b0[i*3]+2;p.setZ(i,Math.sin(X*1.8-t*4)*.13*X);p.setY(i,b0[i*3+1]+Math.sin(X*1.2-t*3)*.05*X-X*.06);}p.needsUpdate=true;bg.computeVertexNormals();});
    banderines([x-7,4.4,z-2],[x-2,5.4,z-2.6],10);banderines([x-2,5.4,z-2.6],[x+7,4.4,z-2],14);{const q=new Obra();for(const[a,h,c]of[[-7,4.5,-2],[-2,5.5,-2.6],[7,4.5,-2]])q.barra('mad','#5b4029',.08,[x+a,0,z+c],[x+a,h,z+c]);q.fin(esc);}
  }
  const vias=(o,l,z)=>{for(let i=-l;i<=l;i+=.75)o.caja('mad','#5d4633',.3,.12,2.3,i,0,z);for(const s of[-.7,.7])o.caja('metal','#9a9a9c',l*2,.14,.12,0,.12,z+s);};
  const loco=(o)=>{const n='#23262a',r='#a3281e';o.cil('metal',n,.85,.85,3.6,.9,-.35,0,24,0,Math.PI/2);o.p; o.caja('metal',n,2,2.3,2,-1.9,.75,0).caja('metal',r,2.5,.16,2.4,-1.9,3.05,0).caja('metal',n,5.8,.3,1.7,.1,.6,0).cil('metal',n,.24,.2,.9,2.1,2.2,0,14).cil('metal',n,.4,.24,.4,2.1,3,0,14).bola('metal','#d8a83c',.36,.6,2.35,0,1,1,1,14).bola('metal',n,.3,-.4,2.35,0).cil('luz','#fff',.26,.26,.2,2.75,1.9,0,16,0,Math.PI/2).cil('metal','#d8a83c',.88,.88,.12,1.7,1.4,0,24,0,Math.PI/2).cil('metal','#d8a83c',.88,.88,.12,-.2,1.4,0,24,0,Math.PI/2);
    for(const s of[-1,1]){for(let i=0;i<3;i++)o.g(new THREE.TorusGeometry(.55,.1,8,24),'metal',r,-1.7+i*1.35,.68,s*.86).cil('metal','#6b1a13',.16,.16,.16,-1.7+i*1.35,.6,s*.86,10,Math.PI/2);for(let i=0;i<3;i++)for(let k=0;k<4;k++)o.barra('metal',r,.04,[-1.7+i*1.35-Math.cos(k*.785)*.52,.68-Math.sin(k*.785)*.52,s*.86],[-1.7+i*1.35+Math.cos(k*.785)*.52,.68+Math.sin(k*.785)*.52,s*.86],4);o.barra('metal','#c9ccd0',.07,[-1.7,.5,s*1],[2.3,.5,s*1]).caja('vent','#fff',.9,.8,.06,-1.9,1.9,s*1.01);}
    for(let i=0;i<5;i++)o.barra('metal',r,.05,[2.9,.75,-.8+i*.4],[3.7,.15,-.6+i*.3]);o.caja('metal',r,.2,.3,2,2.9,.6,0);};
  const humo=(X,Y2,Z)=>{const nb=lienzo(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);}),tx=tex(nb,false);for(let i=0;i<8;i++){const m=new THREE.SpriteMaterial({map:tx,transparent:true,color:'#d8cfc6',depthWrite:false}),s=new THREE.Sprite(m);esc.add(s);anim.push(t=>{const k=(t*.22+i/8)%1;s.position.set(X-k*k*3.4,Y2+k*4.2,Z);s.scale.setScalar(.6+k*2.6);m.opacity=.5*Math.sin(Math.min(1,k*6)*1.57)*(1-k);});}};
  /* 22 · Estación */ {
    const [x,z]=LUG[22],o=new Obra(x,z,Y);
    o.caja('lad','#b5553c',8.4,3.2,2.8,-.4,.45,-1.9).caja('pie','#d8ccb8',9.6,.45,5,-.4,-.05,-1).dosAguas('#7f8a86',3.6,1.4,9.2,-.4,3.6,-1.9,Math.PI/2).g(new THREE.BoxGeometry(9.2,.12,2.2),'teja','#7f8a86',-.4,3.25,.45,.13);
    for(let i=0;i<5;i++)o.barra('metal','#2f4a3c',.08,[-4.4+i*2,.4,1.2],[-4.4+i*2,3.15,1.2]);[-3.4,-1.6,1,2.8].forEach(a=>o.ventana(a,1.2,-.48,.8,1.3,0,'#2f4a3c'));o.puerta(-.3,.45,-.48,1.2,2.2,'#2f4a3c');o.cil('luz','#fff',.42,.42,.1,3.6,2.4,1.1,20,Math.PI/2);o.faro(-5.4,1.4,3).faro(4.8,1.4,3);
    o.en(0,-.02,2.7,0,1,()=>vias(o,7,0));o.fin(esc);signo('ESTACIÓN FARO',4,.75,x-.4,Y+3.75,z+1.62);dgo({pose:'saluda'},x-3,z+.5,.15,.75,Y+.42);
  }
  /* 34 · Turismo rural */ {
    const [x,z]=LUG[34],o=new Obra(x,z,Y);casa(o,-3,-4,5.4,3.6,2.8,'#f0dcc0',0,'teja');for(let i=0;i<4;i++)o.barra('mad','#6f4d30',.09,[-5.4+i*1.6,0,-.9],[-5.4+i*1.6,2.5,-.9]);o.g(new THREE.BoxGeometry(6.2,.1,1.8),'teja','#b45a3a',-3,2.6,-1.3,.14);
    // combi
    o.en(2.2,0,2.2,-.12,1.12,()=>{o.caja('esmalte','#e8c65a',4.4,.85,1.9,0,.45,0).caja('esmalte','#f6f1e4',4.3,1.05,1.8,-.05,1.3,0).caja('esmalte','#8c9296',4,.12,1.7,-.05,2.35,0);for(let i=0;i<3;i++)for(const s of[-1,1])o.caja('metal','#2e3b44',1.02,.6,.04,-1.45+i*1.25,1.55,s*.91);o.caja('metal','#2e3b44',.04,.65,1.5,2.11,1.5,0).caja('metal','#3a3a3a',.2,.3,1.9,2.25,.4,0).caja('metal','#3a3a3a',.2,.3,1.9,-2.25,.4,0).bola('luz','#fff',.16,2.22,.95,.6).bola('luz','#fff',.16,2.22,.95,-.6);for(const a of[-1.35,1.35])for(const s of[-1,1])o.cil('liso','#1a1816',.46,.46,.3,a,.31,s*.85,20,Math.PI/2).cil('metal','#c9ccd0',.22,.22,.32,a,.31,s*.85,14,Math.PI/2);});
    // molino aguatero
    const mo=()=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])o.barra('metal','#8d9396',.07,[5.6+a,0,-4+b],[5.6+a*.15,7.6,-4+b*.15]);for(const h of[2,4,6])for(let k=0;k<4;k++){const q=1-h/7.6*.85,c=[[-1,-1],[1,-1],[1,1],[-1,1]],a=c[k],b=c[(k+1)%4];o.barra('metal','#8d9396',.04,[5.6+a[0]*q,h,-4+a[1]*q],[5.6+b[0]*q,h,-4+b[1]*q],4);}};mo();
    o.fin(esc);signo('TURISMO RURAL',2.6,.42,x+2.35,Y+1.3,z+3.32,-.12,{f:'#e8c65a',c:'#3a2412',marco:0});
    const r=new Obra();for(let k=0;k<16;k++){const a=k*.3927;r.g(new THREE.BoxGeometry(.34,1.15,.03),'metal','#d9dcdc',Math.sin(a)*1,Math.cos(a)*1,0,0,.35,-a);}r.bola('metal','#8d9396',.2,0,0,0);const gr=new THREE.Group();r.fin(gr);pon(gr,x+5.6,Y+7.8,z-3.4);anim.push(t=>gr.rotation.z=t*1.4);
    dgo({anteojos:1,pose:'jarra'},x-2.2,z+3,.2,.95);[[-7,-1],[-7.6,3],[-5,5.6],[-9,-5],[1.4,-7],[7.8,.6],[-10.6,1]].forEach(([a,b])=>arb('olivo',x+a,z+b,1));
  }
  /* 40 · Museo con el megaterio */ {
    const [x,z]=LUG[40],o=new Obra(x,z,Y),c='#e6d2b0';o.caja('pie','#c4b8a4',10.4,.5,4.6,0,-.05,-2).caja('rev',c,9.8,3.8,3.8,0,.4,-2.2).caja('rev','#fff3da',10.3,.3,4.3,0,4,-2.2).dosAguas('#fff3da',4,1,.5,0,4.6,-.1,0,'rev').caja('rev',c,10,.6,.3,0,4.3,-.2);for(const a of[-4.4,-2.6,2.6,4.4])o.cil('rev','#fff3da',.2,.24,3.6,a,.4,.05,14);[-3.5,3.5].forEach(a=>o.ventana(a,1.3,-.28,1,1.7));o.puerta(0,.45,-.28,1.6,2.6);o.faro(-5.6,1.6).faro(5.6,1.6);
    // esqueleto
    const h='#efe4c8';o.en(3.1,0,2.3,-.5,.92,()=>{o.caja('pie','#a89c88',4.4,.3,2,0,-.05,0);let q=null;const E=[[-1.9,.5],[-1.4,1.1],[-.9,1.8],[-.3,2.5],[.2,3.1],[.6,3.7],[.95,4.1]];E.forEach(([a,b],i)=>{o.bola('liso',h,.2,a,b,0,1,1,1,8);if(q)o.barra('liso',h,.1,[...q,0],[a,b,0]);q=[a,b];if(i>1&&i<6)for(const s of[-1,1]){const t=new THREE.TorusGeometry(.62-.04*i,.055,6,12,Math.PI*.9);o.g(t,'liso',h,a+.4,b-.1,s*.12,0,s>0?-1.2:1.2+Math.PI,-.6);}});
      o.bola('liso',h,.42,1.35,4.35,0,1.35,.85,.8).g(new THREE.ConeGeometry(.24,.7,8),'liso',h,1.95,4.15,0,0,0,-1.75).bola('liso','#2a2018',.1,1.5,4.45,.3);for(const s of[-1,1]){o.barra('liso',h,.13,[-1,1.6,s*.3],[-.5,.9,s*.6]).barra('liso',h,.12,[-.5,.9,s*.6],[-.8,.3,s*.6]).barra('liso',h,.11,[.5,3.4,s*.3],[1.3,2.7,s*.6]).barra('liso',h,.1,[1.3,2.7,s*.6],[2,3.1,s*.55]);for(let k=0;k<3;k++)o.barra('liso',h,.045,[2,3.1,s*.55],[2.5,3-k*.16,s*(.4+k*.14)]);}});
    o.fin(esc);signo('MUSEO REGIONAL',4.6,.6,x,Y+4.62,z+.24,0,{f:'#fff3da',c:'#5a3a20',marco:0});dgo({pose:'saluda'},x-2.4,z+2.6,.2,.85);
  }
  /* 51 · Tren */ {
    const [x,z]=LUG[51],o=new Obra(x,z,Y);vias(o,8.5,0);o.en(3,.15,0,0,1.15,()=>loco(o));o.en(-3.2,.15,0,0,1.15,()=>{o.caja('mad','#7a2d20',4.2,1.9,1.9,0,.85,0).caja('metal','#3a3e42',4.6,.14,2.2,0,2.75,0);for(let i=0;i<4;i++)for(const s of[-1,1])o.caja('vent','#fff',.62,.75,.06,-1.5+i,1.6,s*.96);for(const a of[-1.3,1.3])for(const s of[-1,1])o.cil('metal','#2a2c30',.42,.42,.14,a,.32,s*.84,18,Math.PI/2);});
    o.faro(7.4,2.6,3);o.fin(esc);humo(x+5.4,Y+4.2,z);const w=new Obra(x-2.1,z+3.9,Y);poste(w,['SAN ROMÁN · CALVO','EL ZORRO · EL PERDIDO','APARICIO · IRENE'],0,0,3.1,1.1,.25);w.fin(esc);dgo({pose:'saluda'},x+2.6,z+2.8,.1,.9);
  }
  /* 58 · Colectividades y Primavera */ {
    const [x,z]=LUG[58],o=new Obra(x,z,Y);o.caja('mad','#8a5f3c',8,.9,4.2,0,0,-2).caja('mad','#4a3222',8.4,4.4,.3,0,.9,-4.2);for(const a of[-4,4])o.barra('metal','#33363a',.14,[a,0,.1],[a,5.6,.1]).barra('metal','#33363a',.14,[a,0,-4],[a,5.6,-4]).barra('metal','#33363a',.1,[a,5.6,.1],[a,5.6,-4]);o.barra('metal','#33363a',.12,[-4,5.6,.1],[4,5.6,.1]);for(let i=0;i<6;i++)o.cil('metal','#222',.2,.28,.5,-3+i*1.2,4.95,.1,10).cil('luz','#fff',.22,.22,.06,-3+i*1.2,4.9,.1,10);
    [['#0a8f4a','#fff','#d3322a'],['#c8262a','#f5c21c','#c8262a'],['#73b2e4','#fff','#73b2e4'],['#2340a0','#fff','#d3322a']].forEach((c,i)=>{const X=[-9,-6.4,4.9,7.5][i];o.barra('mad','#8a6a48',.07,[X,0,2.6],[X,5,2.6]);c.forEach((k,j)=>o.g(new THREE.BoxGeometry(.7,1.3,.04),'tela',k,X+.4+j*.7,4.2,2.6,0,.1*j));});
    for(let i=0;i<26;i++){const a=rr(-6.5,6.5),b=rr(1.4,3.6);o.barra('liso','#4d7a2c',.03,[a,0,b],[a,.45,b],4).bola('liso',['#e8483a','#f4c430','#e87fb0','#fff'][i%4],.15,a,.5,b,1,.7,1,8);}
    o.fin(esc);banderines([x-4,6.4,z+.1],[x+4,6.4,z+.1],14);signo(['FIESTA DE LAS','COLECTIVIDADES'],4.6,1.3,x,Y+4.05,z-4.02,0,{f:'#7a1f3a'});dgo({pose:'saluda'},x-1.6,z-1.4,.15,.95,Y+.9);dgo({sombrero:1,piel:'o',pose:'jarra'},x+1.7,z-1.6,-.15,.9,Y+.9);LAMP.push(new THREE.Vector3(x,4,z));
  }
  /* 62 · Fiesta de las Llanuras */ {
    const [x,z]=LUG[62],o=new Obra(x,z,Y);
    const cab=(a,b,r,c,cr,w=o)=>(o=>o.en(a,0,b,r,1,()=>{o.bola('liso',c,.72,0,1.75,0,1.7,.95,.85,18).barra('liso',c,.36,[.85,1.95,0],[1.5,2.65,0],12).bola('liso',c,.34,1.8,2.72,0,1.6,.78,.75,14).bola('liso',cr,.2,2.24,2.58,0,1,.85,.9,10);for(const s of[-1,1]){o.g(new THREE.ConeGeometry(.1,.32,6),'liso',c,1.48,3.05,s*.15);o.barra('liso',c,.15,[.8,1.5,s*.35],[.95,.75,s*.36],8).barra('liso',c,.1,[.95,.75,s*.36],[.88,.1,s*.36],8).barra('liso',c,.18,[-.85,1.6,s*.36],[-1,.8,s*.36],8).barra('liso',c,.1,[-1,.8,s*.36],[-.88,.1,s*.36],8).cil('liso','#241a14',.13,.15,.16,.88,0,s*.36,8).cil('liso','#241a14',.13,.15,.16,-.88,0,s*.36,8);}
      for(let i=0;i<7;i++)o.bola('liso',cr,.17,.8+i*.1,2.35+i*.115,0,.8,1.3,.6,8);o.barra('liso',cr,.13,[-1.15,2,0],[-1.6,.9,0],8);o.caja('tela','#a3281e',1,.12,1.35,0,2.32,0).bola('liso','#5a3420',.4,0,2.5,0,1.1,.35,1);}))(w);caballo=cab;
    cab(3,.6,2.7,'#8a5230','#1f1612');cab(-3.8,-1.4,.5,'#d9c8ac','#6b5a48');for(let i=0;i<11;i++){const a=-7+i*1.4;o.cil('mad','#7a5a3e',.11,.13,1.7,a,0,-3.8,8);if(i<10)for(const h of[.6,1.2])o.barra('mad','#8f6d4c',.07,[a,h,-3.8],[a+1.4,h,-3.8]);}
    for(let i=0;i<9;i++)o.bola('pie','#8d857a',.26,-.3+Math.cos(i*.7)*.85,.05,2.3+Math.sin(i*.7)*.85,1,.8,1,8);for(let i=0;i<5;i++)o.barra('mad','#4a3020',.1,[-.3+Math.cos(i*1.25)*.6,.1,2.3+Math.sin(i*1.25)*.6],[-.3,.75,2.3]);
    casa(o,-6.6,-6.4,4.6,3.2,2.5,'#cfa77c',.1,'teja');o.fin(esc);
    const fm=new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.5,.35),transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}),fs=[];for(let i=0;i<5;i++){const f=pon(new THREE.Mesh(new THREE.ConeGeometry(.3,1.2,8),fm),x-.3+rr(-.3,.3),Y+.7,z+2.3+rr(-.3,.3));fs.push(f);}anim.push(t=>fs.forEach((f,i)=>{f.scale.set(.8+.2*Math.sin(t*9+i),.8+.35*Math.sin(t*11+i*2),1);f.rotation.y=t*2+i;}));LAMP.push(new THREE.Vector3(x-.3,1.8,z+2.6));
    dgo({sombrero:1,pose:'saluda'},x-2.3,z+2.6,.35,.9);const w=new Obra(x+.4,z-3,Y);poste(w,['FIESTA DE LAS','LLANURAS'],0,0,2.9,1.1,3.1);w.fin(esc);
  }
  /* relieve modelado: malla de altura con color por vértice */
  const relieve=(x,z,w,d,cz,hf,cf)=>{const nx=Math.round(w*3.2),nz=Math.round(d*3.2),g=new THREE.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,co=new Float32Array(p.count*3),c=new THREE.Color();for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i)+cz,h=hf(a,b);p.setXYZ(i,a,h,b);uv.setXY(i,a/6,b/6);cf(c,a,b,h);co[i*3]=c.r;co[i*3+1]=c.g;co[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(co,3));g.computeVertexNormals();const m=pon(new THREE.Mesh(g,matSuelo),x,0,z);m.castShadow=m.receiveShadow=true;return m;};
  /* 5 · Río Quequén Salado: dique escalonado, pilares y ruinas */ aparte(()=>{
    const [x,z]=LUG[5],W0=-5.6,W1=4.8,cr=2.1;
    const hf=(a,b)=>{const e=ss(9.6,7,Math.abs(a))*ss(-6.2,-5.1,b),top=1.1*ss(-3.7,-4.7,b)+2.55+.35*Math.sin(a*.9+1)+.25*Math.sin(b*1.7+a)+(a>5?.5:0),can=ss(W0-.7,W0,a)*ss(W1+.7,W1,a);
      let h=lerp(-2.4,top,e*ss(3.9,.2,b+.35*Math.sin(a*2.3)));return lerp(h,b<-.6?.9:-2.2,can*ss(-4.3,-3.5,b));};
    const v1=new THREE.Color('#8f9a4c'),v2=new THREE.Color('#c3a253'),v3=new THREE.Color('#a8977c');
    relieve(x,z,20,11.2,-1,hf,(c,a,b)=>{const pe=Math.hypot(hf(a+.25,b)-hf(a-.25,b),hf(a,b+.25)-hf(a,b-.25))/.5;c.copy(v1).lerp(v2,.5+.5*Math.sin(a*1.1+b*1.6)).lerp(v3,ss(.7,1.4,pe));});
    // agua embalsada detrás del dique
    const em=pon(new THREE.Mesh(new THREE.PlaneGeometry(W1-W0+.8,3.7),new THREE.MeshPhysicalMaterial({color:'#4a7f95',roughness:.1})),x+(W0+W1)/2,cr+.02,z-2.6);em.rotation.x=-Math.PI/2;em.receiveShadow=true;
    const o=new Obra(x,z,0),H='#9a9284',N=5,al=(cr+.5)/N,an=.68;
    // dique: escalones a la izquierda, rampas entre contrafuertes a la derecha
    o.caja('rev',H,W1-W0,3.4,.8,(W0+W1)/2,cr-3.42,-.75);
    for(let i=0;i<N;i++)o.caja('rev',i%2?'#8d8576':'#a39a86',W1-W0,3,an+.05,(W0+W1)/2,cr-al*(i+1)-3,-.35+an*(i+.5));
    const rl=Math.hypot(an*N,al*N),ra=Math.atan2(al*N,an*N);
    for(const a of[-4.3,.35,2.5,4.7])o.caja('rev','#6d5f50',.34,.8,rl+.5,a,cr-al*N/2-.2,-.4+an*N/2,0,ra).caja('rev','#6d5f50',.34,.8,.5,a,cr-.35,-.6);
    for(let i=0;i<34;i++){const k=(R()*N)|0;o.bola('tela',i%3?'#9a9a3c':'#6f7a34',rr(.12,.3),[-4.3,.35,2.5,4.7][i%4]+(i%8<4?.28:-.28),cr-al*(k+1)+.02,-.35+an*(k+rr(.1,.95)),1.6,.22,1,7);}
    // pilares del viejo dique
    for(const[a,h]of[[-3.4,1.7],[-.5,2.1],[2.5,2.5]])o.caja('lad','#8d7258',.46,h,.7,a,cr-.05,-1).caja('lad','#8d7258',.4,h-.28,.62,a+.52,cr-.05,-1).caja('lad','#75604c',1,h*.45,.5,a+.26,cr-.05,-1).caja('rev','#77695a',.54,.12,.78,a,cr+h-.05,-1);
    // ruinas del fondo, a la izquierda
    o.en(-6.6,2.3,-2.6,.15,1,()=>{const c='#8d7258';o.caja('lad',c,3,1.1,.4,0,-.6,0);for(const[a,h]of[[-1.4,1.9],[-.6,1.4],[.2,1.8],[.9,1.35],[1.4,2]])o.caja('lad',c,.42,h,.46,a,-.6,0);});
    // ruinas de la derecha
    o.en(6,2.2,-.2,-.12,1,()=>{const c='#8b8172';o.caja('rev',c,.45,2.7,2.4,-1.15,-1.2,0).caja('rev',c,.8,2.9,.42,-.8,-1.2,1.1).caja('rev',c,.75,2.1,.42,.75,-1.2,1.1).caja('rev',c,1,.4,.42,.05,-1.2,1.1).caja('rev',c,.45,1.5,2.2,1.15,-1.2,0);
      const t=new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(2.4,0),new THREE.Vector2(1.7,.45),new THREE.Vector2(1.3,1),new THREE.Vector2(.9,1.3),new THREE.Vector2(.35,.7)]),{depth:.42,bevelEnabled:false});o.g(t,'rev',c,-1.35,1.5,1.05,0,Math.PI/2);o.caja('lad','#a5563a',.8,.3,.44,-.8,1.62,1.1,0,0,.08);});
    // muro de ladrillo con arco, en la orilla izquierda
    o.en(-7.1,.2,3.3,.75,1,()=>{const s=new THREE.Shape([[-1.5,0],[-1.5,3.1],[-1.1,3.5],[-.5,3.3],[.1,3.45],[.7,2.9],[1.1,3],[1.5,2.3],[1.5,0],[.75,0]].map(q=>new THREE.Vector2(...q)));s.lineTo(.75,1.5);s.absarc(0,1.5,.75,0,Math.PI,false);s.lineTo(-.75,0);o.g(new THREE.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false}),'lad','#b4694b',0,-.6,0);
      for(let i=0;i<9;i++){const q=i/8*Math.PI;o.caja('lad','#8c4630',.2,.32,.55,Math.cos(q)*.88,.74+Math.sin(q)*.88,.22,0,0,q-Math.PI/2);}for(let i=0;i<3;i++)o.caja('pie','#a39a88',1.4,.28,.5,0,-.1-i*.22,.7+i*.45);});
    // piedras y espuma al pie
    for(let i=0;i<22;i++){const a=rr(-7,6.6);o.bola('roca','#8f8473',rr(.2,.5),a,-.55,a<W0||a>W1?rr(2.2,3.6):rr(3.1,3.7),1.4,.7,1,8);}
    for(let i=0;i<46;i++)o.bola('liso','#f2f8f8',rr(.1,.26),rr(-5.4,4.6),-.52,rr(3,3.5),1.7,.35,1,7);
    for(const[a,b,q]of[[-5.4,5.9,1],[-4.2,6.4,.7],[5.2,5.7,.95],[6.4,5.4,.8],[4,6.3,.55]])o.g(new THREE.DodecahedronGeometry(q,1),'roca','#8b7a68',a,-.35,b,a,b,0,1.5,.8,1);
    // poste de luz sobre la barranca
    o.barra('mad','#5b4632',.06,[7.6,1.5,-3.2],[7.6,5.6,-3.2]).barra('mad','#5b4632',.045,[7.1,5.2,-3.2],[8.1,5.2,-3.2]);
    [['arbusto',7.4,-1.8,.8],['arbusto',5.9,-3.6,.95],['arbusto',3.6,-5,.8],['arbusto',.6,-5,.7],['arbusto',-2.6,-5,.75],['eucalipto',-7.5,-2.4,.62]].forEach(([t,a,b,s])=>V.arbol(o,t,x+a,Math.max(hf(a,b),.4)-.05,z+b,s));
    o.fin(esc);
    // manto de agua que baja por el dique
    const v=[],uv=[],ix=[],co=[],n=36,F=[];F.push([cr+.05,-1.2],[cr+.06,-.4]);for(let i=0;i<N;i++){const zz=-.3+an*i;F.push([cr-al*(i+1)+.07,zz+.12],[cr-al*(i+1)+.05,zz+an-.03]);}F.push([-.62,-.3+an*N+.1]);let l=0;
    F.forEach(([y,b],j)=>{if(j)l+=Math.hypot(y-F[j-1][0],b-F[j-1][1]);for(let i=0;i<=n;i++){const a=lerp(W0,W1,i/n),r=0,yr=0;v.push(a,y+.02*Math.sin(a*9+j),b);{const q=j<2?.72:j%2?.62:1.05;co.push(q*.9,q*.97,q);}uv.push(a*.28,-l*.2);if(j&&i<n){const q=j*(n+1)+i,p=q-n-1;ix.push(p,q,p+1,p+1,q,q+1);}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(co,3));g.setIndex(ix);g.computeVertexNormals();const t3=tex(cAgua),ma=pon(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t3,vertexColors:true,transparent:true,opacity:.9,roughness:.2,emissive:'#7fb6c8',emissiveIntensity:.05,side:THREE.DoubleSide})),x,0,z);ma.receiveShadow=true;anim.push(t=>{t3.offset.y=t*.55;});
    for(let i=0;i<34;i++){const a=rr(-7,7),b=rr(6.9,7.8);V.mata(x+a,alto(x+a,z+b),z+b,rr(.5,.95),.4,i%3?'#a9a45a':'#8fa04a');}
    for(let i=0;i<40;i++){const a=(R()>.4?1:-1)*rr(5.8,8.6),b=rr(-3.6,1.6);V.mata(x+a,hf(a,b),z+b,rr(.5,.9),.4,'#c9ab5a');}
    // paseo en kayak: van y vuelven por el río
    const ruta=new THREE.CatmullRomCurve3([[-3,4.5],[-2.2,4.85],[0,4.95],[3,4.85],[7,4.75],[9.6,3.4],[11.3,2.2],[11.5,1.3],[10.4,1.4],[8.6,2.9],[6.6,3.9],[3,4.2],[0,4.15],[-2.3,4.12]].map(q=>new THREE.Vector3(x+q[0],0,z+q[1])),true);ruta.arcLengthDivisions=400;
    [['#e8432e','#f2bd1d',.1],['#f2bd1d','#e8432e',.58]].forEach(([c,ro,f0],i)=>{const G=new THREE.Group(),k=new Obra();
      k.bola('esmalte',c,1,0,.08,0,1.55,.24,.4,26).bola('esmalte','#fff6e4',1,0,.1,0,1.4,.235,.33,24).bola('liso','#2a211c',.46,-.12,.27,0,1.15,.24,.62,16).caja('esmalte',c,.5,.02,.1,1,.3,0);k.fin(G);
      const d=crearDgo({pose:'manubrio',color:ro,casco:1});d.scale.setScalar(.46);d.rotation.y=Math.PI/2;d.position.set(-.2,.08,0);G.add(d);
      const r=new Obra();r.barra('metal','#e9e4d8',.028,[0,0,-1.15],[0,0,1.15],8);for(const e of[-1,1])r.bola('esmalte',ro,.2,0,0,e*1.25,.35,.7,1.3,10);const re=new THREE.Group();r.fin(re);re.position.set(.42,.74,0);G.add(re);esc.add(G);
      anim.push(t=>{const u=(t*.036+f0)%1,p=ruta.getPointAt(u),q=ruta.getTangentAt(u),m=t*2.6+i*2;G.position.set(p.x,AGUA+.02+Math.sin(t*1.7+i)*.025,p.z);G.rotation.set(Math.sin(m)*.05,Math.atan2(-q.z,q.x),0,'YXZ');re.rotation.set(Math.sin(m)*.42,Math.cos(m)*.3,0);});});
    const w=new Obra(x+1.26,z-.72,2.05);poste(w,['EX USINA','HIDROELÉCTRICA'],0,0,2.55,.85,.85);w.fin(esc);dgo({pose:'saluda'},x-2.2,z+7.1,.2,.55,alto(x-2.2,z+7.1));
  });
  /* Las Quebradas: valle, arroyo y rural bike */ {
    const [x,z]=LUG.quebradas,vx=b=>1.4*Math.sin(b*.38)-.6;
    const hf=(a,b)=>{const d=Math.abs(a-vx(b)),f=ss(7.5,-2.5,b),e=ss(19,13.5,Math.abs(a))*ss(-17,-13,b)*ss(9.5,7,b);const loma=ss(1.1,6.8,d)*(4.4+1.1*Math.sin(b*.55+a*.3)+.8*Math.sin(a*.5))*(.18+.82*f);return -.15+e*(.62+loma+.16*Math.sin(a*2.1+b)*Math.sin(b*1.7)*ss(1,3,d));};
    const cur=new THREE.CatmullRomCurve3([[-15,3.4],[-10.5,.6],[-6,1.8],[-2.6,3.9],[.4,4.4],[3.4,3],[7,.4],[11,.8],[15.5,3]].map(q=>new THREE.Vector3(q[0],0,q[1]))),pt=cur.getSpacedPoints(160),dS=(a,b)=>{let m=99;for(const q of pt)m=Math.min(m,Math.hypot(q.x-a,q.z-b));return m;};
    const k1=new THREE.Color('#94a24e'),k2=new THREE.Color('#b27a4a'),k3=new THREE.Color('#d9bd8c');
    relieve(x,z,38,27,-3.6,hf,(c,a,b)=>{const pe=Math.hypot(hf(a+.3,b)-hf(a-.3,b),hf(a,b+.3)-hf(a,b-.3))/.6;c.copy(k1).lerp(k2,ss(.45,.95,pe)).multiplyScalar(.9+.16*Math.sin(hf(a,b)*7)*ss(.45,.9,pe));c.lerp(k3,ss(.95,.45,dS(a,b)));});
    // arroyo
    const v=[],ix=[];for(let i=0;i<=60;i++){const b=-15+i*.38,w=(.62+.12*Math.sin(i))*ss(60,50,i)+.02;for(const s of[-1,1]){const a=vx(b)+s*w;v.push(a,hf(vx(b),b)+.1,b);}if(i<60)ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);}const ga=new THREE.BufferGeometry();ga.setAttribute('position',new THREE.Float32BufferAttribute(v,3));ga.setIndex(ix);ga.computeVertexNormals();pon(new THREE.Mesh(ga,new THREE.MeshPhysicalMaterial({color:'#4b96ad',roughness:.12,side:THREE.DoubleSide})),x,0,z).receiveShadow=true;
    const o=new Obra(x,z,0);for(let i=0;i<26;i++){const b=rr(-12,6),s=R()>.5?1:-1,a=vx(b)+s*rr(.9,1.5);if(dS(a,b)<1.1)continue;o.bola('roca','#a5937c',rr(.14,.4),a,hf(a,b)+.05,b,1.3,.7,1,8);}
    for(let i=0;i<70;i++){const a=rr(-15,15),b=rr(-11,6.4);if(dS(a,b)<1||Math.abs(a-vx(b))<1)continue;V.mata(x+a,hf(a,b),z+b,rr(.6,1.15),rr(.35,.55),i%3?'#c4b765':'#a9b45a');}
    [[-8.4,-6],[9,-6.6],[12,-3.4],[-12.4,-4]].forEach(([a,b],i)=>V.arbol(o,i%2?'arbusto':'arbol',x+a,hf(a,b),z+b,i%2?1:.7));o.fin(esc);
    const cols=['#e0402f','#2c86d6','#f2bd1d'];for(let i=0;i<3;i++){const G=new THREE.Group(),bo=new Obra();biciF(bo);bo.fin(G);const r=crearDgo({casco:1,pose:'manubrio',color:cols[i]});r.scale.setScalar(.6);r.rotation.y=Math.PI/2;r.position.set(-.35,1.5,0);G.add(r);G.scale.setScalar(.92);esc.add(G);
      anim.push(t=>{const k=(t*.05+i*.3+.12)%1,a=cur.getPointAt(k),n=cur.getPointAt(Math.min(1,k+.012)),y=hf(a.x,a.z),y2=hf(n.x,n.z),dx=n.x-a.x,dz=n.z-a.z,l=Math.hypot(dx,dz)||1;G.visible=k<.985;G.position.set(x+a.x,y+.03,z+a.z);G.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(y2-y,l),'YXZ');r.position.y=1.5+Math.abs(Math.sin(t*7+i))*.05;});}
    const w=new Obra(x-1.9,z+5.8,hf(-1.9,5.8)-.1);poste(w,['LAS QUEBRADAS','RURAL BIKE'],0,0,2.7,.95,.7);w.fin(esc);
  }
  /* Reserva Natural Dunas de la Pampa Austral */ {
    const [x,z]=LUG.dunas,G2=(a,b,ca,cb,sa,sb,h)=>h*Math.exp(-(((a-ca)/sa)**2)-((b-cb)/(b>cb?sb*.62:sb*1.25))**2);
    const hf=(a,b)=>{const e=ss(21,15,Math.abs(a))*ss(-17,-12,b)*ss(10,7.6,b);let h=.55+G2(a,b,-9,-5,5.6,4.6,5.2)+G2(a,b,2,-8,7,4.4,6.4)+G2(a,b,11,-4.4,5.8,4.4,6)+G2(a,b,-15,1,4.4,3.6,2.2)+G2(a,b,6.4,4.6,3.6,2,1)-1.1*Math.exp(-(((a+.4)/4.6)**2)-(((b-1.3)/2.5)**2));h+=.035*Math.sin(b*7+Math.sin(a*.8)*2.4)*ss(.7,1.6,h);return -.2+e*(h+1.1);};
    const s1=new THREE.Color('#f0d9a6'),s2=new THREE.Color('#d8b67c');relieve(x,z,42,27,-3.4,hf,(c,a,b,h)=>c.copy(s2).lerp(s1,ss(.2,4,h)).multiplyScalar(.98+.05*Math.sin(a*1.3+b*2)));
    const la=pon(new THREE.Mesh(new THREE.CircleGeometry(4.4,48),new THREE.MeshPhysicalMaterial({color:'#4f9db4',roughness:.08})),x-.4,1.02,z+1.3);la.rotation.x=-Math.PI/2;la.scale.y=.56;la.receiveShadow=true;
    for(let i=0;i<150;i++){const a=rr(-16,15),b=rr(-9,7);const h=hf(a,b);if(Math.hypot((a+.4)/4.6,(b-1.3)/2.6)<.95||h>5.2)continue;V.mata(x+a,h,z+b,rr(.7,1.5),rr(.3,.5),i%3?'#b9ad62':'#94a35a');}
    const o=new Obra(x,z,0);
    // flamencos en la laguna y ñandúes en el médano
    for(const[a,b,r]of[[-2.2,1,.4],[-1.1,1.8,-.5],[.3,.9,2.6],[1.6,1.6,.2]])o.en(a,.95,b,r,.95,()=>{const c='#f08a98';for(const s of[-.1,.1])o.barra('liso','#e2707f',.028,[0,0,s],[0,1.15,s],5);o.bola('liso',c,.32,0,1.35,0,1.35,.8,.8,12).bola('liso','#d9606f',.22,-.3,1.34,0,1.4,.6,.8,10).barra('liso',c,.06,[.35,1.45,0],[.62,1.85,0],6).barra('liso',c,.055,[.62,1.85,0],[.42,2.25,0],6).bola('liso',c,.11,.48,2.32,0,1.2,1,1,8).barra('liso','#2a2220',.04,[.56,2.32,0],[.72,2.18,0],5);});
    for(const[a,b,r,k]of[[-5.6,2.2,-.4,1],[-7.4,.6,.2,.85]])o.en(a,hf(a,b),b,r,k,()=>{const c='#8b7d6c';for(const s of[-.16,.16])o.barra('liso','#b5a58c',.05,[0,0,s],[-.08,.7,s],6).barra('liso','#b5a58c',.07,[-.08,.7,s],[0,1.2,s],6).barra('liso','#b5a58c',.035,[0,.03,s],[.22,.02,s],4);o.bola('tela',c,.55,-.08,1.5,0,1.35,.85,.85,14).bola('tela','#6f6355',.42,-.42,1.5,0,1.2,.75,.95,12).barra('liso','#a3937e',.085,[.5,1.7,0],[.72,2.75,0],8).bola('liso','#a3937e',.14,.78,2.84,0,1.4,1,1,10).barra('liso','#4a3d30',.035,[.9,2.84,0],[1.12,2.78,0],5).bola('liso','#111',.03,.84,2.89,.12,1,1,1,6);});
    o.fin(esc);const w=new Obra(x+1.2,z+5.6,hf(1.2,5.6)-.1);poste(w,['RESERVA NATURAL','DUNAS DE LA','PAMPA AUSTRAL'],0,0,3.1,1.45,.45);w.fin(esc);dgo({anteojos:1},x-3.2,z+5,.2,.75,hf(-3.2,5));
  }
  /* ===== La Flor del Perdido ===== */
  const mesa=(o,a,b,w=2.2,d=1.1,c='#fff6e6')=>o.en(a,0,b,0,1,()=>{o.caja('mad','#8a5f3c',w,.1,d,0,.92,0).caja('tela',c,w*.98,.04,d*1.02,0,1.01,0);for(const X of[-1,1])for(const Z of[-1,1])o.caja('mad','#6f4a2e',.1,.92,.1,X*(w/2-.15),0,Z*(d/2-.12));});
  const banco=(o,a,b,w=2.2,ry=0)=>o.en(a,0,b,ry,1,()=>{o.caja('mad','#9a6b40',w,.09,.42,0,.48,0);for(const X of[-1,1])o.caja('mad','#6f4a2e',.09,.48,.36,X*(w/2-.2),0,0);});
  const maceta=(o,a,b,c)=>{o.cil('lad','#c26a42',.34,.24,.5,a,0,b,14);for(let i=0;i<9;i++)o.bola('liso',i%3?'#5b8a34':c,rr(.1,.17),a+rr(-.26,.26),.62+rr(0,.28),b+rr(-.26,.26),1,1,1,7);};
  /* La Francisca: casona con galería y desayuno de campo */ {
    const [x,z]=LUG.francisca,o=new Obra(x,z,Y),c='#efc9b0',m='#fff3de';
    o.caja('pie','#c4b8a4',11.4,.4,6.2,0,-.05,-2.4).caja('rev',c,10,3.7,4,0,.3,-3).caja('rev',m,10.4,.28,4.4,0,3.95,-3).caja('rev',c,10.1,.6,.25,0,4.2,-1.05).caja('rev',m,10.4,.14,.4,0,4.8,-1.05);for(let i=0;i<11;i++)o.cil('rev',m,.09,.13,.42,-4.5+i*.9,4.3,-.86,8);
    [-3.9,-1.9,1.9,3.9].forEach(a=>o.ventana(a,1,-.98,.85,1.8,0,'#3d5e46'));o.puerta(0,.35,-.98,1.4,2.6,'#3d5e46');
    for(let i=0;i<6;i++){const X=-4.8+i*1.92;o.cil('metal','#2f4a3c',.08,.1,2.9,X,.35,.45,10).g(new THREE.TorusGeometry(.42,.035,6,14,Math.PI),'metal','#2f4a3c',X+(i<5?.5:-.5),2.8,.45);}o.g(new THREE.BoxGeometry(10.6,.1,1.9),'teja','#8d9a94',0,3.32,-.2,.14);
    mesa(o,1.9,3,2.8,1.3);banco(o,1.9,2,2.4);banco(o,1.9,4.1,2.4);for(let i=0;i<4;i++){const X=.9+i*.68;o.cil('esmalte','#fff',.13,.09,.16,X,1.05,2.7,12).cil('liso','#5a3018',.11,.11,.02,X,1.2,2.7,12).cil('esmalte','#f4efe4',.22,.2,.03,X,1.04,3.3,14);}
    o.bola('liso','#c98a48',.24,1.4,1.2,3.3,1.5,.8,1,12).bola('liso','#d9a05a',.17,2.2,1.16,3.35,1.3,.8,1,10).cil('esmalte','#c23b2e',.13,.13,.22,2.75,1.05,3.3,12).cil('metal','#aeb4b8',.2,.24,.3,3,1.05,2.8,14).bola('metal','#aeb4b8',.2,3,1.35,2.8,1,.5,1,12);
    maceta(o,-5.2,1.2,'#e8483a');maceta(o,-1.2,1.3,'#e87fb0');maceta(o,5.2,1.2,'#f4c430');o.faro(-6.4,2.4).faro(6.2,2);o.fin(esc);dgo({sombrero:1},x-2.6,z+3,.25,.9);
    const w=new Obra(x+.3,z+4.8,Y);poste(w,'LA FRANCISCA',0,0,2.5,.5,.25);w.fin(esc);arb('arbol',x-7.6,z-3.4,1);arb('arbol',x+7.6,z-4,1.05);
  }
  /* Estilo Oliva: almazara, tanques y local */ {
    const [x,z]=LUG.oliva,o=new Obra(x,z,Y);
    o.caja('pie','#bdb3a2',10.6,.35,7,-.6,-.1,-2).caja('rev','#f2ead8',6.6,3.6,4.4,-2,.2,-3).dosAguas('#6f7d6a',5,1.5,7.2,-2,3.78,-3,Math.PI/2).caja('mad','#6b4326',6.7,.9,.12,-2,2.8,-.76);
    o.caja('vent','#fff',2.6,1.7,.1,-3.6,.75,-.78).caja('mad','#5a3a24',.08,1.7,.16,-3.6,.75,-.76).puerta(-.7,.2,-.78,1.4,2.3,'#5a7a2c');for(let i=0;i<6;i++)o.cil('esmalte',i%2?'#7f8f1c':'#b9a81e',.09,.1,.42,-4.6+i*.4,.8,-.55,8);
    for(let i=0;i<3;i++)o.cil('metal','#c9ced2',.82,.82,2.7,2.7+i*1.75,.65,-3.4+i*.1,24).g(new THREE.ConeGeometry(.84,.5,24),'metal','#dfe3e6',2.7+i*1.75,3.6,-3.4+i*.1).cil('metal','#8d9396',.1,.1,.5,2.7+i*1.75,.15,-2.8,8).barra('metal','#8d9396',.05,[2.7+i*1.75,1.1,-2.6],[2.7+i*1.75,1.1,-2.3]);o.barra('metal','#aab0b4',.07,[1.3,3.2,-3.4],[6.4,3.2,-3.3]);
    for(const a of[1.6,4.4]){o.cil('mad','#c79a62',.62,.62,.07,a,.88,1.8,20).cil('metal','#333',.05,.05,.88,a,0,1.8,8).barra('mad','#e8dcc0',.05,[a,.9,1.8],[a,2.9,1.8]);for(let k=0;k<8;k++)o.g(new THREE.ConeGeometry(1.3,.55,3,1,true,k*Math.PI/4,Math.PI/4),'tela',k%2?'#7d9a3a':'#fff4dc',a,2.8,1.8);o.cil('esmalte','#fff',.11,.08,.14,a-.25,.95,1.9,10).cil('esmalte','#a9a020',.09,.1,.36,a+.2,.95,1.7,8);for(const s of[-1,1])o.cil('mad','#8a5f3c',.26,.26,.08,a+s*1,.5,1.9,14).cil('mad','#6f4a2e',.05,.05,.5,a+s*1,0,1.9,6);}
    for(const[a,b]of[[-5.4,2],[-4.1,2.5]]){o.caja('mad','#a87a4c',1.1,.55,.8,a,0,b);for(let i=0;i<34;i++)o.bola('esmalte',R()>.45?'#5f7f1e':'#3f2a48',.11,a+rr(-.45,.45),.58+rr(0,.1),b+rr(-.3,.3),1,1.25,1,7);}
    o.faro(-6.6,.6).faro(6.6,.6);o.fin(esc);signo('ESTILO OLIVA',4.2,.72,x-2,Y+3.25,z-.66,0,{f:'#4d6a1e',c:'#fff3c8'});dgo({pose:'saluda'},x-1.6,z+2.4,.15,.9);
    [[-8.4,-2.4],[-8.8,2],[8.8,-1.6],[9,2.4],[-6.4,-7],[-2,-7.4],[2.4,-7.2],[6.6,-7]].forEach(([a,b])=>arb('olivo',x+a,z+b,1));
  }
  /* El Despacho: almacén de ramos generales */ {
    const [x,z]=LUG.despacho,o=new Obra(x,z,Y),c='#c27a50';
    o.caja('pie','#bdb3a2',10.6,.4,5.6,0,-.05,-2.2).caja('lad',c,9.4,4.2,4.4,0,.3,-2.8).caja('rev','#ead9b8',9.8,.28,4.8,0,4.3,-2.8).caja('lad',c,9.5,1.1,.3,0,4.55,-.6).caja('rev','#ead9b8',9.8,.18,.5,0,5.6,-.6);for(const a of[-4.6,-1.6,1.6,4.6])o.caja('rev','#ead9b8',.36,4.1,.2,a,.3,-.56);
    for(const a of[-3.1,3.1])o.caja('vent','#fff',2,1.9,.1,a,1.1,-.56).caja('mad','#2f4f42',2.2,.14,.2,a,3,-.52).caja('mad','#2f4f42',2.2,.16,.2,a,.95,-.52).caja('mad','#2f4f42',.09,1.9,.16,a,1.1,-.52).caja('mad','#2f4f42',.09,1.9,.16,a-1,1.1,-.52).caja('mad','#2f4f42',.09,1.9,.16,a+1,1.1,-.52);o.puerta(0,.35,-.56,1.7,2.9,'#2f4f42');
    for(let k=0;k<12;k++)o.g(new THREE.BoxGeometry(.78,.05,1.5),'tela',k%2?'#2f6a55':'#f3e6c8',-4.29+k*.78,3.42,.08,.38);
    const barril=(a,b)=>{o.cil('mad','#8a5a34',.42,.36,.5,a,.5,b,16).cil('mad','#8a5a34',.36,.42,.5,a,0,b,16);for(const h of[.12,.5,.88])o.cil('metal','#3a3a3a',.43,.43,.07,a,h,b,16);};barril(-4.7,1.5);barril(-3.8,1.9);o.caja('mad','#a87a4c',.9,.6,.7,4.6,0,1.4).caja('mad','#96693e',.8,.5,.6,4.7,.6,1.4);for(const[a,b]of[[3.5,1.5],[3.2,2.2]])o.bola('tela','#d8c49a',.42,a,.36,b,.9,1.05,.8,12);
    banco(o,0,1.7,2.2);
    // carro
    o.en(5.6,0,4.2,-.5,.95,()=>{for(const s of[-1,1]){o.g(new THREE.TorusGeometry(.8,.07,8,26),'mad','#6b3f22',0,.85,s*.85);for(let k=0;k<6;k++)o.barra('mad','#8a5a34',.035,[Math.cos(k*.524)*.78,.85+Math.sin(k*.524)*.78,s*.85],[-Math.cos(k*.524)*.78,.85-Math.sin(k*.524)*.78,s*.85],4);}o.barra('metal','#333',.06,[0,.85,-.9],[0,.85,.9]).caja('mad','#a3281e',2.2,.12,1.4,0,1.1,0).caja('mad','#a3281e',2.2,.45,.08,0,1.2,.68).caja('mad','#a3281e',2.2,.45,.08,0,1.2,-.68).barra('mad','#6b3f22',.05,[-1,1.1,.5],[-2.7,.5,.5]).barra('mad','#6b3f22',.05,[-1,1.1,-.5],[-2.7,.5,-.5]);});
    o.faro(-5.9,2.2).faro(1.9,3);o.fin(esc);signo(['EL DESPACHO','RAMOS GENERALES'],5.4,.98,x,Y+5.1,z-.42,0,{f:'#24453a',c:'#ffe3a0'});luces([x-6,4.3,z+3.4],[x+6,4.3,z+3.4],14);{const q=new Obra();for(const a of[-6,6])q.barra('mad','#5b4029',.08,[x+a,0,z+3.4],[x+a,4.4,z+3.4]);q.fin(esc);}dgo({sombrero:1,pose:'jarra'},x-1.9,z+2.9,.2,.9);
  }
  /* Los Vikingos: tradición danesa */ {
    const [x,z]=LUG.vikingos,o=new Obra(x,z,Y),v='#7a2f22';
    o.caja('pie','#bdb3a2',9,.4,5.4,-.8,-.05,-2.6).caja('rev','#f8f0de',8,2.9,4,-.8,.3,-2.9).dosAguas('#8a4a30',5.2,3,8.8,-.8,3.18,-2.9,Math.PI/2);
    for(let i=0;i<=6;i++)o.caja('mad',v,.16,2.9,.12,-4.72+i*1.307,.3,-.88);for(const h of[.35,1.7,3.05])o.caja('mad',v,8,.15,.12,-.8,h,-.88);for(const i of[0,5])o.barra('mad',v,.07,[-4.7+i*1.307,.4,-.86],[-3.4+i*1.307,1.7,-.86],4);o.ventana(-2.75,1.9,-.86,.8,.95,0,v).ventana(1.15,1.9,-.86,.8,.95,0,v);o.puerta(-.8,.35,-.86,1.05,2.1,'#2f5d7a');
    // escudos y dragón tallado en el techo
    for(const[a,c1,c2]of[[-4.05,'#c8262a','#fff'],[2.45,'#2c6aa8','#f2c230']]){o.cil('mad',c1,.46,.46,.1,a,2.35,-.76,20,Math.PI/2).caja('mad',c2,.9,.16,.06,a,2.32,-.66).caja('mad',c2,.16,.9,.06,a,1.95,-.66).bola('metal','#d8b25a',.13,a,2.4,-.62);}
    for(const s of[-1,1]){const X=-.8+s*4.4;o.barra('mad','#6b3f22',.13,[X,6.1,-2.9],[X+s*.5,6.9,-2.9]).barra('mad','#6b3f22',.12,[X+s*.5,6.9,-2.9],[X+s*.35,7.5,-2.9]).bola('mad','#6b3f22',.22,X+s*.55,7.6,-2.9,1.7,.8,.8,10);}
    mesa(o,1.4,2.6,3.8,1.2,'#c8262a');banco(o,1.4,1.7,3.6);banco(o,1.4,3.5,3.6);for(let i=0;i<5;i++)o.cil('esmalte','#fff',.24,.2,.04,-.1+i*.75,1.05,2.85,14).cil('mad','#a87a4c',.12,.11,.26,-.1+i*.75,1.05,2.3,10);o.bola('liso','#c98a48',.26,1.1,1.18,2.6,1.7,.7,1,12).cil('liso','#e8c07a',.3,.3,.14,2.2,1.05,2.6,16).cil('liso','#c23b52',.24,.24,.05,2.2,1.19,2.6,16);
    o.barra('mad','#f4efe4',.08,[4.8,0,.4],[4.8,7.4,.4]).bola('metal','#e8c24a',.16,4.8,7.5,.4);o.faro(-6,1.6).faro(5.8,2.6);o.fin(esc);
    const cd=lienzo(370,280,(g,W,H)=>{g.fillStyle='#c8102e';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.fillRect(120,0,40,H);g.fillRect(0,120,W,40);}),bg=new THREE.PlaneGeometry(2.8,2.1,18,6),b0=bg.attributes.position.array.slice(),bm=pon(new THREE.Mesh(bg,new THREE.MeshStandardMaterial({map:tex(cd,false),side:THREE.DoubleSide,roughness:.85})),x+6.25,Y+6.2,z+.4);bm.castShadow=true;anim.push(t=>{const p=bg.attributes.position;for(let i=0;i<p.count;i++){const X=b0[i*3]+1.4;p.setZ(i,Math.sin(X*2.2-t*4)*.12*X);p.setY(i,b0[i*3+1]-X*.06);}p.needsUpdate=true;});
    dgo({vikingo:1},x-2.4,z+2.8,.25,.95);const w=new Obra(x+.2,z+5,Y);poste(w,'LOS VIKINGOS',0,0,2.5,.5,.25);w.fin(esc);arb('pino',x-7.4,z-3,1);arb('pino',x+7,z-4.6,1.1);arb('pino',x+4.6,z-6.4,.95);
  }
  /* Horno El Parque: ladrillos artesanales */ {
    const [x,z]=LUG.horno,o=new Obra(x,z,Y),b=(c,a,h,d,ry=0)=>o.caja('liso',c,.62,.24,.32,a,h,d,ry),col=['#b5573a','#c4664a','#a84c32','#bd6040'];
    // hornalla: pila de ladrillos con bocas encendidas
    o.caja('lad','#a5492f',5.4,3.4,3,-1.6,.9,-3).caja('lad','#a5492f',.7,.95,3,-3.95,0,-3).caja('lad','#a5492f',.8,.95,3,-2.35,0,-3).caja('lad','#a5492f',.8,.95,3,-.85,0,-3).caja('lad','#a5492f',.7,.95,3,.75,0,-3);for(const a of[-3.15,-1.6,-.05])o.caja('luz','#fff',.72,.72,.4,a,.02,-2.5);
    for(let j=0;j<4;j++)for(let i=0;i<8-j;i++)b(col[(i+j)%4],-3.95+i*.67+j*.33,4.32+j*.25,-1.9-j*.3);for(let j=0;j<14;j++)for(let i=0;i<8;i++)if((i+j)%3===0)b(col[(i*j)%4],-3.95+i*.67+(j%2)*.14,.98+j*.24,-1.58);
    // cancha: adobes secándose en hileras
    for(let f=0;f<3;f++)for(let i=0;i<7;i++)for(let j=0;j<3;j++)b(j?'#8f6a4c':'#7d5b40',2.6+i*.56,j*.25,-.6+f*1.15,1.57*(j%2)+.12);
    // pisadero de barro, moldes y carretilla
    o.cil('liso','#5d4230',1.7,1.8,.18,-4.4,-.02,1.6,28).bola('liso','#6d4e39',.5,-4.7,.1,1.4,1.6,.4,1.2,12).cil('mad','#6f4a2e',.12,.14,1.5,-4.4,0,1.6,8).barra('mad','#8a5f3c',.07,[-4.4,1.4,1.6],[-2.7,1.2,2.3]);mesa(o,.2,2.4,1.9,.9,'#a87a4c');for(let i=0;i<3;i++)b('#7d5b40',-.4+i*.7,1.05,2.4);
    o.en(3.6,0,3.8,.4,1,()=>{o.g(new THREE.TorusGeometry(.32,.08,8,18),'liso','#1a1816',1.1,.38,0).caja('metal','#3f7a52',1.3,.45,.9,.1,.55,0).barra('mad','#8a5f3c',.05,[1.1,.4,.2],[-1.5,.85,.42]).barra('mad','#8a5f3c',.05,[1.1,.4,-.2],[-1.5,.85,-.42]);for(let i=0;i<5;i++)b(col[i%4],-.2+(i%2)*.6,1+((i/2)|0)*.25,0);});
    o.faro(-6.6,-.6).faro(6.8,-1.6);o.fin(esc);humo(x-2.6,Y+5,z-3);humo(x-.4,Y+5,z-3.2);LAMP.push(new THREE.Vector3(x-1.6,1,z-.9));dgo({color:'#b5532e',pose:'jarra'},x-1.9,z+2.2,.15,.9);
    const w=new Obra(x+.6,z+4.8,Y);poste(w,['HORNO EL PARQUE','DESDE 1955'],0,0,2.7,.85,.25);w.fin(esc);arb('eucalipto',x-7.8,z-4.2,1);arb('eucalipto',x+7.4,z-5,1.05);arb('eucalipto',x+4.4,z-6.4,.95);
  }
  /* La Alborada: estancia y camping bajo las estrellas */ {
    const [x,z]=LUG.alborada,o=new Obra(x,z,Y),c='#f3e6cc';
    o.caja('pie','#c4b8a4',11.6,.45,6,0,-.05,-3).caja('rev',c,7.4,3.3,4,0,.35,-3.8).dosAguas('#a8553a',5,1.9,8.2,0,3.62,-3.8,Math.PI/2);for(const s of[-1,1])o.caja('rev',c,2.6,3.3,5,s*4.4,.35,-3.2).dosAguas('#a8553a',3.3,1.7,5.6,s*4.4,3.62,-3.2).ventana(s*4.4,1.3,-.68,1,1.4,0,'#6b3f22');
    for(const a of[-2.1,2.1])o.ventana(a,1.2,-1.78,.9,1.5,0,'#6b3f22');o.puerta(0,.4,-1.78,1.3,2.4);for(let i=0;i<4;i++)o.cil('rev','#fff6e4',.13,.16,2.6,-2.7+i*1.8,.4,-.4,12);o.g(new THREE.BoxGeometry(6.2,.1,1.7),'teja','#a8553a',0,3.15,-1.05,.2);o.faro(-6.4,.4).faro(6.4,.4);
    const carpa=(a,b,k,r)=>o.en(a,0,b,r,1,()=>{const s=new THREE.Shape([new THREE.Vector2(-1.15,0),new THREE.Vector2(1.15,0),new THREE.Vector2(0,1.7)]);const g=new THREE.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:false});g.translate(0,0,-1.2);o.g(g,'tela',k).g(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.45,0),new THREE.Vector2(.45,0),new THREE.Vector2(0,1.25)])),'luz','#fff',0,.02,1.22).barra('mad','#e8dcc0',.04,[0,0,1.24],[0,1.8,1.24]);});carpa(-4.6,3.2,'#d9742f',.45);carpa(4.4,3.4,'#3f8fa8',-.4);
    for(let i=0;i<9;i++)o.bola('pie','#8d857a',.22,Math.cos(i*.7)*.72,.04,3.6+Math.sin(i*.7)*.72,1,.8,1,8);for(let i=0;i<5;i++)o.barra('mad','#4a3020',.09,[Math.cos(i*1.25)*.5,.08,3.6+Math.sin(i*1.25)*.5],[0,.65,3.6]);banco(o,-1.9,4.3,1.6,-.9);
    caballo(7.2,-2,2.5,'#8a5230','#1f1612',o);for(let i=0;i<6;i++){const a=5.6+i*1.2;o.cil('mad','#7a5a3e',.1,.12,1.5,a,0,.9,8);if(i<5)for(const h of[.55,1.1])o.barra('mad','#8f6d4c',.06,[a,h,.9],[a+1.2,h,.9]);}
    o.fin(esc);const fm=new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.5,.35),transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending});for(let i=0;i<4;i++){const f=pon(new THREE.Mesh(new THREE.ConeGeometry(.26,1.1,8),fm),x+rr(-.22,.22),Y+.6,z+3.6+rr(-.22,.22));anim.push(t=>{f.scale.set(.8+.2*Math.sin(t*9+i),.8+.35*Math.sin(t*11+i*2),1);});}LAMP.push(new THREE.Vector3(x,1.7,z+3.9));
    dgo({sombrero:1},x+1.7,z+3.5,-.2,.85);const w=new Obra(x-.8,z+5.2,Y);poste(w,'LA ALBORADA',0,0,2.4,.5,.2);w.fin(esc);arb('arbol',x-7.8,z-4.4,1.15);arb('eucalipto',x+8.6,z-6,1.1);
  }
  /* 66 · Laguna */ {
    const [x,z]=LUG[66],o=new Obra(x,z,0);for(let i=0;i<12;i++)o.caja('mad','#96704a',.36,.1,1.5,2.4,.35,4.2-i*.42);for(const s of[-.65,.65])for(let i=0;i<4;i++)o.cil('mad','#6b4a30',.09,.09,2.2,2.4+s,-1.5,4-i*1.5,8);
    o.en(-2.4,AGUA-.02,.6,.5,1,()=>{o.bola('esmalte','#c5432f',1,0,.25,0,2,.6,.8,20).caja('mad','#e2caa0',2.8,.08,1,0,.62,0).caja('mad','#7a4d2b',.35,.1,1.3,-.5,.72,0).caja('mad','#7a4d2b',.35,.1,1.3,.7,.72,0).barra('mad','#b98a58',.05,[-.2,.7,-.6],[1.6,.2,-2.2]);});
    const ex=[2.9,3.9,-1.8],by=[3.4,AGUA+.1,-4];o.barra('mad','#8a5a30',.045,[2.75,1.75,.6],ex).barra('liso','#fff',.012,ex,by,3).bola('esmalte','#e5402e',.15,...by);o.fin(esc);const d=dgo({sombrero:1,pose:'mastil'},x+2.35,z+.1,2.6,.85,.45);d.rotation.y=2.7;d.rotation.y=.35;
    for(let i=0;i<120;i++){const a=R()*6.28,k=rr(.97,1.12),X=x+Math.cos(a)*6.9*k,Z=z-.5+Math.sin(a)*5.1*k;if(Math.sin(a)>.55)continue;V.mata(X,-.7,Z,rr(1.4,2.5),.5,'#b9a75c');}
    const p=new THREE.Group();const ob=new Obra();ob.bola('esmalte','#aebcc4',.32,0,0,0,1.7,.75,.4).g(new THREE.ConeGeometry(.26,.45,4),'esmalte','#8fa0aa',-.7,0,0,0,0,-1.57,1,1,.3);ob.fin(p);esc.add(p);anim.push(t=>{const k=(t*.45)%3;p.visible=k<1;p.position.set(x-1+k*2.4,AGUA+Math.sin(k*3.14)*1.7,z-2.2);p.rotation.z=.9-k*1.8;});
    arb('arbol',x-8.6,z+1,1);arb('eucalipto',x+8,z-3.4,.9);
  }
  /* 69 · Plaza en fiesta + 70 · Llegada */ {
    const [x,z]=LUG[69],o=new Obra(x,z,Y);o.cil('pie','#c9bda8',7.4,7.6,.14,0,-.02,0,40).cil('pie','#e6dcc8',2.4,2.6,.7,0,0,0,28).cil('liso','#5fa8c4',2.1,2.1,.06,0,.66,0,28).cil('pie','#efe6d4',.5,.8,2,0,.6,0,14).cil('pie','#efe6d4',1.3,.4,.35,0,2.5,0,20).cil('pie','#efe6d4',.25,.35,1,0,2.8,0,12).cil('pie','#efe6d4',.65,.2,.25,0,3.7,0,16);
    for(let i=0;i<8;i++){const a=i*.785+.39;o.faro(Math.cos(a)*6.4,Math.sin(a)*6,3.2);}casa(o,-10,-6,5,4,3.4,'#e9cfa8');casa(o,-3.4,-9.4,5.4,4,3.8,'#dfe0d2',0,'teja');casa(o,4,-9.4,5.2,4,3.3,'#efd9b8');o.fin(esc);
    const cg=new THREE.BufferGeometry(),n=260,pp=new Float32Array(n*3),f=[...Array(n)].map(()=>[R()*6.28,R(),rr(.6,1.1)]);cg.setAttribute('position',new THREE.BufferAttribute(pp,3));const ag=new THREE.Points(cg,new THREE.PointsMaterial({color:'#d8f0ff',size:.12,transparent:true,opacity:.8}));ag.frustumCulled=false;esc.add(ag);anim.push(t=>{f.forEach(([a,k,v],i)=>{const q=(t*.8+k)%1;pp[i*3]=x+Math.cos(a)*q*1.9*v;pp[i*3+1]=Y+4+q*2.2*v-q*q*5.4;pp[i*3+2]=z+Math.sin(a)*q*1.9*v;});cg.attributes.position.needsUpdate=true;});
    for(const[a,b,c,s]of[['v',-3.6,3.4,.85],['m',4.2,3,.8],['o',-5.2,.6,.75]])dgo({piel:a,sombrero:a==='m',pose:'saluda'},x+b,z+c,b>0?-.3:.3,s);
    const L=CAS[70],q=new Obra(L.x-1.2,L.z,Y);for(const s of[-1,1])q.caja('pie','#d9cdb8',1.1,.8,1.1,s*3.6,0,-.2).cil('rev','#f2e6cc',.36,.42,4.6,s*3.6,.8,-.2,16).caja('rev','#fff6e0',1,.25,1,s*3.6,5.4,-.2).cil('luz','#fff',.3,.2,.6,s*3.6,6.8,-.2,8);q.caja('mad','#2f5a24',8.4,1.3,.5,0,5.55,-.2);q.fin(esc);signo('LLEGADA',7.4,1.15,L.x-1.2,Y+6.2,L.z+.08,0,{f:'#2f6a24',c:'#ffe58a'});LAMP.push(new THREE.Vector3(L.x-1.2,4.6,L.z+1.6));
  }
  A.fin(esc);
  return {arb,casa};
}
