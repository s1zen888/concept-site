/* ==================================================================
   3D-просмотр (Three.js 0.170, грузится только при первом открытии).
   Модели упрощённые, собраны из примитивов в цвете выбранного товара,
   без логотипов. Настоящий внешний вид — на фото.
   Диалог создаётся этим модулем, разметки в HTML не нужно.
   ================================================================== */
const dlg = document.createElement("dialog");
dlg.className = "v3d glass";
dlg.setAttribute("aria-labelledby", "v3d-title");
dlg.innerHTML = `
  <header class="v3d__bar">
    <h2 id="v3d-title" class="v3d__title"></h2>
    <button class="icon-btn" id="v3d-close" type="button" aria-label="Закрыть 3D-просмотр">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </header>
  <div class="v3d__stage" id="v3d-stage"><p class="v3d__state" id="v3d-state" role="status"></p></div>
  <footer class="v3d__bar v3d__bar--foot">
    <p class="v3d__hint">Перетащите, чтобы повернуть. Колесо или щипок — масштаб.</p>
    <div class="v3d__ctrl">
      <button class="chip" id="v3d-left" type="button" aria-label="Повернуть влево">⟲</button>
      <button class="chip" id="v3d-reset" type="button">Сбросить вид</button>
      <button class="chip" id="v3d-right" type="button" aria-label="Повернуть вправо">⟳</button>
    </div>
  </footer>`;
document.body.appendChild(dlg);
const stageEl = dlg.querySelector("#v3d-stage");
const titleEl = dlg.querySelector("#v3d-title");
const stateEl = dlg.querySelector("#v3d-state");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let T, OrbitControls, RoundedBoxGeometry, RoomEnvironment;
let renderer, scene, camera, controls, current, raf, ro, lastFocus;

async function loadLibs() {
  if (T) return;
  T = await import("three");
  ({ OrbitControls } = await import("three/addons/controls/OrbitControls.js"));
  ({ RoundedBoxGeometry } = await import("three/addons/geometries/RoundedBoxGeometry.js"));
  ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
}

function initScene() {
  if (renderer) return;
  renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.domElement.setAttribute("role", "img");
  stageEl.appendChild(renderer.domElement);
  scene = new T.Scene();
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0xdfe8ff, 1.1); rim.position.set(-4, 2, -3); scene.add(rim);
  camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, rotateSpeed: 0.8, zoomSpeed: 0.8, autoRotateSpeed: 2.2 });
  controls.addEventListener("start", () => { controls.autoRotate = false; });
  // мягкая тень под моделью
  const sc = document.createElement("canvas"); sc.width = sc.height = 256;
  const g = sc.getContext("2d"), rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, "rgba(0,0,0,.55)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.name = "shadow"; scene.add(shadow);
  ro = new ResizeObserver(resize); ro.observe(stageEl);
}

function resize() {
  const w = stageEl.clientWidth, h = stageEl.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}

/* ---------- материалы и помощники ---------- */
const M = {
  metal: (c, r = .32) => new T.MeshPhysicalMaterial({ color: c, metalness: .85, roughness: r, clearcoat: .4, clearcoatRoughness: .2 }),
  glass: (c, r = .18) => new T.MeshPhysicalMaterial({ color: c, metalness: .2, roughness: r, clearcoat: 1, clearcoatRoughness: .05 }),
  plastic: c => new T.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: .28, clearcoat: .8, clearcoatRoughness: .15 }),
  black: () => new T.MeshPhysicalMaterial({ color: 0x050607, metalness: .1, roughness: .15, clearcoat: 1 }),
  screen: tex => new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .85, roughness: .15, metalness: 0 }),
};
const rbox = (w, h, d, r, mat) => new T.Mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2, h / 2, d / 2)), mat);
function roundPlane(w, h, r, mat) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const geo = new T.ShapeGeometry(s, 12), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
  return new T.Mesh(geo, mat);
}
function cyl(r, d, mat, seg = 40) { const m = new T.Mesh(new T.CylinderGeometry(r, r, d, seg), mat); m.rotation.x = Math.PI / 2; return m; }
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
// обои экрана: мягкие пятна цвета, без логотипов и чужих изображений
const wallpaper = (a, b, c, clock) => canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = "#05070c"; g.fillRect(0, 0, w, h);
  [[a, .3, .35, .75], [b, .75, .6, .7], [c, .4, .85, .6]].forEach(([col, x, y, r]) => {
    const rg = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w); rg.addColorStop(0, col); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, w, h); });
  if (clock) { g.fillStyle = "rgba(255,255,255,.92)"; g.font = "600 120px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("10:09", w / 2, h * .26); }
});
const lens = (r) => {
  const grp = new T.Group();
  const ring = cyl(r, .03, M.metal(0x9aa3ad, .2)); grp.add(ring);
  const glass = new T.Mesh(new T.CircleGeometry(r * .78, 40), new T.MeshPhysicalMaterial({ color: 0x0a1018, metalness: .3, roughness: .05, clearcoat: 1, iridescence: .6 }));
  glass.position.z = -.0155; glass.rotation.y = Math.PI; grp.add(glass);
  return grp;
};

