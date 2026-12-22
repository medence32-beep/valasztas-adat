/* Voksmérő – „Szavazatok”: ugyanaz a hatezer pötty áll össze térképpé, oszlopokká, parlamentté */
(function(){"use strict";
var FO=window.FO,cv=document.getElementById("vaszon"),gl=cv.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:"high-performance"}),NY=FO.nyugi,MOB=FO.mobil;
if(!gl){document.documentElement.classList.add("nincs3d");return;}
var AT=[].slice.call(document.querySelectorAll("[data-al]")).map(function(e){return {e:e,k:e.dataset.al,sz:e.dataset.sz};}),W=0,H=0,DP=1,kes=false,N=0,D=null,S={},cimke=document.getElementById("cimkek");
var hex=function(h){return [parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];};
var PC=["#2563EB","#F07F09","#5B9A21","#12A5BD","#8B93A5"];
function prog(v,f){function s(t,x){var a=gl.createShader(t);gl.shaderSource(a,x);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(a));return a;}var p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,v));gl.attachShader(p,s(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);gl.useProgram(p);return p;}
var P=prog("attribute vec3 a,b;attribute vec3 ca,cb;attribute vec2 r;uniform float t,ido,er;uniform vec2 m,ab;uniform float dp;varying vec3 c;varying float al;void main(){float d=r.x*.38,q=clamp((t-d)/.62,0.,1.);q=q*q*q*(q*(q*6.-15.)+10.);vec2 p=mix(a.xy,b.xy,q);vec2 v=b.xy-a.xy;float f=sin(q*3.14159);p+=vec2(-v.y,v.x)*f*(r.y-.5)*.55;p+=vec2(cos(r.y*40.+ido*2.),sin(r.x*40.+ido*1.7))*f*26.;p+=vec2(sin(ido*.9+r.x*30.),cos(ido*.8+r.y*30.))*.55;vec2 k=p-m;float L=length(k)+.001;p+=k/L*er*exp(-L*L/(2.*70.*70.))*46.;float s=mix(a.z,b.z,q)*(1.+f*.5);c=mix(ca,cb,q);al=clamp(s*3.,0.,1.);gl_Position=vec4(p.x/ab.x*2.-1.,1.-p.y/ab.y*2.,0.,1.);gl_PointSize=max(0.,s*2.*dp+1.);}",
"precision mediump float;varying vec3 c;varying float al;uniform float dp;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.40,d)*al;gl_FragColor=vec4(c*a,a);}");
var A={};["a","b","ca","cb","r"].forEach(function(n){A[n]=gl.getAttribLocation(P,n);gl.enableVertexAttribArray(A[n]);});var U={};["t","ido","er","m","ab","dp"].forEach(function(n){U[n]=gl.getUniformLocation(P,n);});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
function buf(f){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);return b;}
/* a pöttyök sorszámai jelenetről jelenetre: bal → jobb sorrend, hogy szépen áramoljanak */
function sorr(n,x){var i=[];for(var k=0;k<n;k++)i.push(k);return i.sort(function(a,b){return x(a)-x(b);});}
function jel(k,f){var p=new Float32Array(N*3),c=new Float32Array(N*3);f(function(i,x,y,r,s){p[i*3]=x;p[i*3+1]=y;p[i*3+2]=r;c[i*3]=s[0];c[i*3+1]=s[1];c[i*3+2]=s[2];});if(S[k]){gl.deleteBuffer(S[k].p);gl.deleteBuffer(S[k].c);}S[k]=S[k]||{};S[k].p=buf(p);S[k].c=buf(c);S[k].P=p;}
var hx,rndx=[];
function ter(){return kes?{x:W*.04,y:H*.10,w:W*.92,h:H*.42}:{x:W*.36,y:H*.11,w:W*.61,h:H*.80};}
function ill(T,w,h){var k=Math.min(T.w/w,T.h/h);return {k:k,x:T.x+(T.w-w*k)/2,y:T.y+(T.h-h*k)/2};}
function karej(k,L,cim){ /* ülésrend */
 var T=ter(),n=L.reduce(function(a,x){return a+x[1];},0),Rk=Math.min(T.w/2,T.h*.94),sorok=n>400?9:8,ri=.40,ul=[],ossz=0,rr=[];for(var i=0;i<sorok;i++){rr.push(ri+(1-ri)*(i+.5)/sorok);ossz+=rr[i];}
 var m=n;rr.forEach(function(r,i){var q=i===sorok-1?m:Math.round(n*r/ossz);m-=q;for(var j=0;j<q;j++)ul.push([Math.PI-Math.PI*(q>1?(j+.0)/(q-1):.5),r]);});ul.sort(function(a,b){return b[0]-a[0]||a[1]-b[1];});
 var pr=[];L.forEach(function(x){for(var j=0;j<x[1];j++)pr.push(hex(x[2]));});var lep=Rk*(1-ri)/sorok*.43,cx=T.x+T.w/2,cy=T.y+(T.h+Rk)/2-Rk*.02;
 jel(k,function(set){for(var q=0;q<N;q++){var i=hx[q],u=Math.min(n-1,Math.floor(q*n/N)),e=q-Math.ceil(u*N/n),db=N/n,a=e*2.39996,r=lep*Math.sqrt((e+.5)/db),s=ul[u];set(i,cx+Math.cos(s[0])*s[1]*Rk+Math.cos(a)*r,cy-Math.sin(s[0])*s[1]*Rk+Math.sin(a)*r,lep*.235,pr[u]);}});
 S[k].cim=cim?[{x:cx,y:kes?cy+92:cy-Rk*.03,h:cim,o:"koz"}]:[];}
