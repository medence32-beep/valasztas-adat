/* Belgrád-bevágások: a szerb parlament és a Szent Száva-templom saját 3D-modellje (Blenderben építve, esti díszkivilágítás a textúrákba számolva).
   A szerbstudio3d.js tölti be a második tesztoldalon. 1 egység = 1 méter, +z a főhomlokzat felé. */
import * as THREE from "../hu3d/lib/three.module.js";
import {GLTFLoader} from "../hu3d/lib/GLTFLoader.js";
import {MeshoptDecoder} from "../hu3d/lib/meshopt_decoder.module.js";
import {Reflector} from "../hu3d/lib/Reflector.js";
const V=(x,y,z)=>new THREE.Vector3(x,y,z),D=Math.PI/180;let q=977;const rr=()=>{q=(q*16807)%2147483647;return q/2147483647;};
export const FEL={
 skup1:{h:"skup",n:"A szerb parlament",a:{az:-37,el:1.2,R:156,t:[-2,29,2],f:31},b:{az:-26,el:1.6,R:126,t:[1,30,2],f:31}},
 hram1:{h:"hram",n:"A Szent Száva-templom",a:{az:-38,el:21,R:235,t:[0,38,0],f:32},b:{az:-14,el:13,R:196,t:[0,40,0],f:32}},
 skup2:{h:"skup",n:"A szerb parlament",a:{az:42,el:23,R:205,t:[0,24,-14],f:32},b:{az:17,el:14,R:164,t:[0,27,-12],f:32}},
 hram2:{h:"hram",n:"A Szent Száva-templom",a:{az:4,el:-11,R:196,t:[0,40,0],f:33},b:{az:1,el:-15,R:152,t:[0,41,0],f:33}},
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
  /* a környező város: 15 háztípus zárt sorú tömbökben, utcák, lámpák, parkok, távolabb lakótelepek; a hatáskeltő egyformaság ellen minden ház mérete és árnyalata kicsit más */
  const HZ={a1:[18,13],a2:[16,12],a3:[20,13],a6:[13,10],a7:[17,13],a9:[19,13],a10:[20,16],a12:[15,12],a13:[22,14],a14:[17,12],a4:[30,12],a5:[19,19],a11:[46,12],u1:[24,18],u2:[30,20]},BENT=["a1","a2","a3","a7","a9","a12","a13","a14","a1","a7","a13","a10"],KINT=["a2","a6","a7","a12","a14","a9","a3","a6"];
  let VG=null,VT=null;
  function varos(h,szabad,park,Z0,Z1){const g=new THREE.Group(),I={},lp=[],lc=[],fa=[],uv=[];const M=new THREE.MeshBasicMaterial({map:VT,side:THREE.DoubleSide,color:new THREE.Color(.92,.92,.92)}),qt=new THREE.Quaternion(),Y=V(0,1,0),m=new THREE.Matrix4();
    const rak=(k,x,z,ry,sx,sy)=>{const n=k+(HZ[k]?(Math.hypot(x,z)<430?"_0":"_1"):"");(I[n]=I[n]||[]).push([x,z,ry,sx||1,sy||1,.72+rr()*.42,rr()]);};
    const lampa=(x,z)=>{lp.push(x,7.2,z);const c=rr()<.8?[1,.64,.30]:[.92,.92,.88];lc.push(...c);uv.push([x,z,c[2]>.5]);};
    const G=4096,SZ=2900,K=G/SZ,cx0=0,cz0=(Z0+Z1)/2;const tex=ctex(G,G,x=>{x.fillStyle="#12141b";x.fillRect(0,0,G,G);});const C=tex.image.getContext("2d"),P=(x,z)=>[(x-cx0)*K+G/2,(z-cz0)*K+G/2];
    const tomb=(cx,cz,w,d)=>{const tav0=Math.hypot(cx,cz),r=rr();if(szabad(cx,cz,w/2,d/2))return;let [px,pz]=P(cx-w/2-4,cz-d/2-4);C.fillStyle="#2a2a2e";C.fillRect(px,pz,(w+8)*K,(d+8)*K);[px,pz]=P(cx-w/2,cz-d/2);C.fillStyle=r<.09||park(cx,cz)?"#10170f":"#16171b";C.fillRect(px,pz,w*K,d*K);
      for(let x=-w/2;x<=w/2;x+=27){lampa(cx+x,cz-d/2-5);lampa(cx+x+13,cz+d/2+5);}for(let z=-d/2+14;z<d/2;z+=27){lampa(cx-w/2-5,cz+z);lampa(cx+w/2+5,cz+z);}
      if(r<.09||park(cx,cz)){const n=Math.round(w*d/210);for(let i=0;i<n;i++)fa.push([cx+(rr()-.5)*w*.94,cz+(rr()-.5)*d*.92]);return;}
      if(tav0>520&&r<.36){/* lakótelep */const n=2+Math.floor(rr()*2);for(let i=0;i<n;i++){const z=cz-d/2+(i+.5)*d/n;if(rr()<.45){rak("a5",cx-w*.26,z,0,1,.8+rr()*.45);rak("a5",cx+w*.26,z,0,1,.8+rr()*.45);}else rak(rr()<.6?"a11":"a4",cx+(rr()-.5)*10,z,rr()<.5?0:Math.PI,1,.75+rr()*.4);}for(let i=0;i<9;i++)fa.push([cx+(rr()-.5)*w,cz+(rr()-.5)*d]);return;}
      if(r>.95&&tav0>560){rak(rr()<.5?"u1":"u2",cx-w*.2,cz,rr()<.5?0:Math.PI);rak(rr()<.5?"u1":"u2",cx+w*.24,cz,rr()<.5?0:Math.PI,1,.8+rr()*.5);return;}
      const T=tav0>640&&rr()<.4?KINT:BENT;const sor=(L,fx)=>{let u=0;while(L-u>9){let k=T[Math.floor(rr()*T.length)],W=HZ[k][0],s=.94+rr()*.12;if(L-u-W*s<9){for(let q=0;q<8;q++){k=T[Math.floor(rr()*T.length)];W=HZ[k][0];if(W<=(L-u)*1.15)break;}s=(L-u)/W;if(s>1.45||s<.62){break;}}fx(k,u+W*s/2,HZ[k][1],s);u+=W*s;}};
      sor(w,(k,u,D,s)=>rak(k,cx-w/2+u,cz+d/2-D/2,0,s,.90+rr()*.22));sor(w,(k,u,D,s)=>rak(k,cx+w/2-u,cz-d/2+D/2,Math.PI,s,.90+rr()*.22));
      const B=d-29;if(B>13){sor(B,(k,u,D,s)=>rak(k,cx+w/2-D/2,cz+B/2-u,Math.PI/2,s,.90+rr()*.22));sor(B,(k,u,D,s)=>rak(k,cx-w/2+D/2,cz-B/2+u,-Math.PI/2,s,.90+rr()*.22));}
      for(let i=0;i<4;i++)if(rr()<.7)fa.push([cx+(rr()-.5)*(w-34),cz+(rr()-.5)*(d-34)]);};
    let X=-1290;while(X<1290){const w=74+rr()*44;let z=Z0+rr()*40;while(z<Z1){const d=60+rr()*36;tomb(X+w/2,z+d/2,w,d);z+=d+(rr()<.2?24:15);}X+=w+(rr()<.25?30:17);}
    /* a tér és az első házak közti sáv: park sétányokkal, fákkal, lámpákkal */
    const foglalt=(x,z)=>h==="skup"?(Math.abs(x)<143&&z>-93&&z<87)||(Math.abs(x-187)<33&&Math.abs(z+62)<64)||(Math.abs(x-128)<46&&Math.abs(z+226)<34)||(z>87&&z<96):(Math.abs(x)<172&&z>-152&&z<192)||(Math.abs(x)<19&&z>150);
    for(let x=-360;x<360;x+=13)for(let z=Z0<-1500?-330:-230;z<(h==="skup"?200:345);z+=13){const X=x+rr()*8,Z=z+rr()*8;if(foglalt(X,Z)||!szabad(X,Z,7,7))continue;const [a,b]=P(X,Z);const q=C.createRadialGradient(a,b,2,a,b,20);q.addColorStop(0,"rgba(20,29,17,.95)");q.addColorStop(1,"rgba(20,29,17,0)");C.fillStyle=q;C.fillRect(a-20,b-20,40,40);if(rr()<.50)fa.push([X,Z]);else if(rr()<.42)lampa(X,Z);}
    /* földszint: járdák és a lámpák fénykörei */
    C.globalCompositeOperation="lighter";uv.forEach(([x,z,k])=>{const [a,b]=P(x,z),q=C.createRadialGradient(a,b,0,a,b,21);q.addColorStop(0,k?"rgba(120,125,120,.40)":"rgba(150,92,42,.46)");q.addColorStop(1,"rgba(0,0,0,0)");C.fillStyle=q;C.fillRect(a-21,b-21,42,42);});C.globalCompositeOperation="source-over";tex.needsUpdate=true;
    const gr=new THREE.Mesh(new THREE.PlaneGeometry(SZ,SZ),new THREE.MeshBasicMaterial({map:tex}));gr.rotation.x=-Math.PI/2;gr.position.set(cx0,-.55,cz0);g.add(gr);const al=new THREE.Mesh(new THREE.CircleGeometry(3300,48),new THREE.MeshBasicMaterial({color:0x12131C}));al.rotation.x=-Math.PI/2;al.position.y=-1.2;g.add(al);
    const c=new THREE.Color();Object.keys(I).forEach(k=>{if(!VG[k])return;const A=I[k],im=new THREE.InstancedMesh(VG[k],M,A.length);A.forEach((a,n)=>{qt.setFromAxisAngle(Y,a[2]);m.compose(V(a[0],-.5,a[1]),qt,V(a[3],a[4],1));im.setMatrixAt(n,m);im.setColorAt(n,c.setRGB(a[5]*(1.02+a[6]*.06),a[5],a[5]*(1.02-a[6]*.12)),k[0]==="u"&&im.setColorAt(n,c.multiplyScalar(.5)));});im.computeBoundingSphere();g.add(im);});
    [1,2,3].forEach(k=>{const A=fa.filter((_,i)=>i%3===k-1),im=new THREE.InstancedMesh(VG["fa"+k],M,A.length);A.forEach((a,n)=>{const e=.75+rr()*.5;qt.setFromAxisAngle(Y,rr()*6.28);m.compose(V(a[0],-.5,a[1]),qt,V(e,e,e));im.setMatrixAt(n,m);im.setColorAt(n,c.setScalar(.55+rr()*.5));});im.computeBoundingSphere();g.add(im);});
    const L=new THREE.BufferGeometry();L.setAttribute("position",new THREE.Float32BufferAttribute(lp,3));L.setAttribute("color",new THREE.Float32BufferAttribute(lc,3));const pt=new THREE.Points(L,new THREE.PointsMaterial({size:4.6,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.95}));pt.frustumCulled=false;g.add(pt);
    const kul=(n,x,z,ry,s,y)=>{const o=new THREE.Mesh(VG[n],M);o.position.set(x,y==null?-.5:y,z);o.rotation.y=ry||0;o.scale.setScalar(s||1);g.add(o);};
    if(h==="skup"){kul("posta",187,-62,-Math.PI/2);kul("mark",128,-226,-Math.PI/2,1.12);kul("avala",760,-2150,0,.62,34);}
    else{kul("konyvtar",139,-8,-Math.PI/2);kul("beogradjanka",-250,900,Math.PI,1);kul("genex",330,1950,Math.PI,1.25);kul("kula",-60,1330,Math.PI,1.05);kul("ada",620,1500,2.5,1.15);}
    return tav(g);}
  /* nedves burkolat: halvány, hullámzó tükörkép a tér fölött (csak az épület és a lámpák látszanak benne) */
  const NED={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:"uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader:`uniform sampler2D tDiffuse;varying vec4 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=u.xy/u.w;vec2 j=vec2(n(w.xz*1.7)-.5,n(w.xz*1.7+31.)-.5)*.007+vec2(n(w.xz*9.)-.5,n(w.xz*9.+11.)-.5)*.004;vec3 c=vec3(0.);float s=0.;for(int i=-4;i<=4;i++){float f=float(i),k=exp(-f*f*.12);c+=min(texture2D(tDiffuse,q+j+vec2(0.,f*.0052)).rgb,vec3(1.2))*k;s+=k;}c/=s;
     vec3 v=normalize(cameraPosition-w);float fr=mix(.05,.75,pow(1.-clamp(v.y,0.,1.),3.5));float wet=smoothstep(.30,.72,n(w.xz*.11)*.6+n(w.xz*.42)*.4);gl_FragColor=vec4(c*fr*(.30+.70*wet)*.80,1.);\n#include <colorspace_fragment>\n}`};
  function nedves(g,w,d,z){const m=new Reflector(new THREE.PlaneGeometry(w,d),{textureWidth:1280,textureHeight:720,clipBias:.003,shader:NED});m.material.transparent=true;m.material.depthWrite=false;m.material.blending=THREE.AdditiveBlending;m.rotation.x=-Math.PI/2;m.position.set(0,.035,z);m.renderOrder=3;g.add(m);}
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
  let LT=null;
  async function kozos(){if(VG)return;const U="assets/adas/modell/",[g,t,l]=await Promise.all([L.loadAsync(U+"varos.glb?v=2"),tex(U+"varos.webp?v=2"),tex(U+"lomb.webp?v=2")]);const O={};g.scene.traverse(o=>{if(o.isMesh)O[(o.name||o.parent.name).replace(/\W.*$/,"")]=o.geometry;});VT=t;LT=l;VG=O;}
  const viz=m=>{m.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace("#include <map_fragment>","vec4 q_=texture2D(map,vMapUv);diffuseColor.rgb*=q_.rgb*1.75;diffuseColor.a*=q_.a;");};return m;};
  async function tolt(h){await kozos();const U="assets/adas/modell/"+h,[g,e,t,dz]=await Promise.all([L.loadAsync(U+".glb?v=2"),tex(U+"-epulet.webp?v=2"),tex(U+"-ter.webp?v=2"),fetch(U+"-disz.json?v=2").then(x=>x.json()).catch(()=>[])]);const G=new THREE.Group();
    g.scene.traverse(o=>{if(!o.isMesh)return;const n=(o.name+" "+(o.parent&&o.parent.name)).toLowerCase();o.material=/lomb/.test(n)?viz(new THREE.MeshBasicMaterial({vertexColors:true,map:LT,alphaTest:.42,side:THREE.DoubleSide})):new THREE.MeshBasicMaterial({map:/epulet/.test(n)?e:t,color:new THREE.Color(1.18,1.18,1.18),side:THREE.DoubleSide});o.frustumCulled=false;});
    G.add(g.scene);G.add(h==="skup"?varos(h,(x,z,a,b)=>(Math.abs(x)-a<146&&z+b>-92&&z-b<96)||(z>40&&Math.abs(x)<330&&z<190)||(x+a>146&&x-a<224&&z+b>-128&&z-b<8)||(x+a>66&&x-a<192&&z+b>-272&&z-b<-178),(x,z)=>(x>40&&x<340&&z<-120&&z>-360),-1900,420):varos(h,(x,z,a,b)=>(Math.abs(x)-a<172&&z+b>-152&&z-b<192)||(z>150&&Math.abs(x)<60&&z<330),(x,z)=>Math.abs(x)<150&&z>180&&z<420,-1050,1500));
    if(dz.length){const q=new THREE.BufferGeometry(),c=[];dz.forEach(()=>{const k=rr()<.8?[1,.72,.36]:[1,.88,.66];c.push(...k);});q.setAttribute("position",new THREE.Float32BufferAttribute(dz.flat(),3));q.setAttribute("color",new THREE.Float32BufferAttribute(c,3));const P=new THREE.Points(q,new THREE.PointsMaterial({size:.55,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));P.frustumCulled=false;G.add(P);}
    if(h==="skup"){for(const s of[-1,1]){zaszlo(G,s*30,19.6,28.5,7.5,0);for(const z of[-4.4,-57.6])zaszlo(G,s*46.6,35.2,z,3.6,0);}forgalom(G);nedves(G,280,130,19);}else nedves(G,136,190,60);
    G.visible=false;sc.add(G);H[h]=G;r.initTexture(e);r.initTexture(t);return G;}
  let on=null,p=0,d=8,T=0;const s=(a,b,k)=>a+(b-a)*k;
  function beall(){const k0=Math.min(1,p),k=k0*k0*(3-2*k0)*.6+k0*.4,a=on.a,b=on.b,t=V(s(a.t[0],b.t[0],k),s(a.t[1],b.t[1],k),s(a.t[2],b.t[2],k)),R=s(a.R,b.R,k),az=s(a.az,b.az,k)*D,el=s(a.el,b.el,k)*D;cam.position.set(t.x+Math.sin(az)*Math.cos(el)*R,Math.max(1.9,t.y+Math.sin(el)*R),t.z+Math.cos(az)*Math.cos(el)*R);cam.fov=s(a.f,b.f,k);cam.lookAt(t);cam.setViewOffset(1920,1080,0,on.tuz?0:60,1920,1080);cam.updateProjectionMatrix();}
  return {sc:sc,cam:cam,H:H,tolt:tolt,kesz:k=>!!(FEL[k]&&H[FEL[k].h]),
    ind(k,ms,sz){on=FEL[k];p=0;d=ms;if(sz)szin=[sz,sz,"#FFD27A","#ffffff"];Object.keys(H).forEach(h=>H[h].visible=h===on.h);FW.forEach(m=>m.visible=false);fwN=T+.3;beall();},
    lep(dt){if(!on)return;T+=dt;p+=dt/d;fT.value=T;eg.uniforms.t.value=T;beall();if(on.h==="skup")AU.forEach(f=>f(dt));
      if(on.tuz&&T>fwN){fwN=T+.28+Math.random()*.5;const m=FW[fwI++%FW.length],u=m.material.uniforms;u.a.value=0;u.c.value.set(szin[Math.floor(Math.random()*szin.length)]);u.o.value.set(-70+Math.random()*170,66+Math.random()*40,-60-Math.random()*70);m.visible=true;}FW.forEach(m=>{if(m.visible){m.material.uniforms.a.value+=dt;if(m.material.uniforms.a.value>2.6)m.visible=false;}});},
    meleg(comp){Object.values(H).forEach(g=>g.visible=true);FW.forEach(m=>m.visible=true);}};
}
