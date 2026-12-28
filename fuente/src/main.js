import {cargas,THREE,CAS,LLEGADA,LUG,clamp,lerp,lienzo,tex,dCam} from './base.js';
import {crearMundo,actores} from './mundo.js';
import {crearDgo,animarDgo,crearHablador} from './dgo.js';
import {VOZ} from './voz.js';
import {crearBarrido} from './efectos.js';
import {crearEspejo} from './agua.js';
import {Contacto} from './sombra.js';
import {PREMIOS,PASEOS,REFS} from './datos.js';
import {EffectComposer,RenderPass,UnrealBloomPass,ShaderPass,OutputPass,RoundedBoxGeometry} from './tres.js';
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), espera=ms=>new Promise(r=>setTimeout(r,ms));
const quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
const COLORES=["#e0402f","#2c86d6","#f2bd1d","#8d46b8"],NOMBRES=["Rojo","Azul","Amarillo","Violeta"],DESPL=[[-.95,-.55],[.95,-.55],[-.95,.75],[.95,.75]];
const FIG=[];
/* ---------- sonido ---------- */
let ac=null,sonido=true;try{sonido=localStorage.getItem("dgo-sonido")!=="no"}catch(e){}
/* ruido de las cascadas: suena siempre y sube al acercarse a Cifuentes, la ex usina o La Escondida */
let caida=null;
function sonarCaida(){
  if(!ac||ac.state!=="running")return;
  if(!caida)try{const sr=ac.sampleRate,L=sr*6|0,X=sr*.5|0,b=ac.createBuffer(2,L,sr);
    for(let c=0;c<2;c++){const d=b.getChannelData(c),q=new Float32Array(L+X);let g=0,m=0,a=0,h=0,go=0,f=0;for(let i=0;i<L+X;i++){const w=Math.random()*2-1,t=i/L*6.2832;g+=(w-g)*.02;m+=(w-m)*.12;a+=(w-a)*.45;h=w-a;/* borboteo: gotas y golpes de agua al azar */if(Math.random()<.0016)go=Math.random();go*=.9972;f+=(go-f)*.02;q[i]=g*2.6*(1+.22*Math.sin(t*2+c))+m*.85*(1+.18*Math.sin(t*5+c*2))+a*(.16+.5*f)+h*.05;}
      for(let i=0;i<L;i++)d[i]=i<X?q[i]*Math.sqrt(i/X)+q[L+i]*Math.sqrt(1-i/X):q[i];}
    const o=ac.createBufferSource(),v=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;o.buffer=b;o.loop=true;v.gain.value=0;p?o.connect(v).connect(p).connect(ac.destination):o.connect(v).connect(ac.destination);o.start();caida={v,p};}catch(e){caida={};}
  if(!caida.v)return;let n=0,l=0;for(const[k,f]of[[9,1],[5,1],["esc",.85]]){const dx=LUG[k][0]-vista.t.x,dz=LUG[k][1]-vista.t.z,g=f*Math.exp(-(dx*dx+dz*dz)/190);n=Math.max(n,g);l+=g*clamp(dx/14,-1,1);}
  const nivel=!sonido||document.hidden?0:modo==="mapa"||modo==="portada"?0:n*(modo==="lugar"?.42:modo==="intro"?.16:.24);
  caida.v.gain.setTargetAtTime(nivel,ac.currentTime,nivel?.35:.08);if(caida.p)caida.p.pan.setTargetAtTime(clamp(l,-.7,.7),ac.currentTime,.3);
}
document.addEventListener("visibilitychange",sonarCaida);
function tono(f,dur=.12,tipo="square",vol=.08,cuando=0){if(!sonido)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime+cuando,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02);}catch(e){}}
const SFX={dado(){for(let i=0;i<9;i++)tono(180+Math.random()*260,.05,"square",.05,i*.09)},salto(n){tono(440+n*40,.09,"triangle",.12);tono(660+n*40,.07,"triangle",.08,.06)},premio(){[523,659,784,1047].forEach((f,i)=>tono(f,.18,"triangle",.14,i*.11))},castigo(){[392,330,262,196].forEach((f,i)=>tono(f,.22,"sawtooth",.05,i*.15))},desafio(){[440,554,440,554].forEach((f,i)=>tono(f,.14,"square",.05,i*.12))},gana(){[523,523,523,659,784,659,784,1047].forEach((f,i)=>tono(f,.2,"triangle",.14,i*.13))},click(){tono(880,.05,"sine",.1)}};

