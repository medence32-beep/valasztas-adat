/* Belgrád-bevágások: a szerb parlament és a Szent Száva-templom saját 3D-modellje (Blenderben építve, esti díszkivilágítás a textúrákba számolva).
   A szerbstudio3d.js tölti be a második tesztoldalon. 1 egység = 1 méter, +z a főhomlokzat felé. */
import * as THREE from "../hu3d/lib/three.module.js";
import {GLTFLoader} from "../hu3d/lib/GLTFLoader.js";
import {MeshoptDecoder} from "../hu3d/lib/meshopt_decoder.module.js";
const V=(x,y,z)=>new THREE.Vector3(x,y,z),D=Math.PI/180;let q=977;const rr=()=>{q=(q*16807)%2147483647;return q/2147483647;};
export const FEL={
 skup1:{h:"skup",n:"A szerb parlament",a:{az:-37,el:1.2,R:156,t:[-2,29,2],f:31},b:{az:-26,el:1.6,R:126,t:[1,30,2],f:31}},
 hram1:{h:"hram",n:"A Szent Száva-templom",a:{az:-38,el:21,R:235,t:[0,38,0],f:32},b:{az:-14,el:13,R:196,t:[0,40,0],f:32}},
 skup2:{h:"skup",n:"A szerb parlament",a:{az:42,el:23,R:205,t:[0,24,-14],f:32},b:{az:17,el:14,R:164,t:[0,27,-12],f:32}},
 hram2:{h:"hram",n:"A Szent Száva-templom",a:{az:4,el:-11,R:196,t:[0,40,0],f:33},b:{az:1,el:-15,R:152,t:[0,41,0],f:33}},
 skup3:{h:"skup",n:"A szerb parlament",a:{az:7,el:-8,R:74,t:[0,16,6],f:42},b:{az:-6,el:-20,R:84,t:[0,32,-2],f:44}},
 hram3:{h:"hram",n:"A Szent Száva-templom",a:{az:36,el:6,R:132,t:[0,54,0],f:36},b:{az:-8,el:2,R:112,t:[0,58,0],f:36}},
 skup4:{h:"skup",n:"A szerb parlament",a:{az:-58,el:9,R:104,t:[0,42,-14],f:36},b:{az:-16,el:5,R:88,t:[0,47,-15],f:36}},
 nyit:{h:"hram",n:"",a:{az:-42,el:20,R:238,t:[14,38,0],f:32},b:{az:-8,el:12,R:196,t:[16,40,0],f:32}},
 zar:{h:"skup",n:"",a:{az:-34,el:2,R:160,t:[-3,29,2],f:31},b:{az:-14,el:6,R:134,t:[0,31,0],f:31}},
 unnep:{h:"skup",n:"",tuz:1,a:{az:-26,el:3,R:176,t:[-26,36,0],f:34},b:{az:-6,el:7,R:152,t:[-24,38,0],f:34}}};
