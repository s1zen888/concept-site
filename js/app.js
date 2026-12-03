/* ==================================================================
   Точка входа: шапка, роутинг, переходы между страницами.
   ================================================================== */
import { start, parse, back as goBack } from "./core/router.js";
import { transition } from "./core/transition.js";
import { detectLite, $, $$ } from "./core/util.js";
import { CATEGORIES, byId } from "./data/products.js";
import { initTilt, releaseTilt } from "./ui/tilt.js";
import { initCards } from "./ui/card.js";
import { initCart } from "./ui/cart.js";
import { icon } from "./ui/icons.js";
import * as home from "./pages/home.js";
import * as catalog from "./pages/catalog.js";
import * as product from "./pages/product.js";

const html = document.documentElement;
if (detectLite()) html.classList.add("lite");

/* ---------- шапка ---------- */
const NAV = [["/catalog", "Каталог"], ...CATEGORIES.slice(0, 6).map((c) => [`/catalog/${c.key}`, c.key === "home" ? "Дом и звук" : c.name])];
document.body.insertAdjacentHTML("afterbegin", `
  <a class="skip" href="#view">Перейти к содержимому</a>
  <div class="aura" aria-hidden="true"></div>
  <header class="hdr">
    <div class="hdr__bar glass" data-glow>
      <a class="logo" href="#/" aria-label="iSpace — на главную">iSpace <small>Apple Premium Reseller</small></a>
      <nav class="hdr__nav" aria-label="Основное меню">${NAV.map(([p, t]) => `<a href="#${p}">${t}</a>`).join("")}</nav>
      <a class="icon-btn" href="#/catalog?focus=search" aria-label="Поиск по каталогу">${icon.search}</a>
      <button class="icon-btn" type="button" data-open-bag aria-label="Открыть корзину">${icon.bag}<span class="bag-count" data-bag-badge hidden></span></button>
      <button class="icon-btn hdr__menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Меню">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></button>
    </div>
    <nav class="menu glass" id="menu" hidden aria-label="Меню">${NAV.map(([p, t]) => `<a href="#${p}">${t}</a>`).join("")}</nav>
  </header>`);
document.body.insertAdjacentHTML("beforeend", `
  <footer class="foot wrap">
    <p><b>Концепт редизайна iSpace.uz.</b> Не официальный сайт: заказы здесь не оформляются, формы ничего не отправляют.</p>
    <p class="muted">Цены и фото товаров — с ispace.uz на 3 декабря 2026 г. 3D-модели упрощённые и показывают форму, а не точный вид устройства.</p>
  </footer>`);

$(".skip").addEventListener("click", (e) => { e.preventDefault(); document.getElementById("view").focus(); });

const menuBtn = $(".hdr__menu"), menu = $("#menu");
const setMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute("aria-expanded", open); };
menuBtn.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

function markNav(route) {
  for (const a of $$(".hdr__nav a, .menu a")) {
    const p = a.getAttribute("href").slice(1);
    const cur = route.parts[0] === "p" ? `/catalog/${byId(route.parts[1])?.cat}` : route.path;
    const on = cur === p;
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
}

/* ---------- страницы ---------- */
const view = document.getElementById("view");
const pageOf = (route) => (route.parts[0] === "catalog" ? catalog : route.parts[0] === "p" ? product : home);
let curPage = null, curRoute = null, cleanup = null;

/** id товара, фото которого «перелетает» между страницами. */
function sharedId(fromRoute, toRoute, source) {
  if (source) return source.dataset.media;
  if (toRoute.parts[0] === "p") return toRoute.parts[1];
  if (fromRoute?.parts[0] === "p") return fromRoute.parts[1];
  return null;
}
const inViewport = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0 ? el : null; };

async function handle({ route, direction, source, scroll, initial }) {
  const page = pageOf(route);
  releaseTilt();

  // каталог → каталог: только перестраиваем сетку, без смены страницы
  if (curPage === catalog && page === catalog && !initial) {
    catalog.update(view, route);
    curRoute = route; markNav(route);
    return;
  }

  const id = sharedId(curRoute, route, source);
  const from = id ? inViewport(source) || inViewport(view.querySelector(`[data-media="${CSS.escape(id)}"]`)) : null;
  const acc = page.accent?.(route);

  const update = async () => {
    cleanup?.(); cleanup = null;
    view.innerHTML = page.render(route);
    cleanup = page.mount?.(view, route) || null;
    document.title = typeof page.title === "function" ? page.title(route) : page.title;
    if (acc) html.style.setProperty("--accent", acc);
    window.scrollTo(0, scroll ?? 0);
    markNav(route);
    // ждём (недолго) декодирования фото-цели, чтобы снимок перехода был с картинкой
    const target = id && page.sharedTarget?.(view, id);
    if (target && !target.complete) await Promise.race([target.decode().catch(() => {}), new Promise((r) => setTimeout(r, 260))]);
  };

  const prev = curPage;
  curPage = page; curRoute = route;
  await transition({
    update, direction: initial || !prev ? "none" : direction, from,
    to: () => inViewport(id && page.sharedTarget?.(view, id)),
  });
  if (page === product) product.upgrade(view);
  if (!initial) view.focus({ preventScroll: true });
}

/* «Назад» на странице товара: если пришли из приложения — шаг истории (с анимацией и прокруткой) */
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-back]");
  if (!a || !(history.state?.i > 0)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  goBack(a.getAttribute("href"));
}, true);

initTilt();
initCards();
initCart();
start(handle);

// для отладки и автотестов
window.__app = { parse, get page() { return curPage; } };

// вступительная анимация hero — только один раз
setTimeout(() => html.classList.remove("intro"), 1800);
