/* ==================================================================
   Точка входа: шапка, подвал, роутинг и переходы между страницами.
   ================================================================== */
import { start, parse, back as goBack, href } from "./core/router.js";
import { transition } from "./core/transition.js";
import { $, $$ } from "./core/util.js";
import { CATEGORIES, byId } from "./data/catalog.js";
import { initCards } from "./ui/card.js";
import { initCart } from "./ui/cart.js";
import { initSearch } from "./ui/search.js";
import { icon } from "./ui/icons.js";
import * as home from "./pages/home.js";
import * as catalog from "./pages/catalog.js";
import * as product from "./pages/product.js";

const html = document.documentElement;
const NAV = [["/catalog", "Каталог"], ...CATEGORIES.map((c) => [`/catalog/${c.key}`, c.name])];

/* ---------- шапка и подвал ---------- */
document.body.insertAdjacentHTML("afterbegin", `
  <a class="skip" href="#view" data-skip>Перейти к содержимому</a>
  <header class="hdr" data-hdr><div class="wrap hdr__in">
    <a class="logo" href="#/" aria-label="iSpace, Apple Premium Reseller — на главную"><b>iSpace</b><small>Apple Premium Reseller</small></a>
    <nav class="nav" aria-label="Разделы">${NAV.map(([p, t]) => `<a href="#${p}">${t}</a>`).join("")}</nav>
    <button class="ibtn" type="button" data-open-search aria-label="Поиск по каталогу" title="Поиск (Ctrl+K)">${icon.search}</button>
    <button class="ibtn" type="button" data-open-bag aria-label="Корзина">${icon.bag}<span class="bag-n" data-bag-n hidden></span></button>
    <button class="ibtn menu-btn" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Меню" data-menu>${icon.menu}</button>
  </div></header>
  <nav class="mnav" id="mnav" hidden aria-label="Меню">${NAV.map(([p, t]) => `<a href="#${p}">${t}</a>`).join("")}</nav>`);

document.body.insertAdjacentHTML("beforeend", `
  <footer class="foot"><div class="wrap">
    <div class="foot__grid">
      <div class="foot__store"><b>iSpace — Apple Premium Reseller</b>
        <p>Tashkent City Mall, ул. Батыра Закирова, 7</p><p>Ежедневно 10:00–23:00</p>
        <p><a href="tel:+998781138331">+998 78 113-83-31</a></p><p><a href="mailto:info@ispace.uz">info@ispace.uz</a></p>
        <p><a href="https://t.me/+998900458111" rel="noopener">Telegram: +998 90 045-81-11</a></p></div>
      <div><h2>Каталог</h2><ul>${CATEGORIES.map((c) => `<li><a href="#/catalog/${c.key}">${c.name}</a></li>`).join("")}</ul></div>
      <div><h2>Доставка и оплата</h2><ul>
        <li>По Ташкенту — 1–2 часа, Яндекс Доставка</li><li>По Узбекистану — Fargo, 1–3 дня</li><li>Самовывоз — Tashkent City Mall</li>
        <li>Visa, Mastercard, Uzcard, Humo, Payme, Click</li><li>Рассрочка: Alif Nasiya, Uzum Nasiya</li></ul></div>
      <div><h2>Сервис</h2><ul><li>iSupport — официальный сервисный центр</li><li>Гарантия до 12 месяцев</li><li>Бонусы 0,5–2% на карту в Apple Wallet</li><li>Обмен и возврат — 10 дней</li></ul></div>
    </div>
    <div class="foot__legal">
      <p><b>Концепт редизайна iSpace.uz, версия 5.</b> Не официальный сайт: заказы здесь не отправляются в магазин.</p>
      <p>Цены, наличие, фото и характеристики — с ispace.uz на 3 декабря 2026 г. Платёж в рассрочку рассчитан по формуле ispace.uz (цена × 1,75 / 24). Фото товаров — Apple и производителей.</p>
    </div>
  </div></footer>`);

const hdr = $("[data-hdr]"), menuBtn = $("[data-menu]"), mnav = $("#mnav");
const setMenu = (open) => { mnav.hidden = !open; menuBtn.setAttribute("aria-expanded", open); menuBtn.innerHTML = open ? icon.close : icon.menu; };
menuBtn.addEventListener("click", () => setMenu(mnav.hidden));
mnav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !mnav.hidden) { setMenu(false); menuBtn.focus(); } });
$("[data-skip]").addEventListener("click", (e) => { e.preventDefault(); $("#view").focus(); });

function markNav(route) {
  const cur = route.parts[0] === "p" ? `/catalog/${byId(route.parts[1])?.cat}` : route.path;
  for (const a of $$(".nav a, .mnav a")) { if (a.getAttribute("href").slice(1) === cur) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }
}

/* шапка темнеет над тёмным первым экраном */
let heroIO = null;
function watchHero(view, isDark) {
  heroIO?.disconnect(); hdr.classList.toggle("is-dark", isDark);
  const hero = $("[data-hero]", view); if (!hero) return;
  heroIO = new IntersectionObserver(([en]) => hdr.classList.toggle("is-dark", en.isIntersecting), { rootMargin: "-56px 0px -100% 0px" });
  heroIO.observe(hero);
}

/* ---------- страницы и переходы ---------- */
const view = $("#view");
const pageOf = (route) => (route.parts[0] === "catalog" ? catalog : route.parts[0] === "p" ? product : home);
let cur = null, curRoute = null, cleanup = null;

const visible = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0 ? el : null; };
/** Фото с данным id, видимое на экране (или первое найденное). */
const visibleMedia = (root, id) => { const all = $$(`[data-media="${CSS.escape(id)}"]`, root); return all.find(visible) || null; };

async function handle({ route, direction, source, scroll, initial }) {
  const page = pageOf(route);
  // каталог → каталог (смена категории в адресе): только перестроить витрину
  if (cur === catalog && page === catalog && !initial) {
    const t = $(`#shop [data-cat="${route.parts[1] || ""}"]`, view);
    if (t) t.click();
    curRoute = route; markNav(route); return;
  }
  const id = source?.dataset.media || (route.parts[0] === "p" ? route.parts[1] : curRoute?.parts[0] === "p" ? curRoute.parts[1] : null);
  const from = id ? visible(source) || (cur === product ? visible(product.sharedTarget(view)) : visibleMedia(view, id)) : null;

  const update = async () => {
    cleanup?.(); cleanup = null;
    view.innerHTML = page.render(route);
    cleanup = page.mount?.(view, route) || null;
    document.title = typeof page.title === "function" ? page.title(route) : page.title;
    scrollTo(0, scroll ?? 0);
    markNav(route); watchHero(view, page.dark?.() ?? false);
    const target = id && (page === product ? page.sharedTarget(view) : visibleMedia(view, id));
    if (target && !target.complete) await Promise.race([target.decode().catch(() => {}), new Promise((r) => setTimeout(r, 300))]);
  };
  const prev = cur; cur = page; curRoute = route;
  await transition({
    update, direction: initial || !prev ? "none" : direction, from,
    to: () => (id ? (page === product ? visible(page.sharedTarget(view)) : visibleMedia(view, id)) : null),
  });
  if (!initial) view.focus({ preventScroll: true });
}

/* «Назад» на странице товара: если пришли из приложения — шаг истории (с анимацией и прокруткой) */
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-back]");
  if (!a || !(history.state?.i > 0)) return;
  e.preventDefault(); e.stopImmediatePropagation(); goBack(a.getAttribute("href"));
}, true);

initCards(); initCart(); initSearch();
start(handle);
setTimeout(() => html.classList.remove("intro"), 2200);
window.__app = { parse, href };
