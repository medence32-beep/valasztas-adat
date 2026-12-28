/* Választási est – 3D-stúdió az új arculathoz (szerb-adas.html?est=1). A falon 8250 fénypont: annyi, ahány szavazóhelyiség 2022-ben volt (8255);
   annyi világít belőlük, amennyi a feldolgozottság. Középen a sárga vonal az 50%. Az adatokat a window._UJ és a window._EST adja. */
import * as THREE from "../../hu3d/lib/three.module.js";
import {SVGLoader} from "../../hu3d/lib/SVGLoader.js";
import {EffectComposer} from "../../hu3d/lib/EffectComposer.js";
import {RenderPass} from "../../hu3d/lib/RenderPass.js";
import {UnrealBloomPass} from "../../hu3d/lib/UnrealBloomPass.js";
import {OutputPass} from "../../hu3d/lib/OutputPass.js";
import {Reflector} from "../../hu3d/lib/Reflector.js";
import {modell,FEL,SOR} from "../belgrad-modell.js?v=6";
const U=window._UJ,ST=document.getElementById("stage"),Q=new URLSearchParams(location.search);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const cv=document.createElement("canvas");cv.id="b3d";cv.width=1920;cv.height=1080;ST.prepend(cv);
const LAB=document.createElement("div");LAB.id="b3l";cv.after(LAB);
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});
r.setPixelRatio(1);r.setSize(1920,1080,false);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,16/9,.1,900);cam.layers.enable(1);
sc.background=new THREE.Color(0x060A16);sc.fog=new THREE.Fog(0x060A16,60,150);
const hemi=new THREE.HemisphereLight(0x4060A0,0x101018,.5);sc.add(hemi);const sun=new THREE.DirectionalLight(0xBFD0FF,.35);sun.position.set(10,14,18);sc.add(sun);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1920,1080,{type:THREE.HalfFloatType,samples:Q.get("terhel")==="0"?4:2}));comp.setSize(1920,1080);comp.addPass(new RenderPass(sc,cam));
comp.addPass(new UnrealBloomPass(new THREE.Vector2(960,540),.34,.6,.88));comp.addPass(new OutputPass());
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
  void main(){float d=distance(cameraPosition,vW);vec2 u=vU.xy/vU.w;vec3 c=vec3(0.);float s=0.;for(int i=-5;i<=5;i++){float f=float(i),q=exp(-f*f*.08);c+=min(texture2D(tDiffuse,u+vec2(f*.0007,f*.0050)).rgb,vec3(1.1))*q;s+=q;}c/=s;
   vec3 V=normalize(cameraPosition-vW);float fr=mix(.10,.85,pow(1.-clamp(V.y,0.,1.),2.4));vec3 b=vec3(.0055,.0085,.019);
   vec2 g=abs(fract(vW.xz/6.)-.5);b*=1.-.35*max(smoothstep(.492,.5,g.x),smoothstep(.492,.5,g.y));
   vec3 o=b+c*fr*.72;float se=ln(vW.x,.07)+exp(-abs(vW.x)*1.1)*.085;o+=vec3(1.,.64,.05)*se*k*smoothstep(-44.,-30.,-abs(vW.z))*1.0;
   o=mix(o,vec3(.0018,.003,.008),smoothstep(55.,130.,d));gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`};
const floor=new Reflector(new THREE.PlaneGeometry(260,260),{textureWidth:1280,textureHeight:720,clipBias:.003,shader:FLOOR});floor.rotation.x=-Math.PI/2;sc.add(floor);
/* a fal: 165 × 50 fénypont egy enyhén ívelt felületen; a sorrendjük véletlen, de állandó, így egy pont ha kigyulladt, úgy is marad */
const FAL=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:0},p:{value:.1},w:{value:new THREE.Color(0,0,0)},wk:{value:0},h:{value:0}},vertexShader:"varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader:`varying vec2 vUv;varying vec3 vW;uniform float t,p,wk,h;uniform vec3 w;float hs(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 g=vUv*vec2(165.,50.),i=floor(g),f=fract(g)-.5;float r=hs(i+3.),a=fwidth(g.x)*1.2,R=.27;float m=smoothstep(R+a,R-a,length(f));m=mix(m,.23,smoothstep(.35,1.1,a));
   float on=smoothstep(r-.002,r+.012,p),v=.5+.5*sin(i.x*.11+sin(i.y*.17+t*.21)*1.6-t*.33)*sin(i.y*.16-t*.19+i.x*.03),n=.75+.25*sin(t*(.6+r*1.7)+r*40.);
   vec3 ki=vec3(.016,.024,.052)*(.6+.9*v),be=mix(vec3(.30,.40,.74),vec3(.72,.80,1.),v)*(.16+.50*v*v)*n;be=mix(be,w*(.35+1.1*v),wk);vec3 o=vec3(.0035,.0058,.014)+mix(ki,be,on)*m;
   float s=exp(-abs(vUv.x-.5)*52.);o+=vec3(1.,.62,.04)*s*.05*h;o*=smoothstep(0.,.06,vUv.y)*mix(1.,.55,vUv.y);gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
{const R=150,W=118,H=36,g=new THREE.PlaneGeometry(W,H,96,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),a=x/R;q.setXYZ(i,Math.sin(a)*R,q.getY(i),R-Math.cos(a)*R);}const m=new THREE.Mesh(g,FAL);m.position.set(0,H/2-.4,-32);sc.add(m);}
/* a sárga vonal: a fal közepén, a padlón folytatódik */
const VONM=new THREE.MeshBasicMaterial({color:new THREE.Color(2.1,1.45,.22),fog:false}),VONAL=new THREE.Mesh(new THREE.BoxGeometry(.34,40,.3),VONM);VONAL.position.set(0,19.6,-31.4);sc.add(VONAL);
/* sötét pilonok kétoldalt, hogy a térnek mélysége legyen */
{const pm=std(0x0B1122,{roughness:.55,metalness:.35}),em=new THREE.MeshBasicMaterial({color:new THREE.Color(.42,.52,.85)});[-1,1].forEach(s=>[[27,-14,5,30],[37,2,6,34],[49,20,7,38]].forEach(([x,z,w,h])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,1.6),pm);b.position.set(s*x,h/2,z);const e=new THREE.Mesh(new THREE.BoxGeometry(.09,h,.09),em);e.position.set(s*(x-w/2),h/2,z+.82);sc.add(b,e);}));}
/* a térkép alatti világító korong */
const DISC=new THREE.Mesh(new THREE.CircleGeometry(13.5,96),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0},t:{value:0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 vUv;uniform float o,t;void main(){vec2 p=vUv*2.-1.;float r=length(p);vec2 g=abs(fract(p*14.)-.5);float l=max(smoothstep(.47,.5,g.x),smoothstep(.47,.5,g.y))*.045;float s=exp(-pow((fract(t*.12)-r)*9.,2.))*.12;gl_FragColor=vec4(vec3(.35,.42,.62)*(l+s*.8+.03)*(1.-smoothstep(.55,1.,r)),1.)*o;}",blending:THREE.AdditiveBlending}));DISC.rotation.x=-Math.PI/2;DISC.position.set(0,.05,17.5);sc.add(DISC);
let PCEL=.1,VK=1;const VONALAS=new Set(["bec","res","duel","szo","ut","elem","vaj","var"]);const _wc=new THREE.Color();function studioStep(dt){floor.material.uniforms.t.value=FAL.uniforms.t.value=DISC.material.uniforms.t.value=CT;const o=U.RES||{},van=(o.jel||[]).some(j=>+j[1]>0);PCEL=van?Math.max(.01,Math.min(1,(+o.rp||0)/100)):.10;
  FAL.uniforms.p.value+=(PCEL-FAL.uniforms.p.value)*(1-Math.exp(-dt*.9));const w=WINNER&&U.win;if(w){_wc.set(w);FAL.uniforms.w.value.copy(_wc).multiplyScalar(1.5);}FAL.uniforms.wk.value+=((w?1:0)-FAL.uniforms.wk.value)*(1-Math.exp(-dt*2));VK+=((KIND?0:VONALAS.has(SID)?.55:SID==="intro"?1:0)-VK)*(1-Math.exp(-dt*3));VONM.color.setRGB(2.1,1.45,.22).multiplyScalar(VK*(.88+.12*Math.sin(CT*1.1)));floor.material.uniforms.k.value=VK;FAL.uniforms.h.value=VK;}
/* reflektorok fentről */
const bG=new THREE.CylinderGeometry(1.5,.1,42,32,1,true);bG.translate(0,21,0);
const beamMat=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},o:{value:.2}},vertexShader:"varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
  fragmentShader:"uniform vec3 c;uniform float o;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vec3 n=normalize(vN+vec3(1e-5));float f=pow(clamp(abs(dot(n,normalize(vV))),0.,1.),2.5);float a=clamp(pow(clamp(1.-vUv.y,0.,1.),1.8)*f*o,0.,2.);gl_FragColor=vec4(c*a,min(a,1.));}",transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const BEAMS=[[-24,-8,0xBFD0FF],[-15,-14,0xBFD0FF],[-6,-18,0xFFFFFF],[6,-18,0xFFFFFF],[15,-14,0xBFD0FF],[24,-8,0xBFD0FF]].map(([x,z,c],i)=>{const m=new THREE.Mesh(bG,beamMat(c));m.position.set(x,30,z);m.scale.y=.8;m.layers.set(1);sc.add(m);return {m:m,ph:i*1.1,x:x};});
