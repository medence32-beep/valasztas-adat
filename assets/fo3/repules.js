/* Voksmérő – „Repülés”: görgetéssel vezérelt 3D földgömb, a választások országai valódi adatokból emelkednek ki */
import * as T from "../hu3d/lib/three.module.js";
const FO=window.FO,MOB=FO.mobil,NY=FO.nyugi,cv=document.getElementById("gomb"),R=Math.PI/180;
const jel=document.documentElement;
let ren;try{ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});}catch(e){jel.classList.add("nincs3d");throw e;}
ren.setPixelRatio(Math.min(devicePixelRatio||1,MOB?1.6:2));ren.setClearColor(0x04050d,1);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.002,60);
const dir=(la,lo)=>new T.Vector3(Math.cos(la*R)*Math.sin(lo*R),Math.sin(la*R),Math.cos(la*R)*Math.cos(lo*R));
const NAP=dir(38,62).normalize();
/* ---- csillagok ---- */
{const n=MOB?900:2200,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const v=new T.Vector3().randomDirection().multiplyScalar(30);p.set([v.x,v.y,v.z],i*3);s[i]=Math.random();}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("s",new T.BufferAttribute(s,1));
 sc.add(new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"attribute float s;varying float a;void main(){a=.25+.75*s*s*s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=1.2+s*s*2.6;}",fragmentShader:"varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.8,.87,1.),a*smoothstep(.5,.1,d));}"})));}
/* ---- óceán + légkör ---- */
const U={nap:{value:NAP},t:{value:0},kie:{value:0}};
const GL="uniform vec3 nap;uniform float kie;";
sc.add(new T.Mesh(new T.SphereGeometry(.9965,128,96),new T.ShaderMaterial({uniforms:U,vertexShader:"varying vec3 n,w;void main(){n=normalize(position);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
 fragmentShader:GL+"varying vec3 n,w;void main(){vec3 v=normalize(cameraPosition-w);float d=dot(n,nap),f=pow(1.-max(dot(n,v),0.),3.2);vec3 c=mix(vec3(.012,.02,.055),vec3(.03,.10,.24),smoothstep(-.35,.8,d));vec3 h=normalize(nap+v);c+=vec3(1.,.72,.45)*pow(max(dot(n,h),0.),60.)*.35*smoothstep(0.,.3,d);c+=mix(vec3(.10,.20,.55),vec3(.35,.62,1.),smoothstep(-.3,.5,d))*f*.85;c*=1.-kie*.45;gl_FragColor=vec4(c,1.);}"})));
sc.add(new T.Mesh(new T.SphereGeometry(1.16,96,64),new T.ShaderMaterial({uniforms:U,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:"varying vec3 n,w;void main(){n=normalize(position);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
 fragmentShader:GL+"varying vec3 n,w;void main(){vec3 v=normalize(w-cameraPosition);vec3 q=cameraPosition-v*dot(cameraPosition,v);float r=length(q);float a=exp(-max(r-.996,0.)*30.)*smoothstep(1.16,1.08,r);vec3 m=normalize(q);float d=dot(m,nap);vec3 c=mix(vec3(.10,.16,.50),vec3(.36,.62,1.),smoothstep(-.5,.5,d));c=mix(c,vec3(1.,.55,.28),smoothstep(.25,-.12,abs(d-.02))*.75*smoothstep(-.4,.1,d));gl_FragColor=vec4(c*a*(.25+.95*smoothstep(-.75,.45,d))*(1.-kie*.7),1.);}"})));
