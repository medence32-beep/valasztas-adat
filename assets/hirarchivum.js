/* Voksmérő – hírarchívum (hirek.html): szűrés típus, ország és szöveg szerint, heti ritmus-sáv, napokra bontott lista */
(function(){"use strict";
var H=window.VMHIREK;if(!H)return;
var $=function(id){return document.getElementById(id);},esc=H.esc;
var hl=$("hl"),sent=$("sent"),bars=$("bars"),ml=$("ml"),rs=$("rs"),tip=$("tip"),tf=$("tf"),cc=$("cc"),hq=$("hq"),fb=$("fb");
var ALL=[],F=[],DAYS=[],pos=0,szuro={t:"",k:"",q:""},nyitott={};
var LAP={eredmenyek:"Az amerikai eredmények",magyarorszag:"Magyarország oldala",spanyolorszag:"Spanyolország oldala","spanyol-valasztas":"A spanyol választás eredményei",nemetorszag:"Németország oldala",romania:"Románia oldala",szlovakia:"Szlovákia oldala",ausztria:"Ausztria oldala",szerbia:"Szerbia oldala","szerb-valasztas":"A szerb elnökválasztás","zold-foki-szigetek":"A Zöld-foki-szigetek oldala","zold-foki-szigetek-valasztas":"A Zöld-foki-szigeteki elnökválasztás"};
var MH=["január","február","március","április","május","június","július","augusztus","szeptember","október","november","december"],NAP=["vasárnap","hétfő","kedd","szerda","csütörtök","péntek","szombat"];
var norm=function(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");};
var IKON={e:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',k:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',h:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h11v14H6a1 1 0 0 1-1-1zM16 9h3v9a1 1 0 0 1-2 0M8 9h5M8 12.5h5M8 16h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
var SVGC='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- URL-állapot ---------- */
function olvas(){var u=new URLSearchParams(location.search);szuro.t=({eredmeny:"e",kutatas:"k",tudositas:"h"})[u.get("tipus")]||"";szuro.k=(u.get("orszag")||"").toLowerCase();szuro.q=u.get("q")||"";hq.value=szuro.q;}
function ir(){var u=new URLSearchParams();if(szuro.t)u.set("tipus",{e:"eredmeny",k:"kutatas",h:"tudositas"}[szuro.t]);if(szuro.k)u.set("orszag",szuro.k);if(szuro.q)u.set("q",szuro.q);
  var s=u.toString();history.replaceState(history.state,"",location.pathname+(s?"?"+s:"")+location.hash);}

/* ---------- szűrés ---------- */
function egyezik(x,kihagy){if(kihagy!=="t"&&szuro.t&&x.c!==szuro.t)return false;if(kihagy!=="k"&&szuro.k&&x.k!==szuro.k)return false;
  if(szuro.q){var n=x._n||(x._n=norm(x.title+" "+(x.sub||"")+" "+(x.text||"")+" "+(H.NEV[x.k]||"")+" "+(x.src||"")));var w=norm(szuro.q).split(/\s+/).filter(Boolean);for(var i=0;i<w.length;i++)if(n.indexOf(w[i])<0)return false;}return true;}
function jelol(s){if(!szuro.q)return esc(s);var w=szuro.q.trim().split(/\s+/).filter(function(x){return x.length>1;}).map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");});
  if(!w.length)return esc(s);var re=new RegExp("("+w.join("|")+")","gi");return esc(s).replace(re,"<mark>$1</mark>");}

/* ---------- szűrőgombok ---------- */
function gombok(){var ct={"":0,e:0,k:0,h:0};ALL.forEach(function(x){if(egyezik(x,"t")){ct[""]++;ct[x.c]++;}});
  tf.querySelectorAll("button").forEach(function(b){var f=b.dataset.f;b.setAttribute("aria-pressed",f===szuro.t);var i=b.querySelector("i");if(!i){i=document.createElement("i");b.appendChild(i);}i.textContent=ct[f];});
  var K={},tot=0;ALL.forEach(function(x){if(egyezik(x,"k")){K[x.k]=(K[x.k]||0)+1;tot++;}});
  var L=Object.keys(K).sort(function(a,b){return K[b]-K[a]||(H.NEV[a]||a).localeCompare(H.NEV[b]||b,"hu");});
  if(szuro.k&&!K[szuro.k])L.unshift(szuro.k);
  cc.innerHTML='<button type="button" data-k="" aria-pressed="'+(!szuro.k)+'">Minden ország <i>'+tot+'</i></button>'+L.map(function(k){return'<button type="button" data-k="'+k+'" aria-pressed="'+(szuro.k===k)+'"><img src="'+H.flag(k)+'" alt="">'+esc(H.NEV[k]||k.toUpperCase())+' <i>'+(K[k]||0)+'</i></button>';}).join("");}

/* ---------- heti ritmus-sáv ---------- */
var HETEK=[];
function hetKezd(ms){var d=new Date(ms+36e5),wd=(d.getUTCDay()+6)%7;return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-wd);}
function ritmus(){if(!ALL.length)return;$("ritm").hidden=false;
  var t0=hetKezd(ALL[ALL.length-1].ms),t1=hetKezd(Date.now()),W={};
  F.forEach(function(x){var w=hetKezd(x.ms);var o=W[w]||(W[w]={e:0,k:0,h:0,n:0});o[x.c]++;o.n++;});
  HETEK=[];for(var t=t0;t<=t1;t+=7*864e5)HETEK.push({t:t,o:W[t]||{e:0,k:0,h:0,n:0}});
  var mx=Math.max.apply(null,HETEK.map(function(w){return w.o.n;}).concat([1]));
  bars.innerHTML=HETEK.map(function(w,i){var o=w.o;if(!o.n)return'<button type="button" class="ha-bar nul" tabindex="-1" aria-hidden="true" data-i="'+i+'"></button>';
    var h=Math.max(6,Math.sqrt(o.n/mx)*100);
    return'<button type="button" class="ha-bar" data-i="'+i+'" aria-label="'+esc(hetCim(w.t)+": "+o.n+" hír")+'" style="height:'+h.toFixed(1)+'%">'+["e","k","h"].map(function(c){return o[c]?'<u class="'+c+'" style="flex:'+o[c]+' 0 0"></u>':"";}).join("")+'</button>';}).join("");
  var ev=null,mh=null,ut=-9;ml.innerHTML=HETEK.map(function(w,i){var d=new Date(w.t+3*864e5),m=d.getUTCMonth(),y=d.getUTCFullYear(),s="";
    if(m!==mh){mh=m;if(i-ut>=3){s=(y!==ev?y+" ":"")+["jan.","febr.","márc.","ápr.","máj.","jún.","júl.","aug.","szept.","okt.","nov.","dec."][m];ev=y;ut=i;}}return"<span>"+esc(s)+"</span>";}).join("");
  rs.scrollLeft=rs.scrollWidth;}
function hetCim(t){var a=new Date(t),b=new Date(t+6*864e5);return MH[a.getUTCMonth()].slice(0,3)+". "+a.getUTCDate()+"–"+(a.getUTCMonth()!==b.getUTCMonth()?MH[b.getUTCMonth()].slice(0,3)+". ":"")+b.getUTCDate()+".";}
bars.addEventListener("mousemove",function(e){var b=e.target.closest(".ha-bar:not(.nul)");if(!b){tip.hidden=true;return;}var w=HETEK[+b.dataset.i],o=w.o;
  tip.innerHTML="<b>"+esc(new Date(w.t).getUTCFullYear()+". "+hetCim(w.t))+"</b><small>"+o.n+" hír · "+[o.e?o.e+" eredmény":"",o.k?o.k+" kutatás":"",o.h?o.h+" tudósítás":""].filter(Boolean).join(", ")+"</small>";
  tip.hidden=false;var x=Math.min(innerWidth-tip.offsetWidth-8,e.clientX+12);tip.style.left=x+"px";tip.style.top=(e.clientY-tip.offsetHeight-12)+"px";});
bars.addEventListener("mouseleave",function(){tip.hidden=true;});
bars.addEventListener("click",function(e){var b=e.target.closest(".ha-bar:not(.nul)");if(!b)return;var w=HETEK[+b.dataset.i];
  bars.querySelectorAll(".on").forEach(function(x){x.classList.remove("on");});b.classList.add("on");
  /* a hét utolsó (legújabb) napja, amelyen van hír */
  var hi=w.t+7*864e5,cel=null;for(var i=0;i<DAYS.length;i++){var d=DAYS[i];if(d.ms<hi&&d.ms>=w.t-864e5){cel=d.key;break;}}
  if(cel)ugrik(cel);});

/* ---------- lista ---------- */
function napok(){var m={},L=[];F.forEach(function(x){var d=m[x.day];if(!d){d=m[x.day]={key:x.day,ms:x.ms,items:[]};L.push(d);}d.items.push(x);});return L;}
function napFej(key){var p=key.split("-").map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2],12)),c=H.napCim(key),rel=c==="Ma"||c==="Tegnap";
  return'<div class="ha-dh"><b>'+(rel?c:p[2]+".")+'</b><span>'+(rel?MH[p[1]-1]+" "+p[2]+"., ":MH[p[1]-1]+", ")+NAP[d.getUTCDay()]+'</span><em>'+p[0]+'</em></div>';}