let BOOST=0;function beams(t,dt){BOOST=Math.max(0,BOOST-dt*.2);BEAMS.forEach(b=>{b.m.rotation.x=Math.PI+.28+Math.sin(t*.31+b.ph)*.16;b.m.rotation.z=-b.x*.012+Math.sin(t*.24+b.ph*1.7)*.22;b.m.material.uniforms.o.value=.055+BOOST*.25;});}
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
  const top=std(0x26314F,{roughness:.6}),side=bas(0x26314F,{vertexColors:true}),m=new THREE.Mesh(g,[top,side]);m.add(new THREE.LineSegments(outline(sh,.004),lineM));m.scale.y=.05;parent.add(m);
  return {m:m,top:top,side:side,h:.05,th:.05,col:new THREE.Color(0x26314F),tc:new THREE.Color(0x26314F),pulse:0,c:V((x0+x1)/2,0,(z0+z1)/2),s:Math.max(x1-x0,z1-z0)};}
const step=(t,k,dt)=>{if(t.onv!==0&&!t.nv)t.col.copy(t.tc).multiplyScalar(.1);t.onv=t.nv?1:0;/* az üres kékből nem úszik át: a jelölt színe sötétről erősödik, így közben sem látszik másik jelölt színének */t.h+=(t.th-t.h)*k;t.m.scale.y=t.h;t.m.position.y=.1+t.h;t.col.lerp(t.tc,k);t.top.color.copy(t.col);t.side.color.copy(t.col);t.pulse=Math.max(0,t.pulse-dt*.7);t.top.emissive.copy(t.col).multiplyScalar(.42+t.pulse*1.4);};
const mix=(c,a)=>{const n=parseInt(String(c).slice(1),16);return "rgb("+[n>>16,n>>8&255,n&255].map((v,i)=>Math.round([232,236,246][i]+(v-[232,236,246][i])*a)).join(",")+")";};/* szoros előny: világosabb árnyalat */
const CITYL=[["Belgrád",20.4573,44.8125],["Újvidék",19.8335,45.2671],["Szabadka",19.665,46.1],["Niš",21.8958,43.3209],["Kragujevac",20.9114,44.0128],["Užice",19.8425,43.8586],["Leskovac",21.946,42.9981],["Zaječar",22.285,43.9036]].map(c=>({n:c[0],lo:c[1],la:c[2]}));
Promise.all([fetch("assets/rs/okruzi.json?v=3").then(x=>x.json()),fetch("assets/rs/opstine.json?v=1").then(x=>x.json())]).then(([a,b])=>{MD=a;OP=b;
  Object.keys(a.d).forEach(n=>TILE[n]=tile(a.d[n],MAPG));const pr=a.pr;
  CITYL.forEach(c=>{const p=px((c.lo-pr[0])*pr[2]*pr[3],(pr[1]-c.la)*pr[3]);c.p=V(p[0],0,p[1]);let bd=1e9;Object.keys(TILE).forEach(n=>{const d=TILE[n].c.distanceTo(c.p);if(d<bd){bd=d;c.o=n;}});c.el=lab("vr",c.n);});warm();}).catch(e=>console.warn("térkép",e));
