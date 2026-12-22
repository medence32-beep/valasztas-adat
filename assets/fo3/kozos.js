/* Voksmérő – a három új főoldal-terv közös adatai: visszaszámlálás, naptár, hírek, kereső */
(function(){"use strict";
var V=window.VALASZTAS,H=window.VMHIREK,$=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var MH=["január","február","március","április","május","június","július","augusztus","szeptember","október","november","december"];
var F={esc:esc,$:$,$$:$$,MH:MH,nyugi:matchMedia("(prefers-reduced-motion:reduce)").matches,mobil:matchMedia("(max-width:760px)").matches||matchMedia("(pointer:coarse)").matches};
/* visszaszámlálás a szerb urnanyitásig */
F.szaml=function(cb){var C=Date.parse("2026-12-27T07:00:00+01:00");function t(){var s=Math.max(0,Math.floor((C-Date.now())/1000));cb({n:Math.floor(s/86400),o:Math.floor(s%86400/3600),p:Math.floor(s%3600/60),m:s%60,vege:!s});}t();setInterval(t,1000);};
$$("[data-szaml]").forEach(function(e){F.szaml(function(k){if(k.vege){e.textContent="Ma szavaznak";return;}["n","o","p","m"].forEach(function(q){var b=e.querySelector("[data-"+q+"]");if(b){var v=q==="n"?String(k[q]):("0"+k[q]).slice(-2);if(b.textContent!==v)b.textContent=v;}});});});
/* közelgő választások */
F.naptar=fetch("assets/data/naptar.json?v=2").then(function(r){return r.json();}).then(function(j){var n=new Date(),T=new Date(n.getFullYear(),n.getMonth(),n.getDate()),L=[];
  j.v.forEach(function(e){if(e.h)return;var a=e.d.split("-").map(Number),d=new Date(a[0],a[1]-1,a[2]),k=Math.round((d-T)/864e5);if(k<0)return;var r=V.READY[e.k],t=String(e.t||"választás").replace(/\s*\(.*\)\s*$/,"");L.push({k:k,c:e.k,nev:V.name(e.k),en:(V.list.filter(function(x){return x.code===e.k;})[0]||{}).en,t:t.charAt(0).toLowerCase()+t.slice(1),d:MH[d.getMonth()]+" "+d.getDate()+".",href:e.k==="RS"?"szerb-valasztas":r?r.href:"naptar",nap:k===0?"ma":k===1?"holnap":k+" nap"});});
  return L.sort(function(a,b){return a.k-b.k;});});
/* hírek */
F.hirek=H.load(false).then(function(j){var a=Array.isArray(j)?j:(j.h||j.hirek||[]);return a.map(function(x){return {t:x.title,s:x.sub||x.src||"",k:x.k,href:x.href||"hirek",c:x.tag,d:x.t,zaszlo:H.flag(x.k)};});}).catch(function(){return [];});
F.mikor=function(iso){var d=new Date(iso);return MH[d.getMonth()]+" "+d.getDate()+".";};
/* kereső: országok és oldalak */
var PG=[["szerb-valasztas","Szerb elnökválasztás 2026","szerb szerbia elnok karic dacic saicic"],["spanyol-valasztas","Spanyol választás 2026","spanyol sanchez feijoo"],["szimulator","Magyar választási szimulátor","magyar szimulator mandatum"],["spanyol-szimulator","Spanyol szimulátor","spanyol szimulator"],["telepulesem","Hogy szavazott a településed?","telepules varos falu"],["magyar-valasztasok-tortenete","A magyar választások története","tortenet 1990"],["napi-szo","A nap szava","szo wordle jatek"],["napi-rejtveny","Melyik ország ez?","rejtveny orszag jatek"],["telepulesparbaj","Településpárbaj","parbaj jatek"],["usa-terkep","Saját USA-térkép","amerikai terkep elektor"],["eredmenyek","Amerikai félidős választás","amerika kongresszus szenatus"],["naptar","Választási naptár","naptar mikor"],["hirek","Hírek","hirek kutatas"],["fogalomtar","Fogalomtár","fogalom dhondt"]];
F.keres=function(q){var w=V.norm(q).split(" ").filter(Boolean);if(!w.length)return [];var a=PG.filter(function(p){var s=V.norm(p[1])+" "+p[2];return w.every(function(x){return s.indexOf(x)>=0;});}).slice(0,3).map(function(p){return {n:p[1],href:p[0]};});return a.concat(V.search(q).slice(0,7-a.length).map(function(c){return {n:c.name,href:V.href(c),z:V.flag(c.code,40),kesz:!!c.ready};}));};
$$("[data-kereso]").forEach(function(b){var i=$("input",b),l=$("ul",b),act=0,L=[];
  function r(){L=F.keres(i.value);act=0;l.innerHTML=L.map(function(x,j){return '<li><a href="'+esc(x.href)+'"'+(j===act?' class="a"':"")+'>'+(x.z?'<img src="'+x.z+'" alt="">':'<s></s>')+esc(x.n)+'</a></li>';}).join("")||(i.value.trim()?"<li><span>Nincs találat</span></li>":"");l.hidden=!i.value.trim();}
  i.addEventListener("input",r);i.addEventListener("focus",function(){if(i.value)r();});i.addEventListener("keydown",function(e){if(e.key==="Enter"&&L[act]){e.preventDefault();location.href=L[act].href;}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();act=Math.max(0,Math.min(L.length-1,act+(e.key==="ArrowDown"?1:-1)));$$("a",l).forEach(function(a,j){a.classList.toggle("a",j===act);});}else if(e.key==="Escape")l.hidden=true;});
  document.addEventListener("click",function(e){if(!b.contains(e.target))l.hidden=true;});});
var lp=$(".lap"),fj=$(".fej");if(lp)addEventListener("scroll",function(){fj.classList.toggle("tom",lp.getBoundingClientRect().top<70);},{passive:true});
window.FO=F;})();