/* ---------- motor 3D ---------- */
/* tono final de la imagen, como en una película: cinco valores para retocar */
const AJUSTE={exposicion:1.1,contraste:1.08,saturacion:1.2,calidez:1.5,vineta:.4};
let ren,scene,cam,comp,bloom,barrido,espejo,contacto,mundo,hud,hcam,dado,anillo,PR=1;
const vista={yaw:.5,pitch:.1,d:14,t:new THREE.Vector3(-45,3.4,33),ox:0,oy:0}, meta={yaw:.5,pitch:.1,d:14,t:new THREE.Vector3(-45,3.4,33),ox:0,oy:0};
let modo="portada",tiempo=0,horaMeta=.5,fiesta=false,giroU=0,altU=0,zoomU=1;
const VL={quebradas:{y:2.6,d:15,yaw:0,p:.2},dunas:{y:3,d:15.5,yaw:-.1,p:.2,dx:-.6},francisca:{y:2.3,d:14.5,yaw:.22,p:.16},oliva:{y:2.2,d:15,yaw:-.2,p:.17},despacho:{y:2.7,d:15,yaw:.2,p:.13},vikingos:{y:3.1,d:16,yaw:.18,p:.13,dx:.4},horno:{y:2.4,d:15.5,yaw:.25,p:.17},alborada:{y:2.7,d:16.5,yaw:-.15,p:.13,hora:1},esc:{y:1.7,d:12.5,yaw:-.12,p:.24},0:{y:4,d:26},3:{y:1.7,d:14,yaw:.35,p:.24},5:{y:2.3,dx:.1,d:15,yaw:.08,p:.18},7:{y:2.6,dx:-1.6,d:16,p:.12,dz:-3},9:{y:2.2,dx:-.5,d:13,yaw:.12,p:.18},12:{y:1.6,d:13,yaw:-.3,p:.22},16:{y:5.4,d:20,yaw:-.35,p:.08},18:{y:2.6,d:14,p:.14},21:{y:3.6,dx:1.6,d:14,yaw:.2,p:.08},22:{y:2.4,d:14,yaw:.3,p:.16},34:{y:2.8,d:15,yaw:.35,p:.14},40:{y:2.8,d:14,yaw:.25,p:.12},51:{y:2.4,dx:.6,d:17,yaw:.3,p:.14},58:{y:3,d:16,yaw:-.2,p:.12},62:{y:2.1,d:13.5,yaw:.25,p:.14},66:{y:1.1,d:9.6,yaw:-.1,p:.5,dx:.4},69:{y:3.4,d:16,yaw:-.45,p:.16}};
function tam(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(PR);ren.setSize(w,h);comp.setPixelRatio(PR);comp.setSize(w,h);cam.aspect=hcam.aspect=w/h;cam.fov=w<h?56:40;cam.updateProjectionMatrix();hcam.updateProjectionMatrix();}
function iniciarMotor(){
  ren=new THREE.WebGLRenderer({canvas:$("#lienzo"),antialias:true,alpha:true,powerPreference:"high-performance"});
  ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=AJUSTE.exposicion;ren.autoClear=false;
  PR=Math.min(devicePixelRatio||1,1.75);
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(40,1,.3,420);
  // retratos de las fichas
  const rs=new THREE.Scene(),rc=new THREE.PerspectiveCamera(26,1,.1,30);rc.position.set(.7,1.9,9);rc.lookAt(.1,1.55,0);rs.add(new THREE.HemisphereLight('#fff2dc','#6a5a3a',1.9));const rl=new THREE.DirectionalLight('#ffd9a0',3);rl.position.set(-3,4,5);rs.add(rl);ren.setPixelRatio(1);ren.setSize(320,320,false);
  const foto=o=>{const f=crearDgo(o);f.rotation.y=.12;rs.add(f);ren.setClearColor(0,0);ren.clear();ren.render(rs,rc);const u=ren.domElement.toDataURL();rs.remove(f);return u;};
  COLORES.forEach(c=>FIG.push(foto({color:c})));FIG.dgo=foto({sombrero:1});
  mundo=crearMundo(scene,ren);mundo.cam=cam;
  anillo=new THREE.Mesh(new THREE.RingGeometry(1.35,1.7,48),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,1.7,.5),transparent:true,opacity:.9,depthWrite:false}));anillo.rotation.x=-Math.PI/2;anillo.visible=false;anillo.renderOrder=3;scene.add(anillo);
  espejo=crearEspejo(ren,scene,cam,mundo.sinReflejo);comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4)}));comp.addPass(new RenderPass(scene,cam));contacto=new Contacto(cam,mundo.sol);comp.addPass(contacto);bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.5,.6,1);comp.addPass(bloom);
  comp.addPass(new OutputPass());barrido=crearBarrido(cam);const fin=new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:barrido.glsl+'varying vec2 u;uniform sampler2D tDiffuse;uniform float contraste,saturacion,calidez,vineta;void main(){vec3 c=texture2D(tDiffuse,u).rgb;vec2 b=barrido(u);if(dot(b,b)>1e-6){for(int i=1;i<7;i++)c+=texture2D(tDiffuse,u-b*(float(i)/6.)).rgb;c/=7.;}c=mix(vec3(.42),c,contraste);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,saturacion);c+=mix(vec3(-.012,.0,.028),vec3(.022,.006,-.02),l)*calidez;vec2 q=u-.5;c*=1.-dot(q,q)*vineta;gl_FragColor=vec4(c,1.);}'});for(const k in AJUSTE)fin.material.uniforms[k]={value:AJUSTE[k]};Object.assign(fin.material.uniforms,barrido.u);comp.addPass(fin);
  // dado
  hud=new THREE.Scene();hcam=new THREE.PerspectiveCamera(30,1,.1,50);hcam.position.z=12;hud.add(new THREE.HemisphereLight('#fff6e6','#7a5a3a',2));const l=new THREE.DirectionalLight('#ffe0ae',3.4);l.position.set(-3,5,6);hud.add(l);hud.environment=scene.environment;hud.environmentIntensity=.5;
  const PIPS={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]},cara=n=>new THREE.MeshPhysicalMaterial({roughness:.25,clearcoat:.8,map:tex(lienzo(256,256,g=>{g.fillStyle='#fbf1dc';g.fillRect(0,0,256,256);PIPS[n].forEach(k=>{const x=128+((k-1)%3-1)*66,y=128+(((k-1)/3|0)-1)*66,r=n===1?36:25,q=g.createRadialGradient(x,y+r*.35,r*.1,x,y,r);q.addColorStop(0,'#e0432f');q.addColorStop(1,'#7c140c');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();});}),false)});
  dado=new THREE.Mesh(new RoundedBoxGeometry(1,1,1,5,.14),[2,5,3,4,1,6].map(cara));hud.add(dado);
  tam();addEventListener("resize",tam);controles();
}
const NOR={1:[0,0,1],6:[0,0,-1],2:[1,0,0],5:[-1,0,0],3:[0,1,0],4:[0,-1,0]};
const D={q:new THREE.Quaternion(),t:9,dur:1.25,eje:new THREE.Vector3(1,.6,.3).normalize(),fin:null};
const qCara=v=>new THREE.Quaternion().setFromEuler(new THREE.Euler(.32,-.42,.04)).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...NOR[v]),new THREE.Vector3(0,0,1)));
D.q.copy(qCara(1));
function moverDado(dt){
  const r=$("#dado-zona .hueco").getBoundingClientRect(),h=2*Math.tan(15*Math.PI/180)*12,w=h*hcam.aspect,px=x=>(x/innerWidth-.5)*w,py=y=>(.5-y/innerHeight)*h,s0=r.height/innerHeight*h*.6;
  dado.visible=modo!=="portada"&&modo!=="lugar"&&modo!=="intro"&&r.height>0;D.t+=dt;const k=clamp(D.t/D.dur),e=1-Math.pow(1-k,3),b=k<1?Math.sin(k*Math.PI):0;
  dado.position.set(lerp(px(r.left+r.width/2),0,b*.75),lerp(py(r.top+r.height/2),0,b*.7)+Math.abs(Math.sin(k*9.4))*(1-k)*1.1*(k<1?1:0),0);dado.scale.setScalar(s0*(1+b*.75)*(D.listo&&k>=1?1+Math.sin(tiempo*4)*.05:1));
  dado.quaternion.copy(D.q);if(k<1)dado.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(D.eje,(1-e)*17));else if(D.listo&&!quieto)dado.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(tiempo*1.7)*.14,Math.sin(tiempo*1.3)*.2,0)));
}
function controles(){
  const c=$("#lienzo"),P=new Map();let mov=0,pin=0;
  c.addEventListener("pointerdown",e=>{P.set(e.pointerId,[e.clientX,e.clientY]);mov=0;c.setPointerCapture(e.pointerId);});
  c.addEventListener("pointermove",e=>{const a=P.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];a[0]=e.clientX;a[1]=e.clientY;mov+=Math.abs(dx)+Math.abs(dy);
    if(P.size===2){const[p,q]=[...P.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pin)zoomU=clamp(zoomU*pin/d,.5,2.3);pin=d;}else if(modo!=="portada"){giroU-=dx*.005;altU=clamp(altU+dy*.004,-.5,.75);}});
  const f=e=>{if(P.size===1&&mov<8&&e.type==="pointerup")tocar(e);P.delete(e.pointerId);pin=0;};c.addEventListener("pointerup",f);c.addEventListener("pointercancel",f);
  c.addEventListener("wheel",e=>{e.preventDefault();if(modo!=="portada")zoomU=clamp(zoomU*Math.exp(e.deltaY*.001),.5,2.3);},{passive:false});
}
function tocar(e){if(modo==="portada"||modo==="intro"||ocupado||document.querySelector("dialog[open]"))return;const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const p=new THREE.Vector3();if(!r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-1.8),p))return;let b=null,m=7;for(const n in PREMIOS){const q=LUG[n],d=Math.min(Math.hypot(p.x-q[0],p.z-q[1]),Math.hypot(p.x-CAS[n].x,p.z-CAS[n].z)*2.4);if(d<m){m=d;b=+n;}}for(const n in PASEOS){const q=LUG[n],d=Math.hypot(p.x-q[0],p.z-q[1]);if(d<m){m=d;b=n;}}if(b){SFX.click();mostrarCarta(b,true);}}
function camara(dt){
  const an=innerWidth>820;
  if(modo==="portada"){meta.t.set(an?-52:-52,an?4.4:5.4,33);meta.yaw=.12+(quieto?0:Math.sin(tiempo*.12)*.16);meta.pitch=.075;meta.d=an?23:36;meta.ox=an?.135:0;meta.oy=an?0:.24;}
  else if(modo==="intro"&&intro.n==null){meta.t.set(an?-54.5:-54.5,an?4.2:6.2,33);meta.yaw=.1+(quieto?0:Math.sin(tiempo*.3)*.1);meta.pitch=.07;meta.d=an?29:50;meta.ox=an?-.08:0;meta.oy=an?.04:.12;}
  else if(modo==="intro"){const n=intro.n,v=VL[n],q=LUG[n];meta.t.set(q[0]+(v.dx||0),v.y,q[1]+(v.dz||0));meta.yaw=(v.yaw||0)+(quieto?0:(tiempo-intro.t0)*.03-.07);meta.pitch=v.p||.15;meta.d=v.d*(an?1.2:1.12)-(quieto?0:Math.min(1.6,(tiempo-intro.t0)*.3));meta.ox=an?-.1:0;meta.oy=an?.1:.2;}
  else if(modo==="lugar"){const n=lugar,v=VL[n],q=LUG[n];meta.t.set(q[0]+(v.dx||0),v.y,q[1]+(v.dz||0));meta.yaw=(v.yaw||0)+giroU+(quieto?0:Math.sin(tiempo*.25)*.07);meta.pitch=clamp((v.p||.15)+altU,.03,1.2);meta.d=v.d*zoomU*(an?1.14:n===9?1.1:1.35);meta.ox=an?.2:0;meta.oy=an?0:.25;}
  else if(modo==="mapa"){meta.t.set(0,0,-6);meta.yaw=giroU;meta.pitch=clamp(.82+altU,.2,1.45);meta.d=92*zoomU*(an?1:1.5);meta.ox=meta.oy=0;}
  else{const j=jugadores[turno];if(j)meta.t.set(j.g.position.x,2+.35*(j.g.position.y-1),j.g.position.z-1.5);meta.yaw=giroU;let tp=0;if(j)for(const n of['esc',3,5,7,9,12,16,21,22,40,51]){const q=LUG[n],dz=q[1]-j.g.position.z;if(Math.abs(q[0]-j.g.position.x)<8.5&&dz>3&&dz<16)tp=.32;}meta.pitch=clamp(.56+tp+altU,.06,1.4);meta.d=23*zoomU*(an?1:1.2);meta.ox=0;meta.oy=an?.04:.06;}
  const f=1-Math.exp(-dt*(quieto?30:modo==="juega"?3.4:2.6));vista.t.lerp(meta.t,f);for(const k of["yaw","pitch","d","ox","oy"])vista[k]+=(meta[k]-vista[k])*f;
  const c=Math.cos(vista.pitch);cam.position.set(vista.t.x+Math.sin(vista.yaw)*c*vista.d,vista.t.y+Math.sin(vista.pitch)*vista.d,vista.t.z+Math.cos(vista.yaw)*c*vista.d);cam.position.y=Math.max(cam.position.y,1.1);cam.lookAt(vista.t);cam.setViewOffset(innerWidth,innerHeight,vista.ox*innerWidth,vista.oy*innerHeight,innerWidth,innerHeight);
  scene.fog.near=modo==="mapa"?90:42;scene.fog.far=modo==="mapa"?260:175;
  const S=mundo.sol.shadow.camera,w=modo==="mapa"?78:38;if(S.right!==w){S.left=S.bottom=-w;S.right=S.top=w;S.updateProjectionMatrix();}
}
let ult=0,cu=0,lenta=0,niv=0;
function cuadro(ms){
  requestAnimationFrame(cuadro);if(document.hidden)return;const dt=Math.min(.05,(ms-ult)/1000||.016),real=(ms-ult)/1000;ult=ms;
  if(ms>5000){lenta=lenta*.96+real*.04;if(cu%60===0&&cu>120&&lenta>.036&&niv<4){niv++;lenta=.02;if(niv===1)PR=Math.min(PR,1.15);if(niv===2){bloom.enabled=false;mundo.sobrio=true;}if(niv===3){PR=Math.min(PR,1);contacto.enabled=false;}if(niv===4&&innerWidth>900)PR=.75;tam();}}
  dibujar(dt);
}
function dibujar(dt){
  cu++;tiempo+=dt;const hm=modo==="lugar"&&VL[lugar]?.hora!=null?VL[lugar].hora:horaMeta;mundo.hora+=(hm-mundo.hora)*(1-Math.exp(-dt*.8));camara(dt);mover(dt);mundo.paso(tiempo,dt,vista.t,fiesta||(modo==="lugar"&&lugar===69));
  for(const a of actores)if((a.g.visible=modo==='mapa'||(a.g.position.x-vista.t.x)**2+(a.g.position.z-vista.t.z)**2<4200)&&(a.g.position.x-vista.t.x)**2+(a.g.position.z-vista.t.z)**2<1600)animarDgo(a.g,tiempo,a.f);
  moverDado(dt);moverHablador();if(cu%8===0)sonarCaida();ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=niv<2||cu%3===0;ren.setClearColor(0,1);espejo.paso(niv);contacto.pasos(niv>1?0:niv||innerWidth<900?12:24);barrido.paso(vista.d,quieto||niv>0?0:1);comp.render(dt);ren.clearDepth();ren.render(hud,hcam);etiqueta();
}
/* ---------- fichas ---------- */
let jugadores=[],turno=0,fase="orden",tiradasOrden={},pendientesOrden=[],ocupado=false,trenPendiente=false,ranking=[],lugar=0;
const sitio=j=>{const c=CAS[j.pos],[a,b]=DESPL[j.slot],k=j.pos===0||j.pos===LLEGADA?1.15:1;return new THREE.Vector3(c.x+a*k,c.y,c.z+b*k);};
function mover(dt){
  jugadores.forEach((j,i)=>{const s=j.s,G=j.g;animarDgo(G,tiempo,i*2,s?Math.sin(clamp(s.t/s.d)*Math.PI):0);if(s){s.t+=dt;const k=clamp(s.t/s.d);G.position.lerpVectors(s.a,s.b,k);G.position.y+=Math.sin(k*Math.PI)*s.h;const e=Math.sin(k*Math.PI),q=k<.12||k>.88?.84:1+.14*e;j.g.scale.set(.74/Math.sqrt(q),.74*q,.74/Math.sqrt(q));G.rotation.y=s.r+(s.v?k*12.566:0);if(k>=1){G.scale.setScalar(.74);G.rotation.y=.12;j.s=null;}}
    else{const act=i===turno&&fase!=="fin";G.position.y=CAS[j.pos].y+(act&&!quieto?Math.abs(Math.sin(tiempo*3.4))*.28:0);}});
  const j=jugadores[turno];anillo.visible=!!j&&modo!=="portada"&&fase!=="fin";if(j){anillo.position.set(j.g.position.x,CAS[j.pos].y+.06,j.g.position.z);anillo.scale.setScalar(.62+Math.sin(tiempo*4)*.06);}
}
const pant=v=>{const p=v.clone().project(cam);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight,p.z];};
function etiqueta(){const j=jugadores[turno],e=$("#etiqueta"),ver=j&&(modo==="juega")&&fase!=="fin";e.classList.toggle("oculto",!ver);if(!ver)return;const p=pant(j.g.position.clone().add(new THREE.Vector3(0,2.5,0)));e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`;const t=j.pos===0?"¡Salida!":j.pos===LLEGADA?"Casillero 70 · ¡Llegada!":"Casillero "+j.pos;if(e.textContent!==t)e.textContent=t;e.style.setProperty("--c",j.color);}
/* ---------- portada ---------- */
function portada(){
  $("#elegir").innerHTML=NOMBRES.map((n,i)=>`<div class="jc on" style="--c:${COLORES[i]}" data-i="${i}"><button class="ret" role="checkbox" aria-checked="true" aria-label="Juega la ficha ${n}"><img src="${FIG[i]}" alt=""></button><input type="text" id="nombre-${i}" value="${n}" maxlength="12" aria-label="Nombre de la ficha ${n}"></div>`).join("");
  $("#elegir").querySelectorAll(".ret").forEach(o=>o.addEventListener("click",()=>{const c=o.closest(".jc"),on=!c.classList.contains("on");c.classList.toggle("on",on);o.setAttribute("aria-checked",on);SFX.click();}));
  $("#btn-empezar").onclick=()=>{const sel=[...document.querySelectorAll(".jc.on")].map(c=>+c.dataset.i);if(sel.length<2){$("#aviso").textContent="Elegí al menos 2 aceitunas para jugar.";return;}$("#aviso").textContent="";SFX.premio();const lista=sel.map(i=>({i,nombre:$("#nombre-"+i).value.trim()||NOMBRES[i],color:COLORES[i]}));iniciar(lista);};
  $("#cara-dgo").src=FIG.dgo;
}
/* ---------- presentación hablada de Dgo ---------- */
const GUION=[["hola",null,"¡Hola! ¿Cómo andás? Yo soy <b>Dgo</b>, la aceituna más paseandera de Coronel Dorrego."],["letras",null,"¡Vení conmigo! Te muestro mi pago en un ratito, y después jugamos."],["marisol",3,"Acá está <b>Marisol</b>. Es la playa tranquila que eligió Diego Maradona para descansar."],["usina",5,"Este es el <b>río Quequén Salado</b>. Mirá qué linda está la ex Usina Hidroeléctrica. ¡Y nosotros, en kayak!"],["cifuentes",9,"Esta es la <b>Cascada Cifuentes</b>. ¡Escuchá cómo cae el agua!"],["quebradas","quebradas","¿Te gusta pedalear? En <b>Las Quebradas</b> te espera el rural bike."],["olivo",18,"En abril llega la <b>Fiesta Provincial del Olivo</b>. Imaginate: para una aceituna, es la mejor fiesta del año."],["listo",null,"¡Listo! Ahora te toca a vos. Elegí tu aceituna, ¡y a pasear por Coronel Dorrego!"]];
const intro={n:null,t0:0,fig:null,nivel:()=>0};let volumen=null;
function moverHablador(){
  const f=intro.fig;if(!f)return;f.visible=modo==="intro";if(!f.visible)return;const an=innerWidth>820,h=2*Math.tan(15*Math.PI/180)*12,w=h*hcam.aspect,b=$("#intro-globo").getBoundingClientRect(),bajo=innerHeight<=480,e=bajo?.92:an?Math.min(1.08,b.left/innerWidth*w/3.3):.62;
  f.scale.setScalar(e);if(an||bajo)f.position.set((b.left/innerWidth-.5)*w-e*1.72,-h/2+.2,0);else f.position.set(-w/2+e*1.75,(.5-b.top/innerHeight)*h+.05,0);f.rotation.y=an||bajo?.22:.16;animarDgo(f,tiempo);f.userData.hablar(intro.nivel(),tiempo);
}
async function presentar(){
  let salteado=false,cortar=()=>{},fuente=null;const saltar=new Promise(r=>cortar=()=>{salteado=true;r();}),tecla=e=>{if(e.key==="Escape")cortar();};
  if(!intro.fig){intro.fig=crearHablador();hud.add(intro.fig);}
  $("#portada").classList.add("oculto");$("#intro").classList.remove("oculto");$("#intro-saltar").onclick=()=>{SFX.click();cortar();};addEventListener("keydown",tecla);setTimeout(()=>$("#intro-saltar").focus({preventScroll:true}),50);
  let an=null,datos=null;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();an=ac.createAnalyser();an.fftSize=512;datos=new Uint8Array(512);volumen=ac.createGain();volumen.gain.value=sonido?1:0;an.connect(volumen).connect(ac.destination);}catch(e){an=null;}
  intro.n=null;intro.t0=tiempo;modo="intro";horaMeta=.3;const velo=$("#velo");
  // los navegadores no dejan sonar una página hasta el primer toque: si pasa eso, Dgo saluda y espera
  if(an&&sonido){await Promise.race([ac.resume().catch(()=>{}),espera(300)]);if(ac.state!=="running"){$("#intro-globo").innerHTML="¡Hola! <b>Tocá la pantalla</b> para escucharme.";
    await Promise.race([saltar,new Promise(r=>{const f=()=>{ac.resume().then(()=>{if(ac.state==="running"){removeEventListener("click",f,true);removeEventListener("keydown",f,true);r();}});};addEventListener("click",f,true);addEventListener("keydown",f,true);})]);}}
  for(const[k,n,texto]of GUION){
    if(salteado)break;const[dur,b64]=VOZ[k];
    if(n!==intro.n){if(!quieto){velo.classList.add("si");await Promise.race([espera(260),saltar]);}intro.n=n;intro.t0=tiempo;camara(0);Object.assign(vista,{yaw:meta.yaw,pitch:meta.pitch,d:meta.d,ox:meta.ox,oy:meta.oy});vista.t.copy(meta.t);await Promise.race([espera(90),saltar]);velo.classList.remove("si");}
    const g=$("#intro-globo");g.innerHTML=texto;g.classList.remove("pop");void g.offsetWidth;g.classList.add("pop");
    const t0=performance.now();let hablo=false;intro.nivel=()=>{const s=(performance.now()-t0)/1000;return s<dur?Math.abs(Math.sin(s*9)*Math.sin(s*3.7))*.6:0;};
    if(an&&ac.state!=="closed")try{const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),buf=await ac.decodeAudioData(bin.buffer);if(salteado)break;if(ac.state==="running"){fuente=ac.createBufferSource();fuente.buffer=buf;fuente.connect(an);fuente.start();hablo=true;intro.nivel=()=>{an.getByteTimeDomainData(datos);let s=0;for(const v of datos)s+=(v-128)**2;return Math.min(1,Math.sqrt(s/512)/128*2.1);};}}catch(e){}
    await Promise.race([espera((hablo?dur:Math.max(dur,texto.length*.05))*1000+320+(n===9?900:0)),saltar]);if(fuente)try{fuente.stop();}catch(e){}
  }
  intro.nivel=()=>0;velo.classList.remove("si");removeEventListener("keydown",tecla);$("#intro").classList.add("oculto");if(volumen){volumen.disconnect();volumen=null;}intro.n=null;
}
/* ---------- partida ---------- */
function limpiar(){jugadores.forEach(j=>scene.remove(j.g));jugadores=[];}
function iniciar(lista){
  limpiar();$("#log").innerHTML="";jugadores=lista.map((j,k)=>{const g=crearDgo({color:j.color});g.scale.setScalar(.74);scene.add(g);const o={...j,pos:0,pierde:0,necesita:null,llego:false,g,slot:k};g.position.copy(sitio(o));g.rotation.y=.12;return o;});
  ranking=[];trenPendiente=false;ocupado=false;fase="orden";tiradasOrden={};pendientesOrden=jugadores.map((_,i)=>i);turno=0;giroU=altU=0;zoomU=1;fiesta=false;modo="juega";horaMeta=0;mundo.hora=Math.min(mundo.hora,.5);
  $("#portada").classList.add("oculto");$("#juego").classList.remove("oculto");decir(`¡Hola! Soy Dgo. Primero cada uno tira el dado: <b>empieza quien saque el número más alto</b>.`);log("Comienza la partida.");refrescar();
}
const cas=j=>j.pos===0?"S":j.pos;
function refrescar(){
  $("#chips").innerHTML=jugadores.map((j,i)=>{let est=j.llego?`Llegó ${ranking.indexOf(i)+1}°`:j.pierde?`Pierde ${j.pierde} turno${j.pierde>1?"s":""}`:j.necesita?`Necesita ${j.necesita.tipo==="igual"?"un "+j.necesita.v:"más de "+j.necesita.v}`:"";if(fase==="orden"&&tiradasOrden[i]!=null)est=`Sacó ${tiradasOrden[i]}`;
    return `<div class="chip ${i===turno&&fase!=="fin"?"turno":""}" style="--c:${j.color}"><img src="${FIG[j.i]}" alt=""><div><div class="n">${esc(j.nombre)}</div>${est?`<div class="est">${est}</div>`:""}</div><span class="c" title="Casillero">${cas(j)}</span></div>`;}).join("");
  const j=jugadores[turno],z=$("#dado-zona");if(!j)return;$("#quien").innerHTML=fase==="fin"?"¡Fin del paseo!":`${fase==="orden"?"Tira":"Turno de"} <span style="--c:${j.color}">${esc(j.nombre)}</span>${trenPendiente?" ¡para el tren!":""}`;
  const puede=!ocupado&&fase!=="fin";D.listo=puede;z.setAttribute("aria-disabled",!puede);$("#toca").textContent=puede?"¡Tocá el dado!":fase==="fin"?"":"…";if(fase!=="fin")horaMeta=Math.max(...jugadores.map(q=>q.pos))/LLEGADA;
}
function decir(h){const g=$("#globo");g.innerHTML=h;g.classList.remove("pop");void g.offsetWidth;g.classList.add("pop");}
function log(t){$("#log").insertAdjacentHTML("afterbegin",`<li>${t}</li>`);}
function tirarDado(){return new Promise(res=>{const v=1+Math.floor(Math.random()*6);SFX.dado();D.q.copy(qCara(v));D.dur=quieto?.05:1.25;D.t=0;D.listo=false;D.eje.set(Math.random()-.2,Math.random()-.3,Math.random()*.6).normalize();setTimeout(()=>res(v),quieto?120:1650);});}
async function jugar(){
  if(ocupado||fase==="fin"||modo==="portada")return;if(modo==="mapa")verMapa(false);ocupado=true;refrescar();const v=await tirarDado(),j=jugadores[turno];if(!j)return;
  if(fase==="orden"){turnoOrden(v);ocupado=false;refrescar();return;}
  if(trenPendiente){trenPendiente=false;if(v>3){decir(`¡Sacaste <b>${v}</b>! El tren te lleva hasta el <b>48</b>.`);SFX.premio();log(`${esc(j.nombre)}: tren al 48.`);await volar(j,48);}else{decir(`Sacaste <b>${v}</b>… el tren vuelve hasta el <b>12</b>.`);SFX.castigo();log(`${esc(j.nombre)}: tren al 12.`);await volar(j,12);}return siguiente();}
  if(j.necesita){const ok=j.necesita.tipo==="igual"?v===j.necesita.v:v>j.necesita.v;if(!ok){decir(`Sacaste <b>${v}</b>. ${esc(j.nombre)} necesita ${j.necesita.tipo==="igual"?"un <b>"+j.necesita.v+"</b>":"<b>más de "+j.necesita.v+"</b>"} para seguir paseando.`);SFX.castigo();log(`${esc(j.nombre)} sacó ${v}: no alcanza.`);await espera(900);return siguiente();}j.necesita=null;}
  decir(`¡${esc(j.nombre)} sacó <b>${v}</b>! ¡A saltar ${v} casillero${v>1?"s":""}!`);log(`${esc(j.nombre)} sacó ${v}.`);const destino=j.pos+v;
  await caminar(j,Math.min(destino,LLEGADA)); // el juego termina al llegar al 70 o pasarlo
  await aplicarCasillero(j);siguiente();
}
function turnoOrden(v){
  tiradasOrden[turno]=v;log(`${esc(jugadores[turno].nombre)} tiró ${v} para el orden.`);const resto=pendientesOrden.filter(i=>tiradasOrden[i]==null);if(resto.length){turno=resto[0];decir(`¡Sacó <b>${v}</b>! Ahora tira <b>${esc(jugadores[turno].nombre)}</b>.`);return;}
  const max=Math.max(...pendientesOrden.map(i=>tiradasOrden[i])),emp=pendientesOrden.filter(i=>tiradasOrden[i]===max);if(emp.length>1){decir(`¡Empate con <b>${max}</b>! ${emp.map(i=>esc(jugadores[i].nombre)).join(" y ")} vuelven a tirar.`);pendientesOrden=emp;emp.forEach(i=>delete tiradasOrden[i]);turno=emp[0];return;}
  turno=emp[0];fase="juego";tiradasOrden={};SFX.premio();decir(`¡<b>${esc(jugadores[turno].nombre)}</b> sacó el número más alto y empieza! Tocá el dado.`);
}
function saltar(j,h,d,v){const a=j.g.position.clone(),b=sitio(j);a.y=j.s?j.s.b.y:a.y;j.s={a,b,t:0,d,h,v,r:Math.atan2(b.x-a.x,b.z-a.z)};}
function contar(j,t){const p=pant(j.g.position.clone().add(new THREE.Vector3(0,2.6,0))),c=document.createElement("div");c.className="cuenta";c.textContent=t;c.style.left=p[0]+"px";c.style.top=p[1]-30+"px";document.body.appendChild(c);setTimeout(()=>c.remove(),900);}
async function caminar(j,hasta,atras=false){const paso=hasta>j.pos?1:-1;let k=0;while(j.pos!==hasta){j.pos+=paso;k++;saltar(j,2.1,.4);contar(j,atras?"-"+k:String(k));SFX.salto(k);chip(j);await espera(470);}await espera(250);}
async function volar(j,hasta){await espera(300);const d=Math.hypot(CAS[hasta].x-CAS[j.pos].x,CAS[hasta].z-CAS[j.pos].z);j.pos=hasta;const t=clamp(.8+d*.02,.9,2.2);saltar(j,4+d*.13,t,true);chip(j);await espera(t*1000+350);}
function chip(j){const c=$("#chips").children[jugadores.indexOf(j)];if(c)c.querySelector(".c").textContent=cas(j);}
/* ---------- premios ---------- */
function tipoPremio(n,fx){if(fx.tren)return["desafio","¡Desafío!"];if(fx.ir!=null)return fx.ir>n?["premio","¡Premio!"]:["castigo","¡Castigo!"];return["castigo","¡Castigo!"];}
function resumen(n,fx){if(fx.tren)return"Tirá otra vez: más de 3 avanzás al 48, si no volvés al 12.";if(fx.ir!=null)return fx.ir>n?`Avanzás al casillero ${fx.ir}.`:`Volvés al casillero ${fx.ir}.`;let t=fx.pierde?`Perdés ${fx.pierde} turno${fx.pierde>1?"s":""}.`:"";if(fx.necesita)t+=` Para seguir necesitás ${fx.necesita.tipo==="igual"?"un "+fx.necesita.v:"más de "+fx.necesita.v}.`;return t.trim();}
function mostrarCarta(n,soloVer=false){
  const paseo=PASEOS[n],p=paseo||PREMIOS[n],[tipo,sello]=paseo?["premio",""]:tipoPremio(n,p.fx),ref=REFS[p.ref],antes=modo==="lugar"?"juega":modo;lugar=n;modo="lugar";giroU=altU=0;zoomU=1;document.body.classList.add("cine");$("#carta").dataset.tipo=tipo;
  $("#carta").innerHTML=`<div class="sello">${soloVer?"De paseo":sello}</div><div class="mes">${paseo?(p.donde||"Lugar para visitar"):(p.mes?p.mes+" · ":"")+"Casillero "+n}</div><h2>${p.titulo}</h2>${paseo?"":`<p class="res">${resumen(n,p.fx)}</p>`}<p>${p.texto}</p>${ref?`<details><summary>Conocé más: ${ref[0]}</summary><p>${ref[1]}</p></details>`:""}<div class="pie"><button class="btn" id="btn-carta">${soloVer?"Volver al camino":"¡Dale!"}</button></div>`;
  const d=$("#dlg-carta");d.showModal();setTimeout(()=>$("#btn-carta").focus({preventScroll:true}),50);
  return new Promise(res=>{$("#btn-carta").onclick=()=>{SFX.click();d.close();};d.addEventListener("close",()=>{document.body.classList.remove("cine");if(modo!=="portada")modo=antes;giroU=altU=0;zoomU=1;res();},{once:true});});
}
async function aplicarCasillero(j){
  if(j.pos===LLEGADA)return llegar(j);const p=PREMIOS[j.pos];if(!p)return;const fx=p.fx,[tipo]=tipoPremio(j.pos,fx);SFX[tipo]();if(tipo==="premio")confeti(30);
  decir(tipo==="premio"?`¡Premio para <b>${esc(j.nombre)}</b>! ${resumen(j.pos,fx)}`:tipo==="desafio"?`¡Desafío del tren! ${resumen(j.pos,fx)}`:`¡Ay! ${esc(j.nombre)}: ${resumen(j.pos,fx)}`);log(`${esc(j.nombre)} en ${j.pos} (${p.titulo}): ${resumen(j.pos,fx)}`);await espera(700);await mostrarCarta(j.pos);
  if(fx.pierde)j.pierde=fx.pierde;if(fx.necesita)j.necesita={...fx.necesita};if(fx.ir!=null)await volar(j,fx.ir);if(fx.tren){trenPendiente=true;decir(`<b>${esc(j.nombre)}</b>, ¡tocá el dado para el tren!`);}
}
function llegar(j){
  j.llego=true;ranking.push(jugadores.indexOf(j));const puesto=ranking.length;SFX.gana();confeti(120);fiesta=true;log(`${esc(j.nombre)} llegó ${puesto}°.`);decir(`¡<b>${esc(j.nombre)}</b> terminó el paseo por Coronel Dorrego!`);
  $("#gana-ficha").src=FIG[j.i];$("#gana-t").textContent=puesto===1?`¡Ganó ${j.nombre}!`:`¡${j.nombre} llegó ${puesto}°!`;$("#gana-p").textContent="En DGO siempre ganás: ¡conociste todo el distrito!";
  const quedan=jugadores.filter(x=>!x.llego);$("#btn-seguir").classList.toggle("oculto",quedan.length<2);if(quedan.length<2){quedan.forEach(x=>{x.llego=true;ranking.push(jugadores.indexOf(x));});fase="fin";}
  lugar=69;modo="lugar";return new Promise(res=>setTimeout(()=>{const d=$("#dlg-gana");d.showModal();d.addEventListener("close",()=>{if(modo!=="portada")modo="juega";fiesta=false;res();},{once:true});},quieto?100:2200));
}
async function siguiente(){
  if(fase==="fin"||trenPendiente){ocupado=false;refrescar();return;}
  for(let v=0;v<200;v++){turno=(turno+1)%jugadores.length;const j=jugadores[turno];if(j.llego)continue;if(j.pierde>0){j.pierde--;refrescar();decir(`<b>${esc(j.nombre)}</b> sigue paseando y pierde este turno${j.pierde?` (le quedan ${j.pierde})`:""}.`);log(`${esc(j.nombre)} pierde el turno.`);await espera(1500);if(!jugadores.length)return;continue;}break;}
  ocupado=false;refrescar();const j=jugadores[turno];if(!trenPendiente&&fase==="juego")setTimeout(()=>{if(!ocupado&&jugadores[turno]===j)decir(`Turno de <b>${esc(j.nombre)}</b>. ¡Tocá el dado!`);},1600);
}
function confeti(n){if(quieto)return;const cols=[...COLORES,"#a8d23a","#ff9800"];for(let i=0;i<n;i++){const c=document.createElement("div");c.className="confeti";c.style.left=Math.random()*100+"vw";c.style.background=cols[i%6];c.style.animationDuration=1.6+Math.random()*1.8+"s";c.style.animationDelay=Math.random()*.5+"s";document.body.appendChild(c);setTimeout(()=>c.remove(),4200);}}
/* ---------- botones ---------- */
function verMapa(si){if(modo==="lugar")return;modo=si?"mapa":"juega";giroU=altU=0;zoomU=1;$("#btn-mapa").textContent=si?"Volver":"Mapa";$("#btn-mapa").setAttribute("aria-pressed",si);}
function salir(){fase="fin";ocupado=false;limpiar();fiesta=false;modo="portada";horaMeta=.5;$("#btn-mapa").textContent="Mapa";$("#juego").classList.add("oculto");$("#portada").classList.remove("oculto");}
function pintarSonido(){for(const b of[$("#btn-sonido"),$("#intro-sonido")]){b.textContent=sonido?"Sonido: sí":"Sonido: no";b.setAttribute("aria-pressed",sonido);}if(volumen)volumen.gain.value=sonido?1:0;}
function botones(){
  document.querySelectorAll("[data-abrir]").forEach(b=>b.onclick=()=>{SFX.click();$("#"+b.dataset.abrir).showModal();});document.querySelectorAll("[data-cerrar]").forEach(b=>b.onclick=()=>b.closest("dialog").close());["dlg-reglas","dlg-refs"].forEach(id=>$("#"+id).addEventListener("click",e=>{if(e.target.id===id)e.target.close();}));
  $("#btn-seguir").onclick=()=>$("#dlg-gana").close();$("#btn-nueva").onclick=()=>{salir();$("#dlg-gana").close();};$("#btn-salir").onclick=salir;$("#btn-mapa").onclick=()=>{SFX.click();verMapa(modo!=="mapa");};
  $("#btn-sonido").onclick=()=>{sonido=!sonido;try{localStorage.setItem("dgo-sonido",sonido?"si":"no")}catch(e){}pintarSonido();SFX.click();};$("#intro-sonido").onclick=$("#btn-sonido").onclick;pintarSonido();
  $("#tabla").innerHTML=Object.entries(PREMIOS).map(([n,p])=>`<p><b>${p.mes?p.mes.toUpperCase()+": ":""}Casillero ${n}.</b> ${p.texto}</p>`).join("");
  $("#refs").innerHTML=Object.entries(REFS).map(([k,[t,x]])=>`<h3>${t}</h3><p>${x}</p><p class="ir">${Object.entries({...PREMIOS,...PASEOS}).filter(([,p])=>p.ref===k).map(([n,p])=>`<button class="btn b" data-ir="${n}">Ver ${p.titulo} en 3D</button>`).join("")}</p>`).join("");
  $("#refs").addEventListener("click",e=>{const n=e.target.dataset.ir;if(!n||ocupado)return;$("#dlg-refs").close();mostrarCarta(PASEOS[n]?n:+n,true);});
  $("#dado-zona").addEventListener("click",jugar);document.addEventListener("keydown",e=>{if((e.code==="Space"||e.code==="Enter")&&modo!=="portada"&&modo!=="intro"&&!document.querySelector("dialog[open]")&&!["BUTTON","INPUT","SUMMARY"].includes(document.activeElement.tagName)){e.preventDefault();jugar();}});
}
(async()=>{
  try{await Promise.all([document.fonts.load('40px "Lilita One"'),document.fonts.load('700 16px Nunito'),document.fonts.load('900 40px Nunito','RESERVA ÍÓÉÁÑ·'),...cargas]);}catch(e){}
  await espera(60);
  try{iniciarMotor();}catch(e){console.error(e);$("#carga").innerHTML="<p>Este navegador no pudo iniciar los gráficos 3D. Probá con Chrome, Edge o Firefox actualizados, y con la aceleración por hardware activada.</p>";return;}
  portada();botones();dibujar(.016);$("#carga").classList.add("fuera");if(!window.__quieto)requestAnimationFrame(cuadro);if(!window.__sinIntro)presentar().then(()=>{modo="portada";horaMeta=.5;$("#portada").classList.remove("oculto");});else $("#portada").classList.remove("oculto");
  window.DGO={get caida(){return caida&&caida.v?{n:caida.v.gain.value,ac}:null},get ocupado(){return ocupado},get fase(){return fase},get jugadores(){return jugadores},jugar,iniciar,dibujar,mostrarCarta,presentar,intro,verMapa,ren,salta(){Object.assign(vista,{yaw:meta.yaw,pitch:meta.pitch,d:meta.d,ox:meta.ox,oy:meta.oy});vista.t.copy(meta.t);},hora(h){mundo.hora=horaMeta=h;},poner(i,p){jugadores[i].pos=p;jugadores[i].g.position.copy(sitio(jugadores[i]));},turno(i){turno=i;fase="juego";refrescar();},info:()=>ren.info};
})();