/* községek: a kiemelt körzet helyére a saját községei emelkednek */
const MUNS={};let MUN=null;function munGroup(n){if(MUNS[n])return MUNS[n];const g=new THREE.Group();MAPG.add(g);const T={};Object.keys(OP.o).filter(k=>OP.o[k]===n&&OP.d[k]).forEach(k=>{T[k]=tile(OP.d[k],g);T[k].el=lab("mn",k==="Novi Beograd"?"Új-Belgrád":U.hu(k));T[k].el.style.opacity=0;});return MUNS[n]={g:g,T:T,n:n};}

/* ================= a jelöltek oszlopai ================= */
const PIL=[],PILG=new THREE.Group();sc.add(PILG);const PH=14.4/100,PX=[-13.1,0,13.1],PZ=17,PD=2.6,PF=PZ+PD/2,L50={};
/* három egyforma tábla = 100%; a jelölt színe az eredményéig tölti fel, az arcok egyforma méretűek */
{const g=new THREE.BoxGeometry(12.24,1,PD+.06);g.translate(0,.5,0);const slab=std(0x131B33,{roughness:.42,metalness:.25,emissive:0x0E1529,emissiveIntensity:1}),perem=new THREE.MeshBasicMaterial({color:new THREE.Color(.30,.38,.62)});
  for(let i=0;i<3;i++){const c=ctex(4,256,(x,w,h)=>{const G=x.createLinearGradient(0,0,0,h);G.addColorStop(0,"#fff");G.addColorStop(1,"#a8a8a8");x.fillStyle=G;x.fillRect(0,0,w,h);});
    const b=new THREE.Mesh(new THREE.BoxGeometry(12.2,14.4,PD),slab);b.position.set(PX[i],7.2,PZ);const pe=new THREE.Mesh(new THREE.BoxGeometry(12.2,.05,PD+.02),perem);pe.position.set(PX[i],14.42,PZ);
    const m=new THREE.Mesh(g,std(0x26314F,{map:c,roughness:.45,metalness:.05}));m.position.set(PX[i],0,PZ);m.scale.y=.01;const st=new THREE.Mesh(new THREE.BoxGeometry(12.24,.10,PD+.10),bas(0xffffff));st.position.set(PX[i],0,PZ);
    const im=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:0,toneMapped:false,alphaTest:.02,depthWrite:false}));im.position.set(PX[i],3,PF+.42);im.renderOrder=3;PILG.add(b,pe,m,st,im);
    const el=lab("pl","");el.innerHTML="<b></b><span></span><em></em>";PIL.push({m:m,im:im,el:el,st:st,h:.01,th:.01,x:PX[i],col:new THREE.Color(0x26314F),tc:new THREE.Color(0x26314F),n:""});}
  L50.m=new THREE.Mesh(new THREE.BoxGeometry(40,.13,.13),new THREE.MeshBasicMaterial({color:new THREE.Color(1.75,1.2,.2)}));L50.m.position.set(0,50*PH,PF+.16);PILG.add(L50.m);L50.el=lab("l5","50%");}
