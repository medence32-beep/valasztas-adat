/* Voksmérő – közös keret: a fejléc keresője (országok és oldalak) */
(function(){
var PG=[["szerb-valasztas","Szerb választás 2026","szerb szerbia szerbiai elnokvalasztas vucic saicic dacic karic valasztas eredmeny"],["szerb-jeloltek","Szerb elnökjelöltek","szerb jeloltek jelolt elnokjelolt saicic dacic karic ki indul"],["valasztasok-2026","2026 választásai","2026 evertekelo valasztasok osszefoglalo brazilia svedorszag izrael japan portugalia"],["valasztasok","Választások","valasztasok lezajlott archivum eredmenyek"],["spanyol-valasztas","Spanyol választás 2026","spanyol spanyolorszag sanchez feijoo valasztas eredmeny"],["spanyol-szimulator","Spanyol szimulátor","spanyol szimulator josla mandatum"],["spanyol-tippjatek","Spanyol tippjáték","tipp tippjatek jatek spanyol"],["szimulator","Magyar választási szimulátor","magyar szimulator mandatum ketharmad"],["magyarorszag","Magyarország – térkép és kutatások","magyar magyarorszag kutatas oevk terkep tisza fidesz"],["telepulesem","Hogy szavazott a településed?","telepules telepulesem varos falu kerulet"],["magyar-valasztasok-tortenete","A magyar választások története","tortenet tortenelem 1990 idovonal"],["napi-szo","Napi szó (szójáték)","szo wordle napi jatek szojatek"],["napi-rejtveny","Országrejtvény","orszag rejtveny terkep jatek napi"],["usa-terkep","USA-térképrajzoló","usa amerika terkep elektor rajzolo"],["eredmenyek","USA 2026 eredmények","usa amerika kongresszus szenatus eredmeny"],["naptar","Választási naptár","naptar kovetkezo valasztas datum"],["modszertan","Rólunk és módszertan","rolunk modszertan forras adat"],["tartomanyparbaj","Tartománypárbaj (spanyol játék)","spanyol tartomany parbaj jatek pp psoe vox"],["telepulesparbaj","Településpárbaj (játék)","telepules parbaj jatek tisza fidesz reszvetel melyik"],["fogalomtar","Választási fogalomtár","fogalom fogalomtar szotar dhondt kuszob elektor gyozteskompenzacio toredekszavazat"]];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function nrm(x){return String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function ind(){var f=document.getElementById("xqs"),q=document.getElementById("xq"),sug=document.getElementById("xsug");if(!f||!q||!sug)return;
  var act=-1,cur=[];
  function V(){return window.VALASZTAS;}
  function pgs(v){var w=nrm(v).split(/\s+/).filter(Boolean);return w.length?PG.filter(function(p){var h=nrm(p[1])+" "+p[2];return w.every(function(t){return h.indexOf(t)>=0;});}).slice(0,3):[];}
  function item(c){var v=V();return '<a href="'+v.href(c)+'" role="option"><img src="'+v.flag(c.code,40)+'" alt="" loading="lazy"><b>'+esc(c.name)+'</b>'+(c.ready?'<span class="pill ok">Elérhető</span>':'<span class="pill">Fejlesztés alatt</span>')+'</a>';}
  function paint(){Array.prototype.forEach.call(sug.querySelectorAll("a"),function(a,i){a.classList.toggle("act",i===act);a.setAttribute("aria-selected",String(i===act));});}
  function show(){var v=q.value.trim();if(!v){sug.hidden=true;q.setAttribute("aria-expanded","false");return;}
    var pp=pgs(v),cs=V()?V().search(v).slice(0,8-pp.length):[];cur=pp.map(function(p){return {pg:p};}).concat(cs);act=cur.length?0:-1;
    sug.innerHTML=cur.length?cur.map(function(c){return c.pg?'<a href="'+c.pg[0]+'" role="option"><span class="pgi">→</span><b>'+esc(c.pg[1])+'</b><span class="pill ok">Oldal</span></a>':item(c);}).join(""):'<div class="em">Nincs ilyen ország vagy oldal.</div>';
    paint();sug.hidden=false;q.setAttribute("aria-expanded","true");}
  function need(){if(window.VALASZTAS||document.getElementById("vm-orszagok"))return;var s=document.createElement("script");s.id="vm-orszagok";s.src="assets/orszagok.js?v=12";s.onload=show;document.head.appendChild(s);}
  q.addEventListener("input",function(){need();show();});q.addEventListener("focus",function(){need();show();});
  q.addEventListener("keydown",function(e){if(sug.hidden)return;if(e.key==="ArrowDown"){act=Math.min(cur.length-1,act+1);paint();e.preventDefault();}else if(e.key==="ArrowUp"){act=Math.max(0,act-1);paint();e.preventDefault();}else if(e.key==="Escape"){sug.hidden=true;}});
  f.addEventListener("submit",function(e){e.preventDefault();var c=cur[act>=0?act:0]||(V()&&V().search(q.value)[0]);if(c)location.href=c.pg?c.pg[0]:V().href(c);});
  document.addEventListener("click",function(e){if(!e.target.closest("#xqs"))sug.hidden=true;});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ind);else ind();
})();
