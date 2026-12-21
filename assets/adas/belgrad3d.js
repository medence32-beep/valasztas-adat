/* Belgrád 3D – az esti Belgrád a szerb adás hátterében, kiemelkedő körzettérképpel és a jelöltek oszlopaival.
   Csak a szerb-adas.html?uj=1&bg=3d nézetben töltődik be (szerb-adas-uj tesztoldal); az élő adásban nincs hatása.
   Az adatokat a window._UJ hídon át az adásoldal adja; ez a fájl csak rajzol.
   Tájolás: +z = nyugat (a Száva, a néző felől), -x = észak (Kalemegdan), +x = dél (Ada híd). 1 egység kb. 14 méter.
   Az épületek saját, leegyszerűsített modellek (nem letöltött modellek). */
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
sc.fog=new THREE.Fog(0x2C2C4A,70,300);
const hemi=new THREE.HemisphereLight(0x4060A0,0x101018,.5);sc.add(hemi);const sun=new THREE.DirectionalLight(0xBFD0FF,.35);sun.position.set(10,14,18);sc.add(sun);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1920,1080,{type:THREE.HalfFloatType,samples:4}));comp.setSize(1920,1080);comp.addPass(new RenderPass(sc,cam));
comp.addPass(new UnrealBloomPass(new THREE.Vector2(960,540),.4,.5,.86));comp.addPass(new OutputPass());
const ctex=(w,h,f)=>{const k=document.createElement("canvas");k.width=w;k.height=h;f(k.getContext("2d"),w,h);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
let q=4211;const rr=()=>{q=(q*16807)%2147483647;return q/2147483647;};
/* ég, csillagok, hold */
sc.add(new THREE.Mesh(new THREE.SphereGeometry(420,48,24),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,map:ctex(4,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,"#01030A"],[.3,"#071230"],[.43,"#111E48"],[.485,"#26294A"],[.5,"#2C2C4A"],[1,"#2C2C4A"]].forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,w,h);})})));
{const p=[];for(let i=0;i<900;i++){const a=rr()*Math.PI*2,b=Math.acos(rr()*.85+.12),R=390;p.push(R*Math.sin(b)*Math.cos(a),R*Math.cos(b),R*Math.sin(b)*Math.sin(a));}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
  const s=new THREE.Points(g,new THREE.PointsMaterial({color:0xCFE0FF,size:1.5,sizeAttenuation:false,transparent:true,opacity:.65,fog:false}));s.layers.set(1);sc.add(s);}
