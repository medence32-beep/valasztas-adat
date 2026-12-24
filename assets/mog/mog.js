/* Mogmérő – 1v1 arcpárbaj. A két gép közvetlenül beszél egymással; a párosító csak bemutatja őket egymásnak. */
import {FaceLandmarker,FilesetResolver} from "./vision_bundle.mjs";
import {MERES,nyers,osszegez,tartas,ujElo} from "./meres.js?v=1";
const $=i=>document.getElementById(i),B=document.body,Q=new URLSearchParams(location.search),HELYI=/^(localhost|127\.)/.test(location.hostname);
const ELL="e1e5658f74978c183fce684c127a038c",HELYEK=16,IDO=8000;
const szl=x=>x.toFixed(2).replace(".",","),esc=s=>String(s).replace(/[<>&"']/g,c=>"&#"+c.charCodeAt(0)+";").slice(0,18),alv=t=>new Promise(r=>setTimeout(r,t)),veletlen=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(36).padStart(2,"0")).join("");
/* ---- mentett adat (csak ezen a gépen) ---- */
let A={nev:"",elo:1000,ny:0,v:0,id:veletlen(),tilt:[]};try{A={...A,...JSON.parse(localStorage.getItem("mogmero")||"{}")};}catch(e){}
if(!Number.isFinite(A.elo))A.elo=1000;A.ny|=0;A.v|=0;if(!Array.isArray(A.tilt))A.tilt=[];const ment=()=>{try{localStorage.setItem("mogmero",JSON.stringify(A));}catch(e){}};ment();
const fej=()=>{$("fej").innerHTML=A.elo+" Elo<i>, "+A.ny+" győzelem, "+A.v+" vereség</i>";$("n1").textContent=A.nev||"Te";$("e1").textContent=A.elo+" Elo";};
const kep=k=>{B.dataset.k=k;},varrat=x=>B.style.setProperty("--v",x+"%");

/* ---- arcfelismerő ---- */
let F=null;const kesz=(async()=>{const f=await FilesetResolver.forVisionTasks(new URL("wasm",import.meta.url).href);const o=d=>({baseOptions:{modelAssetPath:new URL("face_landmarker.task",import.meta.url).href,delegate:d},outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true,runningMode:"VIDEO",numFaces:1});
  try{F=await FaceLandmarker.createFromOptions(f,o(HELYI?"CPU":"GPU"));}catch(e){F=await FaceLandmarker.createFromOptions(f,o("CPU"));}
  $("a2").textContent="Arcfelismerő: kész";$("a2").className="jo";})().catch(e=>{console.error(e);$("a2").textContent="Arcfelismerő: nem töltött be, frissítsd az oldalt";$("a2").className="rossz";});

/* ---- kamera: csak az arc kivágott képe megy tovább, a szoba nem ---- */
const cv=$("en"),cx=cv.getContext("2d"),be=document.createElement("video");if(HELYI)window._be=be;be.muted=true;be.playsInline=true;
let doboz=null,utolso=0,arc=null,szken=null,adas=null,HALO=null,okok={};
const HAL_=()=>FaceLandmarker.FACE_LANDMARKS_TESSELATION,KON=()=>[FaceLandmarker.FACE_LANDMARKS_FACE_OVAL,FaceLandmarker.FACE_LANDMARKS_LEFT_EYE,FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE,FaceLandmarker.FACE_LANDMARKS_LIPS,FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW,FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW].flat();
async function kamera(){const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}},audio:false});be.srcObject=s;await be.play();s.getVideoTracks()[0].onended=()=>{arc=null;hiba("A kamera leállt. Frissítsd az oldalt.");};adas=cv.captureStream(24);kor();}
function kor(){const t=performance.now();
  if(F&&be.readyState>=2&&be.currentTime!==kor.ct){kor.ct=be.currentTime;let r=null;try{r=F.detectForVideo(be,t);}catch(e){if(HELYI)console.error("det",e.message);}
    const W=be.videoWidth,H=be.videoHeight;
    if(r&&r.faceLandmarks.length){const L=r.faceLandmarks[0];let x0=1,x1=0,y0=1,y1=0;for(const p of L){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
      const b={x:(x0+x1)/2*W,y:((y0+y1)/2-.02)*H,h:Math.max((y1-y0)*H*1.62,(x1-x0)*W*1.9)};doboz=doboz&&t-utolso<900?{x:doboz.x+(b.x-doboz.x)*.25,y:doboz.y+(b.y-doboz.y)*.25,h:doboz.h+(b.h-doboz.h)*.14}:b;utolso=t;
      const bs={};for(const c of r.faceBlendshapes[0]?.categories||[])bs[c.categoryName]=c.score;arc={L,W,H,m:(x1-x0)*W/Math.min(W,H*1.6),T:r.facialTransformationMatrixes[0]?tartas(r.facialTransformationMatrixes[0].data):{ny:0,b:0,d:0},bs};}
    else if(t-utolso>500)arc=null;
    rajz(W,H);meres(t);}
  setTimeout(()=>requestAnimationFrame(kor),document.hidden?300:0);}
function rajz(W,H){cx.setTransform(1,0,0,1,0,0);
  if(!arc||!doboz){cx.fillStyle="#1d0d18";cx.fillRect(0,0,480,600);cx.strokeStyle="rgba(246,241,234,.45)";cx.lineWidth=5;cx.setLineDash([16,14]);cx.beginPath();cx.ellipse(240,280,130,176,0,0,7);cx.stroke();cx.setLineDash([]);return;}
  const h=doboz.h,w=h*.8,sx=doboz.x-w/2,sy=doboz.y-h/2,k=600/h;cx.fillStyle="#1d0d18";cx.fillRect(0,0,480,600);cx.drawImage(be,sx,sy,w,h,0,0,480,600);
  if(szken){const P=arc.L.map(p=>[(p.x*W-sx)*k,(p.y*H-sy)*k]),q=(performance.now()-szken.t0)/IDO,yv=((q*2.5)%1)*760-80;HALO=HALO||{t:HAL_(),k:KON()};
    cx.lineWidth=.9;cx.strokeStyle="rgba(246,241,234,.85)";cx.beginPath();for(const c of HALO.t){const a=P[c.start],b=P[c.end];if(Math.abs((a[1]+b[1])/2-yv)<62){cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);}}cx.stroke();
    cx.lineWidth=2;cx.strokeStyle="rgba(246,241,234,.72)";cx.beginPath();for(const c of HALO.k){cx.moveTo(...P[c.start]);cx.lineTo(...P[c.end]);}cx.stroke();}}
