/* Voksmérő – hírek: közös adatbetöltés és megjelenítés (főoldali hírfolyam és hírarchívum) */
(function(){"use strict";
var TZ="Europe/Budapest",esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var NEV={hu:"Magyarország",es:"Spanyolország",de:"Németország",ro:"Románia",sk:"Szlovákia",at:"Ausztria",us:"USA",rs:"Szerbia",cv:"Zöld-foki-szigetek",pt:"Portugália",jp:"Japán",si:"Szlovénia",dk:"Dánia",co:"Kolumbia",se:"Svédország",br:"Brazília",il:"Izrael"};
var NEVRAG={hu:"magyar",es:"spanyol",de:"német",ro:"román",sk:"szlovák",at:"osztrák",us:"amerikai",rs:"szerb",cv:"zöld-foki"};
/* típuscsoportok: e = eredmény, k = kutatás, h = tudósítás */
function csop(x){return x.tag==="Eldőlt"||x.tag==="Eredmény"?"e":x.tag==="Kutatás"||x.tag==="Előrejelzés"?"k":"h";}
var CSN={e:"Eredmények",k:"Kutatások",h:"Tudósítások"};
var fmtD=new Intl.DateTimeFormat("sv-SE",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
var fmtT=new Intl.DateTimeFormat("hu-HU",{timeZone:TZ,hour:"2-digit",minute:"2-digit"});
var MH=["január","február","március","április","május","június","július","augusztus","szeptember","október","november","december"];
var MS=["jan.","febr.","márc.","ápr.","máj.","jún.","júl.","aug.","szept.","okt.","nov.","dec."];
var NAP=["vasárnap","hétfő","kedd","szerda","csütörtök","péntek","szombat"];
function nap(ms){return fmtD.format(new Date(ms));}
function napCim(key,rovid){var ma=nap(Date.now()),teg=nap(Date.now()-864e5);if(key===ma)return"Ma";if(key===teg)return"Tegnap";
  var p=key.split("-").map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2],12)),ev=p[0]!==Number(ma.slice(0,4))?p[0]+". ":"";
  return rovid?ev+MS[p[1]-1]+" "+p[2]+".":ev+MH[p[1]-1]+" "+p[2]+"., "+NAP[d.getUTCDay()];}
function ido(x){if(x.nt)return"";var s=(Date.now()-x.ms)/1000;if(s>=0&&s<3600)return Math.max(1,Math.round(s/60))+" perce";if(s>=0&&s<6*3600)return Math.round(s/3600)+" órája";return fmtT.format(new Date(x.ms));}
function flag(k){return"https://flagcdn.com/w40/"+k+".png";}
function prep(x){x.ms=Date.parse(x.t);x.c=csop(x);x.day=nap(x.ms);return x;}

function jsonKer(u,h,ms){var c=window.AbortController?new AbortController():null,t=c&&setTimeout(function(){c.abort();},ms);
  return fetch(u,{headers:h||{},cache:"no-store",signal:c?c.signal:undefined}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){clearTimeout(t);return j;},function(e){clearTimeout(t);throw e;});}
function rawKer(){return jsonKer("https://raw.githubusercontent.com/medence32-beep/valasztas-adat/elo/rs-elo.json",null,6000);}
function apiKer(ms){return jsonKer("https://api.github.com/repos/medence32-beep/valasztas-adat/contents/rs-elo.json?ref=elo",{"Accept":"application/vnd.github.raw+json"},ms);}
function elsoJo(P){return new Promise(function(ok,nem){var n=P.length;P.forEach(function(p){p.then(ok,function(){if(!--n)nem(0);});});});}

