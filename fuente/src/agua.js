import {THREE,AGUA,LUG,TIERRA,clamp} from './base.js';
import {viento} from './follaje.js';
import {RUMBO,luzAgua} from './efectos.js';
/* datos compartidos por todas las aguas del juego */
export const U={uT:viento,uL:luzAgua,tN:{value:TIERRA[2]},tA:{value:null},tM:{value:null},mM:{value:new THREE.Matrix4()},uM:{value:0},sol:{value:new THREE.Vector3(0,1,0)},cs:{value:new THREE.Color()},hor:{value:new THREE.Color()},arr:{value:new THREE.Color()},niebla:{value:new THREE.Vector2(45,185)},ond:{value:[new THREE.Vector4(0,-999),new THREE.Vector4(0,-999)]},
  esp:{value:[[9,2.6,1],[  'esc',2.6,2],[5,5.4,3.4]].map(([k,w,dz])=>new THREE.Vector4(LUG[k][0]+(k===5?-.4:0),LUG[k][1]+dz,w,1.5))}};
const CIELO='vec3 cieloR(vec3 r){float y=max(r.y,0.);vec3 c=mix(hor,arr,pow(smoothstep(0.,.45,y),.55));return c+cs*pow(max(dot(r,sol),0.),40.)*.8;}\n';
const BRUMA='vec3 bruma(vec3 c,float a,vec3 w){float d=distance(w,cameraPosition),f=smoothstep(niebla.x,niebla.y,d);vec3 v=normalize(w-cameraPosition);float s=pow(max(dot(v,normalize(vec3('+RUMBO[0]+',.15,'+RUMBO[1]+'))),0.),5.);return mix(c,hor*(vec3(1.)+vec3(.42,.24,.06)*s)*a,f);}\n';
const COMUN='uniform float uT,uL,uM;uniform sampler2D tN;uniform vec3 sol,cs,hor,arr;uniform vec2 niebla;uniform vec4 esp[3];varying vec3 vW;\n';
/* agua en calma o mar: refleja lo que tiene alrededor, deja ver el fondo donde es baja y hace espuma en orillas y saltos */
export function matAgua({hondo=0,mar=false}={}){
  return new THREE.ShaderMaterial({uniforms:U,transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide,defines:{HONDO:hondo.toFixed(2),...(mar?{MAR:1}:{})},
  vertexShader:`uniform float uT;uniform mat4 mM;varying vec3 vW,vN;varying vec4 vM;varying float vCre,vMar;
  #ifdef MAR
  attribute float mar;
  void ola(vec2 d,float L,float A,float Q,inout vec3 p,inout vec3 n){d=normalize(d);float k=6.2832/L,a=A*mar,f=k*dot(d,position.xz)-sqrt(9.8*k)*uT*.62,c=cos(f),s=sin(f);p+=vec3(d.x*Q*a*c,a*s,d.y*Q*a*c);n-=vec3(d.x*k*a*c,Q*k*a*s,d.y*k*a*c);}
  #endif
  void main(){vec3 p=position,n=vec3(0.,1.,0.);vCre=0.;vMar=0.;
  #ifdef MAR
  ola(vec2(.18,-1.),19.,.42,1.1,p,n);ola(vec2(-.35,-1.),11.,.24,1.,p,n);ola(vec2(.6,-1.),6.7,.12,.9,p,n);ola(vec2(-.1,-1.),4.3,.06,.8,p,n);vCre=p.y;vMar=mar;vN=normalize(n);vec4 w=modelMatrix*vec4(p,1.);
  #else
  vN=vec3(0.,1.,0.);vec4 w=modelMatrix*vec4(p,1.);
  #endif
  vW=w.xyz;vM=mM*vec4(w.x,w.y-vCre*.6,w.z,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:COMUN+CIELO+BRUMA+`uniform sampler2D tA;
  #ifdef MAR
  uniform sampler2D tM;uniform vec4 ond[2];
  #endif
  varying vec3 vN;varying vec4 vM;varying float vCre,vMar;
  vec2 on(vec2 p){return texture2D(tN,p).xy*2.-1.;}
  void main(){vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;
    float playa=smoothstep(32.,36.,vW.z);vec2 q=vW.xz;
    vec2 n=on(q*.085+vec2(uT*.016,-uT*.022))*.55+on(q*.19+vec2(-uT*.03,uT*.021))*.5+on(q*.47+vec2(uT*.045,uT*.05))*.4;
    float estela=0.;
    #ifdef MAR
    for(int i=0;i<2;i++){vec2 d=q-ond[i].xy;float l=length(d)+1e-3,at=dot(d,ond[i].zw);n+=d/l*sin(l*8.-uT*6.)*exp(-l*.85)*smoothstep(.2,.9,l)*1.9;estela+=smoothstep(.55,.0,abs(abs(dot(d,vec2(-ond[i].w,ond[i].z)))-.18+at*.28))*smoothstep(-3.4,-.8,at)*smoothstep(1.2,.2,at)*.6;}
    #endif
    float cerca=0.;
    if(HONDO<=0.)for(int i=0;i<3;i++){vec2 d=vec2(max(abs(q.x-esp[i].x)-esp[i].z*.8,0.)*sign(q.x-esp[i].x),q.y-esp[i].y);float l=length(d)+1e-3,k=exp(-l*.42);cerca+=k;n+=d/l*sin(l*6.5-uT*7.5+sin(q.x*2.3+uT)*.9)*k*1.25;}
    float fu=mix(.17,.3,playa)*mix(1.,.45,smoothstep(25.,110.,dist));vec3 N=normalize(vN+vec3(n.x,0.,n.y)*fu);
    float hon=HONDO>0.?HONDO:max(AGUA_Y+vCre-texture2D(tA,vec2((vW.x+165.)/330.,(vW.z+150.)/250.)).r,0.);
    float nv=max(dot(N,V),0.),F=.02+.98*pow(1.-nv,5.),camino=hon/max(V.y,.22);
    vec3 rf=reflect(-V,N);rf.y=abs(rf.y);vec3 R=cieloR(rf);
    #ifdef MAR
    if(uM>0.){vec2 u=vM.xy/vM.w+N.xz*vec2(.055,.09);vec3 e=min(texture2D(tM,u).rgb,vec3(6.));R=mix(R,e,uM);}
    #endif
    vec3 baja=mix(vec3(.085,.20,.15),vec3(.11,.52,.49),playa),alta=mix(vec3(.018,.075,.07),vec3(.008,.085,.15),playa);
    float ab=1.-exp(-camino*mix(1.15,1.05,playa));vec3 cu=mix(baja,alta,smoothstep(.2,4.,camino))*(cs*.55+arr*.5+.12)*(.2+.95*uL);
    cu+=vec3(.03,.22,.19)*max(vCre+.12,0.)*vMar*uL*cs;
    float r1=texture2D(tN,q*.21+vec2(uT*.02,uT*.013)).x,r2=texture2D(tN,q*.53-vec2(uT*.017,uT*.03)).y,ru=r1*.55+r2*.45;
    float banda=smoothstep(.5,1.,sin(hon*7.5-uT*1.25+r1*5.)*.5+.5);
    float es=playa*(smoothstep(.42,.04,hon)*.75+smoothstep(1.3,.2,hon)*banda*.62)+(1.-playa)*smoothstep(.16,.0,hon)*.38;
    es+=estela;es+=smoothstep(.34,.74,vCre+(ru-.5)*.5)*.9*vMar;
    if(HONDO<=0.)for(int i=0;i<3;i++){vec2 d=(q-esp[i].xy)/vec2(esp[i].z,esp[i].w);es+=smoothstep(1.35,.1,length(vec2(max(abs(d.x)-.55,0.)*1.8,d.y)))*1.05;}
    float r3=mix(texture2D(tN,q*1.35+vec2(uT*.03,-uT*.02)).x,texture2D(tN,q*vec2(1.1,.8)-vec2(0.,uT*.75)).x,min(cerca*1.4,1.)),enc=clamp((ru*.62+r3*.38-.3)*2.5,0.,1.);es=min(es,1.);float f=smoothstep(1.-es,1.42-es*.75,enc)*smoothstep(0.,.12,es)*.94;
    vec3 H=normalize(V+sol);float br=pow(max(dot(N,H),0.),260.)*3.5+pow(max(dot(N,H),0.),1400.)*14.;
    float a=1.-(1.-ab)*(1.-F)*(1.-f);vec3 c=(cu*ab*(1.-F)+R*F+cs*br*(.25+uL))*(1.-f)+vec3(.86,.91,.92)*(cs*.62+arr*.35+.08)*(.18+.9*uL)*f;
    gl_FragColor=vec4(bruma(c,a,vW),a);}`.replace('AGUA_Y',AGUA.toFixed(3))});}
/* agua que cae: hebras blancas sobre una lámina translúcida. ku y kv pasan las coordenadas de la pieza a metros */
export function matCaida(ku,kv,borde=false){
  return new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'uniform float uT;varying vec2 u;varying vec2 v0;varying vec3 vW,vN;void main(){v0=uv;u=uv*vec2('+ku.toFixed(3)+','+kv.toFixed(3)+');vN=normalize(mat3(modelMatrix)*normal);float em=.05+.045*sin(u.x*4.+uT*3.1)*sin(u.y*2.3+uT*8.)+.03*sin(u.x*9.-uT*4.3+u.y*3.);vec4 w=modelMatrix*vec4(position+normal*em,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:COMUN+BRUMA+`varying vec2 u,v0;varying vec3 vN;
  float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float t=uT*2.6,llano=smoothstep(.55,.92,abs(N.y));
    float g=n(vec2(u.x*1.1,u.y*.35+t*.3)),x=u.x+(g-.5)*.03;
    float a=n(vec2(x*2.3,u.y*.4+t*.55)),b=n(vec2(x*9.+7.,u.y*.8+t*1.35)),c=n(vec2(x*24.,u.y*1.7+t*3.1)),d=n(vec2(x*50.,u.y*3.4+t*6.6));
    // tandas de agua que se desprenden arriba y caen: son las que hacen ver el movimiento
    float w1=n(vec2(x*1.9+3.,u.y*.75+t*1.5)),w2=n(vec2(x*5.5,u.y*1.7+t*3.7)),tanda=smoothstep(.5,.78,w1*.6+w2*.4),hueco=smoothstep(.42,.2,w1*.65+w2*.35);
    float e=a*.27+b*.28+c*.27+d*.18,bl=smoothstep(.27,.7,e+llano*.05+(g-.5)*.24+tanda*.2-hueco*.24);
    float luz=.42+.75*max(dot(N,normalize(vec3(-.6,.62,.5))),0.);
    vec3 col=mix(mix(vec3(.075,.17,.17),vec3(.46,.62,.66),e),vec3(.93,.965,.98),bl)*(cs*.62*luz+arr*.34+.1)*(.16+.95*uL);
    col+=cs*pow(max(d*c*1.7,0.),4.)*.35*uL;
    col+=vec3(.16,.18,.19)*tanda*(cs*.6+arr*.3)*(.16+.95*uL);float al=mix(.5,.97,bl);${borde?'float o=(n(vec2(3.,u.y*1.6+t*.8))-.5)*.09;al*=smoothstep(0.,.07,v0.x+o)*smoothstep(1.,.93,v0.x+o)*smoothstep(-.02,.1,v0.y);':''}
    gl_FragColor=vec4(bruma(col,1.,vW),al);}`});}
/* alturas del terreno, para saber cuán honda es el agua en cada punto */
export function alturas(p,nx,nz){const d=new Uint16Array(nx*nz);for(let i=0;i<d.length;i++)d[i]=THREE.DataUtils.toHalfFloat(p.getY(i));const t=new THREE.DataTexture(d,nx,nz,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;U.tA.value=t;
  U.alto=(x,z)=>{const i=Math.round((x+165)/330*(nx-1)),j=Math.round((z+150)/250*(nz-1));return i<0||j<0||i>=nx||j>=nz?-9:p.getY(j*nx+i);};}
/* espejo: dibuja el mundo dado vuelta por debajo del agua, solo cuando hay agua en pantalla */
export function crearEspejo(ren,esc,cam,ocultos){
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),c=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),k=new THREE.Vector4(),q=new THREE.Vector4(),d=new THREE.Vector3(),o=new THREE.Vector3(),ray=new THREE.Vector3();let n=0,hay=true;U.tM.value=rt.texture;
  const mira=()=>{for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){ray.set(i/3.1,j/3.1,.5).unproject(cam).sub(cam.position);const t=(AGUA-cam.position.y)/ray.y;if(t>0&&U.alto(cam.position.x+ray.x*t,cam.position.z+ray.z*t)<AGUA)return true;}return false;};
  return{paso(nivel){n++;if(n%6===1)hay=mira();if(nivel>1||!hay){U.uM.value=0;return;}if((nivel||innerWidth<900)&&n%2)return;
    const e=innerWidth<900?.42:.5,w=Math.max(2,ren.domElement.width*e|0),h=Math.max(2,ren.domElement.height*e|0);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
    cam.getWorldDirection(d);o.copy(cam.position);c.position.set(o.x,2*AGUA-o.y,o.z);c.up.set(0,-1,0);c.lookAt(c.position.x+d.x,c.position.y-d.y,c.position.z+d.z);c.fov=clamp(cam.fov*1.45,30,100);c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;c.updateProjectionMatrix();c.updateMatrixWorld();
    U.mM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // plano de corte oblicuo: lo que está bajo el agua no se refleja
    pl.set(new THREE.Vector3(0,1,0),-AGUA-.02).applyMatrix4(c.matrixWorldInverse);k.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=c.projectionMatrix.elements;q.set((Math.sign(k.x)+P[8])/P[0],(Math.sign(k.y)+P[9])/P[5],-1,(1+P[10])/P[14]);k.multiplyScalar(2/k.dot(q));P[2]=k.x;P[6]=k.y;P[10]=k.z+1;P[14]=k.w;
    const v=ocultos.map(m=>m.visible);ocultos.forEach(m=>m.visible=false);const a=ren.getRenderTarget(),su=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;ren.setRenderTarget(rt);ren.clear();ren.render(esc,c);ren.setRenderTarget(a);ren.shadowMap.needsUpdate=su;ocultos.forEach((m,i)=>m.visible=v[i]);U.uM.value=1;}};}