function tetel(x){var t=H.ido(x),lap=x.href?(/youtube\.com/.test(x.href)?"A YouTube-csatornánk":LAP[x.href.split("#")[0]]||(x.href.indexOf("valasztasok-2026")===0?"Az év választásai":"Megnyitás")):"";
  return'<li class="ha-i c-'+x.c+(nyitott[x.id]?" open":"")+'" id="h-'+esc(x.id)+'"><button type="button" aria-expanded="'+(!!nyitott[x.id])+'">'+(t?'<time>'+esc(t)+'</time>':'<span class="ha-ic" title="'+esc(H.CSN[x.c])+'">'+IKON[x.c]+'</span>')+'<span><b>'+jelol(x.title)+'</b><small><img src="'+H.flag(x.k)+'" alt="" loading="lazy"><span class="tg'+H.tgCls(x)+'">'+esc(x.elo?"Élő":x.tag)+'</span>'+((x.sub||x.src)?'<span>· '+jelol(x.sub||x.src)+'</span>':'')+'</small></span>'+SVGC+'</button>'+
    '<div class="ha-x">'+(x.text?'<p>'+jelol(x.text)+'</p>':'')+'<nav>'+(x.href?'<a href="'+esc(x.href)+'"'+(/^https?:/.test(x.href)?' target="_blank" rel="noopener"':'')+'>'+esc(lap)+' →</a>':'')+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener">Forrás: '+esc(x.src||"cikk")+' ↗</a>':(x.src&&!x.sub?'':''))+'<button type="button" data-copy="'+esc(x.id)+'">Link másolása</button></nav></div></li>';}
var HAJT=8;
function napHTML(d){var sok=!szuro.q&&d.items.length>HAJT+2&&!d.ki,L=sok?d.items.slice(0,HAJT):d.items;
  return'<section class="ha-d" data-day="'+d.key+'">'+napFej(d.key)+'<div><ul class="ha-is">'+L.map(tetel).join("")+'</ul>'+(sok?'<div class="ha-tb"><button type="button" data-ki="'+d.key+'">+ a nap további '+(d.items.length-HAJT)+' híre</button></div>':'')+'</div></section>';}
function rajzol(n){var h="";for(var i=0;i<n&&pos<DAYS.length;i++,pos++)h+=napHTML(DAYS[pos]);hl.insertAdjacentHTML("beforeend",h);}
function frissit(){F=ALL.filter(function(x){return egyezik(x);});DAYS=napok();pos=0;hl.innerHTML="";gombok();ritmus();ir();
  if(!F.length){hl.innerHTML='<div class="ha-nf"><p>Nincs találat ezekkel a szűrőkkel.</p><button type="button" id="torol">Szűrők törlése</button></div>';$("torol").onclick=function(){szuro={t:"",k:"",q:""};hq.value="";frissit();};return;}
  rajzol(12);}
function ugrik(key,id){var i=-1;for(var j=0;j<DAYS.length;j++)if(DAYS[j].key===key){i=j;break;}if(i<0)return;
  if(i>=pos)rajzol(i-pos+3);var sec=hl.querySelector('[data-day="'+key+'"]');if(!sec)return;
  if(id&&!sec.querySelector("#h-"+CSS.escape(id))){DAYS[i].ki=1;sec.outerHTML=napHTML(DAYS[i]);sec=hl.querySelector('[data-day="'+key+'"]');}
  var el=id?sec.querySelector("#h-"+CSS.escape(id)):sec;if(!el)return;
  var y=el.getBoundingClientRect().top+scrollY-(fb.getBoundingClientRect().bottom>0?fb.offsetHeight:0)-60;scrollTo({top:Math.max(0,y),behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});}

/* ---------- események ---------- */
hl.addEventListener("click",function(e){var c=e.target.closest("[data-copy]");if(c){var u=location.origin+location.pathname+"#h-"+c.dataset.copy;
    (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){c.textContent="Link másolva";},function(){prompt("A hír linkje:",u);});return;}
  var k=e.target.closest("[data-ki]");if(k){var d=DAYS.find(function(x){return x.key===k.dataset.ki;});if(d){d.ki=1;var s=k.closest(".ha-d");s.outerHTML=napHTML(d);}return;}
  var b=e.target.closest(".ha-i>button");if(!b)return;var li=b.parentNode,id=li.id.slice(2),o=!li.classList.contains("open");li.classList.toggle("open",o);b.setAttribute("aria-expanded",o);if(o)nyitott[id]=1;else delete nyitott[id];});