const TEX={};function ptex(f){if(!TEX[f]){TEX[f]=new THREE.TextureLoader().load("assets/rs/"+f);TEX[f].colorSpace=THREE.SRGBColorSpace;TEX[f].anisotropy=8;}return TEX[f];}
/* színpadi fények */
const lM=new THREE.PointLight(0xffffff,0,22,2);lM.position.set(MX,11,MZ+3);const lP=new THREE.PointLight(0xffffff,0,34,2);lP.position.set(0,9,PZ+13);sc.add(lM,lP);
function lab(c,h){const e=document.createElement("div");e.className="b3 "+c;e.innerHTML="<div>"+h+"</div>";if(c==="pl")e.innerHTML=h;LAB.appendChild(e);return e;}

/* ================= kamera ================= */
const C0={t:V(0,9,6),az:.5,el:.2,R:60,ox:0,oy:0,ex:1},C1={t:V(0,9,6),az:.2,el:.1,R:50,ox:0,oy:0,ex:1};let drift=.006,camK=.8,CT=0;
function shot(s,cut){Object.assign(C1,{az:s.az,el:s.el,R:s.R,ox:s.ox||0,oy:s.oy||0,ex:s.ex||1});C1.t=s.t.clone();drift=s.dr==null?.006:s.dr;camK=s.k||.9;if(cut){C0.t.copy(C1.t);["az","el","R","ox","oy"].forEach(k=>C0[k]=C1[k]);C0.R*=1.18;}}
function camStep(dt){CT+=dt;const k=1-Math.exp(-dt*camK);C1.az+=drift*dt;C1.R-=C1.R*.003*dt;C0.t.lerp(C1.t,k);["az","el","R","ox","oy"].forEach(n=>C0[n]+=(C1[n]-C0[n])*k);C0.ex+=(C1.ex-C0.ex)*(1-Math.exp(-dt*1.6));
  const c=Math.cos(C0.el),sw=C0.R*.0022;cam.position.set(C0.t.x+Math.sin(C0.az)*c*C0.R+(KIND?Math.sin(CT*.6)*sw:0),C0.t.y+Math.sin(C0.el)*C0.R+Math.sin(CT*.9+1)*sw*.7,C0.t.z+Math.cos(C0.az)*c*C0.R);cam.lookAt(C0.t);cam.setViewOffset(1920,1080,C0.ox,C0.oy,1920,1080);cam.updateMatrixWorld();r.toneMappingExposure=C0.ex;}
