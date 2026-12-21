/* Szerb stúdió 3D – valós idejű stúdió (ívelt LED-fal, tükröződő színpad, videófal), benne a jelöltek oszlopai és a kiemelkedő térkép,
   közte rövid bevágások valódi belgrádi fotókból (Wikimedia Commons, szerző és licenc a képernyőn).
   Csak a szerb-adas.html?uj=1&bg=3d nézetben töltődik be (szerb-adas-uj tesztoldal); az élő adásban nincs hatása.
   Az adatokat a window._UJ hídon át az adásoldal adja; ez a fájl csak rajzol. */
import * as THREE from "../hu3d/lib/three.module.js";
import {SVGLoader} from "../hu3d/lib/SVGLoader.js";
import {EffectComposer} from "../hu3d/lib/EffectComposer.js";
import {RenderPass} from "../hu3d/lib/RenderPass.js";
import {UnrealBloomPass} from "../hu3d/lib/UnrealBloomPass.js";
import {OutputPass} from "../hu3d/lib/OutputPass.js";
import {Reflector} from "../hu3d/lib/Reflector.js";
const U=window._UJ,ST=document.getElementById("stage"),Q=new URLSearchParams(location.search);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const cv=document.createElement("canvas");cv.id="b3d";cv.width=1920;cv.height=1080;ST.prepend(cv);
const LAB=document.createElement("div");LAB.id="b3l";cv.after(LAB);
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});
r.setPixelRatio(1);r.setSize(1920,1080,false);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,16/9,.1,900);cam.layers.enable(1);
sc.background=new THREE.Color(0x01040C);
const hemi=new THREE.HemisphereLight(0x4060A0,0x101018,.5);sc.add(hemi);const sun=new THREE.DirectionalLight(0xBFD0FF,.35);sun.position.set(10,14,18);sc.add(sun);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1920,1080,{type:THREE.HalfFloatType,samples:4}));comp.setSize(1920,1080);comp.addPass(new RenderPass(sc,cam));
comp.addPass(new UnrealBloomPass(new THREE.Vector2(960,540),.4,.5,.86));comp.addPass(new OutputPass());
const ctex=(w,h,f)=>{const k=document.createElement("canvas");k.width=w;k.height=h;f(k.getContext("2d"),w,h);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
let q=4211;const rr=()=>{q=(q*16807)%2147483647;return q/2147483647;};
const dot=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.3,"rgba(255,255,255,.6)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.95,metalness:0},o||{})),bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
/* ================= a stúdió ================= */
const CZ=14;/* a színpad közepe */
const FLOOR={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},k:{value:1}},
  vertexShader:"uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader:`uniform vec3 color;uniform sampler2D tDiffuse;uniform float t,k;varying vec4 vU;varying vec3 vW;
  float ln(float x,float w){float f=fwidth(x);return 1.-smoothstep(w,w+f*1.5,abs(x));}
  void main(){vec2 p=vW.xz-vec2(0.,14.);float R=length(p),d=distance(cameraPosition,vW);vec2 u=vU.xy/vU.w;
   vec3 c=vec3(0.);float s=0.;for(int i=-4;i<=4;i++){float f=float(i),q=exp(-f*f*.11);c+=min(texture2D(tDiffuse,u+vec2(f*.0009,f*.0036)).rgb,vec3(1.1))*q;s+=q;}c/=s;
   vec3 V=normalize(cameraPosition-vW);float fr=mix(.05,.8,pow(1.-clamp(V.y,0.,1.),3.));
   float in1=1.-smoothstep(23.9,24.1,R);vec3 b=mix(vec3(.0035,.007,.02),vec3(.008,.017,.05),in1);
   float a=atan(p.y,p.x);float seg=ln(fract(a/6.28318*24.+.5)-.5,.004)*step(15.2,R)*in1;b+=vec3(.02,.05,.13)*seg;
   vec3 o=b+c*fr*.8;
   vec3 bl=vec3(.10,.30,1.),wh=vec3(.75,.86,1.),rd=vec3(1.,.09,.10);
   float ch=.75+.25*sin(a*3.-t*.8);
   o+=wh*(ln(R-15.,.055)*1.5+exp(-abs(R-15.)*1.5)*.05)*ch;
   o+=bl*(ln(R-19.5,.05)*1.6+exp(-abs(R-19.5)*1.3)*.09);
   o+=rd*(ln(R-24.,.09)*1.7+exp(-abs(R-24.)*1.1)*.10)*(.75+.25*sin(a*2.+t*.6));
   o*=mix(1.,.0,smoothstep(40.,95.,d-10.)*.75);gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`};
const floor=new Reflector(new THREE.PlaneGeometry(260,260),{textureWidth:1280,textureHeight:720,clipBias:.003,shader:FLOOR});floor.rotation.x=-Math.PI/2;sc.add(floor);
/* ívelt LED-fal: lassan hömpölygő szalagok a szerb zászló színeiben, rajta futó felirat */
const TXT=ctex(4096,256,()=>{});function irjTxt(){const x=TXT.image.getContext("2d");x.clearRect(0,0,4096,256);x.font='800 190px "Barlow Condensed",sans-serif';x.textBaseline="middle";x.fillStyle="#fff";x.textAlign="center";for(let k=0;k<2;k++)x.fillText("SZERBIA VÁLASZT  2026",1024+k*2048,138);TXT.needsUpdate=true;}
irjTxt();if(document.fonts&&document.fonts.load)document.fonts.load('800 190px "Barlow Condensed"').then(irjTxt).catch(()=>{});TXT.wrapS=THREE.RepeatWrapping;
const LED=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:0},tx:{value:TXT},e:{value:1}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`varying vec2 vUv;uniform float t,e;uniform sampler2D tx;
  float rib(float y,float c,float w){float d=y-c;return exp(-pow(max(d,0.)/(w*.18),2.))*step(0.,d)+exp(-max(-d,0.)/w)*step(d,0.);}
  void main(){float x=1.-vUv.x,y=vUv.y;vec3 o=mix(vec3(.007,.028,.115),vec3(.0015,.006,.026),smoothstep(0.,.95,y));
   o+=vec3(.004,.03,.12)*exp(-pow((x-.5)*3.2,2.))*(1.-y);
   float a=.42+.13*sin(x*7.+t*.16)+.05*sin(x*17.-t*.23),b=.50+.12*sin(x*6.2+t*.13+1.2)+.05*sin(x*13.+t*.19),c=.33+.12*sin(x*7.8-t*.12+2.4)+.04*sin(x*15.-t*.17);
   o+=vec3(.95,.06,.09)*rib(y,b,.10)*.15;o+=vec3(.05,.22,1.)*rib(y,a,.12)*.20;o+=vec3(.75,.85,1.)*rib(y,c,.06)*.055;
   float s=smoothstep(.985,1.,sin(x*46.+t*.25)*.5+.5);o+=vec3(.05,.13,.4)*s*(1.-y);
   float yy=(y-.415)/.085;if(yy>0.&&yy<1.){float m=texture2D(tx,vec2(x*2.4-t*.006,yy)).a;o=mix(o,vec3(.35,.55,1.),m*.10);}
   vec2 g=vec2(x*60.,y*12.);vec2 f=abs(fract(g)-.5);o*=1.-.30*max(smoothstep(.485,.5,f.x),smoothstep(.485,.5,f.y));
   gl_FragColor=vec4(o*e,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
{const g=new THREE.CylinderGeometry(56,56,34,120,1,true,Math.PI*.5,Math.PI);const m=new THREE.Mesh(g,LED);m.position.set(0,17,CZ);sc.add(m);const ba=new THREE.Mesh(new THREE.CylinderGeometry(55.8,55.8,.35,120,1,true,Math.PI*.5,Math.PI),new THREE.MeshBasicMaterial({color:new THREE.Color(.5,1,2.6),side:THREE.BackSide}));ba.position.set(0,.6,CZ);sc.add(ba);}
/* álló fénylamellák a fal előtt */
const FINS=[];{const g=new THREE.BoxGeometry(1.5,1,.5);g.translate(0,.5,0);const eg=new THREE.BoxGeometry(.14,1,.56);eg.translate(0,.5,0);const dk=new THREE.MeshBasicMaterial({map:ctex(4,256,(x,w,h)=>{const G=x.createLinearGradient(0,0,0,h);G.addColorStop(0,"#050D26");G.addColorStop(.6,"#0E2A6C");G.addColorStop(1,"#1B4BB0");x.fillStyle=G;x.fillRect(0,0,w,h);})});
  [-78,-68,-58,-48,-38,-28,28,38,48,58,68,78].forEach((a,i)=>{const A=a*Math.PI/180,R=46,h=17+Math.abs(a)*.10,x=Math.sin(A)*R,z=CZ-Math.cos(A)*R;const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=-A;const b=new THREE.Mesh(g,dk);b.scale.y=h;const c=[[.95,.10,.12],[.75,.88,1.05],[.12,.34,1.3]][Math.floor(Math.abs(a)/10)%3];
    const m=new THREE.MeshBasicMaterial({color:new THREE.Color(...c)});[-.82,.82].forEach(dx=>{const e=new THREE.Mesh(eg,m);e.position.x=dx;e.scale.y=h;G.add(e);});G.add(b);sc.add(G);FINS.push({m:m,c:new THREE.Color(...c),ph:Math.abs(a)*.06});});}
/* mennyezeti fénygyűrűk és reflektorok */
const RINGS=[];[[13,20.5,[1.5,1.8,2.3]],[18.5,22,[.25,.62,2.6]],[24,23.5,[2.3,.25,.3]]].forEach(([R,y,c],i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(R,.13,8,140),new THREE.MeshBasicMaterial({color:new THREE.Color(...c)}));m.rotation.x=Math.PI/2;m.position.set(0,y,CZ);sc.add(m);const h=new THREE.Mesh(new THREE.TorusGeometry(R,.42,8,140),std(0x0B1228,{roughness:.5,metalness:.6}));h.rotation.x=Math.PI/2;h.position.set(0,y+.5,CZ);sc.add(h);RINGS.push({m:m,h:h,y:y,ph:i*1.3});});
/* videófal: erre kerülnek a képernyők (a lap #scr eleme ugyanebbe a síkba vetül) */
const W0={x:0,y:10.6,z:4,u:1/60},SCRG=new THREE.Group();sc.add(SCRG);
const wx=p=>(p-960)*W0.u+W0.x,wy=p=>W0.y+(540-p)*W0.u;
const VW=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 vUv;uniform float t;void main(){vec2 p=vUv;vec3 o=mix(vec3(.004,.012,.045),vec3(.010,.035,.13),p.y);float d=p.x*1.6+p.y*.6-t*.03;o+=vec3(.01,.04,.15)*smoothstep(.7,1.,sin(d*9.)*.5+.5);gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
{const x0=wx(48),x1=wx(1872),y0=wy(872),y1=wy(122),w=x1-x0,h=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2;const b=new THREE.Mesh(new THREE.BoxGeometry(w+.8,h+.8,.7),std(0x0A1226,{roughness:.35,metalness:.6}));b.position.set(cx,cy,W0.z-.42);const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),VW);f.position.set(cx,cy,W0.z-.04);SCRG.add(b,f);
  const L=(c,W,H,X,Y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(W,H,.12),new THREE.MeshBasicMaterial({color:new THREE.Color(...c)}));m.position.set(X,Y,W0.z-.02);SCRG.add(m);};const wh=[.42,.72,1.5];L(wh,w+.5,.11,cx,y1+.22);L(wh,.11,h+.5,x0-.22,cy);L(wh,.11,h+.5,x1+.22,cy);
  L([1.5,.10,.13],w/3,.15,cx-w/3,y0-.24);L([.12,.36,1.7],w/3,.15,cx,y0-.24);L([.8,.95,1.2],w/3,.15,cx+w/3,y0-.24);
  const pl=new THREE.Mesh(new THREE.BoxGeometry(w*.72,y0-.9,1.6),std(0x0A1430,{roughness:.3,metalness:.5,emissive:0x061034,emissiveIntensity:1}));pl.position.set(cx,(y0-.9)/2,W0.z-.9);SCRG.add(pl);for(let k=0;k<3;k++)L([.12,.35,1.5],w*.7,.05,cx,.7+k*1.25);}