tf.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;szuro.t=b.dataset.f;frissit();});
cc.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;szuro.k=b.dataset.k;frissit();});
var qt;hq.addEventListener("input",function(){clearTimeout(qt);qt=setTimeout(function(){szuro.q=hq.value.trim();frissit();},180);});
if("IntersectionObserver" in window)new IntersectionObserver(function(es){if(es[0].isIntersecting&&pos<DAYS.length)rajzol(10);},{rootMargin:"900px 0px"}).observe(sent);
if("ResizeObserver" in window)new ResizeObserver(function(){document.documentElement.style.setProperty("--fbh",fb.offsetHeight+"px");}).observe(fb);
document.addEventListener("error",function(e){if(e.target&&e.target.tagName==="IMG")e.target.style.visibility="hidden";},true);

/* ---------- fejléc-kereső (ország vagy oldal) ---------- */
(function(){var V=window.VALASZTAS,q=$("q"),sug=$("sug");if(!q||!V)return;
  q.addEventListener("input",function(){var v=q.value.trim();if(!v){sug.hidden=true;return;}var L=V.search(v).slice(0,8);sug.innerHTML=L.length?L.map(function(c){return'<a href="'+V.href(c)+'"><img src="'+V.flag(c.code,40)+'" alt=""><b>'+esc(c.name)+'</b></a>';}).join(""):'<div class="none">Nincs találat</div>';sug.hidden=false;});
  $("qs").addEventListener("submit",function(e){e.preventDefault();var c=V.search(q.value)[0];if(c)location.href=V.href(c);});
  document.addEventListener("click",function(e){if(!e.target.closest("#qs"))sug.hidden=true;});})();

