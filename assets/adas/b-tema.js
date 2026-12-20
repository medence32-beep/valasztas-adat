/* Szerb adás – „Adatfal” (B) stílus, design-teszt: a Vajdaság-képernyő saját elrendezése.
   Bal oldalt a szabadkai városháza fotója a vajdasági összesítővel, jobbra a nyolc magyarlakta község kártyája.
   Az adatot az adásoldal RES-éből olvassa (window._RES). Csak ?tema=b mellett fut. */
(function(){"use strict";
var MAG=[["Subotica","Szabadka"],["Kanjiža","Magyarkanizsa"],["Senta","Zenta"],["Ada","Ada"],["Bačka Topola","Topolya"],["Mali Iđoš","Kishegyes"],["Čoka","Csóka"],["Bečej","Óbecse"]];
var SZIN={"Saičić":"#C8532F","Dačić":"#C23A52","Karić":"#3A72C4"};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var fmt=function(v,d){return Number(v).toLocaleString("hu-HU",{minimumFractionDigits:d,maximumFractionDigits:d});};
var vez=function(n){return String(n).split(" ").pop();};
function szin(R,n){var j=(R.jel||[]).find(function(x){return x[0]===n;});return (j&&j[2])||SZIN[vez(n)]||"#4A5878";}
function rend(L){return L&&L.length?L.slice().sort(function(a,b){return b[1]-a[1];}):null;}
function rajzol(){var sc=document.querySelector('.scene[data-s="vaj"]');if(!sc||!window._RES)return;var R=window._RES()||{};
  var box=sc.querySelector(".bvj");
  if(!box){box=document.createElement("div");box.className="bvj";
    box.innerHTML='<div class="bp"><img src="assets/rs/hely/szabadka.jpg" alt="A szabadkai városháza"><div class="bt"></div></div><div class="gr"></div>';sc.appendChild(box);}
  var V=rend(R.vaj),bt=box.querySelector(".bt");
  bt.innerHTML=V?'<div class="k">Vajdaság összesen</div><div class="w">'+esc(vez(V[0][0]))+' vezet</div><div class="n">'+fmt(V[0][1],1)+'<small>%</small></div><div class="r">'+V.slice(1,3).map(function(x){return esc(vez(x[0]))+" "+fmt(x[1],1)+"%";}).join(" · ")+'</div>'
    :'<div class="k">Vajdaság összesen</div><div class="w">Még nincs adat</div>';
  var gr=box.querySelector(".gr");
  gr.innerHTML=MAG.map(function(m){var L=rend(R.opst&&R.opst[m[0]]),f=R.opstf&&R.opstf[m[0]];
    if(!L)return '<div class="m na"><div class="h"><b>'+esc(m[1])+'</b><span>'+esc(m[0])+'</span></div><div class="v"><b>Még nincs adat</b></div></div>';
    return '<div class="m" style="--c:'+szin(R,L[0][0])+'"><div class="h"><b>'+esc(m[1])+'</b><span>'+esc(m[0])+'</span></div>'+
      '<div class="v"><span>'+esc(vez(L[0][0]))+'</span><b>'+fmt(L[0][1],1)+'%</b></div>'+
      '<div class="s">'+(L[1]?"2. "+esc(vez(L[1][0]))+" "+fmt(L[1][1],1)+"%":"")+(f!=null?" · "+fmt(f,1)+"% feldolgozva":"")+'</div></div>';}).join("");}
rajzol();setInterval(function(){var sc=document.querySelector('.scene[data-s="vaj"]');if(sc&&sc.classList.contains("on"))rajzol();},2000);
})();
