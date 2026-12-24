/* Mogmérő – az arc arányainak mérése 478 pontból. Tiszta számolás, kép nem hagyja el a gépet. */
const v=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],h=a=>Math.hypot(...a),e=a=>{const l=h(a)||1;return a.map(x=>x/l);},x3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const MERES=[
 {k:"szim",n:"Szimmetria",s:.22,i:0,sd:.0062,f:x=>Math.max(0,100-x*700).toFixed(1).replace(".",",")+"%"},
 {k:"allk",n:"Állkapocs",s:.17,i:.80,sd:.05,f:x=>x.toFixed(2).replace(".",",")},
 {k:"szem",n:"Szem dőlése",s:.15,i:6,sd:3.4,f:x=>(x>0?"+":"")+x.toFixed(1).replace(".",",")+"°"},
 {k:"harm",n:"Arc harmadai",s:.14,i:1.03,sd:.11,f:x=>"1 : "+x.toFixed(2).replace(".",",")},
 {k:"alak",n:"Arcforma",s:.12,i:1.88,sd:.16,f:x=>x.toFixed(2).replace(".",",")},
 {k:"koz",n:"Szemköz",s:.10,i:1.12,sd:.13,f:x=>x.toFixed(2).replace(".",",")},
 {k:"ajak",n:"Száj és orr",s:.10,i:1.50,sd:.17,f:x=>x.toFixed(2).replace(".",",")}];
const PAR=[[33,263],[133,362],[61,291],[70,300],[105,334],[55,285],[172,397],[136,365],[58,288],[98,327],[50,280],[148,377],[46,276],[159,386],[145,374],[129,358]],KOZEP=[4,2,0,17,152,168,9];
/* egy képkocka → nyers mérések; a fejet előbb szembefordítjuk */
export function nyers(L,W,H){
  const P=i=>[L[i].x*W,-L[i].y*H,-L[i].z*W],a=P(234),b=P(454),sz=h(v(b,a)),ex=e(v(b,a)),f=v(P(10),P(152)),up=e(v(f,ex.map(q=>q*d(f,ex)))),n=x3(ex,up),o=a.map((q,i)=>(q+b[i])/2);
  const Q=i=>{const p=v(P(i),o);return [d(p,ex)/sz,d(p,up)/sz,d(p,n)/sz];},t2=(i,j)=>{const p=Q(i),q=Q(j);return Math.hypot(p[0]-q[0],p[1]-q[1]);};
  const kp=PAR.map(([i,j])=>{const p=Q(i),q=Q(j);return [(p[0]+q[0])/2,Math.abs(p[1]-q[1])];}),m=[...kp.map(q=>q[0])].sort((p,q)=>p-q)[8];
  const szim=(kp.reduce((s,q)=>s+Math.abs(q[0]-m)+q[1]*.5,0)+KOZEP.reduce((s,i)=>s+Math.abs(Q(i)[0]-m),0))/(PAR.length+KOZEP.length);
  const dol=(k,b2)=>{const p=Q(k),q=Q(b2);return Math.atan2(p[1]-q[1],Math.abs(p[0]-q[0]))*57.2958;};
  const y=i=>Q(i)[1];
  return {szim,allk:t2(172,397),szem:(dol(33,133)+dol(263,362))/2,harm:(y(2)-y(152))/(y(9)-y(2)),alak:1/(y(9)-y(0)),koz:t2(133,362)/((t2(33,133)+t2(263,362))/2),ajak:t2(61,291)/t2(129,358)};
}
export function pontok(r){return MERES.map(m=>{const z=(r[m.k]-m.i)/m.sd;return 2.5+7.5*Math.exp(-.5*z*z);});}
export function osszes(p){const a=MERES.reduce((s,m,i)=>s+m.s*p[i],0);return Math.max(1,Math.min(9.99,a));}
const med=a=>{a=[...a].sort((p,q)=>p-q);return a[a.length>>1];};
/* sok kocka → mérésenként a középső érték, így egy rossz pillanat nem számít */
export function osszegez(K){const r={};for(const m of MERES)r[m.k]=med(K.map(q=>q[m.k]));const p=pontok(r);return {r,p,s:osszes(p)};}
/* fejtartás fokban a 4×4-es mátrixból (oszlopfolytonos) */
export function tartas(M){return {ny:Math.atan2(M[8],M[10])*57.3,b:Math.asin(Math.max(-1,Math.min(1,-M[9])))*57.3,d:Math.atan2(M[1],M[5])*57.3};}
/* Élő-pont: K=32, új játékos 1000-ről indul */
export const varhato=(a,b)=>1/(1+Math.pow(10,(b-a)/400));
export const ujElo=(a,b,er)=>Math.max(100,Math.round(a+32*(er-varhato(a,b))));