/* mi a baj a képpel, magyarul */
function tanacs(){if(!arc)return "Nem látom az arcodat";const T=arc.T,b=arc.bs;if(arc.m<.17)return "Gyere közelebb";if(arc.m>.72)return "Menj kicsit hátrébb";if(Math.abs(T.ny)>13||Math.abs(T.b)>19)return "Nézz szembe a kamerával";if((b.jawOpen||0)>.22)return "Csukd be a szád";if(!HELYI&&((b.mouthSmileLeft||0)+(b.mouthSmileRight||0))/2>.6)return "Ne vigyorogj";return "";}
function pislog(){const p=((arc?.bs.eyeBlinkLeft||0)+(arc?.bs.eyeBlinkRight||0))/2;if(p<.25)pislog.ny=1;if(p>.45&&pislog.ny){pislog.ny=0;pislog.n=(pislog.n||0)+1;}}
function meres(t){if(arc)pislog();
  if(szken){const j=tanacs();if(!j)szken.K.push(nyers(arc.L,arc.W,arc.H));const e=t-szken.t0;$("sugo").textContent=j||(pislog.n>szken.p0?"":e>2500?"Pislants egyet!":"Maradj így");
    if(t-szken.kul>250&&szken.K.length>4){szken.kul=t;const o=osszegez(szken.K);szken.el(o);}}
  else if(B.dataset.k==="alap"||B.dataset.k==="var")$("sugo").textContent=F?tanacs()||"Jó, így maradj":"Betöltöm az arcfelismerőt";}

