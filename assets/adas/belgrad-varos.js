/* Valódi Belgrád: az épületek alaprajza, emeletszáma, az utcák, parkok és fák az OpenStreetMapből (© OpenStreetMap közreműködők, ODbL); a homlokzatok saját készítésűek.
   Egyetlen háló, minden homlokzat csempékből áll; az ablakok egyenként égnek vagy sötétek, mögöttük szobamélységgel. */
import * as THREE from "../hu3d/lib/three.module.js";
const U="assets/adas/modell/";
/* szobabelső, függöny és üvegtükröződés: a város és a két főépület ablakai is ezt használják */
export const SZOBA=`uniform sampler2DArray Z;
    vec3 szoba(vec2 g,vec3 q,vec2 m,int l,float lod){vec3 d=vec3(q.xy/(m*.5),q.z/max(3.2,min(m.x*1.05,5.5)));d.xy+=vec2(d.x<0.?-1e-4:1e-4,d.y<0.?-1e-4:1e-4);vec3 p=vec3(g*2.-1.,0.);vec3 k=vec3((sign(d.xy)-p.xy)/d.xy,1./d.z);p+=d*min(k.x,min(k.y,k.z));vec2 u2=clamp(p.xy/(1.+p.z)*.5+.5,.004,.996);vec3 c=textureLod(Z,vec3(u2,float(l)),min(lod,6.)).rgb;c=c*2.;return c*(.55+.9*smoothstep(.55,1.6,max(c.r,c.g)));}
    vec3 fuggony(vec2 f,vec3 be,vec3 izz,int t,float a,float b,vec3 kulso,float eg){
      vec3 an=a<.40?vec3(.92,.88,.78):a<.55?vec3(.80,.42,.24):a<.68?vec3(.42,.55,.40):a<.82?vec3(.72,.62,.45):vec3(.45,.52,.68);float re=.5+.5*sin(f.x*(150.+60.*b)+4.*sin(f.x*23.+b*9.));float y=smoothstep(1.,.25,f.y);
      vec3 ki=vec3(.004,.0045,.006)+kulso*.045;vec3 bent=be*eg+be*.010;
      if(t==1){float k=.30+.09*b,s=smoothstep(k+.03,k,f.x)+smoothstep(1.-k-.03,1.-k,f.x);return mix(bent,an*(izz*eg*(.34+.22*re)*(.7+.5*y)+ki*(.6+.8*re)),clamp(s,0.,1.)*.96);}
      if(t==2)return mix(bent*.34,vec3(.95,.92,.86)*(izz*eg*(.62+.22*re)*(.72+.45*exp(-6.*dot(f-vec2(.45+.1*b,.62),f-vec2(.45+.1*b,.62))))+ki*(.8+.9*re)),.74);
      if(t==3)return an*(izz*eg*(.26+.20*re)*(.55+.8*exp(-7.*dot(f-.55,f-.55)))+ki*(.7+.9*re));
      if(t==4){float le=.34+.5*b;float s=step(le,f.y),c=.5+.5*sin(f.y*260.);return mix(bent,vec3(.90,.88,.84)*(izz*eg*(.16+.42*c)+ki*(.6+c)),s*.93);}
      if(t==5){float k=b<.5?f.x-.24:.76-f.x,s=smoothstep(.12,.09,k-.14);return mix(bent,an*(izz*eg*(.34+.22*re)+ki*(.6+.8*re)),s*.96);}
      return bent;}
    vec3 tukor(vec3 R,vec3 utca,float px){float y=R.y;vec3 e=mix(vec3(.060,.046,.078),vec3(.012,.018,.052),smoothstep(0.,.55,y));float az=atan(R.x,R.z)*9.;float i=floor(az),hz=.10+.16*fract(sin(i*12.99)*4375.5);vec3 h=vec3(.012,.011,.012)+utca*.05;vec2 q=vec2(az*17.,y*95.),j=floor(q);float n=fract(sin(dot(j,vec2(12.9898,78.233)))*43758.5453);vec2 r=step(vec2(.25,.3),fract(q));h+=vec3(1.,.66,.32)*step(.84,n)*r.x*r.y*.13*step(px,.08)*smoothstep(.006,.022,px);return mix(h,e,smoothstep(hz-.01,hz+.01,y));}`;

