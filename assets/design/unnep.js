/* Voksmérő – ünnepi mikulássapka a fejléc logóján (dec. 18. – jan. 6.; előnézet: ?sapka=1) */
(function(){
  var d=new Date(),m=d.getMonth(),n=d.getDate();
  var on=(m===11&&n>=18)||(m===0&&n<=6)||/[?&]sapka=1/.test(location.search);
  if(!on)return;
  var s=document.createElement("style");
  s.textContent='.xlogo{position:relative}.xlogo::before{content:"";position:absolute;left:-3.3px;top:calc(50% - 12.9px);width:19.1px;height:15.1px;background:url("/assets/design/sapka.png") center/contain no-repeat;pointer-events:none;z-index:2}';
  document.head.appendChild(s);
})();