/* ---------- модели ---------- */
const MODELS = {
  phone(opt = {}) { // iPhone 18 Pro: титановый корпус, плато камер, Dynamic Island
    const g = new T.Group(), col = opt.color ?? 0xc9d7e4;
    g.add(rbox(.78, 1.62, .085, .11, M.metal(col, .38)));
    const scr = roundPlane(.73, 1.57, .09, M.screen(wallpaper("#3fe0d0", "#2962ff", "#c9d7e4", true))); scr.position.z = .0428; g.add(scr);
    const isl = roundPlane(.2, .055, .0275, M.black()); isl.position.set(0, .7, .0432); g.add(isl);
    const back = roundPlane(.74, 1.58, .09, M.glass(col, .45)); back.position.z = -.0428; back.rotation.y = Math.PI; g.add(back);
    const plat = rbox(.38, .38, .03, .08, M.glass(new T.Color(col).multiplyScalar(.92), .25)); plat.position.set(.17, .56, -.055); g.add(plat);
    [[.255, .645], [.255, .475], [.1, .56]].forEach(([x, y]) => { const l = lens(.072); l.position.set(x, y, -.072); g.add(l); });
    const fl = new T.Mesh(new T.CircleGeometry(.022, 24), new T.MeshStandardMaterial({ color: 0xfff6dd, emissive: 0x332a10 })); fl.position.set(.09, .69, -.0705); fl.rotation.y = Math.PI; g.add(fl);
    [[-.395, .42, .14], [-.395, .2, .14], [.395, .3, .22], [.395, -.2, .12]].forEach(([x, y, h]) => { const b = rbox(.012, h, .03, .006, M.metal(col, .3)); b.position.set(x, y, 0); g.add(b); });
    return { obj: g, dist: 3.4 };
  },
  duo(opt = {}) { // iPhone Duo: две половины на шарнире, приоткрыта как книга
    const g = new T.Group(), col = opt.color ?? 0xf1efe9, tex = wallpaper("#e9dfc9", "#3fe0d0", "#ffffff", false);
    const half = (sx, u0) => {
      const h = new T.Group(); const body = rbox(.74, 1.6, .045, .08, M.metal(col, .35)); body.position.x = sx * .37; h.add(body);
      const s = roundPlane(.7, 1.56, .06, M.screen(tex)); s.position.set(sx * .37, 0, .0232);
      const uv = s.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * .5); h.add(s);
      return h;
    };
    const L = half(-1, 0), R = half(1, .5); L.rotation.y = .32; R.rotation.y = -.32; g.add(L, R);
    const hinge = new T.Mesh(new T.CylinderGeometry(.028, .028, 1.6, 24), M.metal(0xd7d3ca, .25)); hinge.position.z = -.012; g.add(hinge);
    const cam = lens(.06); cam.position.set(.55, .6, -.05); cam.rotation.y = .32; R.add(cam);
    return { obj: g, dist: 3.7 };
  },
  macbook(opt = {}) { // MacBook: корпус, клавиатура, трекпад, дисплей с «чёлкой»
    const g = new T.Group(), col = opt.color ?? 0x2c2e33;
    const base = rbox(2.2, .06, 1.52, .05, M.metal(col, .42)); g.add(base);
    const kb = new T.Mesh(new T.PlaneGeometry(1.9, .78), new T.MeshStandardMaterial({ map: canvasTex(1024, 420, (c, w, h) => {
      c.fillStyle = "#111215"; c.fillRect(0, 0, w, h); c.fillStyle = "#1c1d21";
      for (let r = 0; r < 6; r++) for (let k = 0; k < 14; k++) { const kw = w / 14 - 10, kh = h / 6 - 10; c.beginPath(); c.roundRect(5 + k * w / 14, 5 + r * h / 6, kw, kh, 8); c.fill(); }
    }), roughness: .7 }));
    kb.rotation.x = -Math.PI / 2; kb.position.set(0, .031, -.22); g.add(kb);
    const tp = roundPlane(.82, .52, .05, M.glass(0x3a3c42, .35)); tp.rotation.x = -Math.PI / 2; tp.position.set(0, .031, .42); g.add(tp);
    const lid = new T.Group(); lid.position.set(0, .03, -.76);
    const top = rbox(2.2, 1.46, .035, .05, M.metal(col, .42)); top.position.y = .73; lid.add(top);
    const bez = roundPlane(2.16, 1.42, .04, M.black()); bez.position.set(0, .73, .018); lid.add(bez);
    const scr = roundPlane(2.04, 1.3, .02, M.screen(wallpaper("#2962ff", "#3fe0d0", "#8a5cff", false))); scr.position.set(0, .72, .0185); lid.add(scr);
    const notch = roundPlane(.22, .06, .02, M.black()); notch.position.set(0, 1.37, .019); lid.add(notch);
    lid.rotation.x = -.3; g.add(lid);
    g.position.y = -.35;
    return { obj: g, dist: 5.2 };
  },
  watch(opt = {}) { // Apple Watch: корпус, колёсико, экран с кольцами, плетёный ремешок
    const g = new T.Group(), col = opt.color ?? 0x3a3631;
    g.add(rbox(.8, .95, .26, .19, M.metal(col, .3)));
    const ringTex = canvasTex(512, 600, (c, w, h) => {
      c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.lineCap = "round";
      [["#3fe0d0", 190, 1.6], ["#e9dfc9", 140, 1.15], ["#9ff6ec", 90, .8]].forEach(([s, r, a]) => {
        c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 38; c.beginPath(); c.arc(w / 2, h / 2, r, 0, 6.283); c.stroke();
        c.strokeStyle = s; c.beginPath(); c.arc(w / 2, h / 2, r, -1.571, -1.571 + a * Math.PI); c.stroke(); });
    });
    const scr = roundPlane(.7, .85, .15, M.screen(ringTex)); scr.position.z = .131; g.add(scr);
    const crown = new T.Mesh(new T.CylinderGeometry(.06, .06, .08, 32), M.metal(0x6b625a, .25)); crown.rotation.z = Math.PI / 2; crown.position.set(.43, .16, 0); g.add(crown);
    const btn = rbox(.03, .22, .06, .015, M.metal(col, .3)); btn.position.set(.41, -.14, 0); g.add(btn);
    const bandTex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = "#4a3a2c"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(${y % 6 ? "255,230,200" : "0,0,0"},.07)`; c.fillRect(0, y, w, 1); } });
    const bandMat = new T.MeshPhysicalMaterial({ map: bandTex, metalness: .7, roughness: .45 });
    const strap = sgn => { const s = new T.Group(), R = .62; for (let i = 0; i < 7; i++) { const ang = i * .27, seg = rbox(.6, .17, .05, .02, bandMat);
        seg.position.set(0, sgn * (.5 + R * Math.sin(ang)), -R * (1 - Math.cos(ang)) - .03); seg.rotation.x = -sgn * ang; s.add(seg); } return s; };
    g.add(strap(1), strap(-1));
    return { obj: g, dist: 3.6 };
  },
  airpods() { // AirPods: футляр с индикатором и два наушника
    const g = new T.Group(), white = M.plastic(0xf4f5f7);
    const cs = rbox(.78, .64, .3, .16, white); g.add(cs);
    const seam = new T.Mesh(new T.BoxGeometry(.74, .006, .302), new T.MeshStandardMaterial({ color: 0xc9ced6 })); seam.position.y = .14; g.add(seam);
    const led = new T.Mesh(new T.CircleGeometry(.016, 20), new T.MeshStandardMaterial({ color: 0x3ee08a, emissive: 0x2fbf72, emissiveIntensity: .8 })); led.position.set(0, -.04, .151); g.add(led);
    const bud = x => { const b = new T.Group(); const head = new T.Mesh(new T.SphereGeometry(.12, 40, 30), white); head.scale.set(1, .9, .85); b.add(head);
      const stem = new T.Mesh(new T.CapsuleGeometry(.04, .32, 8, 20), white); stem.position.set(0, -.22, .03); b.add(stem);
      const mesh = new T.Mesh(new T.CircleGeometry(.05, 24), new T.MeshStandardMaterial({ color: 0x222428 })); mesh.position.set(0, .02, .105); b.add(mesh);
      b.position.set(x, .05, .45); b.rotation.set(.1, x > 0 ? -.4 : .4, x > 0 ? -.15 : .15); return b; };
    g.add(bud(-.32), bud(.32));
    return { obj: g, dist: 3.4 };
  },
  imac() { // iMac: тонкий цветной корпус, подбородок, подставка
    const g = new T.Group(), col = 0x8fd3c9;
    const body = rbox(2.0, 1.34, .05, .035, M.metal(col, .4)); body.position.y = .55; g.add(body);
    const chin = roundPlane(1.96, .26, .02, M.metal(new T.Color(col).multiplyScalar(1.08), .35)); chin.position.set(0, -.0, .026); g.add(chin);
    const bez = roundPlane(1.96, 1.04, .02, new T.MeshStandardMaterial({ color: 0xf4f6f8, roughness: .3 })); bez.position.set(0, .7, .026); g.add(bez);
    const scr = roundPlane(1.86, .96, .01, M.screen(wallpaper("#3fe0d0", "#8fd3c9", "#2962ff", false))); scr.position.set(0, .7, .027); g.add(scr);
    const stand = rbox(.5, .85, .035, .02, M.metal(new T.Color(col).multiplyScalar(.95), .4)); stand.position.set(0, -.12, -.2); stand.rotation.x = .28; g.add(stand);
    const foot = rbox(.55, .03, .5, .015, M.metal(col, .4)); foot.position.set(0, -.52, -.08); g.add(foot);
    return { obj: g, dist: 4.8 };
  },
  ipad(opt = {}) { // iPad: корпус, экран, одна камера
    const g = new T.Group(), col = opt.color ?? 0xb7a6d6;
    g.add(rbox(.98, 1.48, .05, .08, M.metal(col, .4)));
    const scr = roundPlane(.88, 1.38, .05, M.screen(wallpaper("#8a5cff", "#3fe0d0", "#b7a6d6", true))); scr.position.z = .0255; g.add(scr);
    const back = roundPlane(.96, 1.46, .07, M.metal(col, .5)); back.position.z = -.0255; back.rotation.y = Math.PI; g.add(back);
    const l = lens(.055); l.position.set(.36, .62, -.04); g.add(l);
    return { obj: g, dist: 3.6 };
  },
  headphones(opt = {}) { // накладные наушники: оголовье, две чашки, амбушюры
    const g = new T.Group(), col = opt.color ?? 0xe8e0d1;
    const shell = M.metal(col, .38), cushion = new T.MeshPhysicalMaterial({ color: new T.Color(col).multiplyScalar(.9), roughness: .9, sheen: 1, sheenColor: new T.Color(col) });
    const band = new T.Mesh(new T.TorusGeometry(.62, .05, 20, 80, Math.PI), new T.MeshPhysicalMaterial({ color: 0xd9dadc, roughness: .6, sheen: .8 }));
    band.position.y = .05; g.add(band);
    const canopy = new T.Mesh(new T.TorusGeometry(.6, .035, 16, 80, Math.PI), shell); canopy.position.set(0, .05, .02); g.add(canopy);
    [-1, 1].forEach((s) => {
      const cup = rbox(.24, .62, .5, .1, shell); cup.position.set(s * .64, -.35, 0); g.add(cup);
      const pad = rbox(.1, .54, .44, .08, cushion); pad.position.set(s * .49, -.35, 0); g.add(pad);
      const arm = new T.Mesh(new T.CylinderGeometry(.018, .018, .3, 16), M.metal(0xb8bcc2, .2)); arm.position.set(s * .62, -.02, 0); g.add(arm);
    });
    const crown = new T.Mesh(new T.CylinderGeometry(.05, .05, .05, 32), M.metal(col, .3)); crown.rotation.z = Math.PI / 2; crown.position.set(.78, -.2, .12); g.add(crown);
    return { obj: g, dist: 3.8 };
  },
  speaker(opt = {}) { // колонка: цилиндр в ткани, верхняя панель со светом
    const g = new T.Group(), col = opt.color ?? 0x3b3d40;
    const fabTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#" + new T.Color(col).getHexString(); c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < w; x += 4) { c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(x, y, 2, 2); } });
    fabTex.wrapS = fabTex.wrapT = T.RepeatWrapping; fabTex.repeat.set(3, 2);
    const body = new T.Mesh(new T.CylinderGeometry(.62, .62, 1.1, 64), new T.MeshPhysicalMaterial({ map: fabTex, roughness: .95, sheen: .6 })); g.add(body);
    const top = new T.Mesh(new T.CylinderGeometry(.6, .6, .04, 64), M.plastic(new T.Color(col).multiplyScalar(.7))); top.position.y = .57; g.add(top);
    const ring = new T.Mesh(new T.TorusGeometry(.32, .018, 12, 80), new T.MeshStandardMaterial({ color: 0x9ff6ec, emissive: 0x3fe0d0, emissiveIntensity: 1.2 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = .595; g.add(ring);
    const foot = new T.Mesh(new T.CylinderGeometry(.58, .58, .05, 64), M.black()); foot.position.y = -.575; g.add(foot);
    return { obj: g, dist: 3.9 };
  },
};

function dispose(o) { o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); }); }

function frame(model) {
  const box = new T.Box3().setFromObject(model.obj), size = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
  model.obj.position.sub(c); // центрируем
  const sh = scene.getObjectByName("shadow"); sh.scale.set(size.x * 1.4, size.z * 1.4 + .6, 1); sh.position.y = -size.y / 2 - .02;
  camera.position.set(model.dist * .55, model.dist * .22, model.dist * .82);
  controls.target.set(0, 0, 0); controls.minDistance = model.dist * .55; controls.maxDistance = model.dist * 1.6;
  controls.update(); controls.saveState();
}

function loop() { raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); }

export async function open(kind, title, color) {
  lastFocus = document.activeElement;
  titleEl.textContent = title; stateEl.textContent = "Загружаю 3D-модель…"; stateEl.hidden = false;
  dlg.showModal();
  try {
    await loadLibs();
    const test = document.createElement("canvas"); if (!(test.getContext("webgl2") || test.getContext("webgl"))) throw new Error("webgl");
    initScene();
    if (current) { scene.remove(current.obj); dispose(current.obj); }
    const opt = color ? { color: new T.Color(color).getHex() } : {};
    current = (MODELS[kind] || MODELS.phone)(opt); scene.add(current.obj);
    renderer.domElement.setAttribute("aria-label", `3D-модель: ${title}. Перетащите, чтобы повернуть`);
    resize(); frame(current); controls.autoRotate = !reduce;
    stateEl.hidden = true; cancelAnimationFrame(raf); loop();
  } catch (e) {
    console.warn("3D:", e);
    stateEl.textContent = "3D-просмотр не запустился: браузер не поддерживает WebGL или нет интернета. Фото товара — на странице.";
  }
}

export function close() { cancelAnimationFrame(raf); raf = null; if (dlg.open) dlg.close(); }
dlg.addEventListener("close", () => { cancelAnimationFrame(raf); raf = null; if (lastFocus) lastFocus.focus(); });
dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
dlg.querySelector("#v3d-close").addEventListener("click", close);
const spin = (a) => { if (!controls) return; controls.autoRotate = false; const off = camera.position.clone().sub(controls.target); off.applyAxisAngle(new T.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(off); controls.update(); };
dlg.querySelector("#v3d-left").addEventListener("click", () => spin(-Math.PI / 6));
dlg.querySelector("#v3d-right").addEventListener("click", () => spin(Math.PI / 6));
dlg.querySelector("#v3d-reset").addEventListener("click", () => { if (!controls) return; controls.reset(); controls.autoRotate = !reduce; });
dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { spin(-Math.PI / 12); e.preventDefault(); } if (e.key === "ArrowRight") { spin(Math.PI / 12); e.preventDefault(); } });
