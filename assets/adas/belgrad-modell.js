/* Belgrád-bevágások: a szerb parlament és a Szent Száva-templom saját 3D-modellje (Blenderben építve, esti díszkivilágítás a textúrákba számolva).
   A szerbstudio3d.js tölti be a második tesztoldalon. 1 egység = 1 méter, +z a főhomlokzat felé. */
import * as THREE from "../hu3d/lib/three.module.js";
import {GLTFLoader} from "../hu3d/lib/GLTFLoader.js";
import {MeshoptDecoder} from "../hu3d/lib/meshopt_decoder.module.js";
import {Reflector} from "../hu3d/lib/Reflector.js";
import {varosAdat,SZOBA} from "./belgrad-varos.js?v=2";
const V=(x,y,z)=>new THREE.Vector3(x,y,z),D=Math.PI/180;let q=977;const rr=()=>{q=(q*16807)%2147483647;return q/2147483647;};
export const FEL={
 skup1:{h:"skup",n:"A szerb parlament",a:{az:-37,el:1.2,R:156,t:[-2,29,2],f:31},b:{az:-26,el:1.6,R:126,t:[1,30,2],f:31}},
 hram1:{h:"hram",n:"A Szent Száva-templom",a:{az:-38,el:21,R:235,t:[0,38,0],f:32},b:{az:-14,el:13,R:196,t:[0,40,0],f:32}},
 skup2:{h:"skup",n:"A szerb parlament",a:{az:42,el:23,R:205,t:[0,24,-14],f:32},b:{az:17,el:14,R:164,t:[0,27,-12],f:32}},
 hram2:{h:"hram",n:"A Szent Száva-templom",a:{az:-2.5,el:-13,R:172,t:[0,41,0],f:35},b:{az:-3.5,el:-17,R:138,t:[0,41,0],f:35}},
 skup3:{h:"skup",n:"A szerb parlament",a:{az:7,el:-8,R:74,t:[0,16,6],f:42},b:{az:-6,el:-20,R:84,t:[0,32,-2],f:44}},
 hram3:{h:"hram",n:"A Szent Száva-templom",a:{az:36,el:6,R:132,t:[0,54,0],f:36},b:{az:-8,el:2,R:112,t:[0,58,0],f:36}},
 skup4:{h:"skup",n:"A szerb parlament",a:{az:-58,el:9,R:104,t:[0,42,-14],f:36},b:{az:-16,el:5,R:88,t:[0,47,-15],f:36}},
 hram4:{h:"hram",n:"Belgrád este",a:{az:163,el:12,R:240,t:[0,66,0],f:36},b:{az:189,el:7,R:206,t:[0,68,0],f:36}},
 nyit:{h:"hram",n:"",a:{az:-42,el:20,R:238,t:[14,38,0],f:32},b:{az:-8,el:12,R:196,t:[16,40,0],f:32}},
 zar:{h:"skup",n:"",a:{az:-34,el:2,R:160,t:[-3,29,2],f:31},b:{az:-14,el:6,R:134,t:[0,31,0],f:31}},
 unnep:{h:"skup",n:"",tuz:1,a:{az:-26,el:3,R:176,t:[-26,36,0],f:34},b:{az:-6,el:7,R:152,t:[-24,38,0],f:34}}};
