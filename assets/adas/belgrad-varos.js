/* Valódi Belgrád: az épületek alaprajza, emeletszáma, az utcák, parkok és fák az OpenStreetMapből (© OpenStreetMap közreműködők, ODbL); a homlokzatok saját készítésűek.
   Egyetlen háló, minden homlokzat csempékből áll; az ablakok egyenként égnek vagy sötétek, mögöttük szobamélységgel. */
import * as THREE from "../hu3d/lib/three.module.js";
const U="assets/adas/modell/";
export async function varosAdat(v,renderer){
  const kep=(n,lin)=>new Promise((j,h)=>new THREE.TextureLoader().load(U+n+"?v="+v,t=>{t.colorSpace=lin?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;j(t);},undefined,h));
  const img=n=>new Promise((j,h)=>{const i=new Image();i.onload=()=>j(i);i.onerror=h;i.src=U+n+"?v="+v;});
  const [J,B,fal,uv,t0,t1,t2,lm]=await Promise.all([fetch(U+"belgrad.json?v="+v).then(r=>r.json()),fetch(U+"belgrad.bin?v="+v).then(r=>new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),img("bg-fal.webp"),img("bg-uv.webp"),kep("bg-t0.webp"),kep("bg-t1.webp"),kep("bg-t2.webp"),kep("bg-lm.webp",true)]);
  /* csúcsok visszafejtése: oszloponkénti cikcakk-különbség */
  const s=new Uint8Array(B),n=s.length/20,o=new Uint16Array(n*10);for(let k=0;k<10;k++){let a=0;const p=k*2*n,q=p+n;for(let i=0,w=k;i<n;i++,w+=10){const z=s[p+i]|s[q+i]<<8;a=(a+((z>>>1)^-(z&1)))&65535;o[w]=a;}}
  const bf=o.buffer,ib=new THREE.InterleavedBuffer(new Int16Array(bf),10),ib8=new THREE.InterleavedBuffer(new Uint8Array(bf),20),ibn=new THREE.InterleavedBuffer(new Int8Array(bf),20);
  const nq=n/4,ix=new Uint32Array(nq*6);for(let i=0,k=0,v=0;i<nq;i++,v+=4){ix[k++]=v;ix[k++]=v+1;ix[k++]=v+2;ix[k++]=v;ix[k++]=v+2;ix[k++]=v+3;}
  const IX=new THREE.BufferAttribute(ix,1),at={position:new THREE.InterleavedBufferAttribute(ib,3,0),seed:new THREE.InterleavedBufferAttribute(ib,1,3),a:new THREE.InterleavedBufferAttribute(ib8,4,8),fuv:new THREE.InterleavedBufferAttribute(ib,2,6),n:new THREE.InterleavedBufferAttribute(ibn,4,16)};
  /* csempetömb: rgb = homlokzat, a = üveg */
  const N=256,L=128,cv=document.createElement("canvas");cv.width=4096;cv.height=2048;const cx=cv.getContext("2d",{willReadFrequently:true}),D=new Uint8Array(N*N*L*4);
  for(let m=0;m<2;m++){cx.drawImage(m?uv:fal,0,0);for(let r=0;r<8;r++){const d=cx.getImageData(0,r*N,4096,N).data;for(let c=0;c<16;c++){const b=(r*16+c)*N*N*4;for(let y=0;y<N;y++){let i=(y*4096+c*N)*4,k=b+(N-1-y)*N*4;for(let x=0;x<N;x++,i+=4,k+=4){if(m)D[k+3]=d[i];else{D[k]=d[i];D[k+1]=d[i+1];D[k+2]=d[i+2];}}}}}}
  const TA=new THREE.DataArrayTexture(D,N,N,L);TA.format=THREE.RGBAFormat;TA.colorSpace=THREE.SRGBColorSpace;TA.minFilter=THREE.LinearMipmapLinearFilter;TA.magFilter=THREE.LinearFilter;TA.generateMipmaps=true;TA.anisotropy=8;TA.wrapS=TA.wrapT=THREE.RepeatWrapping;TA.needsUpdate=true;
  const [OX,OY]=J.o,F0=[-1250,-2650,2600,3800];
  const kod={uniforms:{T:{value:TA},lm:{value:lm},fc:{value:new THREE.Color()},fk:{value:new THREE.Vector2(330,3100)},M:{value:new THREE.Matrix3()},cam:{value:new THREE.Vector3()}},side:THREE.DoubleSide,
   vertexShader:`attribute float seed;attribute vec4 a;attribute vec2 fuv;attribute vec4 n;varying vec2 u;flat varying vec4 A;flat varying float S;varying vec3 w;varying vec3 nn;flat varying float bf;uniform vec3 cam;
    void main(){vec3 p=position*vec3(.125,.03125,.125);w=vec3(p.x+${OX}.,p.y,p.z-(${OY}.));u=fuv/128.;A=a;S=seed;nn=n.xyz/127.;bf=n.w/127.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`precision highp sampler2DArray;uniform sampler2DArray T;uniform sampler2D lm;uniform vec3 fc,cam;uniform vec2 fk;varying vec2 u;flat varying vec4 A;flat varying float S;varying vec3 w;varying vec3 nn;flat varying float bf;
    float hh(int a,int b){return float(((int(S)*7919+a*4241+b*9973)&65535)%1009)/1009.;}
    float ek(int s){return s<6?(s<3?(s==0?.22:s==1?.24:.16):(s==3?.30:s==4?.26:.34)):(s<9?(s==6?.46:s==7?.30:.08):(s==9?.42:s==10?.06:0.));}
    vec3 fenyek(vec2 p){vec2 q=vec2((p.x+1250.)/2600.,(p.y+2650.)/3800.);vec2 e=step(vec2(0.),q)*step(q,vec2(1.));vec3 l=texture2D(lm,q).rgb;l*=l;float t=mix(.20,1.,e.x*e.y);return (vec3(1.,.62,.29)*(e.x*e.y>.5?l.r:.22)+vec3(.80,.90,1.)*(e.x*e.y>.5?l.g:.06));}
    void main(){vec3 N=nn/max(length(nn),.01);vec2 xy=vec2(w.x,-w.z);vec3 V=w-cam;float D=max(length(V),.1);int st=int(A.x+.5);float kd=A.z;vec3 c;float t1=A.w/255.,t2=fract(A.w*.6180),t3=fract(A.w*.2371);
     vec3 szin=mix(vec3(1.),mix(vec3(1.10,1.0,.84),mix(vec3(1.06,.93,.86),vec3(.92,.99,1.02),t3),t2),.75)*(.66+.52*t1);
     vec3 utca=fenyek(xy+vec2(N.x,-N.z)*3.5)*2.9,ta=fenyek(xy+vec2(N.x,-N.z)*9.);
     vec3 am=vec3(.027,.032,.052)*(.55+.45*N.y)+vec3(.022,.016,.011);
     vec2 dx=dFdx(u),dy=dFdy(u);
     if(kd<1.5){int nf=int(A.y+.5),row=int(floor(u.y)),col=int(floor(u.x));row=clamp(row,0,nf);vec2 f=vec2(fract(u.x),clamp(u.y-float(row),0.,1.));float r=hh(col,row+1),rc=hh(col,0);int v;bool er=rc<ek(st);
       if(row==0){v=kd>.5?2:(rc<.16&&st!=11?1:(r<.28+bf*.62?0:2));}
       else if(row==nf&&nf>0)v=(er&&(st>=3&&st!=8&&st!=10))?9:8;
       else v=er?4:(r<.56?3:r<.76?5:r<.86?6:7);
       vec4 t=textureGrad(T,vec3(f,float(st*10+v)),dx,dy);float px=max(length(dx),length(dy));
       float le=exp(-w.y*.115);vec3 lit=am+utca*le*(.62+.7*exp(-w.y*.35))+ta*.20*exp(-w.y*.035);
       c=t.rgb*szin*lit;
       /* üveg: szoba, függöny, redőny mögötti fény */
       float h=hh(col*3+1,row*7+5),h2=hh(col*5+2,row*3+9),h3=hh(col+11,row*13+3);bool bolt=row==0&&v==0;float eg;vec3 L;
       if(bolt){eg=step(h,.34+.42*bf);L=h2<.55?vec3(1.,.86,.62):h2<.82?vec3(.86,.94,1.):vec3(1.,.70,.42);L*=1.15;}
       else if(st==11){float hg=hh(col/3+2,row*5+1);eg=step(hg,.30);L=hg<.17?vec3(.92,.96,.92):vec3(1.,.86,.62);L*=.62;}
       else{eg=step(h,row==0?.26:.36);L=h2<.66?vec3(1.,.60,.25):h2<.90?vec3(1.,.77,.46):h2<.965?vec3(.74,.84,1.):vec3(.50,.55,1.);L*=.62+.80*h3;}
       vec3 be;
       {vec3 X=normalize(vec3(-N.z,0.,N.x));vec3 d=V/D;vec3 q=vec3(dot(d,X),d.y,max(.08,-dot(d,N)));vec2 p0=f;float bw=3.1,fh=row==0?4.2:3.1,dp=bolt?5.:3.6;
        vec3 a0=vec3(p0*vec2(bw,fh),0.);q.x+=q.x<0.?-1e-4:1e-4;q.y+=q.y<0.?-1e-4:1e-4;vec3 iv=1./q;vec3 e0=vec3(q.x>0.?bw:0.,q.y>0.?fh:0.,dp);vec3 tt=(e0-a0)*iv;float tm=min(tt.x,min(tt.y,tt.z));vec3 hp=a0+q*tm;float me=1.-hp.z/dp*.45;
        vec3 fs=mix(vec3(.95,.86,.72),vec3(.72,.80,.78),h3);float sz=1.;
        if(tm==tt.y)sz=q.y>0.?1.18:.42;else if(tm==tt.x)sz=.74;else{sz=.90;vec2 g=hp.xy/vec2(bw,fh);if(!bolt&&h2>.35&&g.x>.24&&g.x<.62&&g.y>.42&&g.y<.66)sz=.52+.3*h3;if(g.y<.27&&g.x>.12&&g.x<.80)sz=.36;if(bolt)sz*=.62+.5*step(.42,fract(g.x*5.+h))*step(.35,fract(g.y*4.));}
        be=fs*sz*me*(.62+.50*smoothstep(0.,1.,hp.y/fh));
        if(!bolt&&st!=11){float fg=h3;float k=fg<.40?.30:fg<.70?.17:0.;float s=smoothstep(k+.05,k,f.x-.14)+smoothstep(k+.05,k,.86-f.x);vec3 fu=vec3(1.,.93,.82)*(.60+.14*sin(f.x*170.+h*20.));be=mix(be,fu,clamp(s,0.,1.)*.86);if(fg>.93)be=fu*.92;}
        be=mix(vec3(.62),be,clamp(1.4-px*9.,0.,1.));}
       vec3 R=reflect(V/D,N);vec3 tk=mix(vec3(.022,.026,.050),vec3(.060,.050,.080),smoothstep(-.1,.35,R.y))+utca*.055*le;float fr=.25+.75*pow(1.-clamp(-dot(V/D,N),0.,1.),3.);
       float ab=smoothstep(.62,.95,t.a);if(row==0&&t.a>.30&&t.a<.72&&v==0){c+=L*eg*.42*smoothstep(.3,.45,t.a);ab=0.;}
       float at=clamp((px-.35)*1.2,0.,1.);float egm=mix(eg,row==0?.4:.33,at);
       c=mix(c,L*be*egm+tk*fr*(1.-egm*.7),ab);
       if(row==0&&bolt)c+=t.rgb*szin*L*eg*.10*(1.-ab);
     }else{vec4 t=textureGrad(T,vec3(u,A.x),dx,dy);bool te=kd>2.5;float le=exp(-w.y*.115);if(A.x>120.5&&A.x<122.5)szin=vec3(.80+.42*t1);
       vec3 lit=am*(te?1.55:1.)+(te?vec3(0.):utca*le*.95)+ta*.20*exp(-w.y*.035)+(te?ta*.10:vec3(0.));c=t.rgb*szin*lit;}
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
  return {J,varos:G,talaj:T2,mat,
    /* a helyszín saját koordinátái: X = a·x + b·y + e, Z = −(c·x + d·y + f) */
    allit(h,fog){const [a,b,c,d,e,f]=J.m[h],k=Math.hypot(a,c),y0=-.32;const M=new THREE.Matrix4().set(a,0,-b,e, 0,k,0,y0, -c,0,d,-f, 0,0,0,1);T2.matrix.copy(M);T2.matrixWorldNeedsUpdate=true;G.matrix.copy(M).multiply(new THREE.Matrix4().makeTranslation(OX,0,-OY)).multiply(I);this.M=M;this.Mi=M.clone().invert();this.k=k;G.matrixWorldNeedsUpdate=true;kod.uniforms.fc.value.copy(fog.color);kod.uniforms.fk.value.set(fog.near/k,fog.far/k);},
    kamera(cam){kod.uniforms.cam.value.copy(X.copy(cam.position).applyMatrix4(this.Mi));}};
}
