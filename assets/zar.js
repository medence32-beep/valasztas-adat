/* voksmérő – karbantartás-zár.
   BE=true: a látogatók minden oldalról a karbantartás-lapra kerülnek, a tulajdonos (GitHub-kulccsal belépve) mindent lát.
   Kikapcsolás: BE=false. A régi oldalak archívuma (data-mindig) ettől függetlenül mindig zárva marad. */
(function(){var BE=false;
var s=document.currentScript,mindig=!!(s&&s.hasAttribute("data-mindig"));
if(!BE&&!mindig)return;
var KEY="vm-gh",OKK="vm-gh-ok",OWN="medence32-beep",SK="vm-zar-ell",t=null,ok=null,kesz=null;
try{t=localStorage.getItem(KEY);ok=localStorage.getItem(OKK);kesz=sessionStorage.getItem(SK);}catch(e){}
function jel(x){return x?x.length+":"+x.slice(-6):"";}
if(t&&ok===jel(t)){
  if(!kesz)fetch("https://api.github.com/user",{headers:{Authorization:"Bearer "+t,Accept:"application/vnd.github+json"},cache:"no-store"}).then(function(r){
    if(r.status===401||r.status===403)return false;if(!r.ok)return null;return r.json().then(function(j){return !!(j&&j.login&&j.login.toLowerCase()===OWN);});},function(){return null;})
  .then(function(v){if(v===false){try{localStorage.removeItem(OKK);}catch(e){}location.reload();}else if(v){try{sessionStorage.setItem(SK,"1");}catch(e){}}});
  return;}
document.documentElement.style.display="none";
var cel=new URL("../karbantartas.html",s&&s.src?s.src:location.href);
cel.search="?vissza="+encodeURIComponent(location.pathname+location.search+location.hash);
location.replace(cel.href);
})();