/* ---- párosítás: jelszóból képzett, kívülről nem kitalálható helyek ---- */
let szoba="",P=null,L=null,keres=0,meccs=null;
const opc=()=>{const o={debug:0};if(HELYI)Object.assign(o,{host:"localhost",port:9100,path:"/",secure:false,config:{iceServers:[]}});return o;};
const sajat=()=>new Promise((ok,nem)=>{if(P&&!P.destroyed&&!P.disconnected)return ok(P);if(P)P.destroy();P=new Peer("mm-"+veletlen(),opc());const p=P;p.on("open",()=>ok(p));p.on("error",e=>{if(e.type!=="peer-unavailable")nem(e);});p.on("connection",bejon);p.on("call",c=>{if(meccs&&c.peer===meccs.peer){c.answer(adas);kepjon(c);}else c.close();});p.on("disconnected",()=>{setTimeout(()=>{if(p===P&&!p.destroyed&&p.disconnected)try{p.reconnect();}catch(e){}},2500);});});
(async()=>{try{await Promise.race([sajat(),alv(12000).then(()=>{throw 0;})]);$("a1").textContent="Párosító: elérhető";$("a1").className="jo";}catch(e){$("a1").textContent="Párosító: most nem elérhető";$("a1").className="rossz";}})();
const hely=i=>"mm-"+szoba+"-"+i,en=()=>({id:P.id,gep:A.id,nev:A.nev,elo:A.elo});
/* kopog a várakozónál; ha szabad, ő hív vissza */
const kopog=i=>new Promise(r=>{const c=P.connect(hely(i),{metadata:en(),reliable:true}),v=()=>{clearTimeout(t);r();};const t=setTimeout(()=>{c.close();v();},4500);kopog.stop=v;});
/* megpróbálja elfoglalni az i. helyet: a párosító azonnal megmondja, ha már vár ott valaki */
const foglal=i=>new Promise((ok,nem)=>{const l=new Peer(hely(i),opc()),t=setTimeout(()=>{l.destroy();nem({type:"timeout"});},9000);l.on("open",()=>{clearTimeout(t);ok(l);});l.on("error",e=>{clearTimeout(t);l.destroy();e.type==="unavailable-id"?ok(null):nem(e);});l.on("connection",c=>{const m=c.metadata||{};if(meccs||!keres||!m.id||A.tilt.includes(m.gep))return;hiv(m);});});
async function kereses(){if(keres)return;const k=++kereses.n;keres=k;meccs=null;varrat(50);B.classList.remove("te-ny","o-ny","van");kep("var");$("p1").textContent=$("p2").textContent="";$("n2").textContent=$("e2").textContent="";
  $("var").innerHTML="<h2>Keresem az ellenfelet</h2><p id=vm>Szólj egy barátodnak, hogy ő is lépjen be és keressen.</p>";$("koz").innerHTML="<h2 id=mp>0:00</h2><p>Amint valaki belép, azonnal indul a párbaj.</p><div class=g><button class=hal id=ki>Mégse</button></div>";$("ki").onclick=()=>{allj();alap();};
  const t0=Date.now(),o=setInterval(()=>{if(keres!==k)return clearInterval(o);const s=(Date.now()-t0)/1000|0;$("mp").textContent=(s/60|0)+":"+String(s%60).padStart(2,"0");},500);
  let hib=0,hol=-1;const el=()=>keres===k&&!meccs;
  while(el()){try{await sajat();if(L&&(L.destroyed||L.disconnected)){L.destroy();L=null;hol=-1;}
      for(let i=0;i<(hol<0?HELYEK:hol)&&el();i++){const l=await foglal(i);if(!el()){if(l)l.destroy();break;}
        if(l){if(L)L.destroy();L=l;hol=i;break;}
        await kopog(i);}
      hib=0;if(el())await alv(hol<0?1000:4000+Math.random()*4000);
    }catch(e){if(!el())break;if(++hib>1&&$("vm"))$("vm").textContent="A párosító most nehezen elérhető, próbálom újra.";await alv(600+Math.random()*900+Math.min(hib,8)*800);}}}