const SHOTS={wide:{t:V(0,9,-4),az:.22,el:.10,R:52,dr:.008}};
/* a 2D-s képernyők mögött a stúdió más-más állásból látszik, lassú kocsizással */
const PANEL=[{el:.10,R:46,t:V(0,9,-12)},{el:.05,R:38,t:V(0,12,-14)},{el:.24,R:52,t:V(0,6,-10)},{el:.03,R:52,t:V(0,8,-12)},{el:.16,R:42,t:V(0,10,-14)}].map(p=>Object.assign({az:0,dr:0,k:1.1},p));let PI=0;
const _v=V(0,0,0);function place(el,p,on,dy){if(on){_v.copy(p).project(cam);el.style.transform="translate("+((_v.x+1)*960).toFixed(1)+"px,"+((1-_v.y)*540+(dy||0)).toFixed(1)+"px) translate(-50%,-100%)";on=_v.z<1;}const o=on?1:0;if(el._o!==o){el._o=o;el.style.opacity=o;}}

/* ================= a jelenetek követése ================= */
let KIND0="x",KIND="",SID="",ZN="",WINNER=false;const VIS={map:0,pil:0,pan:0};
let VAGID="",VAGT=0;const SOT=document.createElement("div");SOT.id="e-sot";
function data(){const o=U.RES||{},id=U.scene||"";const w=U.win;if(w&&!WINNER){WINNER=true;fwCol=[w,w,"#FFD27A"];fwOn=CT+15;fwNext=0;BOOST=1.6;shot(Object.assign({},SHOTS.wide,{az:.1,ox:-260}),true);}if(!w&&WINNER){WINNER=false;SID="";}
  const van=(o.jel||[]).some(j=>+j[1]>0),kind=id==="map"?"map":id==="pod"?"pil":"";
  /* 3D-s képre és 3D-s képről: a háttér egy pillanatra elsötétül, és közben vált a kamera, így nem repül át a régi tárgyakon */
  const har=!WINNER&&id!==SID&&(kind||KIND)&&kind!==KIND;if(har&&VAGID!==id){VAGID=id;VAGT=performance.now();if(EE){if(!SOT.parentNode)EE.insertBefore(SOT,EE.querySelector("#e-sc"));SOT.className="";void SOT.offsetWidth;SOT.className="go";}}
  if(!WINNER&&id!==SID&&!(har&&performance.now()-VAGT<190)){VAGID="";if(har){VIS.map=kind==="map"?1:0;VIS.pil=kind==="pil"?1:0;}const far=(KIND!==kind)||kind==="";SID=id;KIND=kind;ZN="";
    if(kind==="map"){shot({t:V(MX,.6,MZ+.4),az:-.08,el:.74,R:37,ox:330,oy:-20,dr:.004},far);Object.values(TILE).forEach(t=>{t.h=.03;t.onv=1;});REV=CT+.4;}
    else if(kind==="pil"){shot({t:V(0,7.2,PF),az:.055,el:.02,R:44.6,ox:0,oy:-32,dr:-.006,k:1.3},far);PIL.forEach(p=>p.h=.01);}
    else if(id==="intro"){shot(Object.assign({},SHOTS.wide,{az:-.3,dr:.02}),true);BOOST=1;}
    else shot(PANEL[PI++%PANEL.length],KIND0!=="");KIND0=kind;}
  /* térkép */
  if(MD){const T3=window._EST&&window._EST.T3,zn=kind==="map"&&T3?T3.zn:null,mu=zn?T3.mun:null,col={};(o.jel||[]).forEach(j=>col[j[0]]=j[2]);
    if(kind==="map"&&(zn||"")!==ZN){ZN=zn||"";if(zn&&TILE[zn]){const t=TILE[zn];MUN=OP?munGroup(zn):null;shot({t:V(t.c.x,.7,t.c.z),az:(Math.random()-.5)*.5,el:.88,R:6.5+t.s*2.15,ox:330,oy:-30,dr:.012,k:1.3});}else{MUN=null;shot({t:V(MX,.6,MZ+.4),az:-.08,el:.74,R:37,ox:330,oy:-20,dr:.004,k:1.1});}}
    if(!zn)MUN=null;
    Object.keys(TILE).forEach(n=>{const t=TILE[n],w=o.okr&&o.okr[n],p=U.okrRes(n);if(!w){t.th=.05;t.tc.set(zn?0x1A2340:0x26314F);t.nv=1;t.w="";return;}t.nv=0;const mg=p&&p[1]&&p[0][1]!=null?p[0][1]-p[1][1]:12,c=col[w]||"#55657F";if(t.w&&t.w!==w)t.pulse=1;t.w=w;
      t.th=(.3+Math.min(1,mg/45)*.95)*(zn?.35:1);if(zn&&zn!==n)t.tc.set(c).multiplyScalar(.09);/* a saját színe sötéten: nem csúszik át más jelölt színébe */else t.tc.set(mix(c,.52+.48*Math.min(1,mg/30)));});
    Object.values(MUNS).forEach(g=>{const on=g===MUN;g.on=on;if(on)Object.keys(g.T).forEach(k=>{const t=g.T[k],p=U.opst(k);t.th=(p?.32+Math.min(1,((p[0][1]||0)-(p[1]?p[1][1]:0))/45)*.4:.15)*(mu&&mu!==k?.6:1)*(mu===k?1.5:1);t.nv=p?0:1;t.tc.set(p?mix(col[p[0][0]]||"#55657F",mu&&mu!==k?.8:1):0x2A3A5E);});else Object.values(g.T).forEach(t=>{t.th=.02;});});}
  /* oszlopok */
  if(kind==="pil"){const S=U.jeloltek();S.slice(0,3).forEach((c,i)=>{const p=PIL[i];if(p.n!==c.n){p.n=c.n;p.im.material.map=ptex(c.kep);p.im.material.needsUpdate=true;p.im.userData.ar=0;p.kep=c.kep;p.el.style.setProperty("--c",c.c);}
      p.tc.set(c.c);p.th=van?Math.max(.05,c.v*PH):.02;p.el.querySelector("b").innerHTML=van?U.fmt(c.v,2)+"<i>%</i>":c.sor+"<i>"+({1:"-es",2:"-es",3:"-as"}[c.sor]||".")+"</i>";p.el.querySelector("span").textContent=c.n;p.el.querySelector("em").textContent=van?(c.sz?U.fmt(c.sz)+" szavazat":(c.k?c.k+" körzetben vezet":"")):"sorszám a szavazólapon";});L50.on=van;}}