/* a térkép alatti világító korong */
const DISC=new THREE.Mesh(new THREE.CircleGeometry(13.5,96),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0},t:{value:0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 vUv;uniform float o,t;void main(){vec2 p=vUv*2.-1.;float r=length(p);vec2 g=abs(fract(p*14.)-.5);float l=max(smoothstep(.47,.5,g.x),smoothstep(.47,.5,g.y))*.045;float s=exp(-pow((fract(t*.12)-r)*9.,2.))*.12;gl_FragColor=vec4(vec3(.10,.30,1.)*(l+s+.035)*(1.-smoothstep(.55,1.,r)),1.)*o;}",blending:THREE.AdditiveBlending}));DISC.rotation.x=-Math.PI/2;DISC.position.set(0,.05,17.5);sc.add(DISC);
function studioStep(dt){floor.material.uniforms.t.value=LED.uniforms.t.value=VW.uniforms.t.value=DISC.material.uniforms.t.value=CT;FINS.forEach(f=>f.m.color.copy(f.c).multiplyScalar(.6+.5*Math.pow(.5+.5*Math.sin(CT*.9-f.ph*2),3)+BOOST*.5));RINGS.forEach(q=>{const y=q.y+Math.sin(CT*.22+q.ph)*.5;q.m.position.y=y;q.h.position.y=y+.5;});}
/* reflektorok fentről */
const bG=new THREE.CylinderGeometry(1.5,.1,42,32,1,true);bG.translate(0,21,0);
const beamMat=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},o:{value:.2}},vertexShader:"varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
  fragmentShader:"uniform vec3 c;uniform float o;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vec3 n=normalize(vN+vec3(1e-5));float f=pow(clamp(abs(dot(n,normalize(vV))),0.,1.),2.5);float a=clamp(pow(clamp(1.-vUv.y,0.,1.),1.8)*f*o,0.,2.);gl_FragColor=vec4(c*a,min(a,1.));}",transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const BEAMS=[[-24,-8,0xFF5A58],[-15,-14,0x6E96FF],[-6,-18,0xFFFFFF],[6,-18,0xFFFFFF],[15,-14,0x6E96FF],[24,-8,0xFF5A58]].map(([x,z,c],i)=>{const m=new THREE.Mesh(bG,beamMat(c));m.position.set(x,30,z);m.scale.y=.8;m.layers.set(1);sc.add(m);return {m:m,ph:i*1.1,x:x};});