kereses.n=0;
function allj(){keres=0;if(L){L.destroy();L=null;}}
/* a várakozó fél hívja a kopogtatót */
function hiv(m){if(meccs)return;const c=P.connect(m.id,{metadata:{meccs:1,...en()},reliable:true});uj(c,m,true);const h=P.call(m.id,adas,{metadata:{}});if(h)kepjon(h);}
function bejon(c){const m=c.metadata||{};if(!m.meccs||!keres||meccs||A.tilt.includes(m.gep)){c.close();return;}uj(c,m,false);}
function uj(c,m,gazda){meccs={c,peer:m.id||c.peer,gazda,o:{gep:String(m.gep||""),nev:esc(m.nev||"Ellenfél"),elo:Math.max(100,Math.min(4000,+m.elo||1000))},all:"kapcs",t:0};const M=meccs;kopog.stop&&kopog.stop();
  setTimeout(()=>{if(L){L.destroy();L=null;}},600);
  $("var").innerHTML="<h2>Megvan az ellenfél</h2><p>Összekötöm a két kamerát.</p>";$("n2").textContent=M.o.nev;$("n2").innerHTML=M.o.nev;$("e2").textContent=M.o.elo+" Elo";
  M.ora=setTimeout(()=>{if(meccs===M&&M.all==="kapcs"){bont();ujra("Nem sikerült összekötni a két gépet, tovább keresek.");}},16000);
  c.on("open",()=>{if(meccs!==M)return;M.nyit=1;indul();});c.on("data",d=>{if(meccs===M&&d&&typeof d==="object")uzenet(M,d);});c.on("close",()=>elment(M));c.on("error",()=>elment(M));M.poll=setInterval(()=>{const s=c.peerConnection&&c.peerConnection.connectionState;if(s==="failed"||s==="closed")elment(M);},1000);}
function kepjon(h){const M=meccs;h.on("stream",s=>{if(meccs!==M)return;const o=$("ov");o.srcObject=s;o.play().catch(()=>{});o.onplaying=()=>{B.classList.add("van");M.kep=1;indul();};if(o.readyState>2)o.onplaying();});M&&(M.h=h);}
const kuld=d=>{try{meccs.c.send(d);}catch(e){}};
/* mindkét fél jelzi, ha látja a másikat; a gazda indít */
function indul(){const M=meccs;if(!M||M.all!=="kapcs"||!M.nyit||!M.kep)return;kuld({t:"kesz"});M.en=1;if(M.gazda&&M.ok){kuld({t:"rajt"});kor_(M);}}
function uzenet(M,d){
  if(d.t==="kesz"){M.ok=1;if(M.gazda)indul();}
  if(d.t==="rajt"&&!M.gazda&&(M.all==="kapcs"||M.all==="vege"))kor_(M);
  if(d.t==="el"&&M.all==="szken"){M.os=+d.s||0;$("p2").textContent=szl(M.os);huz(M);}
  if(d.t==="vege"&&Array.isArray(d.p)&&d.p.length===7){M.ov={s:Math.max(0,Math.min(9.99,+d.s||0)),p:d.p.map(x=>Math.max(0,Math.min(10,+x||0))),r:d.r||{},ok:String(d.ok||"")};dont(M);}
  if(d.t==="ujra"){M.oujra=1;visszavago(M);}
  if(d.t==="felad"){M.felad=1;elment(M);}}
function huz(M){if(M.es&&M.os)varrat(50+Math.max(-14,Math.min(14,(M.es-M.os)*7)));}
async function kor_(M){clearTimeout(M.ora);keres=0;M.all="szamol";M.ov=M.ev=null;M.es=M.os=0;M.eujra=M.oujra=0;kep("meccs");B.classList.remove("te-ny","o-ny");varrat(50);fej();$("p1").textContent=$("p2").textContent="";$("sugo").textContent="";document.title="Párbaj! Mogmérő";
  $("koz").innerHTML="<h2>Nézz szembe, ne mosolyogj</h2><p>Nyolc másodpercig mérek. Közben pislants legalább egyszer, hogy lássam, élő vagy.</p><div class=g><button class=hal id=fl>Feladom</button></div>";$("fl").onclick=()=>{kuld({t:"felad"});veszt(M,"Feladtad a párbajt");};
  const p0=pislog.n||0;await alv(1500);for(const n of [3,2,1]){if(meccs!==M||M.all!=="szamol")return $("szam").textContent="";$("szam").innerHTML="<span>"+n+"</span>";await alv(900);}$("szam").textContent="";if(meccs!==M||M.all!=="szamol")return;
  M.all="szken";tabla();let u=null;szken={t0:performance.now(),kul:0,K:[],p0,el:o=>{u=o;M.es=o.s;$("p1").textContent=szl(o.s);kuld({t:"el",s:o.s});huz(M);}};
  await alv(IDO);if(meccs!==M||M.all!=="szken"){szken=null;return;}
  const K=szken.K,el=(pislog.n||0)>p0;szken=null;$("sugo").textContent="";let ok="";if(K.length<12)ok="nem látszott jól az arca";else if(!el)ok="nem pislogott";const o=K.length?osszegez(K):{r:{},p:Array(7).fill(0),s:0};
  M.ev={s:ok?0:Math.round(o.s*100)/100,p:ok?Array(7).fill(0):o.p,r:o.r,ok};M.all="var";kuld({t:"vege",...M.ev});dont(M);M.ora=setTimeout(()=>{if(meccs===M&&M.all==="var")elment(M);},8000);}