let REV=0;
/* községnevek: a kiemelt mindig látszik, utána a nagyobbak; ami egymásra lógna, kimarad */
function ritkit(){if(!MUN||!MUN.on)return;const mu=(window._EST&&window._EST.T3.mun),L=[];Object.keys(MUN.T).forEach(k=>MUN.T[k].el.classList.toggle("ak",k===mu));Object.keys(MUN.T).map(k=>[k,MUN.T[k]]).sort((a,b)=>(b[0]===mu)-(a[0]===mu)||b[1].s-a[1].s).forEach(([k,t])=>{
    if(k!==mu&&t.s*1100/C0.R<=62){t.lb=0;return;}_v.set(t.c.x,.14+t.h,t.c.z).project(cam);if(!t.w2)t.w2=t.el.offsetWidth/2;const x=(_v.x+1)*960,y=(1-_v.y)*540,g=(t.lb?2:12)+(k===mu?t.w2*.25:0);
    if(L.some(q=>Math.abs(q[0]-x)<q[2]*(q[3]?1.3:1)+t.w2+g&&Math.abs(q[1]-y)<(q[3]?52:30)+g/2)){t.lb=0;return;}t.lb=1;L.push([x,y,t.w2,k===mu]);});}
function anim(dt){const k=1-Math.exp(-dt*3),kM=KIND==="map"&&!WINNER?1:0,kP=KIND==="pil"&&!WINNER?1:0;VIS.map+=(kM-VIS.map)*(1-Math.exp(-dt*2.6));VIS.pil+=(kP-VIS.pil)*(1-Math.exp(-dt*2.6));
  DISC.material.uniforms.o.value=VIS.map;MAPG.visible=VIS.map>.01;MAPG.position.y=-(1-VIS.map)*2.6;PILG.visible=VIS.pil>.01;PILG.position.y=-(1-VIS.pil)*13;lM.intensity=430*VIS.map;lP.intensity=26*VIS.pil;
  if(MAPG.visible)Object.keys(TILE).forEach(n=>{const t=TILE[n],rv=smooth(0,1,(CT-REV-(t.c.z-8)/19*1.1)/.5),th=t.th;t.th=Math.max(.03,th*rv);step(t,k,dt);t.th=th;t.m.visible=!(MUN&&MUN.n===n&&MUN.r>.5);});
  Object.values(MUNS).forEach(g=>{g.r=clamp((g.r||0)+(g.on?dt*1.6:-dt*2),0,1);g.g.visible=g.r>.01;if(g.g.visible)Object.values(g.T).forEach(t=>{step(t,k,dt);place(t.el,_t.set(t.c.x,.14+t.h+MAPG.position.y,t.c.z),g.on&&g.r>.6&&t.lb);});else Object.values(g.T).forEach(t=>place(t.el,t.c,false));});
  CITYL.forEach(c=>{if(c.el){const t=TILE[c.o];place(c.el,_t.set(c.p.x,.16+(t?t.h:0),c.p.z),KIND==="map"&&!ZN&&!WINNER&&VIS.map>.9&&t,4);}});
  PIL.forEach((p,i)=>{p.h+=(p.th-p.h)*(1-Math.exp(-dt*1.7));p.m.scale.y=p.h;p.st.position.y=p.h;p.st.visible=p.th>.04&&!(p.h>14.4*.6&&p.h<14.4*.985);p.col.lerp(p.tc,k);p.m.material.color.copy(p.col);p.m.material.emissive.copy(p.col).multiplyScalar(.62);const mp=p.im.material.map;
    if(mp&&mp.image&&mp.image.width&&!p.im.userData.ar){p.im.userData.ar=1;const q=(window._EST&&window._EST.FEJ[p.kep.split("?")[0]])||[.1,.7,.5],top=7.7,H=Math.max(5.0/(q[1]-q[0]),top/(1-q[0])),W=H*mp.image.width/mp.image.height;p.im.scale.set(W,H,1);p.im.position.set(p.x+(.5-q[2])*W,top+q[0]*H-H/2,PF+.42);}
    p.im.material.opacity+=((p.im.userData.ar&&VIS.pil>.6?1:0)-p.im.material.opacity)*k;place(p.el,_t.set(p.x,14.4*.65+PILG.position.y,PF),VIS.pil>.85,0);});
  L50.m.visible=true;place(L50.el,_t.set(20.75,50*PH-.42,PF),VIS.pil>.85,0);}