export const SOR=["skup1","hram1","skup2","hram2","skup3","hram3","skup4"];
export function modell(r,ctex){
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,16/9,1,4000);sc.fog=new THREE.Fog(0x1B2342,190,1250);
  /* ég: késő alkonyat, csillagok */
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(3000,48,32),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,map:ctex(8,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,"#030716"],[.28,"#07102C"],[.42,"#111E48"],[.47,"#27305C"],[.494,"#4A3F62"],[.503,"#1B2342"],[1,"#0A0F20"]].forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,w,h);})})));
  {const p=[];for(let i=0;i<700;i++){const a=rr()*6.283,y=.12+rr()*.85,k=Math.sqrt(1-y*y);p.push(2800*k*Math.cos(a),2800*y,2800*k*Math.sin(a));}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));sc.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xBFD0FF,size:1.6,sizeAttenuation:false,transparent:true,opacity:.55,fog:false,depthWrite:false})));}
  const dot=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);});
  /* a környező város: házak világító ablakokkal, utcafények */
  const win=(c,w,lit,base)=>ctex(c*20,w*20,(x,W,H)=>{x.fillStyle=base;x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(255,170,90,0)");g.addColorStop(1,"rgba(255,165,85,.30)");x.fillStyle=g;x.fillRect(0,0,W,H);for(let i=0;i<c;i++)for(let j=0;j<w;j++){const on=rr()<lit;x.globalAlpha=on?.45+rr()*.5:1;x.fillStyle=on?["#FFC879","#FFDCA4","#FFB765","#EDEAE0"][Math.floor(rr()*4)]:"rgba(4,6,14,.75)";x.fillRect(i*20+6,j*20+4,8,12);x.globalAlpha=1;}});
  const TX=[win(9,6,.24,"#232536"),win(7,7,.30,"#2B2630"),win(8,14,.27,"#1C2236")],roof=new THREE.MeshBasicMaterial({color:0x14161F}),bg=new THREE.BoxGeometry(1,1,1);bg.translate(0,.5,0);
  function varos(szabad){const g=new THREE.Group(),L=[[],[],[]],lp=[],lc=[];
    for(let x=-1100;x<=1100;x+=46)for(let z=-1500;z<=420;z+=40){const X=x+(rr()-.5)*14,Z=z+(rr()-.5)*12;if(szabad(X,Z)||rr()<.1)continue;const t=rr()<.05;L[t?2:Math.floor(rr()*2)].push([X,Z,t?20:27+rr()*14,t?36+rr()*34:13+rr()*13,t?20:22+rr()*12,(rr()-.5)*.3,.6+rr()*.45]);
      for(let k=0;k<2;k++){lp.push(X+22+rr()*4,7,Z+(rr()-.5)*36);const c=rr()<.72?[1,.66,.30]:[.95,.92,.85];lc.push(...c);}}
    const m=new THREE.Matrix4(),qt=new THREE.Quaternion(),ax=V(0,1,0),c=new THREE.Color();
    L.forEach((A,k)=>{const f=new THREE.MeshBasicMaterial({map:TX[k]}),im=new THREE.InstancedMesh(bg,[f,f,roof,roof,f,f],A.length);A.forEach((a,n)=>{qt.setFromAxisAngle(ax,a[5]);m.compose(V(a[0],-.5,a[1]),qt,V(a[2],a[3],a[4]));im.setMatrixAt(n,m);im.setColorAt(n,c.setRGB(a[6],a[6]*.96,a[6]*.9));});im.frustumCulled=false;g.add(im);});
    const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(lp,3));G.setAttribute("color",new THREE.Float32BufferAttribute(lc,3));const P=new THREE.Points(G,new THREE.PointsMaterial({size:7,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));P.frustumCulled=false;g.add(P);
    const gr=new THREE.Mesh(new THREE.CircleGeometry(2600,64),new THREE.MeshBasicMaterial({color:0x10131C}));gr.rotation.x=-Math.PI/2;gr.position.y=-.6;g.add(gr);return g;}
  /* lobogó zászlók */
  const ZT=ctex(768,512,(x,w,h)=>{["#C6363C","#0C4076","#F2F2F2"].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*h/3,w,h/3+1);});}),fT={value:0};
  {const im=new Image();im.onload=()=>{const x=ZT.image.getContext("2d"),H=330,W=H*im.width/im.height;x.drawImage(im,768*.36-W/2,256-H/2-14,W,H);ZT.needsUpdate=true;};im.src="assets/rs/cimer.png";}
  const zM=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:fT,m:{value:ZT}},vertexShader:"uniform float t;varying vec2 u;varying float s;void main(){u=uv;vec3 p=position;float k=uv.x,f=p.x*1.15-t*4.6+modelMatrix[3].x;p.z+=sin(f)*.34*k+sin(f*1.9+uv.y*2.)*.12*k;p.y-=k*k*.35;s=.78+.26*cos(f)*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",fragmentShader:"uniform sampler2D m;varying vec2 u;varying float s;void main(){gl_FragColor=vec4(texture2D(m,u).rgb*s*.82,1.);\n#include <colorspace_fragment>\n}"});
  const zaszlo=(g,x,y,z,w,ry)=>{const G=new THREE.PlaneGeometry(w,w*2/3,24,6);G.translate(w/2,-w/3,0);const m=new THREE.Mesh(G,zM);m.position.set(x,y,z);m.rotation.y=ry||0;m.frustumCulled=false;g.add(m);};
  /* forgalom az úton */
  const AU=[];function forgalom(g){const n=26,p=new Float32Array(n*12),c=new Float32Array(n*12),bm=new THREE.InstancedMesh(new THREE.BoxGeometry(4.3,1.25,1.8),new THREE.MeshBasicMaterial({color:0x12151E}),n),S=[];for(let i=0;i<n;i++){const l=i%4,ir=l<2?1:-1;S.push({x:(rr()-.5)*300,z:[52,58,71,77][l],v:ir*(9+rr()*5)});for(let k=0;k<4;k++)c.set(k<2?[1.6,1.45,1.1]:[1.3,.06,.04],i*12+k*3);}
    const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(p,3));G.setAttribute("color",new THREE.BufferAttribute(c,3));const P=new THREE.Points(G,new THREE.PointsMaterial({size:1.5,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));P.frustumCulled=bm.frustumCulled=false;g.add(P,bm);const m=new THREE.Matrix4();
    AU.push(dt=>{S.forEach((a,i)=>{a.x+=a.v*dt;if(a.x>150)a.x=-150;if(a.x<-150)a.x=150;m.makeTranslation(a.x,.72,a.z);bm.setMatrixAt(i,m);const d=Math.sign(a.v);for(let k=0;k<4;k++)p.set([a.x+(k<2?1:-1)*d*2.2,.75,a.z+(k%2?.65:-.65)],i*12+k*3);});G.attributes.position.needsUpdate=true;bm.instanceMatrix.needsUpdate=true;});}
  /* tűzijáték */
  const FW=[];const fM=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{a:{value:9},c:{value:new THREE.Color()},o:{value:V(0,0,0)}},vertexShader:"uniform float a;uniform vec3 o;attribute float k;varying float f;void main(){float t=max(0.,a-k*.055);float e=(1.-exp(-t*1.9))/1.9;vec3 p=o+position*e*34.-vec3(0.,t*t*2.6,0.);f=(1.-k*.16)*(1.-smoothstep(1.1,2.5,a))*step(.0001,a-k*.055);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=(1.-k*.12)*1500./-v.z;gl_Position=projectionMatrix*v;}",fragmentShader:"uniform vec3 c;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float g=max(0.,1.-d);gl_FragColor=vec4(mix(c,vec3(1.),g*g*.6)*g*g*f*1.5,1.);}"});
  {const n=190,p=[],k=[];for(let i=0;i<n;i++){const y=rr()*2-1,a=rr()*6.283,s=Math.sqrt(1-y*y),v=.82+rr()*.2;for(let j=0;j<6;j++){p.push(s*Math.cos(a)*v,y*v,s*Math.sin(a)*v);k.push(j);}}const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(p,3));G.setAttribute("k",new THREE.Float32BufferAttribute(k,1));for(let i=0;i<9;i++){const m=new THREE.Points(G,fM());m.frustumCulled=false;m.visible=false;sc.add(m);FW.push(m);}}
  let fwN=0,fwI=0,szin=["#ffffff"];
  /* modellek betöltése */
  const H={},L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),TL=new THREE.TextureLoader(),tex=u=>new Promise((j,n)=>TL.load(u,t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;j(t);},undefined,n));
  async function tolt(h){const U="assets/adas/modell/"+h,[g,e,t]=await Promise.all([L.loadAsync(U+".glb?v=1"),tex(U+"-epulet.webp?v=1"),tex(U+"-ter.webp?v=1")]);const G=new THREE.Group();
    g.scene.traverse(o=>{if(!o.isMesh)return;const n=(o.name+" "+(o.parent&&o.parent.name)).toLowerCase();o.material=/lomb/.test(n)?new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}):new THREE.MeshBasicMaterial({map:/epulet/.test(n)?e:t,color:new THREE.Color(1.18,1.18,1.18),side:THREE.DoubleSide});o.frustumCulled=false;});
    G.add(g.scene);G.add(varos(h==="skup"?(x,z)=>(Math.abs(x)<150&&z>-105&&z<100)||(z>85&&Math.abs(x)<260):(x,z)=>(Math.abs(x)<185&&z>-165&&z<205)||(z>190&&Math.abs(x)<120)));
    if(h==="skup"){for(const s of[-1,1]){zaszlo(G,s*30,19.6,28.5,7.5,0);for(const z of[-4.4,-57.6])zaszlo(G,s*46.6,35.2,z,3.6,0);}forgalom(G);}
    G.visible=false;sc.add(G);H[h]=G;r.initTexture(e);r.initTexture(t);return G;}
  let on=null,p=0,d=8,T=0;const s=(a,b,k)=>a+(b-a)*k;
  function beall(){const k0=Math.min(1,p),k=k0*k0*(3-2*k0)*.6+k0*.4,a=on.a,b=on.b,t=V(s(a.t[0],b.t[0],k),s(a.t[1],b.t[1],k),s(a.t[2],b.t[2],k)),R=s(a.R,b.R,k),az=s(a.az,b.az,k)*D,el=s(a.el,b.el,k)*D;cam.position.set(t.x+Math.sin(az)*Math.cos(el)*R,Math.max(1.9,t.y+Math.sin(el)*R),t.z+Math.cos(az)*Math.cos(el)*R);cam.fov=s(a.f,b.f,k);cam.lookAt(t);cam.setViewOffset(1920,1080,0,on.tuz?0:60,1920,1080);cam.updateProjectionMatrix();}
  return {sc:sc,cam:cam,H:H,tolt:tolt,kesz:k=>!!(FEL[k]&&H[FEL[k].h]),
    ind(k,ms,sz){on=FEL[k];p=0;d=ms;if(sz)szin=[sz,sz,"#FFD27A","#ffffff"];Object.keys(H).forEach(h=>H[h].visible=h===on.h);FW.forEach(m=>m.visible=false);fwN=T+.3;beall();},
    lep(dt){if(!on)return;T+=dt;p+=dt/d;fT.value=T;beall();if(on.h==="skup")AU.forEach(f=>f(dt));
      if(on.tuz&&T>fwN){fwN=T+.28+Math.random()*.5;const m=FW[fwI++%FW.length],u=m.material.uniforms;u.a.value=0;u.c.value.set(szin[Math.floor(Math.random()*szin.length)]);u.o.value.set(-70+Math.random()*170,66+Math.random()*40,-60-Math.random()*70);m.visible=true;}FW.forEach(m=>{if(m.visible){m.material.uniforms.a.value+=dt;if(m.material.uniforms.a.value>2.6)m.visible=false;}});},
    meleg(comp){Object.values(H).forEach(g=>g.visible=true);FW.forEach(m=>m.visible=true);}};
}
