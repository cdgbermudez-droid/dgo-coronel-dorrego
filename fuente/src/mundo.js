import {foto,aparte,THREE,Obra,M,R,rr,lerp,clamp,ss,fbm,ruido,CAS,LLEGADA,LUG,dCam,dRio,dLag,costa,alto,AGUA,matSuelo,LAMP,lienzo,tex} from './base.js';
import {Verde,viento} from './follaje.js';
import {lugares,anim,actores} from './lugares.js';
import {PREMIOS} from './datos.js';
import {RUMBO,luzAgua,prepararSuelo,geometriaAgua,crearNubes,crearParticulas} from './efectos.js';
import {U,matAgua,alturas} from './agua.js';
export {anim,actores};
const C=c=>new THREE.Color(c),campo=foto('cielo',0);campo.generateMipmaps=false;campo.minFilter=THREE.LinearFilter;
export function crearMundo(esc,ren){
  prepararSuelo(matSuelo);const nubes=crearNubes(ren),part=aparte(()=>crearParticulas(esc));
  /* suelo */
  const g=new THREE.PlaneGeometry(330,250,300,228);g.rotateX(-Math.PI/2);g.translate(0,0,-25);const p=g.attributes.position,n=p.count,co=new Float32Array(n*3);
  const c1=C('#86a048'),c2=C('#a9a856'),c3=C('#64893c'),tr=C('#c2a57a'),ar=C('#ecd5a4'),mo=C('#a89468'),ro=C('#9b8b76'),q=new THREE.Color(),tri=C('#d9b452');
  for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i),d=dCam(x,z),h=alto(x,z,d);p.setY(i,h);const f=fbm(x*.07+4,z*.07),k=ruido(x*.4,z*.4);q.copy(c1).lerp(c2,ss(.4,.7,f)).lerp(c3,ss(.5,.28,f)).multiplyScalar(.86+k*.24);
    q.lerp(tr,ss(5.4,2.4,d)*.8);q.lerp(tr,ss(22,12,Math.hypot(x-LUG[0][0],z-LUG[0][1]))*.75);const s=z-costa(x);q.lerp(ar,ss(-7.5,-3.5,s));if(h<AGUA)q.lerp(mo,.5);
    const w=Math.min(dRio(x,z),dLag(x,z));q.lerp(ro,ss(1.5,.2,w)*.7);if(h>4)q.lerp(C('#7d8a58'),ss(4,22,h));co[i*3]=q.r;co[i*3+1]=q.g;co[i*3+2]=q.b;}
  g.setAttribute('color',new THREE.BufferAttribute(co,3));const u=g.attributes.uv;for(let i=0;i<n;i++)u.setXY(i,p.getX(i)/7,p.getZ(i)/7);g.computeVertexNormals();
  const suelo=new THREE.Mesh(g,matSuelo);suelo.receiveShadow=true;esc.add(suelo);
  /* agua */
  alturas(p,301,229);const agua=new THREE.Mesh(geometriaAgua(),matAgua({mar:true}));agua.position.y=AGUA;agua.renderOrder=1;agua.frustumCulled=false;esc.add(agua);
  /* cielo */
  const cu={arr:{value:C('#3f78b5')},hor:{value:C('#f6cf9a')},sol:{value:new THREE.Vector3()},cs:{value:C('#fff')},noc:{value:0},uT:{value:0},tN:{value:nubes.textura}};
  const cielo=new THREE.Mesh(new THREE.SphereGeometry(260,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:cu,vertexShader:'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 d;uniform vec3 arr,hor,sol,cs;uniform float noc,uT;uniform sampler2D tN;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.1+3.;a*=.5;}return v;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,arr,pow(smoothstep(0.,.36,y),.5));float mu=dot(v,sol),s=max(mu,0.);vec3 bR=vec3(.058,.135,.331),bM=vec3(.09);float od=1.6/(y+.09),os=1.6/(sol.y+.09);vec3 ex=exp(-(bR+bM)*od*.55),ls=exp(-(bR+bM*.6)*os*.16);float mie=.12/pow(1.5-1.45*mu*.72,1.5);vec3 disp=(bR*(.75+.75*mu*mu)+bM*mie*4.)/(bR+bM)*(1.-ex)*ls*mix(vec3(1.),cs,.45)*.95;c=mix(c,disp+c*.35,.42*(1.-noc));c+=cs*(pow(s,6.)*.22+pow(s,60.)*.5+smoothstep(.9988,.9993,s)*mix(9.,3.,noc));
    vec4 tx=texture2D(tN,vec2(fract(atan(v.z,v.x)/6.2832),sqrt(y)));float f=tx.a*smoothstep(.015,.11,y);vec3 nu=mix(mix(hor,vec3(dot(arr,vec3(.33))),.5)*.72+mix(vec3(1.),cs,.35)*tx.r*1.35+cs*pow(s,10.)*(1.-tx.a)*.8,arr*1.5+.03+cs*tx.r*.12,noc);c=mix(c,nu,f*.9);
    vec2 e=floor(v.xz/(y+.3)*170.);float st=step(.9965,h(e))*smoothstep(.08,.3,y)*(.5+.5*sin(uT*2.+h(e+3.)*40.));c+=st*noc*(1.-f)*1.4;gl_FragColor=vec4(c,1.);}`}));cielo.renderOrder=-10;cielo.frustumCulled=false;esc.add(cielo);
  esc.fog=new THREE.Fog('#f6cf9a',45,185);
  const hemi=new THREE.HemisphereLight('#bcd3ff','#8a7a4a',.9),sol=new THREE.DirectionalLight('#ffdca8',3);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0006;sol.shadow.normalBias=.05;const sc=sol.shadow.camera;sc.left=-38;sc.right=38;sc.top=38;sc.bottom=-38;sc.near=5;sc.far=170;esc.add(hemi,sol,sol.target);
  const pts=[...Array(5)].map(()=>{const l=new THREE.PointLight('#ffa94d',0,15,1.7);l.userData.k=0;esc.add(l);return l;});
  /* camino y casilleros */
  const V=new Verde(),O=new Obra(0,0,0);
  {const v=[],uv=[],ix=[],N=280;const cc=lienzo(256,256,(g,W,H)=>{const im=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=Math.min(x,W-x)/W,a=ss(.03,.2,e+(fbm(x*.05,y*.05)-.5)*.16),k=.78+fbm(x*.08+5,y*.03)*.4,i=(y*W+x)*4,h=1-.12*Math.exp(-(((e-.28)/.05)**2));im.data[i]=196*k*h;im.data[i+1]=160*k*h;im.data[i+2]=116*k*h;im.data[i+3]=a*255;}g.putImageData(im,0,0);});
    const P=CAS;for(let i=0;i<=N;i++){const f=i/N*LLEGADA,k=Math.min(LLEGADA-1,Math.floor(f)),t=f-k,a=P[k],b=P[k+1],x=lerp(a.x,b.x,t),z=lerp(a.z,b.z,t),dx=Math.cos(a.a),dz=-Math.sin(a.a),d2=[Math.cos(b.a),-Math.sin(b.a)],ux=lerp(dx,d2[0],t),uz=lerp(dz,d2[1],t),w=3.3;for(const s of[-1,1]){const X=x-uz*w*s,Z=z+ux*w*s;v.push(X,.53,Z);uv.push((s+1)/2,f*.7);}if(i<N)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(v,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));ge.setIndex(ix);ge.computeVertexNormals();if(ge.attributes.normal.getY(10)<0)ge.index.array.reverse(),ge.computeVertexNormals();const m=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({map:tex(cc),transparent:true,roughness:1,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:.4}));m.receiveShadow=true;m.renderOrder=1;esc.add(m);}
  const COL=['#d2453c','#e9b93a','#dd7f2c','#3f94c4','#86a83a'];const sh=(()=>{const s=new THREE.Shape(),w=1.95,h=1.75,r=.55;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return s;})();
  const losa=(s,al,b)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:al,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5});g.rotateX(-Math.PI/2);g.scale(s,1,s);return g;},gB=losa(1.04,.22,.07),gT=losa(.88,.1,.05);
  const at=lienzo(1024,1152,g=>{g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(let n=1;n<=70;n++){const x=(n%8)*128+64,y=((n/8)|0)*128+66;g.font='92px "Lilita One"';g.lineWidth=13;g.strokeStyle='#2a1a10';g.strokeText(n,x,y);g.fillStyle='#fff6df';g.fillText(n,x,y);}});
  const nv=[],nu=[],ni=[];const numero=(c,n,s,y)=>{const b=nv.length/3,u0=(n%8)/8,v0=1-(((n/8)|0)+1)/9;nv.push(c.x-s,y,c.z+s,c.x+s,y,c.z+s,c.x+s,y,c.z-s,c.x-s,y,c.z-s);nu.push(u0,v0,u0+.125,v0,u0+.125,v0+1/9,u0,v0+1/9);ni.push(b,b+1,b+2,b,b+2,b+3);};
  CAS.forEach((c,n)=>{if(n===0||n===LLEGADA){O.cil('pie','#d9cdb8',3.1,3.3,.35,c.x,.5,c.z,36).cil('esmalte',n?'#2f7a2a':'#7a3a96',2.6,2.6,.14,c.x,.83,c.z,36).g(new THREE.TorusGeometry(2.62,.12,8,40),'metal','#e2b64a',c.x,.95,c.z,Math.PI/2);c.y=.97;if(n===LLEGADA)numero(c,n,1.75,1);return;}
    const pr=PREMIOS[n],w=dRio(c.x,c.z)<2.6;O.g(gB,'pie',pr?'#e8cf8e':'#cfc4b2',c.x,.5,c.z,0,c.a).g(gT,'esmalte',COL[(n-1)%5],c.x,.78,c.z,0,c.a);c.y=.94;
    if(pr){for(const s of[-1,1])O.en(c.x,.5,c.z,c.a,1,()=>O.cil('metal','#caa04a',.1,.14,.9,s*2.15,.1,-1.85,8).bola('luz','#fff',.2,s*2.15,1.15,-1.85,1,1,1,10));}
    numero(c,n,1.05,.96);});
  {const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(nv,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(nu,2));ge.setIndex(ni);ge.computeVertexNormals();const m=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({map:tex(at,false),transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;m.renderOrder=2;esc.add(m);}
  // puente de piedra del camino
  {const k=CAS.reduce((b,c,i)=>dRio(c.x,c.z)<dRio(CAS[b].x,CAS[b].z)&&i<12?i:b,1),c=CAS[k];O.en(-16,0,28,c.a,1,()=>{O.caja('pie','#b9ad9a',9,.55,7.4,0,-.06,0);for(const s of[-1,1]){O.caja('pie','#c9bda8',9.4,.75,.5,0,.45,s*3.8);for(const a of[-4.5,4.5])O.caja('pie','#d8ccb6',.8,1.3,.8,a,.3,s*3.8);O.g(new THREE.TorusGeometry(1.8,.4,8,20,Math.PI),'pie','#a3957f',0,-1.5,s*3.72);}O.caja('pie','#9a8d7a',1.6,2.2,7,-3.7,-1.9,0).caja('pie','#9a8d7a',1.6,2.2,7,3.7,-1.9,0);});}
  const {arb}=lugares(esc,V);
  /* paisaje: trigo, árboles, vacas, alambrados */
  const campos=[[-20,-1,9,4],[0,-1,7,3.6],[38,-1,4,3],[-36,-20,4.5,3.5],[-34,17,3.4,3],[42,33,8,3]];
  const enCampo=(x,z)=>campos.some(([a,b,w,h])=>Math.abs(x-a)<w&&Math.abs(z-b)<h);
  for(const[a,b,w,h]of campos)for(let x=a-w;x<a+w;x+=.62)for(let z=b-h;z<b+h;z+=.62)if(dCam(x,z)>3.9)V.mata(x+rr(-.2,.2),alto(x,z),z+rr(-.2,.2),rr(1,1.35),.5,'#e6bd55');
  const libre=(x,z,r)=>{if(dCam(x,z)<3.8+r||z>costa(x)-7||dRio(x,z)<1.3+r||dLag(x,z)<1.5+r||enCampo(x,z))return false;for(const k in LUG){const[a,b]=LUG[k];if(Math.hypot(x-a,z-b)<(k==0?26:k==34?12:10))return false;if(Math.abs(x-a)<9.5&&z>b&&z<b+20)return false;}return true;};
  let k=0;for(let i=0;i<2600&&k<250;i++){const lej=i>1100,x=lej?rr(-125,125):rr(-66,70),z=lej?rr(-105,34):rr(-60,34);if(!libre(x,z,1))continue;if(lej&&Math.abs(x)<70&&z>-56)continue;k++;const f=fbm(x*.05,z*.05);const tapa=!lej&&[2,4,6,8,10,12].some(d=>dCam(x,z-d)<4.6);arb(tapa?'arbusto':f>.55?'eucalipto':f>.47?'arbol':f>.4?'pino':R()>.5?'olivo':'arbusto',x,z,lej?rr(1.1,1.7):rr(.7,1.05));}
  for(let i=0,N=innerWidth<900?9000:20000;i<N;i++){const x=rr(-64,66),z=rr(-52,35),d=dCam(x,z);if(d<3.1||dRio(x,z)<.7||dLag(x,z)<.8||z>costa(x)-6.5||Math.hypot(x-LUG[0][0],z-LUG[0][1])<17)continue;let no=false;for(const q in LUG)if(q!=0&&Math.hypot(x-LUG[q][0],z-LUG[q][1])<5)no=true;if(no||fbm(x*.16,z*.16)<.43)continue;V.mata(x,alto(x,z,d),z,rr(.35,.8),rr(.3,.55),['#8fa64a','#a9b05a','#7d9a42','#c0b062'][i&3]);}
  for(let i=0;i<420;i++){const x=rr(-60,60),z=rr(-50,33);if(dCam(x,z)<3.2||dCam(x,z)>7||dRio(x,z)<1||z>costa(x)-7)continue;const y=alto(x,z),c=['#f3d24a','#fff','#d86a8a','#e8863a'][i%4];for(let j=0;j<3;j++)O.bola('liso',c,.09,x+rr(-.4,.4),y+rr(.25,.5),z+rr(-.4,.4),1,.7,1,5);}
  const vaca=(x,z,r,c)=>{O.en(x,alto(x,z),z,r,.95,()=>{O.bola('liso',c,.75,0,1.35,0,1.6,.95,.9,16).bola('liso',c,.36,1.35,1.75,0,1.25,.95,.85,12).bola('liso','#d9a58c',.2,1.75,1.65,0,.8,.8,1,8).bola('liso','#fff4e4',.34,.5,1.55,.45,1.3,.8,.6,10);for(const a of[-.75,.75])for(const s of[-.35,.35])O.cil('liso',c,.14,.11,.95,a,0,s,8);for(const s of[-1,1])O.g(new THREE.ConeGeometry(.06,.28,6),'liso','#f0e4c8',1.3,2.12,s*.22,s*.5).bola('liso',c,.14,1.2,1.85,s*.36,.6,.6,1.2,8);O.barra('liso',c,.04,[-1.15,1.5,0],[-1.3,.6,0],4);});};
  [[-10.5,-1.5,.4,'#6b3a22'],[-8.6,.6,2.4,'#2a2320'],[9.4,.5,1,'#7a4326'],[-7.4,-20.5,.3,'#2a2320'],[-6.5,-18.2,2.8,'#6b3a22'],[-12.4,-19.4,1.2,'#f0e6d6'],[33,1.4,.6,'#6b3a22']].forEach(v=>vaca(...v));
  for(const[a,b,w,h]of campos.slice(0,5)){const y=.45,e=.9;for(const s of[-1,1]){for(let x=-w-e;x<=w+e;x+=2.2)if(dCam(a+x,b+s*(h+e))>3.4)O.cil('mad','#8a6a4c',.07,.08,1.15,a+x,alto(a+x,b+s*(h+e)),b+s*(h+e),6);}}
  O.fin(esc);const verdes=V.fin(esc);
  /* pájaros */
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.25,-1,.25,0,0,0,-.2,0,0,.25,0,0,-.2,1,.25,0],3));const bm=new THREE.MeshBasicMaterial({color:'#2a2a33',side:THREE.DoubleSide});for(let i=0;i<9;i++){const b=new THREE.Mesh(bg.clone(),bm),r=16+i*2,f=i*.35,y=17+i%3;esc.add(b);anim.push(t=>{const a=t*.12+f;b.position.set(Math.cos(a)*r*1.8,y+Math.sin(a*3),Math.sin(a)*r-4);b.rotation.y=-a;b.visible=b.position.distanceTo(E.cam.position)>22;const w=Math.sin(t*7+i)*.45,p=b.geometry.attributes.position;p.setY(1,w);p.setY(5,w);p.needsUpdate=true;});}
  /* fuegos artificiales */
  const FN=6,FP=70,fg=new THREE.BufferGeometry(),fp=new Float32Array(FN*FP*3).fill(-99),fc=new Float32Array(FN*FP*3);fg.setAttribute('position',new THREE.BufferAttribute(fp,3));fg.setAttribute('color',new THREE.BufferAttribute(fc,3));const fd=tex(lienzo(32,32,g=>{const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,32,32);}),false),fo=new THREE.Points(fg,new THREE.PointsMaterial({map:fd,vertexColors:true,size:.75,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));fo.frustumCulled=false;fo.visible=false;esc.add(fo);
  const fe=[...Array(FN)].map((_,i)=>({t:-i*.45,d:null}));
  /* ambiente (reflejos) */
  const pm=new THREE.PMREMGenerator(ren),es2=new THREE.Scene();es2.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:campo}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform sampler2D t;void main(){vec3 v=normalize(d);float a=atan(v.z,v.x)-1.95;vec3 c=exp2(texture2D(t,vec2(fract(a/6.2832+.5),asin(v.y)/3.14159+.5)).rgb*7.651)-1.;gl_FragColor=vec4(min(c,vec3(45.))*2.7,1.);}'})));esc.environment=pm.fromScene(es2,.01).texture;
  /* hora del día: 0 tarde dorada, .55 atardecer, 1 noche */
  const K=[{t:0,e:.62,s:'#ffe0b0',i:3.1,hs:'#c4d8ff',hg:'#8f8050',hi:.95,a:'#2a74d8',h:'#f7e2c0',v:.62,l:.25},{t:.55,e:.24,s:'#ff9d55',i:3,hs:'#a9a4d8',hg:'#7a5a40',hi:.85,a:'#3c5cae',h:'#ff9450',v:.55,l:1.5},{t:.78,e:.12,s:'#ff7a4a',i:1.5,hs:'#7f86cc',hg:'#4c3b40',hi:.9,a:'#1f2b66',h:'#d0785a',v:.42,l:2.3},{t:1,e:.7,s:'#9db8ff',i:1.5,hs:'#7f90da',hg:'#3a3648',hi:1.25,a:'#0a1130',h:'#2c3a72',v:.3,l:3}];
  const A=new THREE.Color(),B=new THREE.Color(),mz=(a,b,t,o)=>o.copy(A.set(a)).lerp(B.set(b),t);const E={hora:0,luz:1};let lt=0;
  E.paso=(t,dt,foco,fiesta)=>{const h=clamp(E.hora);let i=0;while(i<K.length-2&&h>K[i+1].t)i++;const a=K[i],b=K[i+1],f=clamp((h-a.t)/(b.t-a.t)),noc=ss(.7,1,h),el=lerp(a.e,b.e,f),d=new THREE.Vector3(-.78*Math.cos(el),Math.sin(el),.5*Math.cos(el)).normalize();
    mz(a.s,b.s,f,sol.color);sol.intensity=lerp(a.i,b.i,f);mz(a.hs,b.hs,f,hemi.color);mz(a.hg,b.hg,f,hemi.groundColor);hemi.intensity=lerp(a.hi,b.hi,f);mz(a.a,b.a,f,cu.arr.value);mz(a.h,b.h,f,cu.hor.value);esc.fog.color.copy(cu.hor.value);cu.cs.value.copy(sol.color);cu.noc.value=noc;cu.uT.value=t;cu.sol.value.set(RUMBO[0],Math.max(.1,el*.6),RUMBO[1]).normalize();esc.environmentIntensity=lerp(a.v,b.v,f);
    const L=lerp(a.l,b.l,f);M.vent.emissiveIntensity=.35+L*.8;M.luz.emissiveIntensity=.6+L*1.4;U.sol.value.copy(cu.sol.value);U.cs.value.copy(sol.color).multiplyScalar(lerp(1,.45,noc));U.hor.value.copy(cu.hor.value);U.arr.value.copy(cu.arr.value);U.niebla.value.set(esc.fog.near,esc.fog.far);
    const sx=Math.round(foco.x*2)/2,sz=Math.round((foco.z-3)*2)/2;sol.target.position.set(sx,0,sz);sol.position.set(sx,0,sz).addScaledVector(d,80);cielo.position.copy(E.cam.position);viento.value=t;
    if((lt-=dt)<0){lt=.35;const or=LAMP.map(p=>[p,(p.x-foco.x)**2+(p.z-foco.z)**2]).sort((a,b)=>a[1]-b[1]).slice(0,pts.length).map(v=>v[0]);pts.forEach(l=>{if(!or.includes(l.userData.p))l.userData.p=null;});or.forEach(p=>{if(!pts.some(l=>l.userData.p===p)){const l=pts.find(l=>!l.userData.p);if(l){l.userData.p=p;l.position.copy(p);l.userData.k=0;}}});}
    pts.forEach((l,i)=>{l.userData.k=Math.min(1,l.userData.k+dt*2);l.intensity=l.userData.k*L*13*(.95+.05*Math.sin(t*8+i*3));});
    for(const f of anim)f(t);
    if(!E.sobrio)nubes.paso(t,cu.sol.value);luzAgua.value=lerp(1,.25,noc);part.uC.value.copy(foco);part.uN.value=noc;part.uP.value=ren.domElement.height/700;
    fo.visible=fiesta;if(fiesta){fe.forEach((e,i)=>{e.t+=dt;if(e.t>0&&!e.d||e.t>2.3){e.t=0;e.c=new THREE.Color().setHSL(R(),.95,.6);e.o=[foco.x+rr(-13,13),rr(11,17),foco.z-rr(9,16)];e.d=[...Array(FP)].map(()=>{const a=R()*6.28,b=Math.acos(rr(-1,1)),v=rr(3.4,5.4);return[Math.sin(b)*Math.cos(a)*v,Math.cos(b)*v,Math.sin(b)*Math.sin(a)*v];});}if(!e.d)return;const k=1-Math.exp(-e.t*1.9),q=Math.max(0,1-e.t/2.3)*3;for(let j=0;j<FP;j++){const w=(i*FP+j)*3,v=e.d[j];fp[w]=e.o[0]+v[0]*k;fp[w+1]=e.o[1]+v[1]*k-e.t*e.t*.7;fp[w+2]=e.o[2]+v[2]*k;fc[w]=e.c.r*q;fc[w+1]=e.c.g*q;fc[w+2]=e.c.b*q;}});fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true;}
  };E.sol=sol;E.pts=pts;E.sinReflejo=[agua,...part.mallas,verdes[1]];return E;
}
