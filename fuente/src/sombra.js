import {THREE} from './base.js';
import {Pass,FullScreenQuad} from './tres.js';
/* luz en el aire: recorre la bruma baja y la aclara solo donde el mapa de sombras dice que llega el sol.
   sombra de contacto: oscurece rincones y apoyos comparando la profundidad de los puntos vecinos */
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',POS='uniform sampler2D tP;uniform mat4 pi;uniform vec2 px;varying vec2 u;vec3 pos(vec2 q){vec4 p=pi*vec4(vec3(q,texture2D(tP,q).r)*2.-1.,1.);return p.xyz/p.w;}\n';
export class Contacto extends Pass{
  constructor(cam,sol){super();this.cam=cam;this.sol=sol;this.needsSwap=true;this.rt=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
    const un=()=>({tP:{value:null},tD:{value:null},tO:{value:null},tS:{value:null},mS:{value:sol.shadow.matrix},cw:{value:cam.matrixWorld},dS:{value:new THREE.Vector3()},cL:{value:new THREE.Vector3()},pasos:{value:0},pi:{value:cam.projectionMatrixInverse},pr:{value:cam.projectionMatrix},px:{value:new THREE.Vector2()}});
    this.a=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:un(),vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:'#include <packing>\n'+POS+`uniform mat4 pr,mS,cw;uniform sampler2D tS;uniform vec3 dS;uniform float pasos;
      float aire(vec3 p,float g){if(pasos<1.)return 0.;vec3 o=cw[3].xyz,d=(cw*vec4(p,1.)).xyz-o;float L=length(d);d/=L;L=min(L,42.);float ds=L/pasos,T=1.,s=0.;for(int i=0;i<24;i++){if(float(i)>=pasos)break;vec3 q=o+d*ds*(float(i)+g);float n=.019*exp(-max(q.y+.4,0.)*.26);vec3 c=(mS*vec4(q,1.)).xyz;float l=1.;if(c.x>.01&&c.x<.99&&c.y>.01&&c.y<.99&&c.z<1.)l=step(c.z-.002,unpackRGBAToDepth(texture2D(tS,c.xy)));s+=T*n*ds*l;T*=exp(-n*ds);}float m=max(dot(d,dS),0.);return min(s*(.42+.58*m*m),.42);}
      void main(){float z=texture2D(tP,u).r;vec3 p=pos(u);float ru=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),ai=aire(p,ru);if(z>.9999){gl_FragColor=vec4(1.,ai,0.,1.);return;}vec3 dx=pos(u+vec2(px.x,0.))-p,ex=p-pos(u-vec2(px.x,0.)),dy=pos(u+vec2(0.,px.y))-p,ey=p-pos(u-vec2(0.,px.y));if(abs(ex.z)<abs(dx.z))dx=ex;if(abs(ey.z)<abs(dy.z))dy=ey;vec3 n=normalize(cross(dx,dy));
      float g=ru*6.2832,o=0.;const float R=1.15;float rp=min(R*pr[1][1]*.5/-p.z,.16);
      for(int i=0;i<12;i++){float k=(float(i)+.6)/12.,an=g+float(i)*2.39996;vec2 q=u+vec2(cos(an)*px.x/px.y,sin(an))*rp*k*sqrt(k);vec3 d=pos(q)-p;float l=length(d);o+=max(dot(n,d)/(l+.02)-.12,0.)*smoothstep(R*1.25,R*.3,l);}
      gl_FragColor=vec4(clamp(1.-o/12.*2.1,0.,1.),ai,0.,1.);}`}));
    this.b=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:un(),vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:POS+`uniform sampler2D tD,tO;uniform vec3 cL;
      void main(){vec4 c=texture2D(tD,u);float z=pos(u).z,w=0.;vec2 s=vec2(0.);for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=u+(vec2(i,j)+.5)*px;float k=exp(-abs(pos(q).z-z)*(4./(1.+abs(z)*.06)))+1e-3;s+=texture2D(tO,q).rg*k;w+=k;}
      float a=s.x/w,v=s.y/w;a=mix(a,1.,smoothstep(55.,120.,-z));gl_FragColor=vec4(mix(c.rgb*mix(vec3(.10,.07,.06)+a*.9,vec3(1.),a),cL,v),c.a);}`}));}
  setSize(w,h){this.rt.setSize(Math.max(1,w>>1),Math.max(1,h>>1));for(const q of[this.a,this.b])q.material.uniforms.px.value.set(2/w,2/h);}
  pasos(n){this.a.material.uniforms.pasos.value=n;}
  render(r,wb,rb){const s=this.sol,ua=this.a.material.uniforms;ua.tS.value=s.shadow.map&&s.shadow.map.texture;if(!ua.tS.value)ua.pasos.value=0;ua.dS.value.copy(s.position).sub(s.target.position).normalize();this.b.material.uniforms.cL.value.set(s.color.r,s.color.g,s.color.b).multiplyScalar(s.intensity*.36);for(const q of[this.a,this.b])q.material.uniforms.tP.value=rb.depthTexture;r.setRenderTarget(this.rt);this.a.render(r);const m=this.b.material.uniforms;m.tD.value=rb.texture;m.tO.value=this.rt.texture;r.setRenderTarget(this.renderToScreen?null:wb);this.b.render(r);}
}