/* ---- adatok ---- */
const fok="vec3 fok(vec2 l,float r){float a=l.y*.017453293,o=l.x*.017453293;return vec3(cos(a)*sin(o),sin(a),cos(a)*cos(o))*r;}";
const be=async()=>{const[M,b]=await Promise.all([fetch("assets/fo3/fold.json?v=3").then(r=>r.json()),fetch("assets/fo3/fold.bin?v=3").then(r=>{if(!r.ok)throw 0;return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();})]);return[M,b];};
const OR={};let M,kozep={},ossz=[];
function vilag(m,b){
 const v=new Int16Array(b,m.v[0],m.v[1]),c=new Uint8Array(b,m.c[0],m.c[1]),n=c.length,sz=new Float32Array(n),su={};
 const VL=window.VALASZTAS,kesz={};VL.list.forEach(x=>{if(x.ready)kesz[x.en]=1;});const AL={"United States of America":"United States","Bosnia and Herz.":"Bosnia & Herzegovina","S. Sudan":"South Sudan","Dem. Rep. Congo":"Congo - Kinshasa"};
 const ny=m.nev.map(x=>AL[x[1]]||x[1]);for(let i=0;i<n;i++){const k=c[i],a=su[k]||(su[k]=[0,0,0,0]),p=dir(v[i*2+1]*180/32767,v[i*2]*180/32767);a[0]+=p.x;a[1]+=p.y;a[2]+=p.z;sz[i]=kesz[ny[k]]?1:.0+((k*37)%11)/40;}
 ny.forEach((x,k)=>{if(su[k])kozep[x]=new T.Vector3(su[k][0],su[k][1],su[k][2]).normalize();});
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute("l",new T.BufferAttribute(v,2,true));g.setAttribute("k",new T.BufferAttribute(sz,1));g.setIndex(new T.BufferAttribute(new Uint32Array(b,m.i[0],m.i[1]),1));g.boundingSphere=new T.Sphere(new T.Vector3(),2);
 const me=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:fok+"attribute vec2 l;attribute float k;varying vec3 n,w;varying float q;void main(){n=fok(l*180.,1.);w=n;q=k;gl_Position=projectionMatrix*viewMatrix*vec4(n,1.);}",
  fragmentShader:GL+"varying vec3 n,w;varying float q;void main(){vec3 v=normalize(cameraPosition-w);float d=dot(n,nap),f=pow(1.-max(dot(n,v),0.),3.);vec3 a=mix(vec3(.055,.075,.15),vec3(.20,.29,.47),smoothstep(-.3,.75,d))*(1.+q*.45*step(q,.5));vec3 k=mix(vec3(.22,.33,.60),vec3(.62,.78,1.),smoothstep(-.3,.75,d));a=mix(a,k,step(.6,q)*(1.-kie*.75));a+=vec3(1.,.5,.25)*smoothstep(.16,.0,abs(d+.02))*.10;a+=vec3(.30,.50,.95)*f*.5;a*=1.-kie*.42;gl_FragColor=vec4(a,1.);}"}));me.frustumCulled=false;sc.add(me);
 const lg=new T.BufferGeometry(),lv=new Int16Array(b,m.l[0],m.l[1]);lg.setAttribute("position",new T.BufferAttribute(new Float32Array(lv.length/2*3),3));lg.setAttribute("l",new T.BufferAttribute(lv,2,true));
 const li=new T.LineSegments(lg,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:fok+"attribute vec2 l;varying vec3 n;void main(){n=fok(l*180.,1.0006);gl_Position=projectionMatrix*viewMatrix*vec4(n,1.);}",fragmentShader:GL+"varying vec3 n;void main(){float d=dot(n,nap);gl_FragColor=vec4(vec3(.45,.62,1.),(.10+.26*smoothstep(-.4,.6,d))*(1.-kie*.5));}"}));li.frustumCulled=false;sc.add(li);}
