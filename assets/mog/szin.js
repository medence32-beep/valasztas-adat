/* Mogmérő – színpad: a két kamerakép közti izzó választóvonal és a két maszk. */
import * as T from "three";
const B=document.body,$=i=>document.getElementById(i),ar=$("arena"),kb=$("kb"),kj=$("kj"),cv=$("gl"),nyugi=matchMedia("(prefers-reduced-motion:reduce)").matches;
let cel=50,v=50,W=1,H=1,ero=0;export const varrat=x=>{ero=Math.min(1,ero+Math.abs(x-cel)*.05);cel=x;};
let R=null;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:"high-performance"});}catch(e){}
const S=new T.Scene(),C=new T.PerspectiveCamera(24,1,.1,50),S2=new T.Scene(),C2=new T.OrthographicCamera(0,1,0,1,-1,1);C.position.z=6;let egy=1;
/* fények: balról vörös, jobbról kék, mint a két sarok */
S.add(new T.HemisphereLight(0xb9a8d8,0x0a0610,.5));
for(const [c,e,x,y,z] of [[0xff2a40,26,-4.2,1.2,1.6],[0xff7a5a,7,-2.6,3,3.4],[0x2f6bff,34,4.2,1.2,1.6],[0x7fb0ff,8,2.6,3,3.4]]){const l=new T.DirectionalLight(c,e*.16);l.position.set(x,y,z);S.add(l);}
let M=[];
if(R)fetch(new URL("maszk.bin",import.meta.url)).then(r=>r.arrayBuffer()).then(b=>{const [n,f]=new Uint32Array(b,0,2),q=new Int16Array(b,8,n*3),p=new Float32Array(n*3);for(let i=0;i<p.length;i++)p[i]=q[i]/30000;
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(8+n*6)),1));g.computeVertexNormals();
  M=[-1,1].map(o=>{const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:0x8d86a0,roughness:.34,metalness:.55,clearcoat:.7,clearcoatRoughness:.22,side:T.DoubleSide,transparent:true}));m.userData={o,a:0,r:0,x:0,y:0,s:0};m.visible=false;S.add(m);return m;});});
