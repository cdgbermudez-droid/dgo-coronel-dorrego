import {THREE,R,rr,lienzo,tex,ruido} from './base.js';
export const viento={value:0};
const hojas=lienzo(256,256,g=>{for(let i=0;i<120;i++){const a=R()*6.28,d=Math.sqrt(R())*98,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,v=rr(.62,1.2);g.save();g.translate(x,y);g.rotate(R()*6.28);g.fillStyle=`rgb(${200*v|0},${210*v|0},${170*v|0})`;g.beginPath();g.ellipse(0,0,rr(9,16),rr(4,7),0,0,6.3);g.fill();g.strokeStyle='#0003';g.beginPath();g.moveTo(-10,0);g.lineTo(10,0);g.stroke();g.restore();}});
const pasto=lienzo(256,128,g=>{for(let i=0;i<70;i++){const x=rr(20,236),v=rr(.55,1.2),h=rr(45,118),k=rr(-24,24),q=g.createLinearGradient(0,128,0,128-h);q.addColorStop(0,`rgb(${95*v|0},${100*v|0},${75*v|0})`);q.addColorStop(1,`rgb(${235*v|0},${235*v|0},${180*v|0})`);g.fillStyle=q;g.beginPath();g.moveTo(x-3,128);g.quadraticCurveTo(x+k*.2,128-h*.6,x+k,128-h);g.quadraticCurveTo(x+k*.4+4,128-h*.5,x+4,128);g.fill();}});
function matH(c){const m=new THREE.MeshStandardMaterial({map:tex(c,false),alphaTest:.42,side:THREE.DoubleSide,vertexColors:true,roughness:.85,envMapIntensity:.45});
  m.onBeforeCompile=s=>{s.uniforms.uT=viento;s.vertexShader='uniform float uT;attribute float mov;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float fz=sin(uT*1.6+position.x*.35+position.z*.22)+.5*sin(uT*3.7+position.x*1.3);transformed.x+=fz*mov*.09;transformed.z+=fz*mov*.05;');
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));};return m;}
export const mHoja=matH(hojas),mPasto=matH(pasto);
export class Verde{
  constructor(){this.h=this.n();this.g=this.n();}
  n(){return{p:[],n:[],u:[],c:[],m:[],i:[]};}
  carta(o,x,y,z,ax,ay,az,bx,by,bz,nx,ny,nz,c,m0,m1){const b=o.p.length/3;o.p.push(x-ax-bx,y-ay-by,z-az-bz,x+ax-bx,y+ay-by,z+az-bz,x+ax+bx,y+ay+by,z+az+bz,x-ax+bx,y-ay+by,z-az+bz);for(let k=0;k<4;k++){o.n.push(nx,ny,nz);const s=k<2?.82:1.08;o.c.push(c.r*s,c.g*s,c.b*s);o.m.push(k<2?m0:m1);}o.u.push(0,0,1,0,1,1,0,1);o.i.push(b,b+1,b+2,b,b+2,b+3);}
  copa(x,y,z,rx,ry,rz,n,col,t=.9){const c=new THREE.Color(),A=new THREE.Vector3(),B=new THREE.Vector3(),q=new THREE.Quaternion();
    for(let i=0;i<n;i++){const a=R()*6.283,b=Math.acos(rr(-.75,1)),k=rr(.55,1),dx=Math.sin(b)*Math.cos(a),dy=Math.cos(b),dz=Math.sin(b)*Math.sin(a);q.setFromEuler(new THREE.Euler(R()*6,R()*6,R()*6));const s=t*rr(.7,1.25);A.set(s,0,0).applyQuaternion(q);B.set(0,s,0).applyQuaternion(q);c.set(col).multiplyScalar(rr(.95,1.35)*(.78+.4*(dy*.5+.5)*k));
      this.carta(this.h,x+dx*rx*k,y+dy*ry*k,z+dz*rz*k,A.x,A.y,A.z,B.x,B.y,B.z,dx,dy*.9+.35,dz,c,.7+y*.12,.7+y*.12);}}
  mata(x,y,z,h,w,col){const c=new THREE.Color(col).multiplyScalar(rr(.8,1.15));const a=R()*3.14;for(let k=0;k<2;k++){const q=a+k*1.57,dx=Math.cos(q)*w,dz=Math.sin(q)*w;this.carta(this.g,x,y+h/2-.05,z,dx,0,dz,0,h/2,0,0,1,.15,c,0,h*1.4);}}
  arbol(ob,tipo,x,y,z,s=1){const t=(c,h,r,m='mad')=>{ob.cil(m,c,r*.55*s,r*s,h*s,x,y-.1,z,8);for(let i=0;i<3;i++){const a=R()*6.28;ob.barra(m,c,r*.3*s,[x,y+h*s*.7,z],[x+Math.cos(a)*h*.35*s,y+h*s*1.15,z+Math.sin(a)*h*.35*s],5);}};
    if(tipo==='olivo'){t('#8a7a68',1.5,.34);const c='#8fa06c';for(let i=0;i<4;i++)this.copa(x+rr(-.8,.8)*s,y+rr(2.1,2.9)*s,z+rr(-.8,.8)*s,1.1*s,.85*s,1.1*s,30,c,.42*s);for(let i=0;i<7;i++){const a=R()*6.28;ob.bola('esmalte',R()>.4?'#3d5a14':'#3a2440',.1*s,x+Math.cos(a)*1.5*s,y+rr(1.8,2.8)*s,z+Math.sin(a)*1.5*s,1,1.3,1,6);}}
    else if(tipo==='eucalipto'){t('#cdbfae',4.6,.26,'rev');for(let i=0;i<5;i++)this.copa(x+rr(-.9,.9)*s,y+(4+i*.8)*s,z+rr(-.9,.9)*s,1.25*s,1*s,1.25*s,24,'#6f8f5e',.62*s);}
    else if(tipo==='pino'){t('#6a4a35',2.2,.24);for(let i=0;i<6;i++)this.copa(x,y+(1.6+i*.85)*s,z,(1.9-i*.28)*s,.5*s,(1.9-i*.28)*s,30-i*3,'#3f6640',.52*s);}
    else if(tipo==='arbusto'){this.copa(x,y+.45*s,z,.8*s,.6*s,.8*s,16,'#6d8a44',.42*s);}
    else{t('#7a5a42',1.9,.3);for(let i=0;i<5;i++)this.copa(x+rr(-1.1,1.1)*s,y+rr(2.6,4)*s,z+rr(-1.1,1.1)*s,1.35*s,1.05*s,1.35*s,30,tipo==='otono'?'#c98a35':'#6f9440',.6*s);}}
  fin(esc){for(const[o,m,som]of[[this.h,mHoja,true],[this.g,mPasto,false]]){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));q.setAttribute('mov',new THREE.Float32BufferAttribute(o.m,1));q.setIndex(o.i);const me=new THREE.Mesh(q,m);me.castShadow=som;me.receiveShadow=true;me.frustumCulled=false;esc.add(me);}}
}