let BOOST=0;function beams(t,dt){BOOST=Math.max(0,BOOST-dt*.2);BEAMS.forEach(b=>{b.m.rotation.x=Math.PI+.28+Math.sin(t*.31+b.ph)*.16;b.m.rotation.z=-b.x*.012+Math.sin(t*.24+b.ph*1.7)*.22;b.m.material.uniforms.o.value=.13+BOOST*.25;});}
/* tűzijáték */
const FW=[];function firework(col,pos){const n=230,g=new THREE.BufferGeometry(),lg=new THREE.BufferGeometry(),p=new Float32Array(n*3),lp=new Float32Array(n*6),lc=new Float32Array(n*6),v=[],K=new THREE.Color(col).multiplyScalar(2);
  for(let i=0;i<n;i++){p.set([pos.x,pos.y,pos.z],i*3);const u=Math.random()*2-1,a=Math.random()*Math.PI*2,s=6+Math.random()*2.6,w=Math.sqrt(1-u*u);v.push(w*Math.cos(a)*s,u*s,w*Math.sin(a)*s);lc.set([K.r,K.g,K.b,0,0,0],i*6);}
  g.setAttribute("position",new THREE.BufferAttribute(p,3));lg.setAttribute("position",new THREE.BufferAttribute(lp,3));lg.setAttribute("color",new THREE.BufferAttribute(lc,3));const o={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false};
  const m=new THREE.Points(g,new THREE.PointsMaterial(Object.assign({color:K,size:.42,map:dot},o))),l=new THREE.LineSegments(lg,new THREE.LineBasicMaterial(Object.assign({vertexColors:true},o))),f=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dot,color:K},o)));f.position.copy(pos);f.scale.set(12,12,1);m.frustumCulled=l.frustumCulled=false;sc.add(m,l,f);FW.push({m:m,l:l,f:f,v:v,age:0});}
function fwStep(dt){for(let k=FW.length-1;k>=0;k--){const f=FW[k];f.age+=dt;const p=f.m.geometry.attributes.position.array,lp=f.l.geometry.attributes.position.array,dr=Math.pow(.34,dt);for(let i=0;i<f.v.length;i+=3){f.v[i]*=dr;f.v[i+1]=f.v[i+1]*dr-2.3*dt;f.v[i+2]*=dr;for(let c=0;c<3;c++){p[i+c]+=f.v[i+c]*dt;lp[i*2+c]=p[i+c];lp[i*2+3+c]=p[i+c]-f.v[i+c]*.2;}}
  f.m.geometry.attributes.position.needsUpdate=f.l.geometry.attributes.position.needsUpdate=true;const a=Math.max(0,1-f.age/2.7);f.m.material.opacity=a*(.7+.3*Math.random());f.l.material.opacity=a*a;f.f.material.opacity=Math.max(0,.5-f.age*2);if(f.age>2.7){sc.remove(f.m,f.l,f.f);[f.m,f.l].forEach(x=>{x.geometry.dispose();x.material.dispose();});f.f.material.dispose();FW.splice(k,1);}}}
let fwOn=0,fwNext=0,fwCol=["#ffffff"];function fwAuto(t){if(t>fwOn||t<fwNext)return;fwNext=t+.35+Math.random()*.45;firework(Math.random()<.3?"#FFFFFF":fwCol[Math.floor(Math.random()*fwCol.length)],V((Math.random()-.5)*60,14+Math.random()*9,-22+(Math.random()-.5)*8));}