/* a vonal: keskeny szalag, benne lassan áramló fény */
const vm=new T.ShaderMaterial({transparent:true,depthTest:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:{value:0},e:{value:0},l:{value:0},h:{value:1}},vertexShader:"attribute vec2 k;varying vec2 u;void main(){u=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`varying vec2 u;uniform float t,e,l,h;float r(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
 void main(){float y=u.y*h/110.,x=u.x;float a=(n(vec2(y*1.3-t*.9,t*.25))-.5)*.10*(1.+e),b=(n(vec2(y*2.6+t*.7,9.+t*.3))-.5)*.34*(.6+e);
  float mag=.0065/(abs(x-a*.35)+.004),szal=.0042/(abs(x-b)+.010)*(.35+.65*n(vec2(y*.9-t*.6,4.)));float w=exp(-abs(x)*3.2)*(1.-abs(x));
  vec3 p=vec3(1.,.16,.24),k=vec3(.16,.42,1.);float jb=smoothstep(-.12,.12,x);vec3 c=mix(p,k,jb)*w*(.34+.5*e+.35*n(vec2(y*.7-t*.4,x*2.)))*mix(1.+l,1.-l,jb);
  c+=vec3(1.,.95,.98)*min(mag,1.6)*.62+mix(p,k,jb)*szal*1.1+vec3(1.)*szal*szal*.35;c*=smoothstep(1.,.75,abs(x));gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b))*.55,0.,1.));}`});
const vg=new T.BufferGeometry(),vp=new T.BufferAttribute(new Float32Array(12),3);vg.setAttribute("position",vp);vg.setAttribute("k",new T.BufferAttribute(new Float32Array([-1,0,1,0,-1,1,1,1]),2));vg.setIndex([0,1,2,2,1,3]);const vo=new T.Mesh(vg,vm);vo.frustumCulled=false;vm.side=T.DoubleSide;S2.add(vo);
const meret=()=>{W=ar.clientWidth||1;H=ar.clientHeight||1;if(R){R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();C2.right=W;C2.bottom=H;C2.top=0;C2.updateProjectionMatrix();vm.uniforms.h.value=H;}egy=2*C.position.z*Math.tan(12*Math.PI/180)/H;utv=-1;};let utv=-1;
new ResizeObserver(meret).observe(ar);const kz=$("koz");new ResizeObserver(()=>document.documentElement.style.setProperty("--dh",kz.offsetHeight+"px")).observe(kz);
let mx=0,my=0,sx=0,sy=0;addEventListener("pointermove",e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;},{passive:true});
let et=performance.now(),ido=0;
function kor(t){requestAnimationFrame(kor);const dt=Math.min(.05,(t-et)/1000);et=t;if(!nyugi)ido+=dt;const f=k=>nyugi?1:1-Math.exp(-dt*k);
  v+=(cel-v)*f(4.2);if(Math.abs(cel-v)<.02)v=cel;ero*=1-f(1.1)*(nyugi?0:1);const d=H*(W<700?.035:.07),x=W*v/100,xt=x+d,xb=x-d;
  if(Math.abs(v-utv)>.004){utv=v;kb.style.left="0";kb.style.width=xt+"px";kb.style.clipPath=`polygon(0 0,${xt}px 0,${xb}px 100%,0 100%)`;kj.style.left=xb+"px";kj.style.width=W-xb+"px";kj.style.clipPath=`polygon(${xt-xb}px 0,100% 0,100% 100%,0 100%)`;}
  if(!R)return;const z=Math.min(150,W*.17),P=vp.array;P.set([xt-z,-2,0,xt+z,-2,0,xb-z,H+2,0,xb+z,H+2,0]);vp.needsUpdate=true;vm.uniforms.t.value=ido;vm.uniforms.e.value=ero;vm.uniforms.l.value=Math.max(-.7,Math.min(.7,(v-50)/24));
  const k=B.dataset.k,cl=B.classList,kapu=k==="kapu",ke=W<861;sx+=(mx-sx)*f(3);sy+=(my-sy)*f(3);let lat=false;
  for(const m of M){const u=m.userData,o=u.o,kell=kapu||(o>0?!cl.contains("van"):k==="nez"&&!cl.contains("bvan")),lel=Math.sin(ido*.7)*.5+.5;
    /* cél: a kapuban orr az orrnak, várakozáskor szemből, lassan körülnézve */
    const cs=kapu?(ke?Math.min(H*.47,W*.98):Math.min(H*.84,W*.56)):Math.min(H*.62,W*(ke?.43:.36)),cx=kapu?W/2+o*(cs*(ke?.36:.40)+lel*cs*.02)+(ke?0:W*.04):o>0?(xb+W)/2+(ke?4:10):(xt)/2,cy=kapu?H*(ke?.30:.41):H*(ke?.50:.46);
    const cr=kapu?-o*(1.22-sx*o*.10):Math.sin(ido*.45+o)*.42+sx*.25,q=f(kapu?6:3.2);if(!u.s||u.a<.01){u.s=cs;u.x=cx;u.y=cy;u.r=cr;}u.s+=(cs-u.s)*q;u.x+=(cx-u.x)*q;u.y+=(cy-u.y)*q;u.r+=(cr-u.r)*q;u.a+=((kell?1:0)-u.a)*f(5);
    m.visible=u.a>.01;if(!m.visible)continue;lat=true;m.material.opacity=u.a;m.scale.setScalar(u.s*egy);m.position.set((u.x-W/2)*egy,(H/2-u.y)*egy,0);m.rotation.set(sy*.10+(kapu?0:Math.sin(ido*.31)*.06),u.r,kapu?o*.03:0);}
  R.autoClear=false;R.clear();if(lat)R.render(S,C);R.clearDepth();R.render(S2,C2);}
meret();requestAnimationFrame(kor);if(/^(localhost|127\.)/.test(location.hostname))window._sz={M,varrat};
