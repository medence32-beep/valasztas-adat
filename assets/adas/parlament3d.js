/* voksmérő – a belgrádi Nemzetgyűlés (Dom Narodne skupštine) stilizált 3D modellje, éjszakai díszkivilágításban.
   Teljesen kódból épül (nincs letöltött modell): three.js (MIT, assets/vendor/three-LICENSE.txt).
   Használat: const p = await (await import("assets/adas/parlament3d.js")).create(elem); p.start(); p.stop(); p.resize(); */
import * as THREE from "../vendor/three-0.170.module.min.js";

export function create(host, opt) {
  opt = opt || {};
  const W = () => host.clientWidth || 1600, H = () => host.clientHeight || 800;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setSize(W(), H(), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = false;
  const cv = renderer.domElement;
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(cv);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, W() / H(), 1, 2000);

  /* ---- ég: függőleges színátmenet + csillagok ---- */
  {
    const c = document.createElement("canvas"); c.width = 16; c.height = 512;
    const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#030918"); gr.addColorStop(.45, "#0B1E48"); gr.addColorStop(.72, "#1D3B78"); gr.addColorStop(1, "#33507F");
    g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
    scene.add(sky);
    const sp = [], rnd = mulberry(7);
    for (let i = 0; i < 700; i++) {
      const th = rnd() * Math.PI * 2, ph = Math.acos(rnd() * .9 + .08), r = 850;
      sp.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xBFD2FF, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })));
  }
  scene.fog = new THREE.Fog(0x0C1B3C, 160, 520);

  /* ---- fények ---- */
  scene.add(new THREE.HemisphereLight(0x5070B0, 0x1A1410, .55));
  const moon = new THREE.DirectionalLight(0x9FB6E8, .45); moon.position.set(-120, 160, 80); scene.add(moon);
  const warm = 0xFFC98A;
  const ups = [];
  [[-40, 0], [-14, 0], [14, 0], [40, 0], [0, 0], [-62, 0], [62, 0]].forEach(([x]) => {
    const s = new THREE.SpotLight(warm, 1100, 140, Math.PI / 5.5, .6, 1.6);
    s.position.set(x, 1, 62); s.target.position.set(x * .9, 16, 14); scene.add(s, s.target); ups.push(s);
  });
  const domeL = new THREE.SpotLight(0xE8FFF4, 2000, 160, Math.PI / 9, .5, 1.5);
  domeL.position.set(0, 4, 80); domeL.target.position.set(0, 40, 4); scene.add(domeL, domeL.target);
  const fill = new THREE.PointLight(warm, 420, 90, 1.6); fill.position.set(0, 14, 40); scene.add(fill);

  /* ---- anyagok ---- */
  const stone = new THREE.MeshStandardMaterial({ color: 0xBFB6A6, roughness: .85, metalness: 0 });
  const stone2 = new THREE.MeshStandardMaterial({ color: 0xA59C8B, roughness: .9 });
  const stoneD = new THREE.MeshStandardMaterial({ color: 0x9C937F, roughness: .95 });
  const copper = new THREE.MeshStandardMaterial({ color: 0x5FA58C, roughness: .55, metalness: .25, emissive: 0x0E2A22, emissiveIntensity: .6 });
  const win = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xFFB54E, emissiveIntensity: 2.4, roughness: 1 });
  const winD = new THREE.MeshStandardMaterial({ color: 0x0B1426, emissive: 0x16233F, emissiveIntensity: .6, roughness: .4, metalness: .3 });
  const ground = new THREE.MeshStandardMaterial({ color: 0x23242A, roughness: .75, metalness: .15 });
  const plaza = new THREE.MeshStandardMaterial({ color: 0x4A4740, roughness: .9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1D2326, roughness: .6, metalness: .5 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x1B3322, roughness: 1 });

  const G = new THREE.Group(); scene.add(G);
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || stone); o.position.set(x, y + h / 2, z); G.add(o); return o; };
  const cyl = (r1, r2, h, x, y, z, m, seg) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 24), m || stone); o.position.set(x, y + h / 2, z); G.add(o); return o; };
  const dome = (r, x, y, z, sy, m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m || copper); o.scale.y = sy || 1; o.position.set(x, y, z); G.add(o); return o; };
  const pediment = (w, h, d, x, y, z) => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); const o = new THREE.Mesh(g, stone); o.position.set(x, y, z - d / 2); G.add(o); return o;
  };
  /* ablakok: boltíves, keskeny, világító – egy InstancedMesh-ben */
  const winGeo = (() => { const s = new THREE.Shape(), w = 1.5, h = 3.6; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return new THREE.ShapeGeometry(s, 6); })();
  const WL = [], WD = [], rnd = mulberry(11);
  const addWin = (x, y, z, ry, sc) => { sc = (sc || 1) * 1.15; const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, 0)), new THREE.Vector3(sc || 1, sc || 1, 1)); (rnd() < .72 ? WL : WD).push(m); };

  /* lábazat és főtömb */
  plane(400, 400, 0, -.01, 20, ground);
  plane(150, 46, 0, .02, 52, plaza);
  box(124, 4, 38, 0, 0, 0, stone2);
  box(120, 17, 36, 0, 4, 0);
  box(122, 1.2, 37.5, 0, 21, 0, stone2);            /* párkány */
  box(118, 1.6, 34, 0, 22.2, 0, stone);             /* attika */
  for (let x = -43; x <= 43; x += 1.1) { if (Math.abs(x) < 18) continue; box(.45, 1.1, .45, x, 23.8, 17.2, stone2); } /* balusztrád */
  [-1, 1].forEach(sx => box(26, .45, .9, sx * 31, 24.9, 17.2, stone2));
  box(120.4, .7, 36.4, 0, 11.2, 0, stone2); /* emeleti övpárkány */
  for (let x = -43.6; x <= 43.6; x += 5.2) { if (Math.abs(x) < 19) continue; box(1, 17, .7, x, 4, 18.1, stone2); } /* lizénák */
  /* sarokpavilonok kis kupolával */
  [-1, 1].forEach(sx => {
    const px = sx * 54;
    box(20, 22, 41, px, 0, 0, stone);
    box(21, 1.2, 42, px, 22, 0, stone2);
    pediment(20, 4.5, 2, px, 23.2, 20.2);
    cyl(4.4, 4.6, 3.6, px, 23.2, 6, stone);
    dome(4.6, px, 26.8, 6, 1.25);
    cyl(.6, .9, 2.4, px, 32.4, 6, copper, 12);
    for (const y of [6.2, 13.4]) for (const dx of [-5.5, 0, 5.5]) addWin(px + dx, y, 20.56);
  });
  /* homlokzati ablakok (két szint) */
  for (const y of [6.2, 13.4]) for (let x = -41; x <= 41; x += 5.2) { if (Math.abs(x) < 19) continue; addWin(x, y, 18.06); }
  /* középső rizalit + oszlopcsarnok */
  box(34, 24, 10, 0, 0, 20, stone);
  box(36, 1.4, 11, 0, 24, 20, stone2);
  box(38, 6, 16, 0, 0, 31, stone2);                 /* pódium */
  for (let i = 0; i < 6; i++) { const x = -13.75 + i * 5.5; cyl(1.05, 1.15, 16.6, x, 6, 37.2, stone, 20); box(2.8, 1, 2.8, x, 22.6, 37.2, stone2); box(2.8, .8, 2.8, x, 6, 37.2, stone2); }
  box(32, 2, 4, 0, 23.6, 37.2, stone);              /* gerendázat */
  pediment(34, 7.5, 4.2, 0, 25.6, 37.2);
  for (let i = 0; i < 14; i++) box(38 + i * .9, .43, 1.25, 0, 6 - (i + 1) * .43, 39.6 + i * 1.25, stone2); /* lépcső */
  box(3.2, 3.6, 3.2, -1.8 - 4, 6.1, 26.05 - 1, winD); /* főbejárat sötét kapu */
  addWin(-7, 9, 25.06, 0, 1.4); addWin(7, 9, 25.06, 0, 1.4); addWin(0, 9.4, 25.06, 0, 1.7);
  /* lovas szobrok talapzata (a lépcső két oldalán) */
  [-1, 1].forEach(sx => { box(5, 5, 7, sx * 24, 0, 48, stone2); const h = box(1.6, 3.2, 4.6, sx * 24, 5, 48, dark); h.rotation.y = sx * .2; const n = box(1.1, 2.2, 1.2, sx * 24, 7.4, 46, dark); n.rotation.x = -.5; });
  /* dob, kupola, lámpás */
  const drum = cyl(11, 11, 13, 0, 22.2, 4, stone, 16);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; addWin(Math.sin(a) * 11.06, 26, 4 + Math.cos(a) * 11.06, a, 1.2); }
  cyl(11.8, 11.8, 1.2, 0, 35.2, 4, stone2, 32);
  dome(11.4, 0, 36.4, 4, 1.18);
  cyl(2.6, 2.8, 5, 0, 49.2, 4, stone, 12);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; addWin(Math.sin(a) * 2.75, 50.2, 4 + Math.cos(a) * 2.75, a, .55); }
  dome(3.1, 0, 54.2, 4, 1.3);
  cyl(.2, .5, 4, 0, 57.8, 4, copper, 8);
  /* a dob melletti két torony */
  [-1, 1].forEach(sx => { box(7, 13, 7, sx * 15, 22.2, 8, stone); box(7.8, 1, 7.8, sx * 15, 35.2, 8, stone2); dome(3.9, sx * 15, 36.2, 8, 1.35); cyl(.4, .6, 2.2, sx * 15, 41.4, 8, copper, 8);
    addWin(sx * 15, 27, 11.56, 0, 1); addWin(sx * 15 + sx * 3.56, 27, 8, sx * Math.PI / 2, 1); });
  /* hátsó tömeg (mélység) */
  box(100, 18, 30, 0, 4, -30, stone2);
  /* ablak-instancok */
  const mkI = (L, m) => { const im = new THREE.InstancedMesh(winGeo, m, L.length); L.forEach((x, i) => im.setMatrixAt(i, x)); G.add(im); };
  mkI(WL, win); mkI(WD, winD);

  /* fák */
  const tg = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 26; i++) {
    const sx = i % 2 ? 1 : -1, x = sx * (70 + rnd() * 50), z = -10 + rnd() * 70, s = 6 + rnd() * 5;
    const t = new THREE.Mesh(tg, leaf); t.scale.set(s, s * 1.15, s); t.position.set(x, s * 1.05 + 2, z); G.add(t);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 4, 6), dark); tr.position.set(x, 2, z); G.add(tr);
  }
  /* zászlórúd szerb zászlóval */
  const flagX = 66, flagZ = 66;
  cyl(.35, .5, 40, flagX, 0, flagZ, dark, 10);
  const fc = document.createElement("canvas"); fc.width = 300; fc.height = 200; const fg = fc.getContext("2d");
  fg.fillStyle = "#C6363C"; fg.fillRect(0, 0, 300, 67); fg.fillStyle = "#0C4076"; fg.fillRect(0, 67, 300, 66); fg.fillStyle = "#FFFFFF"; fg.fillRect(0, 133, 300, 67);
  const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
  const flagG = new THREE.PlaneGeometry(12, 8, 24, 8);
  const flag = new THREE.Mesh(flagG, new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: .8, emissive: 0x222222, emissiveMap: ft, emissiveIntensity: .35 }));
  flag.position.set(flagX + 6.2, 34, flagZ); scene.add(flag);
  const fbase = flagG.attributes.position.array.slice();
  const fl = new THREE.SpotLight(0xFFFFFF, 1400, 60, Math.PI / 10, .5, 1.5); fl.position.set(flagX + 4, 2, flagZ + 14); fl.target = flag; scene.add(fl);

  /* ---- kamera: lassú ív a homlokzat előtt ---- */
  let run = false, raf = 0, t0 = performance.now();
  const look = new THREE.Vector3(0, opt.lookY != null ? opt.lookY : 21, 12), R0 = opt.r || 128;
  function frame(now) {
    if (!run) return;
    const t = (now - t0) / 1000;
    const a = Math.sin(t * .055) * .62 + Math.sin(t * .021) * .12, r = R0 + Math.sin(t * .04) * 16, h = 26 + Math.sin(t * .033 + 1) * 8;
    camera.position.set(Math.sin(a) * r, h, 12 + Math.cos(a) * r);
    camera.lookAt(look.x, look.y + Math.sin(t * .05) * 2, look.z);
    const p = flagG.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const x = fbase[i] + 6; p[i + 2] = Math.sin(x * .55 - t * 3.2) * .5 * (x / 12) + Math.sin(fbase[i + 1] * .7 + t * 2) * .15 * (x / 12); }
    flagG.attributes.position.needsUpdate = true; flagG.computeVertexNormals();
    renderer.render(scene, camera);
    if ((++fc2 & 31) === 0) resize();
    raf = requestAnimationFrame(frame);
  }
  let lw = 0, lh = 0, fc2 = 0;
  function resize() { const w = W(), h = H(); if (w === lw && h === lh) return; lw = w; lh = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  resize();
  return {
    start() { if (run) return; run = true; resize(); raf = requestAnimationFrame(frame); },
    stop() { run = false; cancelAnimationFrame(raf); },
    resize,
    renderAt(t) { t0 = performance.now() - t * 1000; run = true; frame(performance.now()); run = false; cancelAnimationFrame(raf); },
    dispose() { this.stop(); renderer.dispose(); cv.remove(); }
  };

  function plane(w, d, x, y, z, m) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); scene.add(o); return o; }
}

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