export const SOR=["skup1","hram1","skup2","hram2","skup3","hram4","skup4","hram3"];
export function modell(r,ctex){
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,16/9,1,4000);sc.fog=new THREE.Fog(0x3E3A55,330,3100);cam.layers.enable(1);const tav=o=>{o.traverse(x=>x.layers.set(1));return o;};/* 1-es réteg: a nedves burkolatban nem tükröződik */
  /* ég: késő alkonyat, csillagok */
  const eg=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0}},vertexShader:"varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;uniform float t;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(7.3,1.9);a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(.022,.032,.085),vec3(.004,.008,.030),smoothstep(.02,.75,y));vec3 F=vec3(.048,.042,.091);c=mix(c,vec3(.080,.050,.095),exp(-max(y,0.)*11.)*.8);c+=vec3(.17,.080,.030)*exp(-max(y,0.)*26.)*.5;c=mix(F,c,smoothstep(0.,.045,y));
     if(y>.015){vec2 p=v.xz/(y+.12)*1.25+vec2(t*.006,t*.002);float k=smoothstep(.46,.86,f(p))*smoothstep(.015,.16,y),e=f(p+vec2(.12,.05));c=mix(c,mix(vec3(.075,.060,.085),vec3(.030,.034,.060),clamp(y*2.2+e*.35,0.,1.)),k*.78);}
     else c=F;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
  sc.add(tav(new THREE.Mesh(new THREE.SphereGeometry(3400,64,40),eg)));
  {const p=[];for(let i=0;i<700;i++){const a=rr()*6.283,y=.16+rr()*.8,k=Math.sqrt(1-y*y);p.push(3300*k*Math.cos(a),3300*y,3300*k*Math.sin(a));}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));sc.add(tav(new THREE.Points(g,new THREE.PointsMaterial({color:0xBFD0FF,size:1.5,sizeAttenuation:false,transparent:true,opacity:.38,fog:false,depthWrite:false}))));}
  const dot=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
  /* a környező város: valódi Belgrád (belgrad-varos.js), a két helyszín egyetlen közös térképen áll, így egymásból is látszanak */
  let VG=null,VT=null,VA=null;const VK=new THREE.Group();VK.matrixAutoUpdate=false;const lepV=[];
  function varos(){const A=VA.J,M=new THREE.MeshBasicMaterial({map:VT,side:THREE.DoubleSide}),qt=new THREE.Quaternion(),Y=V(0,1,0),m=new THREE.Matrix4(),c=new THREE.Color();
    const P=[];for(let i=0;i<A.fa.length;i+=2)P.push([A.fa[i],-A.fa[i+1]]);
    [1,2,3].forEach(k=>{const F=P.filter((_,i)=>i%3===k-1),im=new THREE.InstancedMesh(VG["fa"+k],M,F.length);F.forEach((a,n)=>{const e=.72+rr()*.5;qt.setFromAxisAngle(Y,rr()*6.28);m.compose(V(a[0],-.1,a[1]),qt,V(e,e,e));im.setMatrixAt(n,m);im.setColorAt(n,c.setScalar(.5+rr()*.5));});im.frustumCulled=false;VK.add(im);});
    const lp=[],lc=[];for(let i=0;i<A.la.length;i+=3){lp.push(A.la[i],7.2,-A.la[i+1]);lc.push(...(A.la[i+2]?[.86,.93,1]:[1,.64,.30]));}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(lp,3));g.setAttribute("color",new THREE.Float32BufferAttribute(lc,3));const L=new THREE.Points(g,new THREE.PointsMaterial({size:1.9,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));L.frustumCulled=false;L.renderOrder=2;VK.add(L);
    const kul=(k,x,y,ry,s)=>{const h=new THREE.Mesh(VG[k],M);h.position.set(x,-.1,-y);h.rotation.y=ry;h.scale.setScalar(s||1);VK.add(h);};
    kul("mark",252.5,-133.7,-42*D,1.06);kul("beogradjanka",-166,-498,.7,1);kul("kula",-1532,-567,0,1);kul("genex",-2175,-365,.9,.48);kul("ada",-2433,-1656,.5,.76);
    forgalom(A.au);tav(VK);tav(VA.varos);tav(VA.talaj);sc.add(VA.talaj,VA.varos,VK);}
  /* nedves burkolat: halvány, hullámzó tükörkép a tér fölött (csak az épület és a lámpák látszanak benne) */
  const NED={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:"uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader:`uniform sampler2D tDiffuse;varying vec4 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=u.xy/u.w;vec2 j=vec2(n(w.xz*1.7)-.5,n(w.xz*1.7+31.)-.5)*.007+vec2(n(w.xz*9.)-.5,n(w.xz*9.+11.)-.5)*.004;vec3 c=vec3(0.);float s=0.;for(int i=-4;i<=4;i++){float f=float(i),k=exp(-f*f*.12);c+=min(texture2D(tDiffuse,q+j+vec2(0.,f*.0052)).rgb,vec3(1.2))*k;s+=k;}c/=s;
     vec3 v=normalize(cameraPosition-w);float fr=mix(.05,.75,pow(1.-clamp(v.y,0.,1.),3.5));float wet=smoothstep(.30,.72,n(w.xz*.11)*.6+n(w.xz*.42)*.4);gl_FragColor=vec4(c*fr*(.30+.70*wet)*.80,1.);\n#include <colorspace_fragment>\n}`};
  function nedves(g,w,d,z){const m=new Reflector(new THREE.PlaneGeometry(w,d),{textureWidth:960,textureHeight:540,multisample:0,clipBias:.003,shader:NED});m.material.transparent=true;m.material.depthWrite=false;m.material.blending=THREE.AdditiveBlending;m.rotation.x=-Math.PI/2;m.position.set(0,.035,z);m.renderOrder=3;g.add(m);}
  /* lobogó zászlók */
  const ZT=ctex(768,512,(x,w,h)=>{["#C6363C","#0C4076","#F2F2F2"].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*h/3,w,h/3+1);});}),fT={value:0};
  {const im=new Image();im.onload=()=>{const x=ZT.image.getContext("2d"),H=330,W=H*im.width/im.height;x.drawImage(im,768*.36-W/2,256-H/2-14,W,H);ZT.needsUpdate=true;};im.src="assets/rs/cimer.png";}
  /* a zászló szövete: hosszában futó, átlós redők, a szabad vége lejjebb lóg; a redőket a lámpák melegen, alulról világítják */
  const zM=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:fT,m:{value:ZT}},vertexShader:`uniform float t;attribute vec2 sz;varying vec2 u;varying vec3 N,E;
    vec3 P(vec2 q){float k=max(q.x,.0001),v=1.-q.y,h=modelMatrix[3].x*.37+modelMatrix[3].z*.21,g=.78+.22*sin(t*.41+h)+.12*sin(t*.97+h*2.),e=pow(k,.58);
      float a=k*8.2-t*4.6+v*2.1+h,b=k*15.-t*7.3-v*2.6+h*1.7,c=k*3.6-t*2.1+v*3.4+h*.6;
      float z=e*(.105*sin(a)+.042*sin(b)+.060*sin(c))*g+.010*sin(v*8.+k*19.-t*8.+h)*k;
      float x=k*(.88-.06*(1.-g))-.026*e*cos(a)*g-.06*v*k*k;
      float y=-v*2./3.*(1.-.05*k)-k*k*(.15-.06*g)-k*.035+.016*e*sin(a*.5+1.);
      return vec3(x,y,z);}
    void main(){u=uv;vec3 p=P(uv),dx=P(uv+vec2(.012,0.))-P(uv-vec2(.012,0.)),dy=P(uv+vec2(0.,.02))-P(uv-vec2(0.,.02));N=normalize(mat3(modelMatrix)*cross(dx,dy));vec4 w=modelMatrix*vec4(p*sz.x,1.);E=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform sampler2D m;varying vec2 u;varying vec3 N,E;
    void main(){vec3 n=normalize(N);if(dot(n,E)<0.)n=-n;vec3 c=texture2D(m,u).rgb;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.90);
      float a=max(0.,dot(n,normalize(vec3(-.80,-.30,.52)))),b=max(0.,dot(n,normalize(vec3(.8,.15,.55)))),at=max(0.,dot(-n,normalize(vec3(.2,-.3,-.9))));
      vec3 L=vec3(1.,.84,.64)*(pow(a,1.7)*1.12+a*.05)+vec3(1.,.86,.70)*pow(b,4.)*.30+vec3(.50,.60,1.)*(.085+.08*n.y)+vec3(1.,.85,.65)*at*.08;
      float sz=smoothstep(0.,.012,u.x)*smoothstep(0.,.014,1.-u.x)*smoothstep(0.,.018,u.y)*smoothstep(0.,.018,1.-u.y);
      gl_FragColor=vec4(c*L*mix(.72,1.,sz)*1.12,1.);\n#include <colorspace_fragment>\n}`});
  const zaszlo=(g,x,y,z,w,ry)=>{const G=new THREE.PlaneGeometry(w,w*2/3,56,20),n=G.attributes.position.count,q=new Float32Array(n*2);for(let i=0;i<n;i++)q[i*2]=w;G.setAttribute("sz",new THREE.BufferAttribute(q,2));const m=new THREE.Mesh(G,zM);m.position.set(x+.05,y,z);m.rotation.y=ry||0;m.frustumCulled=false;g.add(m);};
  /* forgalom a valódi utcákon; a parlament előtti tér szabadon marad */
  function forgalom(U){const T=U.map(u=>{const p=[];for(let i=3;i<u.length;i+=2)p.push([u[i],-u[i+1]]);const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return {w:u[0],e:u[1],f:u[2],p:p,s:s,L:s[s.length-1]};}).filter(t=>t.p.every(q=>Math.hypot(q[0]-8,q[1])>150));
    const n=Math.min(300,T.length*3),ossz=T.reduce((a,t)=>a+t.L*t.f*t.f,0),S=[];for(let i=0;i<n;i++){let k=rr()*ossz,t=T[0];for(const q of T){k-=q.L*q.f*q.f;if(k<0){t=q;break;}}const ir=t.e||rr()<.5?1:-1;S.push({t:t,x:rr()*t.L,v:(7+rr()*6),ir:ir,o:t.e?(rr()<.5?-1:1)*t.w*.22:t.w*.25});}
    const bg=new THREE.BoxGeometry(4.3,.75,1.75);bg.translate(0,.62,0);const tg=new THREE.BoxGeometry(2.3,.55,1.5);tg.translate(-.2,1.25,0);const cs=[0x2A2E36,0x3A3C40,0x15171C,0x3A1C1C,0x4A4C50].map(x=>new THREE.Color(x)),bm=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial(),n),tm=new THREE.InstancedMesh(tg,new THREE.MeshBasicMaterial({color:0x0B0D13}),n);S.forEach((_,i)=>bm.setColorAt(i,cs[i%5]));
    const p=new Float32Array(n*12),c=new Float32Array(n*12);for(let i=0;i<n;i++)for(let k=0;k<4;k++)c.set(k<2?[1.5,1.38,1.1]:[1.2,.06,.04],i*12+k*3);const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(p,3));G.setAttribute("color",new THREE.BufferAttribute(c,3));const P=new THREE.Points(G,new THREE.PointsMaterial({size:1.5,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));P.renderOrder=2;[P,bm,tm].forEach(o=>{o.frustumCulled=false;VK.add(o);});const m=new THREE.Matrix4();
    lepV.push(dt=>{S.forEach((a,i)=>{const t=a.t;a.x+=a.v*dt*a.ir;if(a.x>t.L)a.x-=t.L;if(a.x<0)a.x+=t.L;let k=1;while(k<t.s.length-1&&t.s[k]<a.x)k++;const q=t.p[k-1],r=t.p[k],l=t.s[k]-t.s[k-1]||1,u=(a.x-t.s[k-1])/l,dx=(r[0]-q[0])/l*a.ir,dz=(r[1]-q[1])/l*a.ir,x=q[0]+(r[0]-q[0])*u-dz*a.o,z=q[1]+(r[1]-q[1])*u+dx*a.o;
      m.set(dx,0,-dz,x,0,1,0,0,dz,0,dx,z,0,0,0,1);bm.setMatrixAt(i,m);tm.setMatrixAt(i,m);for(let j=0;j<4;j++){const e=j<2?2.2:-2.2,o=j%2?.65:-.65;p[i*12+j*3]=x+dx*e-dz*o;p[i*12+j*3+1]=.72;p[i*12+j*3+2]=z+dz*e+dx*o;}});G.attributes.position.needsUpdate=true;bm.instanceMatrix.needsUpdate=true;tm.instanceMatrix.needsUpdate=true;});}
  /* tűzijáték */
  const FW=[];const fM=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{a:{value:9},c:{value:new THREE.Color()},o:{value:V(0,0,0)}},vertexShader:"uniform float a;uniform vec3 o;attribute float k;varying float f;void main(){float t=max(0.,a-k*.055);float e=(1.-exp(-t*1.9))/1.9;vec3 p=o+position*e*34.-vec3(0.,t*t*2.6,0.);f=(1.-k*.16)*(1.-smoothstep(1.1,2.5,a))*step(.0001,a-k*.055);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=(1.-k*.12)*1500./-v.z;gl_Position=projectionMatrix*v;}",fragmentShader:"uniform vec3 c;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float g=max(0.,1.-d);gl_FragColor=vec4(mix(c,vec3(1.),g*g*.6)*g*g*f*1.5,1.);}"});
  {const n=190,p=[],k=[];for(let i=0;i<n;i++){const y=rr()*2-1,a=rr()*6.283,s=Math.sqrt(1-y*y),v=.82+rr()*.2;for(let j=0;j<6;j++){p.push(s*Math.cos(a)*v,y*v,s*Math.sin(a)*v);k.push(j);}}const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(p,3));G.setAttribute("k",new THREE.Float32BufferAttribute(k,1));for(let i=0;i<9;i++){const m=new THREE.Points(G,fM());m.frustumCulled=false;m.visible=false;sc.add(m);FW.push(m);}}
  let fwN=0,fwI=0,szin=["#ffffff"];
  /* modellek betöltése */
  const H={},L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),TL=new THREE.TextureLoader(),tex=u=>new Promise((j,n)=>TL.load(u,t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;j(t);},undefined,n));
  let LT=null,FT=null;
  /* fák: Blenderben, tűnként és áganként kirenderelt lucfenyők és kopasz fák (fak.webp) a kamera felé forduló lapokon; a fak.json-ban hely, méret, a hely fénye */
  const FM=[];
  function fak(G,L,A){const n=L.length;if(!n)return;const c=new Float32Array(n*12),q=new Float32Array(n*8),d=new Float32Array(n*8),f=new Float32Array(n*8);
    L.forEach((o,i)=>{const a=A[o[0]],h=o[3],w=h*a[4]*(o[4]<0?-1:1),e=Math.abs(o[4]);for(let k=0;k<4;k++){const X=k&1,Y=k>>1;c.set([o[1],-.12,-o[2]],(i*4+k)*3);q.set([(X-.5)*w*e,Y*h*1.02],(i*4+k)*2);d.set([X?a[2]:a[0],Y?1-a[1]:1-a[3]],(i*4+k)*2);f.set([Y?o[6]:o[5],o[0]>1?1:0],(i*4+k)*2);}});
    const g=new THREE.BufferGeometry(),ix=new Uint16Array(n*6);g.setAttribute("position",new THREE.BufferAttribute(c,3));g.setAttribute("q",new THREE.BufferAttribute(q,2));g.setAttribute("d",new THREE.BufferAttribute(d,2));g.setAttribute("f",new THREE.BufferAttribute(f,2));g.setIndex(new THREE.BufferAttribute(ix,1));
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{m:{value:FT},t:fT},vertexShader:`attribute vec2 q,d,f;uniform float t;varying vec2 u,F;void main(){u=d;F=f;vec3 z=cameraPosition-position;z.y=0.;z=normalize(z);vec3 x=vec3(z.z,0.,-z.x);float s=q.y*q.y*.00016*sin(t*1.3+position.x*.7);gl_Position=projectionMatrix*viewMatrix*vec4(position+x*(q.x+s)+vec3(0.,q.y,0.),1.);}`,
      fragmentShader:`uniform sampler2D m;varying vec2 u,F;void main(){vec4 c=texture2D(m,u);float a=min(1.,c.a*1.25);if(a<.01)discard;gl_FragColor=vec4(c.rgb*F.x*mix(vec3(1.12,1.,.70),vec3(1.),F.y),a);\n#include <colorspace_fragment>\n}`}));
    m.frustumCulled=false;m.renderOrder=4;G.add(m);const rend=()=>{const p=cam.position,o=L.map((a,i)=>[(a[1]-p.x)**2+(-a[2]-p.z)**2,i]).sort((a,b)=>b[0]-a[0]);o.forEach((e,j)=>ix.set([0,1,2,2,1,3].map(k=>e[1]*4+k),j*6));g.index.needsUpdate=true;};rend();FM.push([G,rend]);
    /* égősor az ágakon */
    const P=[],Q=[],S=[];L.forEach(o=>{if(!o[7])return;const h=o[3],w=h*A[o[0]][4]*o[4];(A.p[o[0]]||[]).forEach(b=>{P.push(o[1],-.12,-o[2]);Q.push(b[0]*w,b[1]*h*1.02);S.push(rr());});});if(!P.length)return;
    const e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute(P,3));e.setAttribute("q",new THREE.Float32BufferAttribute(Q,2));e.setAttribute("s",new THREE.Float32BufferAttribute(S,1));
    const E=new THREE.Points(e,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:fT},vertexShader:`attribute vec2 q;attribute float s;uniform float t;varying float v;void main(){vec3 z=cameraPosition-position;z.y=0.;z=normalize(z);vec3 x=vec3(z.z,0.,-z.x);vec4 p=viewMatrix*vec4(position+x*q.x+vec3(0.,q.y,0.)+z*.05,1.);v=.75+.25*sin(t*(1.1+s*1.7)+s*40.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(470./-p.z,1.7,11.);}`,
      fragmentShader:`varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*22.)+.20*exp(-d*d*4.5)*(1.-d);if(d>1.)discard;gl_FragColor=vec4(vec3(1.,.74,.40)*a*v+vec3(.5)*exp(-d*d*40.),1.);\n#include <colorspace_fragment>\n}`}));E.frustumCulled=false;E.renderOrder=5;G.add(E);}
  let KP=null;const kozos=()=>KP||(KP=(async()=>{const U="assets/adas/modell/",[g,t,l,a]=await Promise.all([L.loadAsync(U+"varos.glb?v=3"),tex(U+"varos.webp?v=3"),tex(U+"lomb.webp?v=3"),varosAdat(2,r),tex(U+"fak.webp?v=1").then(t=>{t.flipY=true;t.needsUpdate=true;FT=t;})]);const O={};g.scene.traverse(o=>{if(o.isMesh)O[(o.name||o.parent.name).replace(/\W.*$/,"")]=o.geometry;});VT=t;LT=l;VG=O;VA=a;varos();VA.allit("skup",sc.fog);})());
  const viz=m=>{m.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace("#include <map_fragment>","vec4 q_=texture2D(map,vMapUv);diffuseColor.rgb*=q_.rgb*1.75;diffuseColor.a*=q_.a;");};return m;};
  /* a parlament és a templom ablakai: valódi mélységű termek, függönyök, tükröződés */
  function ablakok(h,a){const n=a.length/10,B=new THREE.InterleavedBuffer(new Float32Array(a),10),G=new THREE.BufferGeometry(),k=(s,o)=>new THREE.InterleavedBufferAttribute(B,s,o);G.setAttribute("position",k(3,0));G.setAttribute("uv",k(2,3));G.setAttribute("m",k(2,5));G.setAttribute("s",k(1,7));G.setAttribute("n",k(2,8));
    const M=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{Z:{value:VA.szobak},tp:{value:h==="hram"?1:0}},vertexShader:"attribute vec2 m,n;attribute float s;varying vec2 u;varying vec3 w;flat varying vec2 M,N2;flat varying float S;void main(){u=uv;M=m;N2=n;S=s;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
     fragmentShader:`precision highp sampler2DArray;uniform float tp;varying vec2 u;varying vec3 w;flat varying vec2 M,N2;flat varying float S;
      float hv(float k){return fract(sin(S*.731+k*17.13)*43758.5453);}
      ${SZOBA}
      void main(){vec3 N=normalize(vec3(N2.x,0.,N2.y));vec3 E=normalize(w-cameraPosition);if(dot(E,N)>0.)discard;vec3 X=vec3(N.z,0.,-N.x);vec3 q=vec3(dot(E,X),E.y,max(.06,-dot(E,N)));
       vec2 rm=vec2(max(M.x*(tp>.5?2.2:1.9),4.2),max(M.y*1.12,3.3));vec2 g=.5+(u-vec2(.5,.5))*M/rm+vec2((hv(1.)-.5)*.25*(1.-M.x/rm.x),0.);
       float a=hv(2.),b=hv(3.);int l=tp>.5?35:M.y>5.?32:(b<.72?32+int(b*4.1):22+int((b-.72)*14.));float eg=tp>.5||M.y>5.?1.:step(a,.74);
       float px=max(length(dFdx(u*M)),length(dFdy(u*M)));vec3 be=szoba(g,q,rm,l,max(0.,log2(px/rm.x*300.)));vec3 izz=szoba(vec2(.5),vec3(0.,0.,1.),vec2(1.),l,6.);
       if(tp<.5&&l<26){vec3 me=vec3(1.,.80,.54);be*=me;izz*=me;}
       int t=tp>.5||M.y>5.?0:(M.y<2.5?(b<.5?2:4):b<.62?1:b<.80?5:2);vec3 c=fuggony(u,be,izz,t,hv(5.)*.5,hv(6.),vec3(.9,.6,.32),eg);
       vec2 e=min(u,1.-u)*M;float per=smoothstep(.02,.14,min(e.x,e.y));c*=mix(.42,1.,per);
       if(tp>.5){vec2 k=abs(fract(u*M/vec2(.42,.42))-.5);c*=1.-.45*smoothstep(.45,.485,max(k.x,k.y))*clamp(1.4-px*18.,0.,1.);c*=vec3(.96,.92,.86);}
       vec3 Nt=normalize(N+X*(hv(floor(u.x*2.)+floor(u.y*4.)*3.)-.5)*.05);c=c*(eg>.5?1.25:1.)+tukor(reflect(E,Nt),vec3(.5,.33,.17),px)*(.10+.9*pow(1.-clamp(-dot(E,N),0.,1.),4.))*(1.-eg*.5)*1.6;
       c=c/(1.+c*.30);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
    const m=new THREE.Mesh(G,M);m.frustumCulled=false;return m;}
  async function tolt(h){await kozos();const U="assets/adas/modell/"+h,[g,e,t,ab]=await Promise.all([L.loadAsync(U+".glb?v=3"),tex(U+"-epulet.webp?v=3"),tex(U+"-ter.webp?v=3"),fetch(U+"-ablak.json?v=1").then(x=>x.json()).catch(()=>[])]),fj=await fetch("assets/adas/modell/fak.json?v=1").then(x=>x.json()),mb=new Uint8Array(await fetch(U+"-lomb.bin?v=1").then(x=>x.arrayBuffer()));const G=new THREE.Group();if(ab.length)G.add(ablakok(h,ab));
    g.scene.traverse(o=>{if(!o.isMesh)return;const n=(o.name+" "+(o.parent&&o.parent.name)).toLowerCase();o.material=/lomb/.test(n)?viz(new THREE.MeshBasicMaterial({vertexColors:true,map:LT,alphaTest:.42,side:THREE.DoubleSide})):new THREE.MeshBasicMaterial({map:/epulet/.test(n)?e:t,color:new THREE.Color(1.18,1.18,1.18),side:THREE.DoubleSide});o.frustumCulled=false;
      if(/lomb/.test(n)&&o.geometry.index){const a=o.geometry.index.array,k=[];for(let i=0;i<a.length/3;i++)if(mb[i>>3]>>(i&7)&1)k.push(a[i*3],a[i*3+1],a[i*3+2]);o.geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(k),1));}});   /* a régi fák lapjai kimaradnak */
    fj.a.p=fj.p;fak(G,fj[h],fj.a);G.add(g.scene);
    if(h==="skup"){for(const s of[-1,1]){zaszlo(G,s*30,19.6,32.5,7.5,0);for(const z of[-4.4,-57.6])zaszlo(G,s*46.6,35.2,z,3.6,0);}nedves(G,280,130,19);}else nedves(G,136,190,60);
    G.visible=false;sc.add(G);H[h]=G;r.initTexture(e);r.initTexture(t);return G;}
  let on=null,p=0,d=8,T=0,fN=0;const s=(a,b,k)=>a+(b-a)*k;
  function beall(){const k0=Math.min(1,p),k=k0*k0*(3-2*k0)*.6+k0*.4,a=on.a,b=on.b,t=V(s(a.t[0],b.t[0],k),s(a.t[1],b.t[1],k),s(a.t[2],b.t[2],k)),R=s(a.R,b.R,k),az=s(a.az,b.az,k)*D,el=s(a.el,b.el,k)*D;cam.position.set(t.x+Math.sin(az)*Math.cos(el)*R,Math.max(1.9,t.y+Math.sin(el)*R),t.z+Math.cos(az)*Math.cos(el)*R);cam.fov=s(a.f,b.f,k);cam.lookAt(t);cam.setViewOffset(1920,1080,0,on.tuz?0:60,1920,1080);cam.updateProjectionMatrix();if(VA)VA.kamera(cam);}
  return {sc:sc,cam:cam,H:H,tolt:tolt,kesz:k=>!!(FEL[k]&&H[FEL[k].h]),
    ind(k,ms,sz){on=FEL[k];p=0;d=ms;if(sz)szin=[sz,sz,"#FFD27A","#ffffff"];Object.keys(H).forEach(h=>H[h].visible=h===on.h);VA.allit(on.h,sc.fog);VK.matrix.copy(VA.M);VK.matrixWorldNeedsUpdate=true;FW.forEach(m=>m.visible=false);fwN=T+.3;beall();FM.forEach(([g,f])=>g.visible&&f());fN=0;},
    lep(dt){if(!on)return;T+=dt;p+=dt/d;fT.value=T;eg.uniforms.t.value=T;beall();lepV.forEach(f=>f(dt));if((fN+=dt)>.5){fN=0;FM.forEach(([g,f])=>g.visible&&f());}
      if(on.tuz&&T>fwN){fwN=T+.28+Math.random()*.5;const m=FW[fwI++%FW.length],u=m.material.uniforms;u.a.value=0;u.c.value.set(szin[Math.floor(Math.random()*szin.length)]);u.o.value.set(-70+Math.random()*170,66+Math.random()*40,-60-Math.random()*70);m.visible=true;}FW.forEach(m=>{if(m.visible){m.material.uniforms.a.value+=dt;if(m.material.uniforms.a.value>2.6)m.visible=false;}});},
    meleg(comp){Object.values(H).forEach(g=>g.visible=true);FW.forEach(m=>m.visible=true);}};
}