function epit(){
 var T=ter(),hu=D.hu,nh=hu.length/3,ink=hex("#141414"),i,f;
 /* Szerbia térképe */
 f=ill(kes?{x:T.x,y:H*.24,w:T.w,h:H*.36}:{x:W*.46,y:H*.11,w:W*.52,h:H*.84},680,886);jel("rs",function(set){var n=D.rs.length/2;for(var q=0;q<N;q++){var i=hx[q],j=D.rsS[q];if(j==null)set(i,W*1.1,H*.5,0,ink);else set(i,f.x+D.rs[j*2]*f.k,f.y+D.rs[j*2+1]*f.k,Math.max(1.25,2.35*f.k/.8*(kes?1.25:1)),ink);}});
 /* kérdőjel */
 var c=document.createElement("canvas"),hh=300;c.width=240;c.height=hh;var x=c.getContext("2d");x.font="800 350px Bricolage,system-ui";x.textAlign="center";x.textBaseline="alphabetic";x.fillText("?",120,276);var px=x.getImageData(0,0,240,hh).data,L=[];for(var yy=0;yy<hh;yy+=1)for(var xx=0;xx<240;xx+=1)if(px[(yy*240+xx)*4+3]>128)L.push([xx,yy]);
 var lp=Math.sqrt(L.length/N),G=[];for(yy=0,i=0;yy<hh;yy+=lp*.93,i++)for(xx=(i%2)*lp/2;xx<240;xx+=lp*1.0745)if(px[(Math.floor(yy)*240+Math.floor(xx))*4+3]>128)G.push([xx,yy]);G.sort(function(a,b){return a[0]-b[0];});
 f=ill(kes?{x:T.x,y:H*.36,w:T.w,h:H*.34}:{x:W*.52,y:T.y,w:W*.44,h:T.h},240,hh);jel("kerd",function(set){for(var q=0;q<N;q++){var g=G[Math.min(G.length-1,Math.floor(q*G.length/N))];set(hx[q],f.x+g[0]*f.k,f.y+g[1]*f.k,lp*f.k*.40,ink);}});
 /* Magyarország térképe */
 f=ill(T,1000,618);S.huf=f;var rh=Math.max(1.3,2.5*f.k/.88*(kes?1.3:1));jel("hu",function(set){for(var i=0;i<N;i++){if(i<nh)set(i,f.x+hu[i*3]*f.k,f.y+hu[i*3+1]*f.k,rh,hex(PC[hu[i*3+2]]));else set(i,rndx[i]*W,H*1.1,0,ink);}});
 /* oszlopok */
 var cs=[0,1,2,3,3],db=[0,0,0,0],osz=kes?30:36,k=Math.min(T.w/(osz*4+9),(T.h*(kes?.86:.73))/Math.ceil(3340/osz)),al=T.y+T.h,ox=T.x+(T.w-(osz*4+9)*k)/2;jel("osz",function(set){for(var i=0;i<N;i++){if(i>=nh){set(i,rndx[i]*W,H*1.1,0,ink);continue;}var p=hu[i*3+2],o=cs[p],n=db[o]++;set(i,ox+(o*(osz+3)+n%osz+.5)*k,al-(Math.floor(n/osz)+.5)*k,k*.42,hex(PC[p]));}});
 S.osz.cim=[["Tisza","55,8%",0],["Fidesz–KDNP","36,3%",1],["Mi Hazánk","5,9%",2],["DK és MKKP","2,0%",3]].map(function(q){return {x:ox+(q[2]*(osz+3)+osz/2)*k,y:al-Math.ceil(db[q[2]]/osz)*k-10,h:"<b>"+q[1]+"</b><span>"+q[0]+"</span>",o:"osl"};});
 karej("es",[["Frente Amplio",10,"#D81B60"],["EH Bildu",7,"#8DA80E"],["ERC",11,"#E79A00"],["BNG",3,"#4F95CC"],["Adelante Andalucía",4,"#17A567"],["Compromís",3,"#E8622A"],["PSOE",116,"#E3000F"],["PNV",3,"#2E8B3A"],["Junts",5,"#00A79A"],["CC",2,"#C9A800"],["UPN",2,"#2B4FB5"],["PP",132,"#1273C4"],["Vox",52,"#4FA515"]],"<b>184</b><span>PP és Vox együtt<br>176 kell a többséghez</span>");
 karej("us",[["D",260,"#1F5FE0"],["R",175,"#E22B2B"]],"<b>260–175</b><span>a demokraták javára</span>");
 /* világ */
 var vk={x:kes?W*.02:W*.04,y:kes?H*.12:H*.10,w:kes?W*.96:W*.92,h:kes?H*.4:H*.70};f=ill(vk,360,139);jel("vi",function(set){var n=D.vi.length/3;for(var q=0;q<N;q++){var j=D.viS[Math.floor(q*n/N)];set(hx[q],f.x+(D.vi[j*3]+180)*f.k,f.y+(83.5-D.vi[j*3+1])*f.k,f.k*(D.vi[j*3+2]?.74:.52),D.vi[j*3+2]?hex("#E8361F"):hex("#141414"));}});
 jel("szet",function(set){for(var i=0;i<N;i++)set(i,rndx[i]*W*1.4-W*.2,-H*.1-rndx[(i*7)%N]*H*.9,kes?1.6:2.6,ink);});
 cimke.innerHTML="";AT.forEach(function(a,j){(S[a.k].cim||[]).forEach(function(q){var e=document.createElement("div");e.className="cim "+q.o;e.innerHTML=q.h;e.style.left=q.x+"px";e.style.top=q.y+"px";e.dataset.j=j;cimke.appendChild(e);});});}