/* ================= kiemelkedő térkép a színpadon ================= */
const MK=.0182,MZ=17.5,MX=0;let MD=null,OP=null;const MAPG=new THREE.Group();sc.add(MAPG);const TILE={},svgL=new SVGLoader();
const px=(x,y)=>[(x-343)*MK+MX,MZ+(y-497)*MK];
const shapes=d=>{try{const p=svgL.parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+d+'"/></svg>').paths;let s=[];p.forEach(x=>s=s.concat(SVGLoader.createShapes(x)));return s;}catch(e){return [];}};
const lineM=new THREE.LineBasicMaterial({color:0x050D26,transparent:true,opacity:.85});
function outline(sh,y){const a=[];sh.forEach(s=>[s.getPoints(1)].concat(s.holes.map(h=>h.getPoints(1))).forEach(p=>{for(let i=0;i<p.length;i++){const u=px(p[i].x,p[i].y),w=px(p[(i+1)%p.length].x,p[(i+1)%p.length].y);a.push(u[0],y,u[1],w[0],y,w[1]);}}));const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(a,3));return g;}
function tile(d,parent){const sh=shapes(d),g=new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false,curveSegments:1});g.translate(-343,-497,0);g.scale(MK,MK,1);g.rotateX(Math.PI/2);g.translate(MX,0,MZ);
  const p=g.attributes.position,c=new Float32Array(p.count*3);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<p.count;k++){const v=p.getY(k)>-.5?.62:.16;c.fill(v,k*3,k*3+3);x0=Math.min(x0,p.getX(k));x1=Math.max(x1,p.getX(k));z0=Math.min(z0,p.getZ(k));z1=Math.max(z1,p.getZ(k));}g.setAttribute("color",new THREE.BufferAttribute(c,3));
  const top=std(0x23314F,{roughness:.6}),side=bas(0x23314F,{vertexColors:true}),m=new THREE.Mesh(g,[top,side]);m.add(new THREE.LineSegments(outline(sh,.004),lineM));m.scale.y=.05;parent.add(m);
  return {m:m,top:top,side:side,h:.05,th:.05,col:new THREE.Color(0x23314F),tc:new THREE.Color(0x23314F),pulse:0,c:V((x0+x1)/2,0,(z0+z1)/2),s:Math.max(x1-x0,z1-z0)};}
const step=(t,k,dt)=>{t.h+=(t.th-t.h)*k;t.m.scale.y=t.h;t.m.position.y=.1+t.h;t.col.lerp(t.tc,k);t.top.color.copy(t.col);t.side.color.copy(t.col);t.pulse=Math.max(0,t.pulse-dt*.7);t.top.emissive.copy(t.col).multiplyScalar(.42+t.pulse*1.4);};
const mix=(c,a)=>{const n=parseInt(String(c).slice(1),16),R=0x23,G=0x31,B=0x4F;return "rgb("+[[n>>16,R],[n>>8&255,G],[n&255,B]].map(([v,b])=>Math.round(b+(v-b)*a)).join(",")+")";};
const CITYL=[["Belgrád",20.4573,44.8125],["Újvidék",19.8335,45.2671],["Szabadka",19.665,46.1],["Niš",21.8958,43.3209],["Kragujevac",20.9114,44.0128],["Užice",19.8425,43.8586],["Leskovac",21.946,42.9981],["Zaječar",22.285,43.9036]].map(c=>({n:c[0],lo:c[1],la:c[2]}));
Promise.all([fetch("assets/rs/okruzi.json?v=3").then(x=>x.json()),fetch("assets/rs/opstine.json?v=1").then(x=>x.json())]).then(([a,b])=>{MD=a;OP=b;
  Object.keys(a.d).forEach(n=>TILE[n]=tile(a.d[n],MAPG));const pr=a.pr;
  CITYL.forEach(c=>{const p=px((c.lo-pr[0])*pr[2]*pr[3],(pr[1]-c.la)*pr[3]);c.p=V(p[0],0,p[1]);let bd=1e9;Object.keys(TILE).forEach(n=>{const d=TILE[n].c.distanceTo(c.p);if(d<bd){bd=d;c.o=n;}});c.el=lab("vr",c.n);});warm();}).catch(e=>console.warn("térkép",e));
/* községek: a kiemelt körzet helyére a saját községei emelkednek */
const MUNS={};let MUN=null;function munGroup(n){if(MUNS[n])return MUNS[n];const g=new THREE.Group();MAPG.add(g);const T={};Object.keys(OP.o).filter(k=>OP.o[k]===n&&OP.d[k]).forEach(k=>{T[k]=tile(OP.d[k],g);T[k].el=lab("mn",U.hu(k));T[k].el.style.opacity=0;});return MUNS[n]={g:g,T:T,n:n};}

