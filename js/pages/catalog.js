/* ==================================================================
   Каталог: категории, поиск (с русскими синонимами), «со скидкой»,
   сортировка. Фильтры живут в адресе: #/catalog/iphone?q=pro&sort=asc
   Смена фильтра перестраивает сетку с анимацией (View Transitions,
   у каждой карточки своё имя — браузер плавно двигает их на новые места).
   ================================================================== */
import { PRODUCTS, CATEGORIES, minPrice, hasSale } from "../data/products.js";
import { href, patchQuery } from "../core/router.js";
import { esc, plural, env, $, $$ } from "../core/util.js";
import { cardHTML } from "../ui/card.js";
import { icon } from "../ui/icons.js";

// синонимы: «айфон», «макбук» и т. п. находят нужное
const KW = {
  iphone: "айфон iphone телефон смартфон", mac: "мак макбук macbook ноутбук", ipad: "айпад ipad планшет",
  watch: "часы watch эпл вотч", airpods: "наушники эирподс airpods", home: "колонка станция алиса яндекс klipsch звук умный дом",
  acc: "зарядка зарядное беспроводная magsafe qi2",
};

const state = (route) => ({
  cat: CATEGORIES.some((c) => c.key === route.parts[1]) ? route.parts[1] : "",
  q: route.query.q || "", sort: route.query.sort || "pop", sale: route.query.sale === "1",
});

function filter({ cat, q, sort, sale }) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let list = PRODUCTS.filter((p) => {
    if (cat && p.cat !== cat) return false;
    if (sale && !hasSale(p)) return false;
    if (!words.length) return true;
    const hay = `${p.title} ${p.tagline} ${KW[p.cat]} ${p.colors.map((c) => c.name).join(" ")}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  if (sort === "asc") list = [...list].sort((a, b) => minPrice(a) - minPrice(b));
  if (sort === "desc") list = [...list].sort((a, b) => minPrice(b) - minPrice(a));
  return list;
}

export const title = (route) => {
  const cat = CATEGORIES.find((c) => c.key === state(route).cat);
  return `${cat ? cat.name : "Каталог"} — iSpace`;
};
export const accent = () => null;

const countFor = (key) => PRODUCTS.filter((p) => !key || p.cat === key).length;

function gridHTML(list) {
  if (!list.length) return `<div class="empty glass"><p class="h3">Ничего не нашлось</p>
    <p>Попробуйте другое слово или сбросьте фильтры.</p><a class="btn btn--ink" href="${href("/catalog")}">Сбросить фильтры</a></div>`;
  return list.map((p, i) => cardHTML(p, { eager: i < 4 })).join("");
}

export function render(route) {
  const s = state(route), list = filter(s);
  return `
  <section class="catalog wrap" aria-labelledby="cat-title">
    <header class="catalog__head">
      <h1 class="h2" id="cat-title">${esc(CATEGORIES.find((c) => c.key === s.cat)?.name || "Каталог")}</h1>
      <p class="muted" data-found aria-live="polite">${foundText(list.length)}</p>
    </header>
    <div class="filters glass" data-glow>
      <nav class="filters__cats" aria-label="Категории">
        <a class="chip" href="${href("/catalog", qs(s, ""))}" aria-current="${!s.cat}">Все <small>${countFor("")}</small></a>
        ${CATEGORIES.map((c) => `<a class="chip" href="${href(`/catalog/${c.key}`, qs(s, c.key))}" aria-current="${s.cat === c.key}">${esc(c.name)} <small>${countFor(c.key)}</small></a>`).join("")}
      </nav>
      <div class="filters__tools">
        <label class="search"><span class="sr-only">Поиск по каталогу</span>${icon.search}
          <input type="search" data-q value="${esc(s.q)}" placeholder="Поиск: «айфон», «макбук», «синий»…" autocomplete="off" enterkeyhint="search"></label>
        <button class="chip" type="button" data-sale aria-pressed="${s.sale}">Со скидкой</button>
        <label class="select"><span class="sr-only">Сортировка</span>
          <select data-sort>
            <option value="pop" ${s.sort === "pop" ? "selected" : ""}>Сначала популярные</option>
            <option value="asc" ${s.sort === "asc" ? "selected" : ""}>Сначала дешевле</option>
            <option value="desc" ${s.sort === "desc" ? "selected" : ""}>Сначала дороже</option>
          </select></label>
      </div>
    </div>
    <div class="grid" data-grid>${gridHTML(list)}</div>
    <p class="catalog__note muted">Цены и фото — с ispace.uz на 3 декабря 2026 г. Наличие и цену уточняйте у консультанта.</p>
  </section>`;
}

// при смене категории сохраняем поиск и сортировку
const qs = (s) => ({ q: s.q || null, sort: s.sort !== "pop" ? s.sort : null, sale: s.sale ? "1" : null });
const foundText = (n) => `${n} ${plural(n, "товар", "товара", "товаров")}`;

let current = null;

/** Перестроить сетку (без смены страницы). */
export function update(view, route, { animate = true } = {}) {
  const s = state(route), grid = $("[data-grid]", view);
  current = s;
  const swap = () => {
    grid.innerHTML = gridHTML(filter(s));
    $("[data-found]", view).textContent = foundText(filter(s).length);
    for (const a of $$(".filters__cats .chip", view)) {
      const key = a.getAttribute("href").split("?")[0].split("/")[2] || "";
      a.setAttribute("aria-current", key === s.cat);
      a.setAttribute("href", href(key ? `/catalog/${key}` : "/catalog", qs(s)));
    }
    $("#cat-title", view).textContent = CATEGORIES.find((c) => c.key === s.cat)?.name || "Каталог";
    $("[data-sale]", view).setAttribute("aria-pressed", s.sale);
    $("[data-sort]", view).value = s.sort;
    document.title = title(route);
  };
  if (!animate || env.reduced || !document.startViewTransition) return swap();
  const name = () => $$("[data-card]", grid).forEach((c) => { c.style.viewTransitionName = `card-${c.dataset.card}`; });
  name();
  document.documentElement.dataset.vt = "grid";
  const vt = document.startViewTransition(() => { swap(); name(); });
  vt.finished.finally(() => {
    $$("[data-card]", grid).forEach((c) => { c.style.viewTransitionName = ""; });
    if (document.documentElement.dataset.vt === "grid") delete document.documentElement.dataset.vt;
  });
}

export function mount(view, route) {
  current = state(route);
  const input = $("[data-q]", view);
  let t;
  input.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(() => { patchQuery({ q: input.value.trim() || null }); update(view, { ...route, query: { ...route.query, ...currentQuery(), q: input.value.trim() } }, { animate: false }); }, 140);
  });
  $("[data-sale]", view).addEventListener("click", () => {
    const sale = !current.sale;
    patchQuery({ sale: sale ? "1" : null });
    update(view, { parts: ["catalog", current.cat].filter(Boolean), query: { ...currentQuery(), sale: sale ? "1" : "" } });
  });
  $("[data-sort]", view).addEventListener("change", (e) => {
    patchQuery({ sort: e.target.value === "pop" ? null : e.target.value });
    update(view, { parts: ["catalog", current.cat].filter(Boolean), query: { ...currentQuery(), sort: e.target.value } });
  });
  if (route.query.focus === "search") requestAnimationFrame(() => input.focus());
}

const currentQuery = () => ({ q: current.q, sort: current.sort, sale: current.sale ? "1" : "" });

/** Карточка, в которую возвращается фото со страницы товара. */
export const sharedTarget = (view, id) => $(`[data-card="${CSS.escape(id)}"] [data-media]`, view);