export async function varosAdat(v,renderer){
  const kep=(n,lin)=>new Promise((j,h)=>new THREE.TextureLoader().load(U+n+"?v="+v,t=>{t.colorSpace=lin?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;j(t);},undefined,h));
  const img=n=>new Promise((j,h)=>{const i=new Image();i.onload=()=>j(i);i.onerror=h;i.src=U+n+"?v="+v;});
  const [J,B,fal,uv,szk,t0,t1,t2,lm]=await Promise.all([fetch(U+"belgrad.json?v="+v).then(r=>r.json()),fetch(U+"belgrad.bin?v="+v).then(r=>new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),img("bg-fal.webp"),img("bg-uv.webp"),img("bg-szoba.webp"),kep("bg-t0.webp"),kep("bg-t1.webp"),kep("bg-t2.webp"),kep("bg-lm.webp",true)]);
  /* csúcsok visszafejtése: oszloponkénti cikcakk-különbség */
  const s=new Uint8Array(B),n=s.length/20,o=new Uint16Array(n*10);for(let k=0;k<10;k++){let a=0;const p=k*2*n,q=p+n;for(let i=0,w=k;i<n;i++,w+=10){const z=s[p+i]|s[q+i]<<8;a=(a+((z>>>1)^-(z&1)))&65535;o[w]=a;}}
  const bf=o.buffer,ib=new THREE.InterleavedBuffer(new Int16Array(bf),10),ib8=new THREE.InterleavedBuffer(new Uint8Array(bf),20),ibn=new THREE.InterleavedBuffer(new Int8Array(bf),20);
  const nq=n/4,ix=new Uint32Array(nq*6);for(let i=0,k=0,v=0;i<nq;i++,v+=4){ix[k++]=v;ix[k++]=v+1;ix[k++]=v+2;ix[k++]=v;ix[k++]=v+2;ix[k++]=v+3;}
  const IX=new THREE.BufferAttribute(ix,1),at={position:new THREE.InterleavedBufferAttribute(ib,3,0),seed:new THREE.InterleavedBufferAttribute(ib,1,3),a:new THREE.InterleavedBufferAttribute(ib8,4,8),fuv:new THREE.InterleavedBufferAttribute(ib,2,6),n:new THREE.InterleavedBufferAttribute(ibn,4,16)};
  /* csempetömb: rgb = homlokzat, a = üveg */
  const N=256,L=128,cv=document.createElement("canvas");cv.width=4096;cv.height=2048;const cx=cv.getContext("2d",{willReadFrequently:true}),D=new Uint8Array(N*N*L*4);
  for(let m=0;m<2;m++){cx.drawImage(m?uv:fal,0,0);for(let r=0;r<8;r++){const d=cx.getImageData(0,r*N,4096,N).data;for(let c=0;c<16;c++){const b=(r*16+c)*N*N*4;for(let y=0;y<N;y++){let i=(y*4096+c*N)*4,k=b+(N-1-y)*N*4;for(let x=0;x<N;x++,i+=4,k+=4){if(m)D[k+3]=d[i];else{D[k]=d[i];D[k+1]=d[i+1];D[k+2]=d[i+2];}}}}}}
  const TA=new THREE.DataArrayTexture(D,N,N,L);TA.format=THREE.RGBAFormat;TA.colorSpace=THREE.SRGBColorSpace;TA.minFilter=THREE.LinearMipmapLinearFilter;TA.magFilter=THREE.LinearFilter;TA.generateMipmaps=true;TA.anisotropy=8;TA.wrapS=TA.wrapT=THREE.RepeatWrapping;TA.needsUpdate=true;
  /* berendezett szobák: 36 réteg, egy nézőpontú kép (a hátsó fal fele méretben, középen) */
  const ZN=36,ZD=new Uint8Array(N*N*ZN*4);{const c2=document.createElement("canvas");c2.width=2304;c2.height=1024;const x2=c2.getContext("2d",{willReadFrequently:true});x2.drawImage(szk,0,0);for(let i=0;i<ZN;i++){const d=x2.getImageData(i%9*N,(i/9|0)*N,N,N).data,b=i*N*N*4;for(let y=0;y<N;y++)ZD.set(d.subarray(y*N*4,(y+1)*N*4),b+(N-1-y)*N*4);}}
  const ZA=new THREE.DataArrayTexture(ZD,N,N,ZN);ZA.format=THREE.RGBAFormat;ZA.colorSpace=THREE.SRGBColorSpace;ZA.minFilter=THREE.LinearMipmapLinearFilter;ZA.magFilter=THREE.LinearFilter;ZA.generateMipmaps=true;ZA.needsUpdate=true;
  const [OX,OY]=J.o,F0=[-1250,-2650,2600,3800];
  const kod={uniforms:{T:{value:TA},Z:{value:ZA},lm:{value:lm},fc:{value:new THREE.Color()},fk:{value:new THREE.Vector2(330,3100)},M:{value:new THREE.Matrix3()},cam:{value:new THREE.Vector3()}},side:THREE.DoubleSide,
   vertexShader:`attribute float seed;attribute vec4 a;attribute vec2 fuv;attribute vec4 n;varying vec2 u;flat varying vec4 A;flat varying float S;varying vec3 w;varying vec3 nn;flat varying float bf;uniform vec3 cam;
    void main(){vec3 p=position*vec3(.125,.03125,.125);w=vec3(p.x+${OX}.,p.y,p.z-(${OY}.));u=fuv/128.;A=a;S=seed;nn=n.xyz/127.;bf=n.w/127.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`precision highp sampler2DArray;uniform sampler2DArray T;uniform sampler2D lm;uniform vec3 fc,cam;uniform vec2 fk;varying vec2 u;flat varying vec4 A;flat varying float S;varying vec3 w;varying vec3 nn;flat varying float bf;
    float hh(int a,int b){return float(((int(S)*7919+a*4241+b*9973)&65535)%1009)/1009.;}
    float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
    float zj(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
    float ek(int s){return s<6?(s<3?(s==0?.22:s==1?.24:.16):(s==3?.30:s==4?.26:.34)):(s<9?(s==6?.46:s==7?.30:.08):(s==9?.42:s==10?.06:0.));}
    vec3 fenyek(vec2 p){vec2 q=vec2((p.x+1250.)/2600.,(p.y+2650.)/3800.);vec2 e=step(vec2(0.),q)*step(q,vec2(1.));vec3 l=texture2D(lm,q).rgb;l*=l;return (vec3(1.,.62,.29)*(e.x*e.y>.5?l.r:.22)+vec3(.80,.90,1.)*(e.x*e.y>.5?l.g:.06));}
    ${SZOBA}
    void main(){vec3 N=nn/max(length(nn),.01);vec2 xy=vec2(w.x,-w.z);vec3 V=w-cam;float D=max(length(V),.1);vec3 E=V/D;int st=int(A.x+.5);float kd=A.z;vec3 c;float t1=A.w/255.,t2=fract(A.w*.6180),t3=fract(A.w*.2371);
     float t4=fract(t2*7.31+t3*3.7);vec3 pal=t4<.20?vec3(1.13,.98,.72):t4<.34?vec3(1.13,.88,.76):t4<.46?vec3(.90,1.0,.84):t4<.60?vec3(.90,.97,1.06):t4<.82?vec3(1.08,1.02,.90):vec3(.78,.76,.74);
     vec3 szin=mix(vec3(1.),pal,st==7?.25:.85)*(.62+.56*t1);
     vec3 utca=fenyek(xy+vec2(N.x,-N.z)*3.5)*2.9,ta=fenyek(xy+vec2(N.x,-N.z)*9.);
     float hold=max(dot(N,vec3(.52,.55,-.65)),0.);vec3 am=vec3(.024,.029,.048)*(.50+.50*N.y)+vec3(.018,.013,.009)+vec3(.020,.026,.044)*hold;
     vec2 dx=dFdx(u),dy=dFdy(u);float al=dot(vec2(w.x,w.z),vec2(-N.z,N.x));
     float kozel=1.-smoothstep(260.,620.,D);
     if(kd<1.5){int nf=int(A.y+.5),row=int(floor(u.y)),col=int(floor(u.x));row=clamp(row,0,nf);vec2 f=vec2(fract(u.x),clamp(u.y-float(row),0.,1.));float r=hh(col,row+1),rc=hh(col,0);int v;bool er=rc<ek(st);
       if(row==0){v=kd>.5?2:(rc<.16&&st!=11?1:(r<.28+bf*.62?0:2));}
       else if(row==nf&&nf>0)v=(er&&(st>=3&&st!=8&&st!=10&&st!=11))?9:8;
       else v=er?4:(r<.52?3:r<.74?5:r<.88?6:7);
       vec4 t=textureGrad(T,vec3(f,float(st*10+v)),dx,dy);float px=max(length(dx),length(dy));
       float le=exp(-w.y*.115);
       /* nappali kosz: esőcsíkok, foltok, a lábazat felverődése, a párkány alatti korom */
       float ko=1.;if(kozel>.02){float a1=zj(vec2(al*.55,w.y*.13)+S),a2=zj(vec2(al*2.6,w.y*.22)+S*.7),a3=zj(vec2(al*.9,w.y*.9)-S);ko=(.80+.34*a1)*(.86+.24*a2)*(.90+.18*a3);ko*=mix(.72,1.,smoothstep(.1,1.7,w.y+a3*.7));if(row==nf)ko*=1.-.24*smoothstep(.62,.98,f.y);ko=mix(1.,ko,kozel);}
       vec3 lit=am+utca*le*(.62+.7*exp(-w.y*.35))+ta*.20*exp(-w.y*.035);vec3 alap=t.rgb*szin*ko;
       c=alap*lit*1.10;
       /* üveg: csak ott számol, ahol ablak van vagy a fénye odaér */
       vec2 d0=(row==0&&v==0)?max(abs(f-vec2(.5,.45))-vec2(.40,.34),0.):max(abs(f-vec2(.5,.53))-vec2(.24,.29),0.);
       if(t.a>.28||dot(d0,d0)<.035){float h=hh(col*3+1,row*7+5),h2=hh(col*5+2,row*3+9),h3=hh(col+11,row*13+3);bool bolt=row==0&&v==0;
       float bw=3.1,fh=row==0?4.2:3.1;int ly;vec2 g=f;float rw=1.;float eg;int pk=(col+(int(S)&1))>>1;float fero=1.;int fgt;
       vec3 X=normalize(vec3(-N.z,0.,N.x));vec3 q=vec3(dot(E,X),E.y,max(.06,-dot(E,N)));
       if(bolt){float a=hh(pk,71),b=hh(pk,72);eg=step(a,.30+.50*bf);g.x=(f.x+float((col+(int(S)&1))&1))*.5;rw=2.;ly=26+int(b*5.99);fgt=0;fero=1.25;}
       else if(st==11){int k3=col/3;float a=hh(k3+2,row*5+1);eg=step(a,.30);g.x=(f.x+float(col-k3*3))/3.;rw=3.;ly=22+int(hh(k3,row+40)*3.99);fgt=h2<.35?4:0;fero=.80;}
       else{bool par=hh(pk+50,row+7)<.62;float a=par?hh(pk+31,row*7+5):h,b=par?hh(pk+9,row+60):h2;eg=step(a,row==0?.24:.36);if(par){g.x=(f.x+float((col+(int(S)&1))&1))*.5;rw=2.;}
         ly=st==10?(b<.62?22+int(b*6.4):32+int((b-.62)*7.8)):b<.50?int(b*19.9):b<.68?10+int((b-.50)*22.):b<.88?14+int((b-.68)*19.9):b<.93?18+int((b-.88)*39.):int((b-.93)*140.);if(row==0&&v==1){ly=20+int(h2*1.99);eg=step(h,.6);}
         fero=1.32*(.72+.85*(par?hh(pk+3,row+90):h3))*(ly>17&&ly<20?.8:1.);fgt=(row==0&&v==1)?0:h3<.30?1:h3<.45?2:h3<.53?3:h3<.63?4:h3<.79?5:0;}
       float ab=smoothstep(.62,.95,t.a),at=clamp((px-.30)*1.2,0.,1.),egm=mix(eg,row==0?.4:.33,at);
       vec3 be=egm>0.&&t.a>.6?szoba(g,q,vec2(bw*rw,fh),ly,max(0.,log2(px/rw*300.))):vec3(.4,.3,.2);
       vec3 izz=szoba(vec2(.5),vec3(0.,0.,1.),vec2(1.),ly,6.);if(st==10&&ly<26&&h2<.7){vec3 me=vec3(1.,.80,.54);be*=me;izz*=me;}
       vec3 uv_=vec3(0.);if(ab>0.){
       vec3 ker=fuggony(f,be,izz,fgt,h2,h,utca*le,egm);
       /* sötét üveg: az ég és a szemközti házak tükörképe, tábla szerint kicsit másképp dől */
       float tb=step(.5,f.x)+step(.62,f.y)*2.;vec3 Nt=normalize(N+X*(hh(col,row*4+int(tb)+200)-.5)*.05+vec3(0.,1.,0.)*(hh(col+7,row*4+int(tb)+300)-.5)*.06);
       vec3 tk=tukor(reflect(E,Nt),utca,px);float fr=.10+.90*pow(1.-clamp(-dot(E,N),0.,1.),4.);
       uv_=ker*fero*(1.+.95*smoothstep(.05,.22,px))+tk*fr*(1.-egm*.55)*1.7+vec3(.002,.0025,.004);}
       if(row==0&&t.a>.30&&t.a<.72&&v==0){float cs=hh(pk,75);vec3 sc=cs<.34?vec3(1.,.90,.72):cs<.5?vec3(1.,.16,.10):cs<.64?vec3(.12,.85,.42):cs<.8?vec3(.22,.50,1.):vec3(1.,.55,.12);float be2=zj(vec2(g.x*46.,f.y*9.)+S)*step(.18,fract(g.x*9.5+.1));float mf=clamp(px*14.,0.,1.);be2=mix(be2,.52,mf);c+=sc*eg*(.10+.62*smoothstep(.42,.6,be2)*step(.12,g.x)*step(g.x,.88))*smoothstep(.3,.45,t.a);ab=0.;}
       c=mix(c,uv_,ab);
       /* a bentről kiszűrődő fény a tokon, a káván és a párkányon */
       c+=alap*izz*fero*egm*(1.-ab)*exp(-length(d0)*(bolt?9.:15.))*(bolt?.30:.17);}
     }else if(kd>3.5){vec2 e2=min(u,1.-u);float ke=smoothstep(.10,.13,min(e2.x,e2.y));vec3 R=reflect(E,N);vec3 tk=tukor(R,vec3(0.),.01);float fr=.12+.88*pow(1.-clamp(-dot(E,N),0.,1.),4.);c=mix(vec3(.03,.032,.036)*(am*12.+ta*.6),(kd<4.5?szoba(vec2(.5),vec3(0.,0.,1.),vec2(1.),int(S)%18,4.)*.75:vec3(.004,.005,.008))+tk*fr*1.6,ke);
     }else{vec4 t=textureGrad(T,vec3(u,A.x),dx,dy);bool te=kd>2.5;float le=exp(-w.y*.115);int L=int(A.x+.5);if(L==121||L==122)szin=L==121?mix(vec3(1.10,.96,.86),vec3(.74,.70,.68),t2)*(.78+.50*t1):vec3(.80+.42*t1);if(L==119)szin=vec3(.7+.5*t1);
       float ko=1.,to=0.;if(kozel>0.){float a1=zj(xy*.33+S),a2=zj(xy*1.4-S),a3=zj(vec2(al*1.9,w.y*.2)+S);if(te){ko=(.62+.62*a1)*(.80+.36*a2);if(L==121){float mo=smoothstep(.60,.85,a1*.6+a2*.4)*step(.5,t3);t.rgb=mix(t.rgb,vec3(.10,.115,.06)*(.7+.6*a2),mo*.55);}if(L==123)to=smoothstep(.70,.80,a1*.7+a2*.3)*.7;}else ko=(.78+.36*a1)*(.84+.28*a3)*mix(.75,1.,smoothstep(.1,1.6,w.y));ko=mix(1.,ko,kozel);}
       vec3 lit=am*(te?1.75:1.)+(te?vec3(0.):utca*le*.95)+ta*.20*exp(-w.y*.035)+(te?ta*.10:vec3(0.));c=t.rgb*szin*lit*ko;
       if(te&&(L==122||L==123)){vec3 R=reflect(E,N);float fr=pow(1.-clamp(-dot(E,N),0.,1.),3.);float k=L==122?.06+.40*fr:to*(.10+.60*fr);c=mix(c*(1.-to*.45),tukor(R,vec3(0.),.01)*vec3(.85,.85,.75),k*kozel);}}
     c*=1.72;c=c/(1.+c*.34);
     c=mix(c,fc,smoothstep(fk.x,fk.y,D));if(!(c.r+c.g+c.b<50.))c=fc;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`};
  const mat=new THREE.ShaderMaterial(kod);
  const talaj=new THREE.ShaderMaterial({uniforms:{t0:{value:t0},t1:{value:t1},t2:{value:t2},lm:{value:lm},fc:kod.uniforms.fc,fk:kod.uniforms.fk,cam:kod.uniforms.cam},vertexShader:"varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:`uniform sampler2D t0,t1,t2,lm;uniform vec3 fc,cam;uniform vec2 fk;varying vec3 w;float be(vec2 q){vec2 e=smoothstep(vec2(0.),vec2(.03),q)*smoothstep(vec2(1.),vec2(.97),q);return e.x*e.y;}
    void main(){vec2 p=vec2(w.x,-w.z);vec2 q=vec2((p.x+1250.)/2600.,(p.y+2650.)/3800.);float b=be(q);vec3 c=mix(vec3(.011,.011,.012),texture2D(t0,q).rgb,b);vec2 q1=vec2((p.x+292.)/600.,(p.y+300.)/600.),q2=vec2((p.x+33.)/600.,(p.y+1818.)/600.);c=mix(c,texture2D(t1,q1).rgb,be(q1));c=mix(c,texture2D(t2,q2).rgb,be(q2));
     vec3 l=texture2D(lm,q).rgb;l*=l;vec3 L=mix(vec3(.16,.10,.06),vec3(1.,.62,.29)*l.r+vec3(.80,.90,1.)*l.g,b);c*=vec3(.050,.058,.095)+L*3.1;c*=1.9;c=c/(1.+c*.34);float D=length(w-cam);c=mix(c,fc,smoothstep(fk.x,fk.y,D));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
  const G=new THREE.Group();G.matrixAutoUpdate=false;
  J.db.forEach(d=>{const g=new THREE.BufferGeometry();Object.keys(at).forEach(k=>g.setAttribute(k,at[k]));g.setIndex(IX);g.setDrawRange(d[0]*6,d[1]*6);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(d[2],d[3],d[4]),d[5]+2);const m=new THREE.Mesh(g,mat);m.position.set(0,0,0);G.add(m);});
  const pg=new THREE.PlaneGeometry(9000,9000,24,24);pg.rotateX(-Math.PI/2);pg.translate(100,0,650);const fo=new THREE.Mesh(pg,talaj);fo.frustumCulled=false;const T2=new THREE.Group();T2.matrixAutoUpdate=false;T2.add(fo);
  const X=new THREE.Vector3(),I=new THREE.Matrix4();
  return {J,varos:G,talaj:T2,mat,szobak:ZA,
    /* a helyszín saját koordinátái: X = a·x + b·y + e, Z = −(c·x + d·y + f) */
    allit(h,fog){const [a,b,c,d,e,f]=J.m[h],k=Math.hypot(a,c),y0=-.32;const M=new THREE.Matrix4().set(a,0,-b,e, 0,k,0,y0, -c,0,d,-f, 0,0,0,1);T2.matrix.copy(M);T2.matrixWorldNeedsUpdate=true;G.matrix.copy(M).multiply(new THREE.Matrix4().makeTranslation(OX,0,-OY)).multiply(I);this.M=M;this.Mi=M.clone().invert();this.k=k;G.matrixWorldNeedsUpdate=true;kod.uniforms.fc.value.copy(fog.color);kod.uniforms.fk.value.set(fog.near/k,fog.far/k);},
    kamera(cam){kod.uniforms.cam.value.copy(X.copy(cam.position).applyMatrix4(this.Mi));}};
}