function orszag(k,m,b,mag){
 const v=new Uint16Array(b,m.v[0],m.v[1]),g8=new Uint8Array(b,m.g[0],m.g[1]),ix=new Uint16Array(b,m.i[0],m.i[1]),n=m.r.length,g=new T.BufferGeometry();
 g.setAttribute("position",new T.BufferAttribute(new Float32Array(g8.length/2*3),3));g.setAttribute("l",new T.BufferAttribute(v,2,true));g.setAttribute("g",new T.BufferAttribute(g8,2));g.setIndex(new T.BufferAttribute(ix,1));
 const box=new T.Vector4(m.x[0],m.x[1],m.x[2]-m.x[0],m.x[3]-m.x[1]),re=[];for(let i=0;i<n;i++){const c=new T.Color(m.r[i].c);re.push(new T.Vector4(c.r,c.g,c.b,0));}
 const u={...U,box:{value:box},re:{value:re},mag:{value:mag},hv:{value:-1},el:{value:0}};
 const vs=fok+"attribute vec2 l,g;uniform vec4 box;uniform vec4 re["+n+"];uniform float mag;flat varying vec3 c;varying vec3 w;varying float tt;flat varying float id;void main(){int i=int(g.x+.5);vec4 r=re[i];c=r.rgb;id=g.x;tt=g.y;w=fok(box.xy+l*box.zw,1.0008+g.y*r.a*mag+EXTRA);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}";
 const me=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:vs.replace("EXTRA","0.").replace(/varying/g,"varying"),fragmentShader:"uniform vec3 nap;uniform float hv,el;flat varying vec3 c;varying vec3 w;varying float tt;flat varying float id;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));vec3 v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;vec3 up=normalize(w);float top=smoothstep(.6,.95,dot(n,up));vec3 L=normalize(up*.62+normalize(cross(vec3(0.,1.,0.),up))*(-.62)+vec3(0.,.5,0.));float d=max(dot(n,L),0.);vec3 a=c*(.20+.95*d);vec3 sd=c*(.10+.34*tt+.22*d);a=mix(sd,a,top);vec3 h=normalize(L+v);a+=vec3(1.,.95,.9)*pow(max(dot(n,h),0.),40.)*.18;a+=c*pow(1.-max(dot(n,v),0.),3.)*.35;if(abs(id-hv)<.5)a=mix(a,vec3(1.),.42);gl_FragColor=vec4(a,1.);\n#include <colorspace_fragment>\n}"}));me.frustumCulled=false;me.visible=false;sc.add(me);
 const e=[];for(let i=0;i<ix.length;i+=3){const a=ix[i],y=ix[i+1],z=ix[i+2];if(g8[a*2+1]&&!g8[y*2+1]&&g8[z*2+1])e.push(a,z);}
 const eg=new T.BufferGeometry();["position","l","g"].forEach(q=>eg.setAttribute(q,g.getAttribute(q)));eg.setIndex(e);
 const li=new T.LineSegments(eg,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:vs.replace("EXTRA","mag*.012"),fragmentShader:"uniform float el;flat varying vec3 c;varying vec3 w;varying float tt;flat varying float id;void main(){gl_FragColor=vec4(mix(c,vec3(1.),.72),.62*el);\n#include <colorspace_fragment>\n}"}));li.frustumCulled=false;li.visible=false;sc.add(li);
 const cx=(m.box[0]+m.box[2])/2,cy=(m.box[1]+m.box[3])/2;const ke=m.r.map(()=>[0,0,0]);for(let i=0;i<g8.length;i+=2){if(!g8[i+1])continue;const q=ke[g8[i]];q[0]+=m.x[0]+v[i]/65535*(m.x[2]-m.x[0]);q[1]+=m.x[1]+v[i+1]/65535*(m.x[3]-m.x[1]);q[2]++;}
 const dl=m.r.map((r,i)=>ke[i][2]?Math.min(1,Math.hypot((ke[i][0]/ke[i][2]-cx)*Math.cos(cy*R),ke[i][1]/ke[i][2]-cy)/((m.box[3]-m.box[1])*.75)):.5);
 OR[k]={me,li,u,re,m,a:0,cel:0,dl,v,g8,ix,ke,mag};}
/* ---- fénypillérek: közelgő választások ---- */
const PI=[];const cimk=document.getElementById("cimkek");
function pillerek(L){L.slice(0,9).forEach((e,i)=>{const p=kozep[e.en];if(!p)return;const h=.05+.17*Math.exp(-e.k/38),q=new T.Mesh(new T.CylinderGeometry(.0016,.0016,h,8,1,true).translate(0,h/2,0),new T.ShaderMaterial({uniforms:{a:{value:0},h:{value:h},s:{value:new T.Color(e.c==="RS"?"#ff6b4a":"#ffd9a0")}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:"varying float y;uniform float h;uniform float a;void main(){y=position.y/h;vec3 p=position;p.y*=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",fragmentShader:"varying float y;uniform float a;uniform vec3 s;void main(){gl_FragColor=vec4(s*(1.15-y*.8)*1.5,a*(1.-y*.55));}"}));
   q.position.copy(p);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p);sc.add(q);const el=document.createElement("a");el.href=e.href;el.className="cim"+(e.c==="RS"?" fo":"");el.innerHTML="<b>"+e.nap+"</b><span>"+FO.esc(e.nev)+"</span>";cimk.appendChild(el);PI.push({q,p,h,el,i,rs:e.c==="RS"});});}
/* ---- kamera-állomások ---- */
const AL={ // fok, távolság, dőlés, jobbra tolás
 nyito:{la:34,lo:28,d:2.75,dol:.0,x:.23,y:0},rs:{la:44.05,lo:20.85,d:.205,dol:.86,x:.22,y:-.02,o:"rs"},hu:{la:47.05,lo:19.5,d:.235,dol:.88,x:.2,y:-.02,o:"hu"},es:{la:39.9,lo:-3.3,d:.42,dol:.82,x:.2,y:-.02,o:"es"},us:{la:37.6,lo:-96,d:1.5,dol:.6,x:.215,y:-.02,o:"us"},vege:{la:14,lo:24,d:2.95,dol:0,x:.0,y:.0}};