/* élő tételek: szerb elnökválasztás (elo ág) és a mai/holnapi választásnap a naptárból */
function elo(naptar,gyors){var L=[];
  /* 2026-12-29: a GitHub API néha 10+ mp-ig nem válaszol. Első betöltéskor a két cím közül a gyorsabb nyer; a percenkénti frissítés az API-t kéri, legfeljebb 4 mp-ig vár rá. */
  var rs=(naptar||gyors?elsoJo([rawKer(),apiKer(6000)]):apiKer(4000).catch(rawKer))
    .then(function(d){if(!d||!d.jel||!d.jel.length||!(d.rp>0)||!d.upd)return;var J=d.jel.slice().sort(function(a,b){return b[1]-a[1];}),w=J[0],vege=d.st==="vege"||d.rp>=99.95,f=function(v){return String(Math.round(v*10)/10).replace(".",",");};
      L.push({id:"rs-elnok-2026",t:new Date(d.upd).toISOString(),k:"rs",tag:vege?"Eldőlt":"Eredmény",href:"szerb-valasztas",
        title:vege&&w[1]>50?"Szerbia: "+w[0]+" nyerte az elnökválasztást":vege?"Szerbia: második forduló jön, "+J[0][0]+" és "+J[1][0]+" jut tovább":"Szerbia: "+w[0]+" vezet az elnökválasztáson",
        sub:J.slice(0,3).map(function(x){return x[0].split(" ").pop()+" "+f(x[1])+"%";}).join(" · ")+" · "+f(d.rp)+"% feldolgozva",elo:1});}).catch(function(){});
  var P=[rs];
  if(naptar)P.push(fetch("assets/data/naptar.json?v=1").then(function(r){return r.json();}).then(function(j){var ma=nap(Date.now()),holn=nap(Date.now()+864e5),V=window.VALASZTAS;
    (j.v||[]).filter(function(e){return!e.h&&(e.d===ma||e.d===holn);}).forEach(function(e){var k=e.k.toLowerCase();
      L.push({id:"nap-"+k+"-"+e.d,t:ma+"T05:00:00Z",k:k,tag:"Választás",nt:1,href:V&&V.READY&&V.READY[e.k]?V.READY[e.k].href:"naptar",
        title:(e.d===ma?"Ma":"Holnap")+" választ: "+(NEV[k]||(V?V.name(e.k):e.k)),sub:String(e.t||"választás").replace(/\s*\(.*\)\s*$/,"")});});}).catch(function(){}));
  return Promise.all(P).then(function(){return L;});}

function load(full){return fetch("assets/data/"+(full?"hirek.json":"hirek-friss.json")+"?_="+Math.floor(Date.now()/3e5)).then(function(r){return r.json();});}

/* összefésülés: azonos azonosító esetén az élő tétel nyer; időrend, újabb elöl */
function fesul(a,b){var m={};a.concat(b).forEach(function(x){if(!m[x.id]||x.elo)m[x.id]=x;});return Object.keys(m).map(function(k){return prep(m[k]);}).sort(function(x,y){return y.ms-x.ms||(x.id<y.id?1:-1);});}

/* csoportosítás: ugyanazon a napon ugyanannak az országnak 3+ azonos típusú híre egy sorba kerül, a többi lenyitható */
function csoport(L){var out=[],i=0;while(i<L.length){var x=L[i],j=i+1;
    while(j<L.length&&L[j].day===x.day&&L[j].k===x.k&&L[j].c===x.c)j++;
    var db=j-i;if(db>=3){out.push({x:x,rest:L.slice(i+1,j)});}else{for(var q=i;q<j;q++)out.push({x:L[q],rest:[]});}i=j;}
  return out;}
function tobbCim(e){var n=e.rest.length,x=e.x,r=NEVRAG[x.k];
  var mi=x.c==="k"?"kutatás":x.c==="e"?"eredmény":"tudósítás";return"+ még "+n+" "+(r?r+" ":"")+mi+" ezen a napon";}
function tgCls(x){return x.c==="e"?" h":x.c==="k"?" k":x.tag==="Választás"?" v":"";}

window.VMHIREK={esc:esc,NEV:NEV,CSN:CSN,csop:csop,nap:nap,napCim:napCim,ido:ido,flag:flag,prep:prep,elo:elo,load:load,fesul:fesul,csoport:csoport,tobbCim:tobbCim,tgCls:tgCls,fmtT:fmtT};
})();
