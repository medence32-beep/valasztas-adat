/* voksmérő – hirdetések (Google AdSense), 2026-12-15.
   PUB: a kiadói azonosító (megvan). SLOT: a hirdetési egység azonosítója – amíg üres, csak az AdSense-kód töltődik be, hirdetéssáv nem jelenik meg.
   Oldalanként egyetlen keskeny sáv a tartalom alatt (mobilon 100, gépen 90 px magas); csak akkor látszik, ha tényleg érkezett hirdetés.
   Az adásoldalakon (szerb-adas, próbák, vezérlő), a régi emlékoldalakon és az uj- tesztoldalakon nincs hirdetéskód. */
(function(){
  var PUB = "ca-pub-6313370151775502", SLOT = "3152410279";   /* a „voksmero-sav” egység (data-ad-slot); ha üresre állítod, csak az AdSense-kód töltődik be, hirdetés nem jelenik meg */
  if (!PUB) return;
  if (/ValasztasokApp/.test(navigator.userAgent)) return;   /* az Android-alkalmazásban nincs hirdetés (a kezdőlap ezt ígéri, és WebView-ban az AdSense nem is engedélyezett külön regisztráció nélkül) */
  var st = document.createElement("style");
  st.textContent = ".vm-hird{max-width:970px;margin:0 auto;padding:0 16px;text-align:center;height:0;overflow:hidden}"   /* szélessége megvan (a Google ehhez méretezi a hirdetést), de amíg nincs hirdetés, nem foglal helyet */
    + ".vm-hird small{display:block;font:600 11px/1.4 Barlow,system-ui,sans-serif;color:rgba(255,255,255,.42);margin:0 0 4px}"
    + ".vm-hird ins{display:block;width:100%;height:100px}@media(min-width:760px){.vm-hird ins{height:90px}}"
    + ".vm-hird:has(ins[data-ad-status=filled]){height:auto;overflow:visible;margin:28px auto 6px}";
  document.head.appendChild(st);
  var s = document.createElement("script");
  s.async = true; s.crossOrigin = "anonymous";
  s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + PUB;
  document.head.appendChild(s);
  if (!SLOT) return;
  var hely = document.querySelectorAll(".vm-hird");
  for (var i = 0; i < hely.length; i++) {
    hely[i].innerHTML = '<small>' + (document.documentElement.lang === "en" ? "Advertisement" : "Hirdetés") + '</small><ins class="adsbygoogle" data-ad-client="' + PUB + '" data-ad-slot="' + SLOT + '"></ins>';
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  }
  /* Sütibeállítások link a lábléc „Oldalak” listájába (a Google beleegyezés-kezelőjét nyitja meg) */
  var ul = document.querySelector(".xfoot a[href='adatvedelem']");
  ul = ul && ul.closest("ul");
  if (ul) {
    var li = document.createElement("li"), a = document.createElement("a");
    a.href = "#"; a.textContent = document.documentElement.lang === "en" ? "Cookie settings" : "Sütibeállítások";
    a.onclick = function (e) { e.preventDefault(); window.googlefc = window.googlefc || {}; googlefc.callbackQueue = googlefc.callbackQueue || [];
      googlefc.callbackQueue.push(function () { if (googlefc.showRevocationMessage) googlefc.showRevocationMessage(); }); };
    li.appendChild(a); ul.appendChild(li);
  }
})();