const AT=[...document.querySelectorAll("[data-al]")].map(e=>({e,k:e.dataset.al}));let W=1,Hh=1,keskeny=false;
function meret(){W=innerWidth;Hh=innerHeight;keskeny=W/Hh<1.05;ren.setSize(W,Hh,false);cam.aspect=W/Hh;AT.forEach(a=>{const r=a.e.getBoundingClientRect();a.y=r.top+scrollY+r.height/2-Hh/2;});vanMit=30;}
const sim=t=>t*t*t*(t*(t*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t;
let pos=0,cel=0,ido=0,vanMit=60,mx=0,my=0,smx=0,smy=0,forog=0;
const _p=new T.Vector3(),_n=new T.Vector3(),_e=new T.Vector3(),_c=new T.Vector3(),_u=new T.Vector3();
function kamera(){
 const f=Math.max(0,Math.min(AT.length-1,pos)),i=Math.min(AT.length-2,Math.floor(f)),tt=f-i,h=.16,t=sim(Math.max(0,Math.min(1,(tt-h)/(1-2*h)))),a=AL[AT[i].k],b=AL[AT[i+1].k];
 const A=dir(a.la,a.lo+(a.dol?0:forog)),B=dir(b.la,b.lo+(b.dol?0:forog)),w=A.angleTo(B);if(w<1e-4)_p.copy(A);else _p.copy(A).multiplyScalar(Math.sin((1-t)*w)/Math.sin(w)).addScaledVector(B,Math.sin(t*w)/Math.sin(w));_p.normalize();
 const kk=keskeny?1.75:Math.max(1,1.62/(W/Hh));let da=a.d,db=b.d;if(a.dol)da*=kk;else if(keskeny)da*=1.45;if(b.dol)db*=kk;else if(keskeny)db*=1.45;
 let d=Math.exp(lerp(Math.log(da),Math.log(db),t))+Math.sin(Math.PI*t)*w*.55;const dl=lerp(a.dol,b.dol,t)*(1-.5*Math.sin(Math.PI*t))+smy*.05;
 _e.set(0,1,0).cross(_p).normalize();_n.copy(_p).cross(_e).normalize();
 const ol=smx*.22*(dl>.2?1:.25);const s=Math.sin(dl)*d,cc=Math.cos(dl)*d;
 _c.copy(_p).multiplyScalar(1+cc).addScaledVector(_n,-s*Math.cos(ol)).addScaledVector(_e,-s*Math.sin(ol)-(dl<.2?smx*.12:0));cam.position.copy(_c);_u.copy(_n).multiplyScalar(1).addScaledVector(_p,.35);cam.up.copy(_u);cam.lookAt(_p);
 cam.near=Math.max(.002,d*.05);cam.far=60;cam.updateProjectionMatrix();
 const x=keskeny?0:lerp(a.x,b.x,t),y=keskeny?lerp(a.dol?.17:.2,b.dol?.17:(AT[i+1].k==="vege"?.2:.2),t):lerp(a.y,b.y,t);cam.setViewOffset(W,Hh,-x*W,y*Hh,W,Hh);
 /* országok kiemelése */
 let ki=0;for(const k in OR){const o=OR[k];let ce=0;AT.forEach((q,j)=>{if(AL[q.k].o===k)ce=Math.max(ce,1-Math.min(1,Math.max(0,(Math.abs(f-j)-.18)/.30)));});o.cel=ce;const el=o.a;o.a+=(ce-o.a)*(NY?1:ce<o.a?.16:.075);if(Math.abs(ce-o.a)>.0006)vanMit=Math.max(vanMit,2);else o.a=ce;
   o.me.visible=o.li.visible=o.a>.004;o.u.el.value=o.a;ki=Math.max(ki,o.a);if(o.me.visible||el>.004)for(let j=0;j<o.re.length;j++){const z=Math.max(0,Math.min(1,(o.a*1.9-o.dl[j]*.9)));o.re[j].w=o.m.r[j].h*(1-Math.pow(1-z,3))*(1+(z<1?Math.sin(z*Math.PI)*.18:0));}}
 U.kie.value=ki;
 /* pillérek és feliratok */
 const ny=Math.max(0,1-Math.abs(f)*3.2),ve=Math.max(0,1-(AT.length-1-f)*2.6),lat=Math.max(ny,ve);cam.updateMatrixWorld();
 const fog=[];PI.forEach(P=>{const a=Math.max(0,Math.min(1,lat*1.6-P.i*.06));P.q.material.uniforms.a.value=a;P.q.visible=a>.01;_c.copy(P.p).multiplyScalar(1+P.h*a);const la=_c.dot(cam.position)>1.02&&_n.copy(cam.position).sub(_c).normalize().dot(P.p)>.12;_c.project(cam);const lx=(_c.x*.5+.5)*W,ly=(-_c.y*.5+.5)*Hh,sz=P.rs?120:96;let lt=a>.75&&la&&(ve>.3||P.rs||!MOB)&&lx<W-sz&&lx>0&&ly>110;if(lt){if(fog.some(q=>Math.abs(q[0]-lx)<112&&Math.abs(q[1]-ly)<50))lt=false;else fog.push([lx,ly]);}P.el.classList.toggle("lt",lt);if(lt||P.el.dataset.v){P.el.style.transform="translate("+((_c.x*.5+.5)*W).toFixed(1)+"px,"+((-_c.y*.5+.5)*Hh).toFixed(1)+"px)";P.el.dataset.v=1;}});
}
let utY=-1;function cp(){const y=scrollY;if(y!==utY){utY=y;vanMit=40;}let i=0;while(i<AT.length-1&&y>AT[i+1].y)i++;const a=AT[i],b=AT[i+1];cel=b?i+Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y))):i;}
let lat=true,elozo=0;function kep(now){requestAnimationFrame(kep);if(document.hidden)return;cp();const vege=cv.parentNode.getBoundingClientRect().bottom;if(vege<=0)return;
 const al=AL[AT[Math.round(pos)].k];if(!al.dol&&!NY){forog=Math.sin(now/16000)*9;if(!MOB||now-elozo>32)vanMit=Math.max(vanMit,1);}
 if(vanMit<=0)return;vanMit--;elozo=now;pos+=(cel-pos)*(NY?1:.11);if(Math.abs(cel-pos)>.0004)vanMit=Math.max(vanMit,2);else pos=cel;const dx=mx-smx,dy=my-smy;smx+=dx*.06;smy+=dy*.06;if(Math.abs(dx)+Math.abs(dy)>.002)vanMit=Math.max(vanMit,2);kamera();ren.render(sc,cam);}