function tabla(){$("koz").innerHTML=MERES.map((m,i)=>`<div class=m id=m${i}><b>${m.n}</b><span></span><div class=cs><i></i></div><span></span></div>`).join("");}
/* eredmény: mérésenként kiderül, ki jobb, a végén a varrat a vesztes felé csúszik */
async function dont(M){if(!M.ev||!M.ov||M.all!=="var")return;clearTimeout(M.ora);M.all="dont";const a=M.ev,b=M.ov;$("p1").textContent=$("p2").textContent="";varrat(50);let e=0;
  for(let i=0;i<7;i++){if(meccs!==M)return;const r=$("m"+i);if(!r)return;const m=MERES[i],[x,y]=[a.p[i],b.p[i]],d=Math.max(-50,Math.min(50,(x-y)*12)),S=r.querySelectorAll("span"),c=r.querySelector("i");const f=(o,p)=>p&&Number.isFinite(+o.r[m.k])?m.f(+o.r[m.k]):"–";S[0].textContent=f(a,x);S[1].textContent=f(b,y);c.style.left=(d>0?50-d:50)+"%";c.style.width=Math.abs(d)+"%";S[x>y?0:1].className=x===y?"":"jobb";r.classList.add("ki");e+=(x-y)*m.s;varrat(50+Math.max(-20,Math.min(20,e*6)));await alv(430);}
  if(meccs!==M)return;await alv(350);$("p1").textContent=szl(a.s);$("p2").textContent=szl(b.s);
  const er=a.s>b.s?1:a.s<b.s?0:.5;eredmeny(M,er,er===1?"Megmogoltad":er?"Döntetlen":"Most ő nyert",er===1&&b.ok?"Ellenfeled "+b.ok+", ezért nem kapott pontot.":er<1&&a.ok?(a.ok==="nem pislogott"?"Nem pislogtál, ezért nem kaptál pontot.":"Nem látszott jól az arcod, ezért nem kaptál pontot."):er===.5?"Századra ugyanannyi.":Math.abs(a.s-b.s)<.3?"Hajszálon múlt: "+szl(Math.abs(a.s-b.s))+" pont.":szl(Math.abs(a.s-b.s))+" pont a különbség.");}
function eredmeny(M,er,cim,sz){M.all="vege";const r=A.elo,u=ujElo(r,M.o.elo,er);A.elo=u;if(er===1)A.ny++;else if(!er)A.v++;ment();const eo=M.o.elo;M.o.elo=ujElo(eo,r,1-er);
  B.classList.toggle("te-ny",er===1);B.classList.toggle("o-ny",!er);varrat(er===1?72:er?50:28);fej();$("e2").textContent=M.o.elo+" Elo";document.title="Mogmérő";
  const k=$("koz"),t=[...k.querySelectorAll(".m")];const w=document.createElement("div");w.className="g";w.innerHTML=`<h2>${cim}</h2><p>${sz}</p><p class=elo>${u-r>=0?"+":"−"}${Math.abs(u-r)} pont<b>${r}</b></p><button id=kv>Következő ellenfél</button><button class=hal id=vv>Visszavágó</button><button class=hal id=tl>Letiltom és kilépek</button>`;if(t.length&&t[0].classList.contains("ki")){const d=document.createElement("details");d.innerHTML="<summary>Miért ennyi?</summary>";d.append(...t);w.append(d);}k.replaceChildren(w);
  const b=w.querySelector(".elo b"),t0=performance.now(),l=()=>{const q=Math.min(1,(performance.now()-t0)/900);b.textContent=Math.round(r+(u-r)*(1-Math.pow(1-q,3)))+" Elo";if(q<1)requestAnimationFrame(l);};setTimeout(l,350);
  $("kv").onclick=()=>{bont();kereses();};$("vv").onclick=()=>{M.eujra=1;kuld({t:"ujra"});$("vv").disabled=true;$("vv").textContent="Várom a válaszát";visszavago(M);};$("tl").onclick=()=>{if(M.o.gep)A.tilt=[...A.tilt,M.o.gep].slice(-200);ment();bont();alap();};
  if(M.oujra)visszavago(M);if(M.zart)zart(M);}