function meret(){var w=innerWidth,h=innerHeight;if(w===W&&Math.abs(h-H)<(MOB?140:1)&&D&&S.rs)return;W=w;H=h;kes=W/H<1.05;DP=Math.min(devicePixelRatio||1,2);cv.width=W*DP;cv.height=H*DP;gl.viewport(0,0,cv.width,cv.height);if(D)epit();hely();}
function hely(){AT.forEach(function(a){var r=a.e.getBoundingClientRect();a.y=r.top+scrollY+r.height/2-H/2;});}
var pos=0,mx=-999,my=-999,er=0,erc=0,be=0,t0=0,elj=-1,szk=AT.map(function(a){return hex(a.sz);});
function kot(n,b,m){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(A[n],m,gl.FLOAT,false,0,0);}
function kep(now){requestAnimationFrame(kep);if(document.hidden||!D)return;if(cv.parentNode.getBoundingClientRect().bottom<0)return;if(!t0)t0=now;be=NY?1:Math.min(1,(now-t0)/2600);
 var y=scrollY,i=0;while(i<AT.length-1&&y>AT[i+1].y)i++;var a=AT[i],b=AT[i+1],c=b?i+Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y))):i;pos+=(c-pos)*(NY?1:.13);if(Math.abs(c-pos)<.0004)pos=c;
 var f=Math.min(AT.length-1,Math.max(0,pos)),j=Math.min(AT.length-2,Math.floor(f)),u=f-j,h=.2,t=Math.max(0,Math.min(1,(u-h)/(1-2*h))),X=S[AT[j].k],Y=S[AT[j+1].k];
 if(be<1&&f<.05){X=S.szet;Y=S.rs;t=be;}
 kot("a",X.p,3);kot("b",Y.p,3);kot("ca",X.c,3);kot("cb",Y.c,3);kot("r",S.r,2);er+=(erc-er)*.12;
 gl.uniform1f(U.t,t);gl.uniform1f(U.ido,now/1000%1000);gl.uniform1f(U.er,er);gl.uniform2f(U.m,mx,my);gl.uniform2f(U.ab,W,H);gl.uniform1f(U.dp,DP);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N);
 var e=Math.max(0,Math.min(1,(u-.3)/.4)),q=szk[j].map(function(v,z){return Math.round((v+(szk[j+1][z]-v)*e)*255);});document.body.style.backgroundColor="rgb("+q+")";
 var leg=Math.abs(f-Math.round(f))<.2&&be>=1?Math.round(f):-1;if(leg!==elj){elj=leg;[].forEach.call(cimke.children,function(x){x.classList.toggle("lt",+x.dataset.j===leg);});AT.forEach(function(x,z){x.e.classList.toggle("itt",Math.round(f)===z);});}}
