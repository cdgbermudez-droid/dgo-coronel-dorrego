import {THREE,R,rr,ss,costa,AGUA,LUG,TIERRA} from './base.js';
import {viento,luzH} from './follaje.js';
/* rumbo del sol en el cielo: es fijo, solo cambia su altura */
export const RUMBO=[-.7,-.62];
/* dispersión en el aire: la bruma lejana se aclara y entibia mirando hacia el sol */
{const C=THREE.ShaderChunk;
C.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogP;\n#endif';C.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogP=mvPosition.xyz;\n#endif';
C.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogP;\n#ifdef FOG_EXP2\nuniform float fogDensity;\n#else\nuniform float fogNear,fogFar;\n#endif\n#endif';
C.fog_fragment=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
#else
float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
#endif
vec3 fd=normalize((vec4(vFogP,0.)*viewMatrix).xyz);float fs=pow(max(dot(fd,normalize(vec3(${RUMBO[0].toFixed(3)},.15,${RUMBO[1].toFixed(3)}))),0.),5.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(vec3(1.)+vec3(.42,.24,.06)*fs),fogFactor);
#endif`;}
/* cáusticas: red de luz que se mueve en el fondo del agua */
const CAU='float cau(vec2 p,float t){float v=0.;for(int i=0;i<3;i++){p+=vec2(sin(p.y*1.6+t),cos(p.x*1.8-t*1.13))*.5;v+=pow(1.-abs(sin(p.x*1.25+p.y*.8+float(i)*2.1)),7.);p=p*1.3+1.7;}return min(v*.55,1.4);}\n';
export {luzH as luzAgua};const luzAgua=luzH;
/* suelo: donde el color es verde va la foto de pasto, donde es terroso la de tierra; bajo el agua, cáusticas */
export function prepararSuelo(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:viento,uL:luzAgua,tT:{value:TIERRA[0]},tTn:{value:TIERRA[1]},tO:{value:TIERRA[2]}});s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vW;uniform float uT,uL;uniform sampler2D tT,tTn,tO;\n'+CAU+s.fragmentShader
   .replace('#include <map_fragment>','vec2 q2=mat2(.8,-.6,.6,.8)*vMapUv*.43;float ve=smoothstep(.74,1.12,vColor.g/max(vColor.r,.001));vec3 cP=texture2D(map,vMapUv).rgb*texture2D(map,q2).rgb*1.75,cT=texture2D(tT,vMapUv*1.3).rgb*texture2D(tT,q2).rgb*1.7;diffuseColor.rgb*=mix(cT,cP,ve)*mix(1.12,1.2,ve);float are=smoothstep(.43,.55,dot(vColor.rgb,vec3(.21,.72,.07)))*(1.-ve);{vec2 g=vW.xz;float gr=fract(sin(dot(floor(g*46.),vec2(12.9898,78.233)))*43758.5453),me=texture2D(tT,vMapUv*.31).g,fi=smoothstep(26.,6.,distance(vW,cameraPosition));diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*(.93+(gr-.5)*.2*fi+(me-.6)*.32),are);}')
   .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0','mix(texture2D(tTn,vNormalMapUv*1.3).xyz,texture2D(normalMap,vNormalMapUv).xyz,ve)*2.-1.;mapN=mix(mapN,normalize(mix(vec3(0.,0.,1.),texture2D(tO,vW.xz*vec2(.13,.36)).xyz*2.-1.,.5)),are)'))
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\nif(vW.y<${AGUA}){diffuseColor.rgb*=.74;totalEmissiveRadiance+=vec3(.75,.95,.8)*diffuseColor.rgb*cau(vW.xz*1.5,uT*.9)*uL*.7*smoothstep(0.,.3,${AGUA}-vW.y);}`);};}
/* malla del agua: más fina donde rompen las olas */
export function geometriaAgua(){
  const g=new THREE.PlaneGeometry(1,1,190,130),p=g.attributes.position,u=g.attributes.uv,mar=new Float32Array(p.count);g.rotateX(-Math.PI/2);
  for(let i=0;i<p.count;i++){const x=p.getX(i)*520,f=p.getZ(i)+.5,z=f<.1?-170+f*2080:f<.8?38+(f-.1)*103:110+(f-.8)*700;p.setXYZ(i,x,0,z);u.setXY(i,x/8.5,-z/8.9);mar[i]=ss(1.5,13,z-costa(x));}
  g.setAttribute('mar',new THREE.BufferAttribute(mar,1));g.computeBoundingSphere();return g;}
/* nubes volumétricas: se recorre el volumen por franjas, una por cuadro, y se guarda el resultado en una textura del cielo */
export function crearNubes(ren){
  const W=1024,H=320,N=32,rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping}),u={uT:{value:0},sol:{value:new THREE.Vector3(0,1,0)}};
  const e=new THREE.Scene(),c=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 v;uniform float uT;uniform vec3 sol;
    float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float den(vec3 p){float a=p.y;p.xz+=uT*.012;float b=n(p*1.05)*.55+n(p*2.2+4.)*.27+n(p*4.7)*.13+n(p*9.8)*.06;return smoothstep(.53,.68,b-abs(a-.34)*.24)*smoothstep(0.,.1,a)*smoothstep(1.,.65,a);}
    void main(){float y=v.y*v.y,z=v.x*6.2832;vec2 d=vec2(cos(z),sin(z))*sqrt(1.-y*y)/(y+.13);float T=1.,L=0.;
      for(int i=0;i<22;i++){float a=(float(i)+.5)/22.;vec3 p=vec3(d.x*(1.+a*.22)*.9,a,d.y*(1.+a*.22)*.9);float k=den(p);if(k>.01){float s=den(p+sol*vec3(.16,.2,.16))+den(p+sol*vec3(.36,.42,.36))*.7;float q=1.-exp(-k*.55);L+=T*q*(exp(-s*1.5)*.85+.15*a);T*=1.-q;if(T<.03)break;}}
      gl_FragColor=vec4(L/max(1.-T,.001),0.,0.,1.-T);}`}));q.frustumCulled=false;e.add(q);
  rt.scissorTest=true;let i=-1;
  return{textura:rt.texture,paso(t,s){u.uT.value=t;u.sol.value.copy(s);rt.scissor.set(i<0?0:i*W/N,0,i<0?W:W/N,H);const a=ren.getRenderTarget();ren.setRenderTarget(rt);ren.render(e,c);ren.setRenderTarget(a);i=(i+1)%N;}};}