const _t=V(0,0,0);
/* ================= bevágások: Belgrád 3D-ben ================= */
const BM=modell(r,ctex),FOT={on:"",i:0,last:performance.now()};
setTimeout(()=>BM.tolt("hram").then(()=>melegit()).then(()=>BM.tolt("skup")).then(()=>melegit()).catch(e=>console.warn("bevágás: nem jött le a modell",e)),500);
/* egy kis képre előre kirajzoljuk, hogy a bevágás ne akadjon */
function melegit(){const t=new THREE.WebGLRenderTarget(64,36),e=r.toneMapping;r.toneMapping=THREE.NoToneMapping;const v=Object.values(BM.H).map(g=>g.visible);Object.values(BM.H).forEach(g=>g.visible=true);r.setRenderTarget(t);r.render(BM.sc,BM.cam);r.setRenderTarget(null);Object.values(BM.H).forEach((g,i)=>g.visible=v[i]);r.toneMapping=e;t.dispose();}
const EE=document.getElementById("est"),BV=document.createElement("div");BV.id="e-be";(EE||ST).appendChild(BV);
const SG=document.createElement("div");SG.id="stg3";SG.innerHTML="<i></i><i></i><u></u>";document.getElementById("estf")?document.getElementById("estf").appendChild(SG):ST.appendChild(SG);
{const o=document.createElement("div");o.id="e-osm";o.textContent="Térképadat: © OpenStreetMap közreműködők";(EE||ST).appendChild(o);}
function foto(k,d,felirat){FOT.on=k&&BM.kesz(k)?k:"";ST.classList.toggle("fot",!!FOT.on);EE&&EE.classList.toggle("bev",!!(FOT.on&&felirat));if(FOT.on){BM.ind(k,d||9,U.win);if(felirat)BV.innerHTML='<small></small><b></b>',BV.querySelector("small").textContent=/Belgrád/.test(FEL[k].n)?"Szerbia fővárosa":"Belgrád",BV.querySelector("b").textContent=FEL[k].n;}
  comp.passes[0].scene=FOT.on?BM.sc:sc;comp.passes[0].camera=FOT.on?BM.cam:cam;r.toneMapping=FOT.on?THREE.NoToneMapping:THREE.NeutralToneMapping;comp.passes[1].strength=FOT.on?.30:.34;}