const dot=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.3,"rgba(255,255,255,.6)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0xFFF4DC,transparent:true,fog:false,depthWrite:false}));m.position.set(-150,120,-300);m.scale.set(30,30,1);m.layers.set(1);sc.add(m);}
/* a Száva: hullámzó tükör */
const WATER={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},deep:{value:new THREE.Color(0x03070F)},fogc:{value:new THREE.Color(0x2C2C4A)}},
  vertexShader:"uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader:`uniform vec3 color,deep,fogc;uniform sampler2D tDiffuse;uniform float t;varying vec4 vU;varying vec3 vW;
  float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
  float w(vec2 p){return ns(p*vec2(.7,1.3)+vec2(t*.35,t*.22))+ns(p*vec2(1.9,3.1)+vec2(-t*.5,t*.6))*.5+ns(p*vec2(4.6,7.3)+vec2(t*.9,-t*.8))*.22;}
  void main(){float d=distance(cameraPosition,vW),k=1./(1.+d*.045);vec2 e=vec2(.05,0.);float h=w(vW.xz);vec2 g=vec2(w(vW.xz+e)-h,w(vW.xz+e.yx)-h)/.05;
   vec2 u=vU.xy/vU.w+g*vec2(.0016,.0062)*k;vec3 c=vec3(0.);float s=0.;for(int i=-3;i<=3;i++){float f=float(i),q=exp(-f*f*.16);c+=min(texture2D(tDiffuse,u+vec2(0.,f*.0032)).rgb,vec3(.9))*q;s+=q;}c/=s;
   vec3 V=normalize(cameraPosition-vW);float fr=mix(.55,1.,pow(1.-clamp(V.y,0.,1.),2.5));vec3 o=deep+c*.72*fr*(1.+g.y*.05);o=mix(o,fogc,smoothstep(.35,1.,d/290.));gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`};
const water=new Reflector(new THREE.PlaneGeometry(900,900),{textureWidth:1440,textureHeight:810,clipBias:.003,shader:WATER});water.rotation.x=-Math.PI/2;sc.add(water);

/* ================= a város ================= */
const hY=(x,z)=>{const d=-z,t=smooth(8,62,d);let h=t*4.6+smooth(20,120,d)*(Math.sin(x*.04)*1.1+Math.sin(x*.013+z*.02)*1.4);h+=4.1*smooth(-96,-84,x)*smooth(-34,-46,x)*smooth(2,9,d)*smooth(46,30,d);return Math.max(0,h)+.9;};
const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.95,metalness:0},o||{})),bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
const CITY=new THREE.Group();sc.add(CITY);
const add=(g,m,x,y,z,ry)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;CITY.add(o);return o;};
const box=(w,h,d,x,y,z,m,ry)=>add(new THREE.BoxGeometry(w,h,d),m,x,y+h/2,z,ry);
const cyl=(a,b,h,x,y,z,m,n)=>add(new THREE.CylinderGeometry(a,b,h,n||20),m,x,y+h/2,z);
const dome=(R,x,y,z,m,sy)=>{const o=add(new THREE.SphereGeometry(R,26,12,0,Math.PI*2,0,Math.PI/2),m,x,y,z);o.scale.y=sy||1;return o;};
const cone=(R,h,x,y,z,m,n)=>add(new THREE.ConeGeometry(R,h,n||16),m,x,y+h/2,z);
const stone=(a,b,win)=>ctex(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);if(win){x.fillStyle="rgba(40,26,20,.62)";for(let c=0;c<win;c++){const u=(c+.5)*w/win;x.beginPath();x.arc(u,h*.42,w/win*.17,Math.PI,0);x.rect(u-w/win*.17,h*.42,w/win*.34,h*.3);x.fill();}}
  x.fillStyle="rgba(255,255,255,.10)";x.fillRect(0,h*.2,w,2);x.fillRect(0,h*.84,w,3);});
const mGold=bas(0xffffff,{map:stone("#7E5426","#FFC678",22)}),mGoldP=bas(0xD39449),mWhite=bas(0xffffff,{map:stone("#A79F92","#FFF1D8",9)}),mWhiteP=bas(0xE9DDC6),mDome=std(0x6B807E,{emissive:0x4A6B68,emissiveIntensity:.5}),mCross=bas(0xFFD98A),mWall=bas(0xffffff,{map:stone("#5E3C1C","#E0A052",0)});
/* talaj, rakpart, szemközti part */
{const g=new THREE.PlaneGeometry(560,240,150,70);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-115;p.setZ(i,z);p.setY(i,z>4.5?-1:hY(x,z)-.05);}g.computeVertexNormals();
  CITY.add(new THREE.Mesh(g,std(0x141826,{emissive:0x15141C,emissiveIntensity:.5})));box(560,3,2.4,0,-2.15,4.4,std(0x3A3428,{emissive:0x5A3C1A,emissiveIntensity:.3}));box(560,2,60,0,-1.2,86,std(0x10131E));}
/* háztömbök */
const win=(c,w,lit,base)=>ctex(c*16,w*16,(x,W,H)=>{x.fillStyle=base;x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(255,170,90,0)");g.addColorStop(1,"rgba(255,170,90,.2)");x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<c;i++)for(let j=0;j<w;j++){const on=rr()<lit;x.fillStyle=on?["#FFD08A","#FFE2B0","#FFC070","#F4F0E4"][Math.floor(rr()*4)]:"rgba(0,0,6,.55)";x.globalAlpha=on?.55+rr()*.45:1;x.fillRect(i*16+5,j*16+4,6,9);x.globalAlpha=1;}});
const TX=[win(10,5,.27,"#1B1D2B"),win(8,6,.33,"#221E26"),win(9,12,.3,"#151A2A")],roof=std(0x1C1A24);
{const L=[[],[],[]];const put=(k,x,z,w,h,d,ry,b,y)=>L[k].push([x,y==null?hY(x,z)-.5:y,z,w,h+.5,d,ry,b]);
  for(let z=-1.5;z>-170;z-=5.2)for(let x=-200;x<=200;x+=5.4){const X=x+rr()*.9,Z=z-rr()*.9;if(rr()<.08)continue;if(Z>-36&&X>-92&&X<-38)continue;/* Kalemegdan */if(Math.hypot(X-9,Z+60)<12)continue;/* Szent Száva-templom */if(Math.abs(X+21)<7&&Math.abs(Z+34)<5)continue;/* parlament */if(X>27&&X<66&&Z>-19)continue;/* vízpart */if((Math.abs(X+34)<3.4||Math.abs(X-90)<4)&&Z>-14)continue;
    const far=Z<-60,tall=rr()<(far?.09:.035);put(tall?2:Math.floor(rr()*2),X,Z,tall?2.6:3.7+rr()*.9,tall?3.4+rr()*2.4:1.1+rr()*1.3,tall?2.4:3.5+rr()*.7,rr()*.16-.08,(Z>-4?1.35:.78)+rr()*.45);}
  for(let i=0;i<150;i++){const x=(rr()-.5)*380,z=60+rr()*52;put(2,x,z,2.6+rr()*5,2+rr()*3.6,2.2,0,.8+rr()*.4,.2);}/* Új-Belgrád */
  const bg=new THREE.BoxGeometry(1,1,1);bg.translate(0,.5,0);const m=new THREE.Matrix4(),qt=new THREE.Quaternion(),ax=V(0,1,0),c=new THREE.Color();
  L.forEach((A,k)=>{const f=bas(0xffffff,{map:TX[k]}),im=new THREE.InstancedMesh(bg,[f,f,roof,roof,f,f],A.length);A.forEach((a,n)=>{qt.setFromAxisAngle(ax,a[6]);m.compose(V(a[0],a[1],a[2]),qt,V(a[3],a[4],a[5]));im.setMatrixAt(n,m);im.setColorAt(n,c.setRGB(a[7],a[7]*.97,a[7]*.92));});im.frustumCulled=false;CITY.add(im);});}
/* Szent Száva-templom: középkupola, négy félkupola, négy torony, aranykeresztek */
const cross=(x,y,z,s)=>{box(.1*s,1.1*s,.1*s,x,y,z,mCross);box(.62*s,.1*s,.1*s,x,y+.66*s,z,mCross);dome(.13*s,x,y,z,mCross);};
{const S=1.62,x=9,z=-60,y=hY(9,-60)+.1,b=(w,h,d,ox,oy,oz,m)=>box(w*S,h*S,d*S,x+ox*S,y+oy*S,z+oz*S,m);
  box(24,.5,20,x,y-.6,z,std(0x2A2A33,{emissive:0x4A4034,emissiveIntensity:.35}));
  b(5.2,2.5,5.2,0,0,0,mWhite);b(4.1,3.5,4.1,0,0,0,mWhite);
  [[0,1],[0,-1],[1,0],[-1,0]].forEach(([a,c])=>{cyl(1.62*S,1.68*S,2.5*S,x+a*2.55*S,y,z+c*2.55*S,mWhite,26);dome(1.62*S,x+a*2.55*S,y+2.5*S,z+c*2.55*S,mDome,.78);b(a?.5:2.6,3.5,c?.5:2.6,a*2.05,0,c*2.05,mWhite);});
  cyl(2.02*S,2.08*S,.95*S,x,y+3.5*S,z,mWhite,34);dome(2.1*S,x,y+4.45*S,z,mDome,.95);cross(x,y+6.4*S,z,1.75);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,c])=>{b(.95,3.9,.95,a*2.62,0,c*2.62,mWhite);cyl(.42*S,.46*S,.62*S,x+a*2.62*S,y+3.9*S,z+c*2.62*S,mWhiteP);dome(.5*S,x+a*2.62*S,y+4.5*S,z+c*2.62*S,mDome,1);cross(x+a*2.62*S,y+4.95*S,z+c*2.62*S,.85);});}
/* a szerb parlament (Skupština) kupolája */
{const x=-21,z=-34,y=hY(-21,-34)-.1;box(11,2.2,4,x,y,z,mGold);box(4,2.9,4.8,x,y,z,mGold);cyl(1.5,1.6,1,x,y+2.9,z,mGoldP);dome(1.6,x,y+3.9,z,mDome,.95);cyl(.16,.2,.8,x,y+5.3,z,mGoldP,8);}
/* Kalemegdan: várfalak, bástyák, óratorony, a Győztes szobra */
{const y=(x,z)=>hY(x,z)-.3;[[-88,-9,12,.1],[-77,-6.5,12,-.12],[-65,-6,13,.02],[-53,-8,12,.16]].forEach(([x,z,w,ry])=>box(w,2,1.1,x,y(x,z)-.9,z,mWall,ry));[[-82.6,-7.6],[-71,-5.9],[-58.8,-6.4],[-47.2,-9.2]].forEach(([x,z])=>{cyl(1.05,1.25,2.7,x,y(x,z)-1,z,mWall);});
  [[-84,-20,16],[-66,-18,18],[-50,-21,12]].forEach(([x,z,w])=>box(w,1.5,1,x,y(x,z)-.2,z,mWall));
  box(1.5,3.6,1.5,-68,y(-68,-17),-17,mWall);cone(1.25,1.5,-68,y(-68,-17)+3.6,-17,mDome,4);[-60.6,-58.2].forEach(x=>{cyl(.85,.95,2.9,x,y(x,-17),-17,mWall);cone(1,1.1,x,y(x,-17)+2.9,-17,mGoldP);});
  const vx=-79,vz=-10,vy=y(vx,vz);box(1.2,.5,1.2,vx,vy,vz,mWhiteP);cyl(.24,.3,3.8,vx,vy+.4,vz,mWhiteP,14);cyl(.13,.17,.95,vx,vy+4.2,vz,mDome,8);add(new THREE.SphereGeometry(.14,10,8),mDome,vx,vy+5.3,vz);box(.5,.07,.07,vx+.2,vy+4.9,vz,mDome);
  for(let i=0;i<60;i++){const x=-92+rr()*52,z=-11-rr()*24;add(new THREE.SphereGeometry(.55+rr()*.5,7,5),std(0x16301F,{emissive:0x0E2414,emissiveIntensity:.6}),x,hY(x,z)+.2,z);}}
/* Belgrádi vízpart: a csavarodó Kula Beograd és a lakótornyok */
{const n=46,g=new THREE.BoxGeometry(3,.24,1.9),im=new THREE.InstancedMesh(g,bas(0xffffff,{map:ctex(256,16,(x,w,h)=>{x.fillStyle="#233453";x.fillRect(0,0,w,h);for(let i=0;i<32;i++){x.fillStyle=rr()<.5?"#CFE2FF":rr()<.4?"#FFD9A0":"#2B4468";x.globalAlpha=.45+rr()*.55;x.fillRect(i*8+1,3,6,10);}})}),n),m=new THREE.Matrix4(),qt=new THREE.Quaternion(),c=new THREE.Color(),X=47,Z=-9;
  for(let i=0;i<n;i++){const t=i/n;qt.setFromAxisAngle(V(0,1,0),t*1.25-.5);m.compose(V(X+Math.sin(t*2.6)*.5,hY(X,Z)+i*.285,Z),qt,V(1-.22*Math.sin(t*Math.PI*.9),1,1-.12*t));im.setMatrixAt(i,m);const k=.65+rr()*.75;im.setColorAt(i,c.setRGB(k,k,k));}im.frustumCulled=false;CITY.add(im);
  cyl(.05,.09,1.6,X+.4,hY(X,Z)+13.1,Z,mWhiteP,8);const f=bas(0xffffff,{map:TX[2]});[[31,-7,4.6],[35.5,-13,6],[39.5,-6,5],[54,-7,5.6],[58,-14,6.6],[62.5,-7,4.8]].forEach(([x,z,h])=>{const o=box(2.8,h,2.6,x,hY(x,z)-.4,z,f);o.material=[f,f,roof,roof,f,f];});}
/* fénypontok: rakpart, utcák, hidak */
const P=[],C=[],lamp=(x,y,z,b,c)=>{P.push(x,y,z);const k=c||[1,.74,.4];C.push(k[0]*b,k[1]*b,k[2]*b);};
for(let x=-170;x<=170;x+=1.6){lamp(x,1.25,5.2,1.1);lamp(x+.8,1.3,57,1);}for(let i=0;i<900;i++){const z=-6-Math.pow(rr(),1.2)*150,x=(rr()-.5)*380;lamp(x,hY(x,z)+.35,z,.62);}
for(let a=0;a<Math.PI*2;a+=.24)lamp(9+Math.cos(a)*13,hY(9,-60)+.5,-60+Math.sin(a)*11,.95);
/* Branko hídja, Ada híd (tűpilon ferdekábelekkel) */
const deck=std(0x4A4030,{emissive:0x6B4720,emissiveIntensity:.5});
box(1.7,.35,60,-34,1.7,29,deck);[12,44].forEach(z=>box(1.5,2,1.2,-34,-.2,z,deck));for(let z=0;z<=58;z+=1.7){lamp(-34.9,2.5,z,1.2);lamp(-33.1,2.5,z,1.2);}for(let z=10;z<=46;z+=.8)lamp(-35,1.5-.9*Math.sin((z-10)/36*Math.PI)+.3,z,.8,[.55,.7,1]);
{const X=90,Z=20;box(2.2,.35,60,X,1.7,29,deck);const p=add(new THREE.ConeGeometry(.85,15.5,16),bas(0xDCE6F7),X,7.6,Z);p.scale.x=.8;const v=[];for(let i=1;i<=9;i++){const y=5+i*.98;[-1,1].forEach(s=>{const dz=s>0?i*3.1:-i*2.1;[-.8,.8].forEach(o=>v.push(X,y,Z,X+o,2,Z+dz));});}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));CITY.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xAFC6F0,transparent:true,opacity:.6})));for(let z=0;z<=58;z+=1.7){lamp(X-1.2,2.5,z,1.2);lamp(X+1.2,2.5,z,1.2);}lamp(X,15.6,Z,2.4,[1,.15,.1]);}
/* Avala a tévétoronnyal a távolban */
{const hill=add(new THREE.SphereGeometry(60,30,14,0,Math.PI*2,0,Math.PI/2),std(0x0B1020),74,0,-235);hill.scale.y=.32;const X=74,Z=-232,y=18.5;[0,2.1,4.2].forEach(a=>{const o=cyl(.16,.24,9,X+Math.cos(a)*1,y,Z+Math.sin(a)*1,mWhiteP,6);o.material=bas(0xB9C6DE,{fog:false});});cyl(.9,.7,1,X,y+8.4,Z,bas(0xFFE2B0,{fog:false}));cyl(.06,.16,7.5,X,y+9.4,Z,bas(0xB9C6DE,{fog:false}),6);lamp(X,y+17,Z,3,[1,.12,.08]);lamp(X,y+9.5,Z+1.5,2.2,[1,.12,.08]);}
{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));const o=new THREE.Points(g,new THREE.PointsMaterial({size:.46,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.frustumCulled=false;CITY.add(o);}
/* autók és hajók */
const CARS=(()=>{const n=170,p=new Float32Array(n*3),c=new Float32Array(n*3),s=[];for(let i=0;i<n;i++){const br=i%5===0,l=i%2,v=(l?1:-1)*(1.6+rr()*1.3);s.push({br:br,v:v,u:(rr()-.5)*300,z:rr()*58,x:i%10===0?-34:90});p[i*3+1]=br?2.25:1.12;p[i*3+2]=l?4.9:4.2;c.set((l?1:0)?[1.2,1.1,.9]:[1.3,.12,.06],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("color",new THREE.BufferAttribute(c,3));const o=new THREE.Points(g,new THREE.PointsMaterial({size:.42,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.frustumCulled=false;CITY.add(o);o.s=s;return o;})();
const BOATS=[[34,.55,-30],[41,-.42,36]].map(([z,v,x])=>{const b=new THREE.Group(),h=new THREE.Mesh(new THREE.BoxGeometry(3.6,.35,.85),deck),c=new THREE.Mesh(new THREE.BoxGeometry(2.5,.32,.7),bas(0xFFD9A0));h.position.y=.17;c.position.y=.5;b.add(h,c);b.position.set(x,0,z);CITY.add(b);return {b:b,v:v};});
function cityStep(dt){const p=CARS.geometry.attributes.position;CARS.s.forEach((c,i)=>{if(c.br){c.z+=c.v*dt;if(c.z>58)c.z=0;if(c.z<0)c.z=58;p.array[i*3]=c.x+(c.v>0?.4:-.4);p.array[i*3+2]=c.z;}else{c.u+=c.v*dt;if(c.u>150)c.u=-150;if(c.u<-150)c.u=150;p.array[i*3]=c.u;}});p.needsUpdate=true;
  BOATS.forEach(b=>{b.b.position.x+=b.v*dt;if(Math.abs(b.b.position.x)>120)b.b.position.x*=-.99;});}
/* fénycsóvák a szerb zászló színeiben */
const bG=new THREE.CylinderGeometry(1.5,.1,42,32,1,true);bG.translate(0,21,0);
const beamMat=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},o:{value:.2}},vertexShader:"varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
  fragmentShader:"uniform vec3 c;uniform float o;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vec3 n=normalize(vN+vec3(1e-5));float f=pow(clamp(abs(dot(n,normalize(vV))),0.,1.),2.5);float a=clamp(pow(clamp(1.-vUv.y,0.,1.),1.8)*f*o,0.,2.);gl_FragColor=vec4(c*a,min(a,1.));}",transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const BEAMS=[[-9,-50,0xFF6A62],[1,-46,0x86A8FF],[17,-46,0xFFFFFF],[27,-50,0xFF6A62],[-72,-15,0xFFE0B0],[-54,-15,0xFFE0B0]].map(([x,z,c],i)=>{const m=new THREE.Mesh(bG,beamMat(c));m.position.set(x,hY(x,z),z);m.layers.set(1);sc.add(m);return {m:m,ph:i*1.7};});
let BOOST=0;function beams(t,dt){BOOST=Math.max(0,BOOST-dt*.2);BEAMS.forEach(b=>{const s=.3+BOOST*.25;b.m.rotation.z=Math.sin(t*.33+b.ph)*s;b.m.rotation.x=Math.cos(t*.27+b.ph*1.6)*s*.6;b.m.material.uniforms.o.value=.2+BOOST*.25;});}
/* tűzijáték */
const FW=[];function firework(col,pos){const n=230,g=new THREE.BufferGeometry(),lg=new THREE.BufferGeometry(),p=new Float32Array(n*3),lp=new Float32Array(n*6),lc=new Float32Array(n*6),v=[],K=new THREE.Color(col).multiplyScalar(2);
  for(let i=0;i<n;i++){p.set([pos.x,pos.y,pos.z],i*3);const u=Math.random()*2-1,a=Math.random()*Math.PI*2,s=6+Math.random()*2.6,w=Math.sqrt(1-u*u);v.push(w*Math.cos(a)*s,u*s,w*Math.sin(a)*s);lc.set([K.r,K.g,K.b,0,0,0],i*6);}
  g.setAttribute("position",new THREE.BufferAttribute(p,3));lg.setAttribute("position",new THREE.BufferAttribute(lp,3));lg.setAttribute("color",new THREE.BufferAttribute(lc,3));const o={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false};
  const m=new THREE.Points(g,new THREE.PointsMaterial(Object.assign({color:K,size:.42,map:dot},o))),l=new THREE.LineSegments(lg,new THREE.LineBasicMaterial(Object.assign({vertexColors:true},o))),f=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:dot,color:K},o)));f.position.copy(pos);f.scale.set(12,12,1);m.frustumCulled=l.frustumCulled=false;sc.add(m,l,f);FW.push({m:m,l:l,f:f,v:v,age:0});}
function fwStep(dt){for(let k=FW.length-1;k>=0;k--){const f=FW[k];f.age+=dt;const p=f.m.geometry.attributes.position.array,lp=f.l.geometry.attributes.position.array,dr=Math.pow(.34,dt);for(let i=0;i<f.v.length;i+=3){f.v[i]*=dr;f.v[i+1]=f.v[i+1]*dr-2.3*dt;f.v[i+2]*=dr;for(let c=0;c<3;c++){p[i+c]+=f.v[i+c]*dt;lp[i*2+c]=p[i+c];lp[i*2+3+c]=p[i+c]-f.v[i+c]*.2;}}
  f.m.geometry.attributes.position.needsUpdate=f.l.geometry.attributes.position.needsUpdate=true;const a=Math.max(0,1-f.age/2.7);f.m.material.opacity=a*(.7+.3*Math.random());f.l.material.opacity=a*a;f.f.material.opacity=Math.max(0,.5-f.age*2);if(f.age>2.7){sc.remove(f.m,f.l,f.f);[f.m,f.l].forEach(x=>{x.geometry.dispose();x.material.dispose();});f.f.material.dispose();FW.splice(k,1);}}}
let fwOn=0,fwNext=0,fwCol=["#ffffff"];function fwAuto(t){if(t>fwOn||t<fwNext)return;fwNext=t+.35+Math.random()*.45;firework(Math.random()<.3?"#FFFFFF":fwCol[Math.floor(Math.random()*fwCol.length)],V(9+(Math.random()-.5)*70,19+Math.random()*9,-52+(Math.random()-.5)*20));}

/* ================= kiemelkedő térkép a Száva fölött ================= */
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
const C0={t:V(6,5,-40),az:.5,el:.3,R:120,ox:0,oy:0,ex:1},C1={t:V(6,5,-40),az:.25,el:.1,R:78,ox:0,oy:0,ex:1};let drift=.006,camK=.8,CT=0;
function shot(s,cut){Object.assign(C1,{az:s.az,el:s.el,R:s.R,ox:s.ox||0,oy:s.oy||0,ex:s.ex||1});C1.t=s.t.clone();drift=s.dr==null?.006:s.dr;camK=s.k||.9;if(cut){C0.t.copy(C1.t);["az","el","R","ox","oy"].forEach(k=>C0[k]=C1[k]);C0.R*=1.18;}}
function camStep(dt){CT+=dt;const k=1-Math.exp(-dt*camK);C1.az+=drift*dt;C1.R-=C1.R*.004*dt;C0.t.lerp(C1.t,k);["az","el","R","ox","oy"].forEach(n=>C0[n]+=(C1[n]-C0[n])*k);C0.ex+=(C1.ex-C0.ex)*(1-Math.exp(-dt*1.6));
  const c=Math.cos(C0.el),sw=C0.R*.0022;cam.position.set(C0.t.x+Math.sin(C0.az)*c*C0.R+Math.sin(CT*.6)*sw,C0.t.y+Math.sin(C0.el)*C0.R+Math.sin(CT*.9+1)*sw*.7,C0.t.z+Math.cos(C0.az)*c*C0.R);cam.lookAt(C0.t);cam.setViewOffset(1920,1080,C0.ox,C0.oy,1920,1080);cam.updateMatrixWorld();r.toneMappingExposure=1.08*C0.ex;}
const SHOTS={wide:{t:V(6,6,-42),az:.16,el:.09,R:84},temple:{t:V(9,9,-58),az:-.12,el:.05,R:54},kale:{t:V(-62,6,-14),az:.34,el:.07,R:50},kula:{t:V(44,7,-10),az:-.3,el:.05,R:48},ada:{t:V(70,6,4),az:-.55,el:.07,R:66},magas:{t:V(0,2,-30),az:.3,el:.3,R:88}};
const PANEL=["wide","temple","kale","kula","magas","ada"];let PI=0;
const _v=V(0,0,0);function place(el,p,on,dy){if(on){_v.copy(p).project(cam);el.style.transform="translate("+((_v.x+1)*960).toFixed(1)+"px,"+((1-_v.y)*540+(dy||0)).toFixed(1)+"px) translate(-50%,-100%)";on=_v.z<1;}const o=on?1:0;if(el._o!==o){el._o=o;el.style.opacity=o;}}

/* ================= a jelenetek követése ================= */
let KIND="",SID="",ZN="",WINNER=false;const VIS={map:0,pil:0};
function data(){const o=U.RES||{},id=U.scene||"";const w=U.win;if(w&&!WINNER){WINNER=true;fwCol=[w,w,"#FFD27A"];fwOn=CT+15;fwNext=0;BOOST=1.6;shot(Object.assign({},SHOTS.temple,{az:.1,R:62,ox:-260,dr:.012}),true);}if(!w&&WINNER){WINNER=false;SID="";}
  const van=(o.jel||[]).some(j=>+j[1]>0),kind=id==="map"?"map":id==="res"||id==="pod"?"pil":"";
  if(!WINNER&&id!==SID){const far=(KIND!==kind)||kind==="";SID=id;KIND=kind;ZN="";
    if(kind==="map"){shot({t:V(MX,.6,MZ+.4),az:-.1,el:.66,R:38,ox:300,oy:34,dr:.004},far);Object.values(TILE).forEach(t=>t.h=.03);REV=CT+.4;}
    else if(kind==="pil"){shot({t:V(0,5.7,PZ),az:.09,el:.07,R:39.5,ox:0,oy:18,dr:-.004},far);PIL.forEach(p=>p.h=.01);}
    else if(id==="intro"){shot(Object.assign({},SHOTS.wide,{az:.35,R:96,el:.12,dr:-.012}),true);BOOST=1;}
    else shot(Object.assign({},SHOTS[PANEL[PI++%PANEL.length]],{ex:.62}),true);}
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
  CITY.visible=!(KIND==="map"&&ZN&&!WINNER&&C0.el>.76);MAPG.visible=VIS.map>.01;MAPG.position.y=-(1-VIS.map)*2.6;PILG.visible=VIS.pil>.01;PILG.position.y=-(1-VIS.pil)*13;lM.intensity=430*VIS.map;lP.intensity=420*VIS.pil;
  if(MAPG.visible)Object.keys(TILE).forEach(n=>{const t=TILE[n],rv=smooth(0,1,(CT-REV-(t.c.z-8)/19*1.1)/.5),th=t.th;t.th=Math.max(.03,th*rv);step(t,k,dt);t.th=th;t.m.visible=!(MUN&&MUN.n===n&&MUN.r>.5);});
  Object.values(MUNS).forEach(g=>{g.r=clamp((g.r||0)+(g.on?dt*1.6:-dt*2),0,1);g.g.visible=g.r>.01;if(g.g.visible)Object.values(g.T).forEach(t=>{step(t,k,dt);place(t.el,_t.set(t.c.x,.14+t.h+MAPG.position.y,t.c.z),g.on&&g.r>.6&&t.lb);});else Object.values(g.T).forEach(t=>place(t.el,t.c,false));});
  CITYL.forEach(c=>{if(c.el){const t=TILE[c.o];place(c.el,_t.set(c.p.x,.16+(t?t.h:0),c.p.z),KIND==="map"&&!ZN&&!WINNER&&VIS.map>.9&&t,4);}});
  PIL.forEach((p,i)=>{p.h+=(p.th-p.h)*(1-Math.exp(-dt*2));p.m.scale.y=p.h;p.col.lerp(p.tc,k);p.m.material.color.copy(p.col);p.m.material.emissive.copy(p.col).multiplyScalar(.3);const mp=p.im.material.map;if(mp&&mp.image&&mp.image.width&&!p.im.userData.ar){p.im.userData.ar=mp.image.width/mp.image.height;p.im.scale.x=p.im.userData.ar*4/6.6;}
    p.im.position.y=PB+p.h+1.98;p.st.material.color.copy(p.col);p.im.material.opacity+=((p.im.userData.ar&&VIS.pil>.6?1:0)-p.im.material.opacity)*k;place(p.el,_t.set(p.x,.1+PILG.position.y,PZ+2.35),VIS.pil>.85,0);});
  L50.m.visible=L50.p.visible=!!L50.on;place(L50.el,_t.set(15,PB+.06+50*PH,PZ-1.3),VIS.pil>.85&&L50.on,-6);}
const _t=V(0,0,0);
/* előmelegítés, hogy adás közben ne akadjon */
function warm(){MAPG.visible=PILG.visible=true;firework("#fff",V(0,12,-30));for(let i=0;i<2;i++)comp.render();fwStep(9);}
let last=performance.now(),dT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;if(now-dT>250){dT=now;try{data();ritkit();}catch(e){if(!frame.e){frame.e=1;console.warn("3D adat:",e);}}}
  if(ST.classList.contains("b3off"))return;camStep(dt);cityStep(dt);water.material.uniforms.t.value=CT;anim(dt);beams(CT,dt);fwAuto(CT);fwStep(dt);comp.render();}
shot(SHOTS.wide,true);requestAnimationFrame(frame);document.documentElement.classList.add("b3ok");
window._b3={all:()=>({R:+C0.R.toFixed(1),R1:+C1.R.toFixed(1),zn:ZN,kind:KIND,sid:SID}),shot:(n,c)=>shot(SHOTS[n]||n,c),SHOTS:SHOTS,kesz:()=>!!MD,ugras:s=>{for(let i=0;i<s*10;i++){camStep(.1);anim(.1);}}};