var bub=document.getElementById("bub");
function mutat(e){mx=e.clientX;my=e.clientY;erc=NY?0:1;bub.classList.remove("lt");var k=AT[Math.round(pos)].k;if(D&&k==="hu"&&Math.abs(pos-Math.round(pos))<.1&&!e.target.closest("a,input")){erc=.0;var f=S.huf,x=(mx-f.x)/f.k,y=(my-f.y)/f.k,m=1e9,g=null;D.nev.forEach(function(v){var d=(v[1]-x)*(v[1]-x)+(v[2]-y)*(v[2]-y);if(d<m){m=d;g=v;}});if(g&&m<140){bub.innerHTML="<b>"+FO.esc(g[0])+"</b><span>Tisza "+String(g[3]).replace(".",",")+"%, Fidesz "+String(g[4]).replace(".",",")+"%</span>";bub.style.transform="translate("+Math.min(W-260,mx+16)+"px,"+Math.max(70,my-14)+"px)";bub.classList.add("lt");}}}addEventListener("pointermove",mutat,{passive:true});addEventListener("pointerdown",mutat,{passive:true});addEventListener("scroll",function(){bub.classList.remove("lt");if(MOB)erc=0;},{passive:true});
document.addEventListener("pointerleave",function(){erc=0;});
addEventListener("resize",meret);
Promise.all([fetch("assets/fo3/pottyok.json?v=4").then(function(r){return r.json();}),document.fonts?document.fonts.load("800 40px Bricolage"):0]).then(function(r){D=r[0];var nh=D.hu.length/3,nr=D.rs.length/2;N=Math.max(nh,nr);var s=9;for(var i=0;i<N;i++){s=s*16807%2147483647;rndx.push(s/2147483647);}
 hx=sorr(N,function(i){return i<nh?D.hu[i*3]:rndx[i]*1000;});D.rsS=sorr(nr,function(i){return D.rs[i*2];});D.viS=sorr(D.vi.length/3,function(i){return D.vi[i*3];});
 var ra=new Float32Array(N*2);for(i=0;i<N;i++){ra[i*2]=rndx[i];ra[i*2+1]=rndx[(i*13+5)%N];}S.r=buf(ra);W=0;meret();hely();pos=0;document.documentElement.classList.add("kesz");requestAnimationFrame(kep);}).catch(function(e){console.error(e);document.documentElement.classList.add("nincs3d");});
addEventListener("load",hely);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(hely);
})();
