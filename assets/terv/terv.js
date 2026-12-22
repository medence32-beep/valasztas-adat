/* Atlasz terv – közös kiegészítések a tesztoldalakhoz */
(function(){
"use strict";
/* a szkriptek által rajzolt hivatkozások is a tesztváltozatra vigyenek */
var L="index valasztasok valasztasok-2026 naptar hirek szerb-valasztas szerb-jeloltek szerbia magyarorszag telepulesem telepulesparbaj szimulator szimulatorok spanyol-valasztas spanyol-szimulator spanyolorszag spanyol-tippjatek tartomanyparbaj nemetorszag ausztria szlovakia romania egyesult-allamok eredmenyek usa-terkep zold-foki-szigetek zold-foki-szigetek-valasztas napi-szo napi-rejtveny fogalomtar modszertan valasztasi-rendszer magyar-valasztasok-tortenete orszag".split(" ");
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.hasAttribute("data-eredeti")||a.origin!==location.origin)return;
  var p=a.pathname.replace(/^\//,"").replace(/\.html$/,"")||"index";if(L.indexOf(p)<0)return;var k=a.search;a.href=(p==="index"?"terv-fooldal":"terv-"+p)+k+a.hash;},true);
/* szerb választás: az első eredményig a három jelölt egyformán látszik, utána a párharc */
var dp=document.getElementById("dpL");if(dp&&document.body.classList.contains("elott")){var ell=function(){if(/\d/.test(dp.textContent)){document.body.classList.remove("elott");return true;}};if(!ell())new MutationObserver(function(x,o){if(ell())o.disconnect();}).observe(dp,{childList:true,characterData:true,subtree:true});}
/* ---------- idővonal: a távolság a hátralévő napok számával arányos ---------- */
var el=document.getElementById("idov");
if(el&&window.VALASZTAS){var V=window.VALASZTAS,MS=["jan.","febr.","márc.","ápr.","máj.","jún.","júl.","aug.","szept.","okt.","nov.","dec."],MH=["január","február","március","április","május","június","július","augusztus","szeptember","október","november","december"];
 fetch("assets/data/naptar.json?v=2").then(function(r){return r.json();}).then(function(j){
  var n=new Date(),T=new Date(n.getFullYear(),n.getMonth(),n.getDate()),L=[];
  j.v.forEach(function(e){if(e.h)return;var a=e.d.split("-").map(Number),d=new Date(a[0],a[1]-1,a[2]),k=Math.round((d-T)/864e5);if(k>=0)L.push({k:k,d:d,c:e.k,t:String(e.t||"választás").replace(/\s*\(.*\)\s*$/,"")});});
  L.sort(function(a,b){return a.k-b.k;});L=L.slice(0,+el.dataset.n||9);if(!L.length)return;
  var max=(L[L.length-1].k+1)*1.17,h="",mo=new Date(T.getFullYear(),T.getMonth()+1,1);
  while((mo-T)/864e5<max){h+='<span class="ho" style="--x:'+((mo-T)/864e5/max*100).toFixed(2)+'%">'+MH[mo.getMonth()]+'</span>';mo=new Date(mo.getFullYear(),mo.getMonth()+1,1);}
  var w=184/Math.max(el.clientWidth,1060)*100,q=[];for(var i=L.length-1;i>=0;i--){var e=L[i],s=0;e.x=e.k/max*100;q.forEach(function(o){if(o.x<e.x+w&&o.s>=s)s=o.s+1;});e.s=s;q.push(e);}   /* a későbbi feljebb áll: így egyik vonal sem metsz feliratot */
  var mel=0;L.forEach(function(e){mel=Math.max(mel,e.s);var rd=V.READY&&V.READY[e.c],hr=e.c==="RS"?"szerb-valasztas":rd?rd.href:"naptar",c=e.t.charAt(0).toLowerCase()+e.t.slice(1);
    h+='<a class="pt'+(e.c==="RS"?" fo":"")+'" href="'+hr+'" style="--x:'+e.x.toFixed(2)+'%;--s:'+e.s+'"><b>'+(e.k===0?"ma":e.k===1?"holnap":e.k+" nap")+'</b><span><img src="'+V.flag(e.c,40)+'" alt="">'+V.name(e.c)+'</span><small title="'+c+'">'+MS[e.d.getMonth()]+" "+e.d.getDate()+". "+c+'</small></a>';});
  el.style.setProperty("--mel",mel+1);
  el.innerHTML='<div class="iv">'+h+'</div>';}).catch(function(){});}
})();