function visszavago(M){if(M.all!=="vege")return;const v=$("vv");if(M.eujra&&M.oujra){if(M.gazda){kuld({t:"rajt"});kor_(M);}}else if(M.oujra&&v)v.textContent="Visszavágót kér, elfogadom";}
function veszt(M,c){szken=null;$("sugo").textContent="";eredmeny(M,0,c,"Ez vereségnek számít.");bontk(M);M.zart=1;zart(M);}
function zart(M){const v=$("vv");if(v){v.disabled=true;v.textContent="Az ellenfél kilépett";}}
function bontk(M){clearInterval(M.poll);clearTimeout(M.ora);setTimeout(()=>{try{M.c.close();}catch(e){}try{M.h&&M.h.close();}catch(e){}},250);}
function bont(){if(meccs){const M=meccs;meccs=null;bontk(M);}szken=null;keres=0;$("szam").textContent="";$("ov").srcObject=null;B.classList.remove("van");}
/* ha a másik eltűnik: feladásnál győzelem, sima szakadásnál nem változik a pont */
function elment(M){if(meccs!==M||M.zart)return;const a=M.all;if(a==="vege"){M.zart=1;clearInterval(M.poll);B.classList.remove("van");$("var").innerHTML="<h2>Kilépett</h2>";zart(M);return;}
  if(M.felad&&a!=="kapcs"){M.zart=1;szken=null;$("szam").textContent=$("sugo").textContent="";eredmeny(M,1,"Megmogoltad","Az ellenfeled feladta.");bontk(M);return;}
  bont();ujra(a==="kapcs"?"Az ellenfél kilépett, tovább keresek.":"Megszakadt a kapcsolat, ezért nem változott a pontod. Tovább keresek.");}
function ujra(s){keres=0;kereses();const v=$("vm");if(v)v.textContent=s;}
addEventListener("pagehide",()=>{if(meccs&&(meccs.all==="szken"||meccs.all==="var")){kuld({t:"felad"});A.elo=ujElo(A.elo,meccs.o.elo,0);A.v++;ment();}if(L)L.destroy();if(P)P.destroy();});

/* ---- képernyők ---- */
function hiba(s){$("koz").innerHTML="<h2>Baj van</h2><p>"+s+"</p><div class=g><button onclick=location.reload()>Újratöltés</button></div>";}
function alap(){bont();kep("alap");varrat(50);B.classList.remove("te-ny","o-ny");$("p1").textContent=$("p2").textContent="";$("n2").textContent=$("e2").textContent="";fej();
  $("var").innerHTML="<h2>Itt lesz az ellenfeled</h2><p>Ő is csak az arcodat látja, a szobádat nem. Hang nincs.</p>";
  $("koz").innerHTML=`<div class=g><div><label for=nv>Neved a párbajban</label><input id=nv maxlength=14 autocomplete=off></div><button id=mehet>Ellenfelet keresek</button><small>A pont az arc arányaiból jön: szimmetria, állkapocs, szemek, harmadok. Játék, nem ítélet: a fény és a kamera is sokat számít.</small></div>`;
  $("nv").value=A.nev;const m=()=>{A.nev=$("nv").value.trim().slice(0,14);if(!A.nev){$("nv").focus();return;}ment();fej();kereses();};$("mehet").onclick=m;$("nv").onkeydown=e=>{if(e.key==="Enter")m();};}
$("jf").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;$("jh").textContent="";
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode($("jsz").value.trim()),"PBKDF2",false,["deriveBits"]),x=[...new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode("mogmero-1"),iterations:200000},k,256))].map(q=>q.toString(16).padStart(2,"0")).join("");
  if(x.slice(0,32)!==ELL){$("jh").textContent="Ez nem a jó jelszó.";b.disabled=false;$("jsz").select();return;}
  szoba=x.slice(32,56);$("jsz").value="";
  try{if(!navigator.mediaDevices)throw 0;await kamera();}catch(e){b.disabled=false;$("jh").textContent=e&&e.name==="NotAllowedError"?"A kamera le van tiltva. Engedélyezd a címsor melletti ikonnál, és lépj be újra.":e&&e.name==="NotFoundError"?"Nem találok kamerát ezen a gépen.":"Nem érem el a kamerát. Lehet, hogy egy másik program használja.";return;}
  alap();};
fej();