/* partículas calculadas en la placa de video: polen de día, luciérnagas de noche y rocío en las cascadas */
export function crearParticulas(esc){
  const u={uT:viento,uC:{value:new THREE.Vector3()},uN:{value:0},uP:{value:1}},pts=(n,a,vs,fs)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));if(a.v)g.setAttribute('vel',new THREE.Float32BufferAttribute(a.v,3));g.setAttribute('f',new THREE.Float32BufferAttribute([...Array(n)].map(R),1));
    const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'uniform float uT,uN,uP;uniform vec3 uC;attribute float f;varying float a;\n'+vs,fragmentShader:'uniform float uN;varying float a;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;'+fs+'}'}));m.frustumCulled=false;esc.add(m);return m;};
  const chico=innerWidth<900,n=chico?450:1100,p=[];for(let i=0;i<n;i++)p.push(R()*44,R()*9,R()*44);
  pts(n,{p},'void main(){vec3 b=vec3(44.,9.,44.),q=position+vec3(uT*.5+sin(uT*.7+f*40.)*.7,sin(uT*.5+f*20.)*.5,uT*.22+cos(uT*.6+f*30.)*.7);q=mod(q-uC,b)-b*.5+uC;q.y=mod(position.y+sin(uT*.5+f*20.)*.5,9.)+.7;vec4 m=viewMatrix*vec4(q,1.);float bl=mix(.55,step(.72,f)*pow(max(sin(uT*1.4+f*90.),0.),3.)*2.4,uN);a=bl*smoothstep(3.,9.,-m.z)*smoothstep(40.,22.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=uP*mix(34.,75.,uN)*(.5+f)/-m.z;}','gl_FragColor=vec4(mix(vec3(1.,.82,.45),vec3(.75,1.,.3),uN)*a*smoothstep(.5,.0,r)*.7,1.);');
  const bp=[],bv=[];for(let i=0;i<46;i++){bp.push(LUG[7][0]-4.1+rr(-.4,.4),1.2,LUG[7][1]+3.1+rr(-.2,.2));bv.push(rr(-.25,.25),rr(.8,2.1),rr(-.2,.2));}
  pts(46,{p:bp,v:bv},'attribute vec3 vel;void main(){float k=fract(uT*(.22+f*.2)+f);vec3 q=position+vel*k*1.5+vec3(sin(uT*2.+f*50.)*.18*k,0.,0.);vec4 m=viewMatrix*vec4(q,1.);a=(1.-k)*smoothstep(0.,.08,k)*(.6+.4*sin(uT*9.+f*60.));gl_Position=projectionMatrix*m;gl_PointSize=uP*(14.+22.*f)/-m.z;}','gl_FragColor=vec4(vec3(3.2,1.1,.22)*a*smoothstep(.5,.05,r),1.);');
  const o=[],v=[],C=[[LUG[9],2.4,-.4,1.1],[LUG.esc,2.4,-.3,2.1],[LUG[5],4.8,-.5,3.2]];for(const[[x,z],w,y,dz]of C)for(let i=0;i<(chico?170:320);i++){o.push(x+rr(-w,w),y,z+dz+rr(-.3,.5));v.push(rr(-.9,.9),rr(1.2,3.9),rr(.2,2.2));}
  pts(o.length/3,{p:o,v},'attribute vec3 vel;void main(){float k=fract(uT*.7+f);vec3 q=position+vel*k*1.3-vec3(0.,2.9*k*k,0.);vec4 m=viewMatrix*vec4(q,1.);a=(1.-k)*smoothstep(0.,.1,k)*mix(.6,.25,uN)*smoothstep(60.,35.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=uP*(26.+50.*k)/-m.z;}','gl_FragColor=vec4(vec3(.85,.95,1.)*a*smoothstep(.5,.1,r)*.55,1.);');
  u.mallas=esc.children.slice(-2);return u;}