/* ================= a jelöltek oszlopai ================= */
const PIL=[],PILG=new THREE.Group();sc.add(PILG);let PH=.085;const PB=3,PX=[-9.8,0,9.8],PZ=17,L50={};/* PB: egyforma talapzat, a százalék efölött indul */
{const g=new THREE.BoxGeometry(5.4,1,3.4);g.translate(0,.5,0);for(let i=0;i<3;i++){const c=ctex(4,256,(x,w,h)=>{const G=x.createLinearGradient(0,0,0,h);G.addColorStop(0,"#fff");G.addColorStop(1,"#6f6f6f");x.fillStyle=G;x.fillRect(0,0,w,h);});
    const m=new THREE.Mesh(g,std(0x23314F,{map:c,roughness:.4,metalness:.15}));m.position.set(PX[i],PB,PZ);m.scale.y=.01;const bs=new THREE.Mesh(new THREE.BoxGeometry(7.2,PB-.1,4.6),std(0x0B1A3C,{roughness:.35,metalness:.25,emissive:0x0A1734,emissiveIntensity:.8}));bs.position.set(PX[i],PB/2+.05,PZ);const st=new THREE.Mesh(new THREE.BoxGeometry(7.24,.16,4.64),bas(0x23314F));st.position.set(PX[i],PB-.02,PZ);PILG.add(bs,st);const im=new THREE.Mesh(new THREE.PlaneGeometry(6.6,4),new THREE.MeshBasicMaterial({transparent:true,opacity:0,toneMapped:false,alphaTest:.02}));im.position.set(PX[i],3,PZ-.4);im.renderOrder=2;PILG.add(m,im);
    const el=lab("pl","");el.innerHTML="<b></b><span></span><i></i>";PIL.push({m:m,im:im,el:el,st:st,h:.01,th:.01,x:PX[i],tx:PX[i],col:new THREE.Color(0x23314F),tc:new THREE.Color(0x23314F),n:""});}
  L50.m=new THREE.Mesh(new THREE.BoxGeometry(34,.05,.05),bas(0xF2B632));L50.m.position.set(0,PB+50*PH,PZ-1.3);L50.p=new THREE.Mesh(new THREE.PlaneGeometry(34,3.6),bas(0xF2B632,{transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));L50.p.rotation.x=-Math.PI/2;L50.p.position.set(0,PB+50*PH,PZ);PILG.add(L50.m,L50.p);L50.el=lab("l5","<b>50%</b> · győzelem");}
const TEX={};function ptex(f){if(!TEX[f]){TEX[f]=new THREE.TextureLoader().load("assets/rs/"+f);TEX[f].colorSpace=THREE.SRGBColorSpace;TEX[f].anisotropy=8;}return TEX[f];}
/* színpadi fények */
const lM=new THREE.PointLight(0xffffff,0,22,2);lM.position.set(MX,11,MZ+3);const lP=new THREE.PointLight(0xffffff,0,34,2);lP.position.set(0,9,PZ+13);sc.add(lM,lP);
function lab(c,h){const e=document.createElement("div");e.className="b3 "+c;e.innerHTML="<div>"+h+"</div>";if(c==="pl")e.innerHTML=h;LAB.appendChild(e);return e;}

/* ================= kamera ================= */
const C0={t:V(0,9,6),az:.5,el:.2,R:60,ox:0,oy:0,ex:1},C1={t:V(0,9,6),az:.2,el:.1,R:50,ox:0,oy:0,ex:1};let drift=.006,camK=.8,CT=0;
function shot(s,cut){Object.assign(C1,{az:s.az,el:s.el,R:s.R,ox:s.ox||0,oy:s.oy||0,ex:s.ex||1});C1.t=s.t.clone();drift=s.dr==null?.006:s.dr;camK=s.k||.9;if(cut){C0.t.copy(C1.t);["az","el","R","ox","oy"].forEach(k=>C0[k]=C1[k]);C0.R*=1.18;}}
function camStep(dt){CT+=dt;const k=1-Math.exp(-dt*camK);C1.az+=drift*dt;C1.R-=C1.R*.004*dt;C0.t.lerp(C1.t,k);["az","el","R","ox","oy"].forEach(n=>C0[n]+=(C1[n]-C0[n])*k);C0.ex+=(C1.ex-C0.ex)*(1-Math.exp(-dt*1.6));
  const c=Math.cos(C0.el),sw=C0.R*.0022;cam.position.set(C0.t.x+Math.sin(C0.az)*c*C0.R+Math.sin(CT*.6)*sw,C0.t.y+Math.sin(C0.el)*C0.R+Math.sin(CT*.9+1)*sw*.7,C0.t.z+Math.cos(C0.az)*c*C0.R);cam.lookAt(C0.t);cam.setViewOffset(1920,1080,C0.ox,C0.oy,1920,1080);cam.updateMatrixWorld();r.toneMappingExposure=1.08*C0.ex;}
const FAL=V(W0.x,W0.y,W0.z),SHOTS={wide:{t:V(0,8.5,8),az:.3,el:.13,R:52,dr:.01}};
/* a képernyők beállításai: a videófal enyhén oldalról, a kocsizás lassú */
const PANEL=[{az:-.125,el:.035,dr:.006},{az:.11,el:.05,dr:-.006},{az:-.05,el:.085,dr:.005},{az:.13,el:.02,dr:-.007},{az:.04,el:.06,dr:-.004}].map(p=>Object.assign({t:FAL,R:38.6,oy:20,ox:0,k:1.5},p));let PI=0;
/* a #scr a videófal síkjába vetül (matrix3d) */
const SCR=document.getElementById("scr"),_m=new THREE.Matrix4(),_a=new THREE.Vector4(),_b=new THREE.Vector4(),_c=new THREE.Vector4();let scrM="";
function falra(on){let m="";if(on){_m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_a.set(W0.u,0,0,0).applyMatrix4(_m);_b.set(0,-W0.u,0,0).applyMatrix4(_m);_c.set(wx(0),wy(0),W0.z,1).applyMatrix4(_m);const n=_c.w,f=v=>[(v.x+v.w)*960/n,(v.w-v.y)*540/n,0,v.w/n].map(x=>+x.toFixed(9)).join(",");m="matrix3d("+f(_a)+","+f(_b)+",0,0,1,0,"+f(_c)+")";}if(m!==scrM){if(!m!==!scrM)ST.classList.toggle("fal3",!!m);scrM=m;if(m)SCR.style.setProperty("--m3",m);}}
const _v=V(0,0,0);function place(el,p,on,dy){if(on){_v.copy(p).project(cam);el.style.transform="translate("+((_v.x+1)*960).toFixed(1)+"px,"+((1-_v.y)*540+(dy||0)).toFixed(1)+"px) translate(-50%,-100%)";on=_v.z<1;}const o=on?1:0;if(el._o!==o){el._o=o;el.style.opacity=o;}}

/* ================= a jelenetek követése ================= */
let KIND="",SID="",ZN="",WINNER=false;const VIS={map:0,pil:0,pan:0};
function data(){const o=U.RES||{},id=U.scene||"";const w=U.win;if(w&&!WINNER){WINNER=true;fwCol=[w,w,"#FFD27A"];fwOn=CT+15;fwNext=0;BOOST=1.6;shot(Object.assign({},SHOTS.wide,{az:.1,ox:-260}),true);}if(!w&&WINNER){WINNER=false;SID="";}
  const van=(o.jel||[]).some(j=>+j[1]>0),kind=id==="map"?"map":id==="res"||id==="pod"?"pil":"";
  if(!WINNER&&id!==SID){const far=(KIND!==kind)||kind==="";SID=id;KIND=kind;ZN="";
    if(kind==="map"){shot({t:V(MX,.6,MZ+.4),az:-.1,el:.66,R:38,ox:300,oy:34,dr:.004},far);Object.values(TILE).forEach(t=>t.h=.03);REV=CT+.4;}
    else if(kind==="pil"){shot({t:V(0,5.7,PZ),az:.09,el:.07,R:39.5,ox:0,oy:18,dr:-.004},far);PIL.forEach(p=>p.h=.01);}
    else if(id==="intro"){shot(Object.assign({},SHOTS.wide,{az:-.3,dr:.02}),true);BOOST=1;}
    else shot(PANEL[PI++%PANEL.length],true);}
  /* térkép */
  if(MD){const zn=kind==="map"?U.zn:null,mu=zn?U.mun:null,col={};(o.jel||[]).forEach(j=>col[j[0]]=j[2]);
    if(kind==="map"&&(zn||"")!==ZN){ZN=zn||"";if(zn&&TILE[zn]){const t=TILE[zn];MUN=OP?munGroup(zn):null;shot({t:V(t.c.x,.7,t.c.z),az:(Math.random()-.5)*.5,el:.88,R:6+t.s*2.2,ox:330,oy:-10,dr:.012,k:1.3});}else{MUN=null;shot({t:V(MX,.6,MZ+.4),az:-.1,el:.66,R:38,ox:300,oy:34,dr:.004,k:1.1});}}
    if(!zn)MUN=null;
    Object.keys(TILE).forEach(n=>{const t=TILE[n],w=o.okr&&o.okr[n],p=U.okrRes(n);if(!w){t.th=.05;t.tc.set(zn?0x141E38:0x23314F);t.w="";return;}const mg=p&&p[1]&&p[0][1]!=null?p[0][1]-p[1][1]:12,c=col[w]||"#55657F";if(t.w&&t.w!==w)t.pulse=1;t.w=w;
      t.th=(.3+Math.min(1,mg/45)*.95)*(zn?.35:1);t.tc.set(mix(c,zn?.42:.8+.2*Math.min(1,mg/25)));if(zn)t.tc.multiplyScalar(.5);});
    Object.values(MUNS).forEach(g=>{const on=g===MUN;g.on=on;if(on)Object.keys(g.T).forEach(k=>{const t=g.T[k],p=U.opst(k);t.th=(p?.32+Math.min(1,((p[0][1]||0)-(p[1]?p[1][1]:0))/45)*.4:.15)*(mu&&mu!==k?.6:1)*(mu===k?1.5:1);t.tc.set(p?mix(col[p[0][0]]||"#55657F",mu&&mu!==k?.68:1):0x2A3A5E);});else Object.values(g.T).forEach(t=>t.th=.02);});}
  /* oszlopok */
  if(kind==="pil"){const S=U.jeloltek();S.slice(0,3).forEach((c,i)=>{const p=PIL[i];if(p.n!==c.n){p.n=c.n;p.im.material.map=ptex(c.kep);p.im.material.needsUpdate=true;p.im.userData.ar=0;p.el.style.setProperty("--c",c.c);}
      p.tc.set(c.c);p.th=van?Math.max(.12,c.v*PH):1.6;p.el.querySelector("b").textContent=van?U.fmt(c.v,2)+"%":c.sor+".";p.el.querySelector("span").textContent=c.n;p.el.querySelector("i").textContent=van?(c.sz?U.fmt(c.sz)+" szavazat"+(c.k?" · "+c.k+" körzetben vezet":""):(c.k?c.k+" körzetben vezet":"")):"a szavazólapon";});const mx=Math.max(50,...S.map(c=>c.v));PH=Math.min(.08,4.9/mx);L50.m.position.y=L50.p.position.y=PB+50*PH;L50.on=van;}}
let REV=0;
/* községnevek: a kiemelt mindig látszik, utána a nagyobbak; ami egymásra lógna, kimarad */
function ritkit(){if(!MUN||!MUN.on)return;const mu=U.mun,L=[];Object.keys(MUN.T).map(k=>[k,MUN.T[k]]).sort((a,b)=>(b[0]===mu)-(a[0]===mu)||b[1].s-a[1].s).forEach(([k,t])=>{
    if(k!==mu&&t.s*1100/C0.R<=62){t.lb=0;return;}_v.set(t.c.x,.14+t.h,t.c.z).project(cam);if(!t.w2)t.w2=t.el.offsetWidth/2;const x=(_v.x+1)*960,y=(1-_v.y)*540,g=t.lb?2:12;
    if(L.some(q=>Math.abs(q[0]-x)<q[2]+t.w2+g&&Math.abs(q[1]-y)<30+g/2)){t.lb=0;return;}t.lb=1;L.push([x,y,t.w2]);});}
function anim(dt){const k=1-Math.exp(-dt*3),kM=KIND==="map"&&!WINNER?1:0,kP=KIND==="pil"&&!WINNER?1:0;VIS.map+=(kM-VIS.map)*(1-Math.exp(-dt*2.6));VIS.pil+=(kP-VIS.pil)*(1-Math.exp(-dt*2.6));
  VIS.pan+=((KIND===""&&SID!=="intro"&&!WINNER?1:0)-VIS.pan)*(1-Math.exp(-dt*5));SCRG.visible=VIS.pan>.02;SCRG.position.y=-(1-VIS.pan)*20;DISC.material.uniforms.o.value=VIS.map;MAPG.visible=VIS.map>.01;MAPG.position.y=-(1-VIS.map)*2.6;PILG.visible=VIS.pil>.01;PILG.position.y=-(1-VIS.pil)*13;lM.intensity=430*VIS.map;lP.intensity=420*VIS.pil;
  if(MAPG.visible)Object.keys(TILE).forEach(n=>{const t=TILE[n],rv=smooth(0,1,(CT-REV-(t.c.z-8)/19*1.1)/.5),th=t.th;t.th=Math.max(.03,th*rv);step(t,k,dt);t.th=th;t.m.visible=!(MUN&&MUN.n===n&&MUN.r>.5);});
  Object.values(MUNS).forEach(g=>{g.r=clamp((g.r||0)+(g.on?dt*1.6:-dt*2),0,1);g.g.visible=g.r>.01;if(g.g.visible)Object.values(g.T).forEach(t=>{step(t,k,dt);place(t.el,_t.set(t.c.x,.14+t.h+MAPG.position.y,t.c.z),g.on&&g.r>.6&&t.lb);});else Object.values(g.T).forEach(t=>place(t.el,t.c,false));});
  CITYL.forEach(c=>{if(c.el){const t=TILE[c.o];place(c.el,_t.set(c.p.x,.16+(t?t.h:0),c.p.z),KIND==="map"&&!ZN&&!WINNER&&VIS.map>.9&&t,4);}});
  PIL.forEach((p,i)=>{p.h+=(p.th-p.h)*(1-Math.exp(-dt*2));p.m.scale.y=p.h;p.col.lerp(p.tc,k);p.m.material.color.copy(p.col);p.m.material.emissive.copy(p.col).multiplyScalar(.3);const mp=p.im.material.map;if(mp&&mp.image&&mp.image.width&&!p.im.userData.ar){p.im.userData.ar=mp.image.width/mp.image.height;p.im.scale.x=p.im.userData.ar*4/6.6;}
    p.im.position.y=PB+p.h+1.98;p.st.material.color.copy(p.col);p.im.material.opacity+=((p.im.userData.ar&&VIS.pil>.6?1:0)-p.im.material.opacity)*k;place(p.el,_t.set(p.x,.1+PILG.position.y,PZ+2.35),VIS.pil>.85,0);});
  L50.m.visible=L50.p.visible=!!L50.on;place(L50.el,_t.set(15,PB+.06+50*PH,PZ-1.3),VIS.pil>.85&&L50.on,-6);}
const _t=V(0,0,0);
/* ================= bevágások: valódi belgrádi fotók ================= */
const WM="https://upload.wikimedia.org/wikipedia/commons/thumb/";
/* c: a kivágás eltolása, s: nagyítás eleje–vége, hz: a vízvonal (ez alatt hullámzik a tükörkép) */
const FK={
 skup:{u:"e/e4/Belgrade_-_House_of_the_National_Assembly_of_the_Republic_of_Serbia_(55664682536).jpg",ar:2,n:"A szerb parlament",k:"Jorge Franganillo · CC BY 4.0",c:[[-.02,.0],[.04,.035]],s:[1.03,1.17]},
 hram:{u:"9/98/%D0%A6%D1%80%D0%BA%D0%B2%D0%B0_%D1%81%D0%B2%D0%B5%D1%82%D0%BE%D0%B3_%D0%A1%D0%B0%D0%B2%D0%B5,_%D0%91%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D0%B4_(Church_of_Saint_Sava,_2023).jpg",ar:1.335,n:"A Szent Száva-templom",k:"Petar Milošević · CC BY-SA 4.0",c:[[0,.06],[0,.10]],s:[1.0,1.13]},
 gazela:{u:"f/f4/Ttvkbdfyvzip.jpg",ar:1.333,n:"A Gazela híd",k:"Imeao · CC0",c:[[-.03,.0],[.05,.03]],s:[1.12,1.2],hz:.42},
 skup2:{u:"0/06/National_Assembly_of_Serbia_building_by_night.jpg",ar:1.5,n:"A szerb parlament",k:"Skelanard · CC BY-SA 4.0",c:[[0,-.02],[0,.05]],s:[1.06,1.3]},
 kale:{u:"8/8c/Tvrdjava_nocu.jpg",ar:1.5,n:"Kalemegdan, a Győztes szobra",k:"Ivanbuki · CC BY-SA 4.0",c:[[.02,.02],[-.01,.07]],s:[1.06,1.2]},
 ada:{u:"7/73/Optkhginbsqr.jpg",ar:1.333,n:"Az Ada híd",k:"Imeao · CC0",c:[[.05,.02],[-.03,.10]],s:[1.12,1.16]},
 vodi:{u:"e/eb/Cqopexmafkon.jpg",ar:1.333,n:"A Belgrád-torony és a Száva",k:"Imeao · CC0",c:[[-.04,-.01],[.05,.02]],s:[1.12,1.2],hz:.30},
 foly:{u:"e/eb/20230422.Abschied_von_Belgrad.-015.jpg",ar:1.554,n:"A belgrádi vár",k:"Christian Gebhardt · CC BY-SA 4.0",c:[[-.04,.0],[.04,.02]],s:[1.12,1.3],hz:.52},
 tuz:{u:"1/14/Beograd_under_Fire.jpg",ar:1.333,n:"Belgrád ünnepel",k:"AlexShotss · CC BY 4.0",c:[[0,.09],[0,.115]],s:[1.02,1.1]}};
const FSOR=["skup","hram","gazela","kale","skup2","ada","foly","vodi"],FOT={on:"",p:0,d:7,i:0,last:performance.now(),n:0};
const fMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{m:{value:null},ar:{value:1.5},t:{value:0},s:{value:1.1},c:{value:new THREE.Vector2()},hz:{value:0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
  fragmentShader:`varying vec2 vUv;uniform sampler2D m;uniform float ar,t,s,hz;uniform vec2 c;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 q=(vUv-.5)/s;if(ar<1.7778)q.y*=ar/1.7778;else q.x*=1.7778/ar;vec2 u=.5+q+c;
   if(u.y<hz){float d=hz-u.y,a=smoothstep(0.,.05,d)*(.35+d*2.2);u.x+=(sin(u.y*300./(1.+d*7.)+t*2.1)+.6*sin(u.y*170.-t*1.4+u.x*9.))*.0013*a;u.y+=sin(u.x*38.+t*1.2+d*50.)*.0011*a;}
   u=clamp(u,.001,.999);vec3 o=texture2D(m,u).rgb;vec3 w=vec3(.3,.6,.1);float l=dot(o,w),n=(dot(texture2D(m,u+vec2(.008,0.)).rgb,w)+dot(texture2D(m,u-vec2(.008,0.)).rgb,w)+dot(texture2D(m,u+vec2(0.,.011)).rgb,w)+dot(texture2D(m,u-vec2(0.,.011)).rgb,w))*.25;
   o*=1.+.55*(vn(u*vec2(75.,50.)+vec2(t*.9,t*1.3))-.5)*smoothstep(.10,.4,l-n);/* csak a pontszerű fények pislákolnak */
   o=mix(o,o*vec3(.90,.98,1.12),.6);vec2 v=vUv-.5;o*=1.-dot(v,v)*.75;o*=mix(.62,1.,smoothstep(0.,.32,vUv.y));gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
const fSc=new THREE.Scene(),fCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fMat);m.frustumCulled=false;fSc.add(m);}
const fL=new THREE.TextureLoader();fL.setCrossOrigin("anonymous");
function tolt(k,cb){const f=FK[k];if(f.tx||f.hiba){cb&&cb();return;}if(f.v)return;f.v=1;const nev=f.u.slice(5);fL.load(WM+f.u+"/1920px-"+nev,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;r.initTexture(t);f.tx=t;f.ar=t.image.width/t.image.height;cb&&cb();},undefined,()=>{f.hiba=1;console.warn("bevágás: nem jött le a kép:",k);cb&&cb();});}
/* egymás után, ráérősen töltődnek */
setTimeout(function kov(){const k=["hram","tuz"].concat(FSOR).find(x=>!FK[x].tx&&!FK[x].hiba);if(k)tolt(k,()=>setTimeout(kov,900));},600);
const css=document.createElement("style");css.textContent=`#bev{position:absolute;left:80px;bottom:276px;z-index:6;display:none;font-family:var(--f-c);text-transform:uppercase;color:#fff}
#bev.on{display:block}#bev .a{display:inline-flex;align-items:center;gap:14px;height:46px;padding:0 20px;background:#C8202F;font:800 28px/1 var(--f-c);letter-spacing:.6px;animation:bevA .55s .35s cubic-bezier(.2,.8,.2,1) both}
#bev .b{margin-top:0;padding:16px 30px 18px 22px;background:rgba(4,13,36,.86);border-left:8px solid #C8202F;font:800 74px/1 var(--f-c);letter-spacing:-.3px;animation:bevA .6s .45s cubic-bezier(.2,.8,.2,1) both}
@keyframes bevA{from{clip-path:inset(0 100% 0 0);transform:translateX(-30px)}to{clip-path:inset(0 0 0 0);transform:none}}
#bevk{position:absolute;right:80px;bottom:270px;z-index:6;display:none;padding:6px 12px;background:rgba(2,8,24,.62);color:#DCE6F8;font:500 20px/1.2 var(--f-b)}#bevk.on{display:block}#stage:has(#win.on) #bevk{bottom:auto;top:26px;z-index:90}
#stage.bev #scr{opacity:0!important}#stage.bev #scr,#stage.bev #tdk,#stage.bev #phs{visibility:hidden!important}#stage.fot #b3l{visibility:hidden}
#stg3{position:absolute;inset:-6% -30%;z-index:60;pointer-events:none;display:none;overflow:hidden}#stg3.go{display:block}#stg3 i{position:absolute;top:0;bottom:0;left:0;width:100%;transform:translateX(-125%) skewX(-18deg);animation:stg3 1.02s cubic-bezier(.62,.04,.36,.98) both}
#stg3 i:nth-child(1){background:linear-gradient(90deg,#8E1220,#D4283A)}#stg3 i:nth-child(2){background:linear-gradient(90deg,#0A2A6E,#1E55C8);animation-delay:.07s}#stg3 i:nth-child(3){background:linear-gradient(90deg,#C9D6EE,#fff);animation-delay:.14s;width:70%}
@keyframes stg3{0%{transform:translateX(-125%) skewX(-18deg)}46%,54%{transform:translateX(0) skewX(-18deg)}100%{transform:translateX(160%) skewX(-18deg)}}`;document.head.appendChild(css);
const BV=document.createElement("div");BV.id="bev";const BK=document.createElement("div");BK.id="bevk";const SG=document.createElement("div");SG.id="stg3";SG.innerHTML="<i></i><i></i><i></i>";ST.append(BV,BK,SG);
function foto(k,d,felirat){const f=k&&FK[k];FOT.on=f&&f.tx?k:"";ST.classList.toggle("fot",!!FOT.on);BK.classList.toggle("on",!!FOT.on);BV.classList.toggle("on",!!(FOT.on&&felirat));if(FOT.on){FOT.p=0;FOT.d=d||9;fMat.uniforms.m.value=f.tx;fMat.uniforms.ar.value=f.ar;fMat.uniforms.hz.value=f.hz||0;BK.textContent="Fotó: "+f.k+" · Wikimedia Commons";if(felirat)BV.innerHTML='<div class="a">Belgrád</div><div class="b"></div>',BV.querySelector(".b").textContent=f.n;}
  comp.passes[0].scene=FOT.on?fSc:sc;comp.passes[0].camera=FOT.on?fCam:cam;r.toneMapping=FOT.on?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;comp.passes[1].strength=FOT.on?.22:.4;}
function fotoStep(dt){if(!FOT.on)return;const f=FK[FOT.on];FOT.p=Math.min(1.6,FOT.p+dt/FOT.d);const e=Math.min(1,FOT.p),k=e*e*(3-2*e)*.55+e*.45;fMat.uniforms.t.value=CT;fMat.uniforms.s.value=f.s[0]+(f.s[1]-f.s[0])*k;fMat.uniforms.c.value.set(f.c[0][0]+(f.c[1][0]-f.c[0][0])*k,f.c[0][1]+(f.c[1][1]-f.c[0][1])*k);r.toneMappingExposure=1;}
let HATT="",BEVT=0;
function csik(){SG.classList.remove("go");void SG.offsetWidth;SG.classList.add("go");setTimeout(()=>SG.classList.remove("go"),1300);}
/* bevágás: színes csík, fotó, csík vissza */
function bevag(ms,k){if(BEVT||HATT)return false;const L=FSOR.filter(x=>FK[x].tx);if(!k||!FK[k]||!FK[k].tx){if(!L.length)return false;k=L[FOT.i++%L.length];}ms=ms||6500;FOT.last=performance.now();csik();
  BEVT=setTimeout(()=>{if(HATT){BEVT=0;return;}ST.classList.add("bev");foto(k,ms/1000+1,true);BEVT=setTimeout(()=>{csik();BEVT=setTimeout(()=>{BEVT=0;ST.classList.remove("bev");if(!HATT)foto("");},500);},ms-500);},500);return true;}
window._bev=k=>bevag(0,k);
/* körforgás közben kb. 75 másodpercenként, a képernyő utolsó másodperceiben, így a bevágás végén már a következő jön */
function bevAuto(){const h=WINNER?"tuz":SID==="intro"?"hram":U.ovl?U.ovl():"";if(h!==HATT&&(!h||FK[h].tx)){HATT=h;if(h){clearTimeout(BEVT);BEVT=0;ST.classList.remove("bev");foto(h,h==="tuz"?22:16);}else foto("");}
  if(HATT||BEVT||!U.szabad||!U.szabad())return;const D=U.dur,m=D-Date.now()%D;if(performance.now()-FOT.last>(+Q.get("bevs")||70)*1000&&m<6200&&m>5200)bevag(m+350);}
/* előmelegítés, hogy adás közben ne akadjon */
function warm(){MAPG.visible=PILG.visible=true;firework("#fff",V(0,12,-30));SCRG.visible=true;for(let i=0;i<2;i++)comp.render();fwStep(9);}
let last=performance.now(),dT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;if(now-dT>250){dT=now;try{data();ritkit();bevAuto();}catch(e){if(!frame.e){frame.e=1;console.warn("3D adat:",e);}}}
  if(ST.classList.contains("b3off"))return;camStep(dt);studioStep(dt);anim(dt);falra(KIND===""&&SID!=="intro"&&!WINNER&&!FOT.on);beams(CT,dt);fwAuto(CT);fwStep(dt);fotoStep(dt);comp.render();}
shot(SHOTS.wide,true);requestAnimationFrame(frame);document.documentElement.classList.add("b3ok");
window._b3={all:()=>({R:+C0.R.toFixed(1),R1:+C1.R.toFixed(1),zn:ZN,kind:KIND,sid:SID}),shot:(n,c)=>shot(SHOTS[n]||n,c),SHOTS:SHOTS,foto:foto,FK:FK,FOT:FOT,kesz:()=>!!MD,ugras:s=>{for(let i=0;i<s*10;i++){camStep(.1);anim(.1);}}};
