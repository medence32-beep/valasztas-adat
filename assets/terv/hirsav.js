/* hírarchívum: a kutatási hírek mellé kirajzolja a szavazatsávot a hírben szereplő számokból */
(function(){"use strict";var hl=document.getElementById("hl"),fo=!hl&&document.querySelector(".hf-l");if(fo)hl=fo;if(!hl)return;var SZ={};
var KOD={hu:1,de:1,at:1,sk:1,ro:1,es:1};
function szin(k){return SZ[k]||(SZ[k]=fetch("assets/data/kutatas/"+k+".json").then(function(r){return r.json();}).then(function(j){var o={};j.parties.forEach(function(p){o[p[0]]=p[1];});return o;}).catch(function(){return {};}));}
function egy(li){li.dataset.s=1;var im=li.querySelector("small img"),s=li.querySelector("small>span:last-child"),m=im&&/\/([a-z]{2})\.(?:png|svg|webp)/.exec(im.src),k=m&&m[1];if(!k||!KOD[k]||!s)return;
  var P=[],tx=li.querySelector(".ha-x p"),te=tx&&/Teljes eredmény: (.+?%)\./.exec(tx.textContent);(te?te[1].split(/, /):s.textContent.split("·")).forEach(function(x){var r=/^\s*(.+?)\s+(\d+(?:,\d+)?)%/.exec(x);if(r)P.push([r[1],parseFloat(r[2].replace(",","."))]);});if(P.length<2)return;
  szin(k).then(function(C){P.forEach(function(p){if(!C[p[0]])C[p[0]]="#8FA3AD";});var ma=100-P.reduce(function(a,p){return a+p[1];},0);if(ma<0)return;
    var d=document.createElement("span");d.className="ha-sav";d.setAttribute("aria-hidden","true");d.innerHTML=P.map(function(p){return '<i style="flex:'+p[1]+' 0 0;background:'+C[p[0]]+'"></i>';}).join("")+'<i style="flex:'+ma+' 0 0"></i>';
    if(fo)li.querySelector("a").appendChild(d);else li.querySelector("button").insertBefore(d,li.querySelector(".chev"));});}
function pont(li){li.dataset.p=1;var s=li.querySelector("small>span:last-child"),f=s&&s.firstChild;if(f&&f.nodeType===3)f.data=f.data.replace(/^· /,"");}
function mind(){hl.querySelectorAll(".ha-i:not([data-p]),.hf-i:not([data-p])").forEach(pont);hl.querySelectorAll(".ha-i.c-k:not([data-s]),.hf-i.c-k:not([data-s])").forEach(egy);}
new MutationObserver(mind).observe(hl,{childList:true,subtree:true});mind();})();