/* ---- rámutatás egy körzetre ---- */
const buborek=document.getElementById("bub");
function ram(e){if(!MOB&&!NY){mx=e.clientX/W*2-1;my=e.clientY/Hh*2-1;vanMit=Math.max(vanMit,2);}
 let o=null,kk="";for(const k in OR)if(OR[k].a>.9){o=OR[k];kk=k;}if(!o||e.target.closest("a,button,input,.lap")){bubNe(o);return;}
 const v=new T.Vector3(e.clientX/W*2-1,-(e.clientY/Hh*2-1),.5).unproject(cam).sub(cam.position).normalize(),p=cam.position,ho=1+o.mag*1.1,B=p.dot(v),C=p.lengthSq()-ho*ho,D=B*B-C;if(D<0){bubNe(o);return;}const h=p.clone().addScaledVector(v,-B-Math.sqrt(D)).normalize(),la=Math.asin(h.y)/R,lo=Math.atan2(h.x,h.z)/R;
 const x=(lo-o.m.x[0])/(o.m.x[2]-o.m.x[0])*65535,y=(la-o.m.x[1])/(o.m.x[3]-o.m.x[1])*65535;let id=-1;for(let i=0;i<o.ix.length;i+=3){const a=o.ix[i],b=o.ix[i+1],c=o.ix[i+2];if(!o.g8[a*2+1]||!o.g8[b*2+1]||!o.g8[c*2+1])continue;const ax=o.v[a*2],ay=o.v[a*2+1],bx=o.v[b*2],by=o.v[b*2+1],cx=o.v[c*2],cy=o.v[c*2+1],d1=(bx-ax)*(y-ay)-(by-ay)*(x-ax),d2=(cx-bx)*(y-by)-(cy-by)*(x-bx),d3=(ax-cx)*(y-cy)-(ay-cy)*(x-cx);if((d1>=0&&d2>=0&&d3>=0)||(d1<=0&&d2<=0&&d3<=0)){id=o.g8[a*2];break;}}
 if(o.u.hv.value!==id){o.u.hv.value=id;vanMit=Math.max(vanMit,3);}if(id<0){buborek.classList.remove("lt");return;}const r=o.m.r[id],sz=q=>String(q).replace(".",",")+"%";
 buborek.innerHTML="<b>"+FO.esc(cimNev(kk,r.n))+"</b><span>"+(kk==="rs"?(r.e?r.e.map(q=>FO.esc(q[0])+" "+sz(q[1])).join("<br>"):"2022-es részvétel: "+sz(r.t)):kk==="hu"?"Nyertes: "+FO.esc(r.w||"")+"<br>Tisza "+sz(r.s[0])+", Fidesz "+sz(r.s[1])+", Mi Hazánk "+sz(r.s[2]):kk==="es"?(r.s||[]).map(q=>FO.esc(q[0])+" "+sz(q[1])).join(", "):"Demokraták "+sz(r.s[0])+", republikánusok "+sz(r.s[1]))+"</span>";
 buborek.style.transform="translate("+Math.min(W-290,e.clientX+18)+"px,"+Math.max(80,e.clientY-20)+"px)";buborek.classList.add("lt");}