/* desenfoque de movimiento: compara la cámara con el cuadro anterior y estira la imagen en esa dirección */
export function crearBarrido(cam){
  const u={iV:{value:new THREE.Matrix4()},pV:{value:new THREE.Matrix4()},ojo:{value:new THREE.Vector3()},dis:{value:20},fz:{value:1}},vp=new THREE.Matrix4(),q0=new THREE.Quaternion(),p0=new THREE.Vector3();let listo=false;
  const glsl='uniform mat4 iV,pV;uniform vec3 ojo;uniform float dis,fz;vec2 barrido(vec2 u){if(fz<=0.)return vec2(0.);vec4 a=iV*vec4(u*2.-1.,1.,1.);vec4 b=pV*vec4(ojo+normalize(a.xyz/a.w-ojo)*dis,1.);vec2 v=(u-(b.xy/b.w*.5+.5));v*=fz*.55;float l=length(v);return l>.014?v*.014/l:v;}\n';
  return{u,glsl,paso(d,fuerza){if(listo)u.pV.value.copy(vp);cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(!listo){u.pV.value.copy(vp);listo=true;}u.iV.value.copy(vp).invert();u.ojo.value.copy(cam.position);u.dis.value=d;/* un salto de cámara no es movimiento: sin desenfoque */const salto=p0.distanceTo(cam.position)>d*.3||q0.angleTo(cam.quaternion)>.3;u.fz.value=salto?0:fuerza;p0.copy(cam.position);q0.copy(cam.quaternion);}};}
