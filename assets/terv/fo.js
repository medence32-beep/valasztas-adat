/* Atlasz főoldal: magyar kutatási grafikon */
(function(){"use strict";var box=document.getElementById("hukut");if(!box)return;
var SZ={"Tisza":"#3B82F6","Fidesz–KDNP":"#F28C1A","Mi Hazánk":"#74A83A"},MS=["jan.","febr.","márc.","ápr.","máj.","jún.","júl.","aug.","szept.","okt.","nov.","dec."];
var f1=function(x){return x.toFixed(1).replace(".",",");};
fetch("assets/data/kutatas/hu.json").then(function(r){return r.json();}).then(function(J){
 var P=J.polls.map(function(p){return {i:p.f,t:Date.parse(p.d),v:p.v};}).sort(function(a,b){return a.t-b.t;}),last=P[P.length-1].t,D=864e5,N=Object.keys(SZ);
 function atl(t){var s={},r=[];for(var i=P.length-1;i>=0;i--){var p=P[i];if(p.t>t||p.t<t-35*D||s[p.i])continue;s[p.i]=1;r.push(p);}var o={n:r.length};N.forEach(function(k){var l=r.map(function(p){return p.v[k];}).filter(function(x){return x!=null;});o[k]=l.length?l.reduce(function(a,b){return a+b;},0)/l.length:null;});return o;}
 var W=820,H=430,t0=P[0].t,x=function(t){return (t-t0)/(last-t0)*(W-8)+2;},y=function(v){return H-24-v/80*(H-40);},s="";
 [0,25,50,75].forEach(function(v){s+='<line class="r" x1="0" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="rt" x="0" y="'+(y(v)-6)+'">'+v+'%</text>';});
 var m=new Date(t0);m=new Date(m.getFullYear(),m.getMonth()+1,1);while(+m<last){if(x(+m)<W-30)s+='<text class="ht" x="'+x(+m)+'" y="'+(H-2)+'">'+MS[m.getMonth()]+'</text>';m=new Date(m.getFullYear(),m.getMonth()+1,1);}
 var most=atl(last),e="",elo=-99;
 N.forEach(function(k){P.forEach(function(p){if(p.v[k]!=null)s+='<circle cx="'+x(p.t).toFixed(1)+'" cy="'+y(p.v[k]).toFixed(1)+'" r="3.4" fill="'+SZ[k]+'" opacity=".45"/>';});
  var d="",el=0;for(var t=t0;t<=last+D/2;t+=3*D){var a=atl(Math.min(t,last))[k];if(a!=null){d+=(el?"L":"M")+x(Math.min(t,last)).toFixed(1)+" "+y(a).toFixed(1);el=1;}}d+="L"+x(last).toFixed(1)+" "+y(most[k]).toFixed(1);
  s+='<path pathLength="1" d="'+d+'" fill="none" stroke="'+SZ[k]+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
  var yy=Math.max(y(most[k])/H*100,elo+19);elo=yy;e+='<div style="--c:'+SZ[k]+';--y:'+yy.toFixed(2)+'%"><b>'+f1(most[k])+'%</b><span>'+k+'</span></div>';});
 box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Pártok támogatottsága: '+N.map(function(k){return k+" "+f1(most[k])+"%";}).join(", ")+'">'+s+'</svg><div class="kutc">'+e+'</div>';
 var l=new Date(last);document.getElementById("hukutn").textContent=most.n+" intézet friss méréseinek átlaga a biztos pártválasztók körében. Utolsó mérés: "+MS[l.getMonth()]+" "+l.getDate()+".";
}).catch(function(){box.innerHTML='<p class="apro">A kutatások most nem töltődtek be.</p>';});})();