const cimNev=(k,n)=>k==="es"?String(n).toLowerCase().replace(/(^|[\s\/(-])([a-záéíóúñ])/g,(m,a,b)=>a+b.toUpperCase()):k==="rs"?n.replace(" okrug","i körzet").replace("ki körzet","ki körzet").replace("Grad Beograd","Belgrád").replace(/skii körzet/,"ski körzet").replace(/čkii körzet/,"čki körzet").replace(/ii körzet/,"i körzet"):n;
function bubNe(o){buborek.classList.remove("lt");if(o&&o.u.hv.value>=0){o.u.hv.value=-1;vanMit=Math.max(vanMit,2);}}
addEventListener("pointermove",ram,{passive:true});addEventListener("resize",meret);
be().then(([m,b])=>{M=m;vilag(m.world,b);orszag("rs",m.rs,b,.0085);orszag("hu",m.hu,b,.0085);orszag("es",m.es,b,.016);orszag("us",m.us,b,.045);meret();cp();pos=cel;jel.classList.add("kesz");vanMit=90;requestAnimationFrame(kep);return FO.naptar;}).then(L=>{pillerek(L);vanMit=60;}).catch(e=>{console.error(e);jel.classList.add("nincs3d");});
window.addEventListener("load",meret);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(meret);
/* ---- Szerbia élőben: a körzet színe az ott élen álló jelölté, a magassága az előnye. Amíg nincs eredmény, a 2022-es részvétel látszik. ---- */
let rsU="";async function szerbElo(){const o=OR.rs;if(!o||document.hidden)return;try{const x=await fetch("https://raw.githubusercontent.com/medence32-beep/valasztas-adat/elo/rs-elo.json?t="+Math.floor(Date.now()/3e4));if(!x.ok)return;const d=await x.json(),P=d.okrp;if(!P||!(+d.rp>0)||!Array.isArray(d.jel))return;const j=d.rp+"|"+JSON.stringify(P);if(j===rsU)return;rsU=j;const sz={};d.jel.forEach(q=>{sz[q[0]]=q[2];});
 o.m.r.forEach((r,i)=>{const L=(P[r.n]||[]).slice().sort((a,b)=>b[1]-a[1]);if(L.length<2)return;const c=new T.Color(sz[L[0][0]]||"#C9D4E8");o.re[i].x=c.r;o.re[i].y=c.g;o.re[i].z=c.b;r.h=Math.min(2.2,.35+(L[0][1]-L[1][1])/14);r.e=L.slice(0,3);});
 const w=[...d.jel].sort((a,b)=>b[1]-a[1])[0],q=document.getElementById("rs-sz");if(q)q.textContent="A szavazatok "+String(d.rp).replace(".",",")+" százalékánál "+w[0]+" áll az élen "+String(w[1]).replace(".",",")+" százalékkal. A szín a körzetben élen állót, a magasság az előnyét mutatja.";vanMit=60;}catch(e){}}
setInterval(szerbElo,3e4);setTimeout(szerbElo,2500);window.__szerbElo=szerbElo;
window.__rep={AL,OR,get pos(){return pos;}};