function fotoStep(dt){if(!FOT.on)return;BM.lep(dt);r.toneMappingExposure=1;}
let HATT="",BEVT=0;
function csik(){SG.classList.remove("go");void SG.offsetWidth;SG.classList.add("go");setTimeout(()=>SG.classList.remove("go"),1250);}
/* bevágás: színes csík, fotó, csík vissza */
function bevag(ms,k){if(BEVT||HATT)return false;const L=SOR.filter(BM.kesz);if(!k||!FEL[k]||!BM.kesz(k)){if(!L.length)return false;k=L[FOT.i++%L.length];}ms=ms||7500;FOT.last=performance.now();csik();
  BEVT=setTimeout(()=>{if(HATT){BEVT=0;return;}ST.classList.add("bev");foto(k,ms/1000+1,true);BEVT=setTimeout(()=>{csik();BEVT=setTimeout(()=>{BEVT=0;ST.classList.remove("bev");if(!HATT)foto("");},500);},ms-500);},500);return true;}
window._bev=k=>bevag(0,k);
/* körforgás közben kb. 75 másodpercenként, a képernyő utolsó másodperceiben, így a bevágás végén már a következő jön */
function bevAuto(){const h=WINNER?"unnep":SID==="intro"?"nyit":U.ovl?U.ovl():"";if(h!==HATT&&(!h||BM.kesz(h))){HATT=h;if(h){clearTimeout(BEVT);BEVT=0;ST.classList.remove("bev");foto(h,h==="unnep"?26:17);}else foto("");}
  if(HATT||BEVT||!U.szabad||!U.szabad())return;const D=U.dur,m=D-Date.now()%D;if(performance.now()-FOT.last>(+Q.get("bevs")||70)*1000&&m<7200&&m>6200)bevag(m+350);}
/* előmelegítés, hogy adás közben ne akadjon */
function warm(){MAPG.visible=PILG.visible=true;firework("#fff",V(0,12,-30));for(let i=0;i<2;i++)comp.render();fwStep(9);}
let last=performance.now(),dT=0;
/* TERHELÉS (2026-12-27): adás közben ugyanaz a videokártya készíti a beszédet is, ezért a 3D egyenletes 30 képkockával megy (a feliratok, sávok 60-nal),
   és ha így sem bírja, lépcsőnként kisebb felbontásban rajzol (1600×900, majd 1280×720; a vászon mérete a képen nem változik). ?terhel=0: a régi, teljes terhelés */
const TH={on:Q.get("terhel")!=="0",sz:0,n:0,lassu:0,t0:performance.now()+15000,M:[[1920,1080],[1600,900],[1280,720]]};
function thAllit(i){TH.sz=i;const m=TH.M[i];r.setSize(m[0],m[1],false);comp.setSize(m[0],m[1]);try{sessionStorage.setItem("vm-3dsz",String(i));}catch(_){}}
function thMer(ms,now){if(now<TH.t0||ms>1500)return;TH.n++;if(ms>44)TH.lassu++;if(TH.n<240)return;const a=TH.lassu/TH.n;TH.n=TH.lassu=0;if(a>.12&&TH.sz<2){thAllit(TH.sz+1);TH.t0=now+4000;}}
TH.allit=thAllit;
if(TH.on){let i=0;try{i=+sessionStorage.getItem("vm-3dsz")||0;}catch(_){}if(i>0&&i<3)thAllit(i);}
function frame(now){requestAnimationFrame(frame);if(TH.on){if(now-last<24)return;thMer(now-last,now);}const dt=Math.min(.1,(now-last)/1000);last=now;if(now-dT>250||(U.scene!==SID&&!WINNER)){dT=now;try{data();ritkit();bevAuto();}catch(e){if(!frame.e){frame.e=1;console.warn("3D adat:",e);}}}
  if(ST.classList.contains("b3off"))return;camStep(dt);studioStep(dt);anim(dt);beams(CT,dt);fwAuto(CT);fwStep(dt);fotoStep(dt);comp.render();}
shot(SHOTS.wide,true);requestAnimationFrame(frame);document.documentElement.classList.add("b3ok");
window._ujPrep=()=>{};
window._b3={TH:TH,all:()=>({R:+C0.R.toFixed(1),R1:+C1.R.toFixed(1),zn:ZN,kind:KIND,sid:SID}),shot:(n,c)=>shot(SHOTS[n]||n,c),SHOTS:SHOTS,foto:foto,FEL:FEL,BM:BM,FOT:FOT,kesz:()=>!!MD,ugras:s=>{for(let i=0;i<s*10;i++){camStep(.1);anim(.1);}}};