/* ---------- betöltés ---------- */
olvas();
Promise.all([H.load(true),H.elo(false,true)]).then(function(r){ALL=H.fesul(r[0].h||[],r[1]);
  var leg=ALL[ALL.length-1];
  $("hal").innerHTML="<b>"+ALL.length+" hír</b> "+(leg?new Date(leg.ms).getFullYear()+" "+["januárja","februárja","márciusa","áprilisa","májusa","júniusa","júliusa","augusztusa","szeptembere","októbere","novembere","decembere"][new Date(leg.ms).getMonth()]+" óta":"")+": választási eredmények, közvélemény-kutatások és a választási éjszakák tudósításai. Kattints egy hírre a részletekért, vagy egy hétre a sávon.";
  frissit();
  var m=/^#h-(.+)$/.exec(location.hash);if(m){var id=decodeURIComponent(m[1]),x=ALL.find(function(y){return y.id===id;});
    if(x){if(!egyezik(x)){szuro={t:"",k:"",q:""};hq.value="";frissit();}nyitott[id]=1;ugrik(x.day,id);var el=$("h-"+id);if(el){el.classList.add("open","hl");setTimeout(function(){el.classList.remove("hl");},2600);}}}
}).catch(function(){hl.innerHTML='<p class="ha-nf">A hírek most nem tölthetők be. Próbáld újra később.</p>';});
})();
