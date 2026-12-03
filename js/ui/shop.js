/* ==================================================================
   Витрина: категории, сценарии подбора, поиск и сортировка.
   Без фильтров витрина собрана по разделам, а между рядами стоят
   «пролёты» — спокойные секции, где взгляд отдыхает:
   iPhone → экосистема → Mac → рассрочка → iPad → Watch и AirPods →
   сервис → Дом и звук.
   С фильтром — плотная сетка без пауз.
   ================================================================== */
import { PRODUCTS, CATEGORIES, SCENARIOS, byId, heroPhoto, fromPrice, hasSale, img, fitStyle } from "../data/catalog.js";
import { href } from "../core/router.js";
import { esc, sum, monthly24, plural, env, countTo, $, $$ } from "../core/util.js";
import { cardHTML } from "./card.js";
import { find } from "./search.js";
import { icon } from "./icons.js";

export const shopState = (route = { parts: [], query: {} }) => ({
  cat: CATEGORIES.some((c) => c.key === route.parts[1]) ? route.parts[1] : "",
  tag: route.query.for || "", q: route.query.q || "", sort: route.query.sort || "pop",
});

function filter(s) {
  let list = s.q ? find(s.q) : PRODUCTS;
  list = list.filter((p) => (!s.cat || p.cat === s.cat) && (!s.tag || p.tags.includes(s.tag)));
  if (s.sort === "asc") list = [...list].sort((a, b) => fromPrice(a) - fromPrice(b));
  if (s.sort === "desc") list = [...list].sort((a, b) => fromPrice(b) - fromPrice(a));
  if (s.sort === "sale") list = [...list].sort((a, b) => hasSale(b) - hasSale(a));
  return list;
}
const grouped = (s) => !s.cat && !s.tag && !s.q && s.sort === "pop";
const count = (n) => `${n} ${plural(n, "модель", "модели", "моделей")}`;

/* ---------- пролёты ---------- */
const PAY_PICK = ["iphone-18-pro", "macbook-air-13-m5", "ipad-air-11-m4", "airpods-max-2", "apple-watch-s12"];
function lull(kind) {
  if (kind === "eco") {
    const a = (id, ci) => { const h = heroPhoto(byId(id), ci); return `${img(h, 960)}" style="${fitStyle(h)}`; };
    return `<section class="lull lull--eco" data-reveal aria-labelledby="eco-t">
      <div><h2 class="h2" id="eco-t">Всё работает вместе с первой минуты.</h2>
        <p class="lead">Один Apple ID — и iPhone, Mac, Watch и AirPods узнают друг друга. Консультанты iSpace помогут перенести данные со старого телефона.</p>
        <ul class="eco__facts">
          <li>${icon.sync}<span>AirDrop и общий буфер обмена между iPhone и Mac</span></li>
          <li>${icon.phone}<span>Звонки и сообщения прямо с Mac и Apple Watch</span></li>
          <li>${icon.check}<span>AirPods сами переключаются на то устройство, которое вы взяли</span></li>
        </ul></div>
      <div class="eco__art" aria-hidden="true">
        <img class="a1" src="${a("macbook-air-13-m5", 1)}" alt="" loading="lazy"><img class="a2" src="${a("iphone-17", 0)}" alt="" loading="lazy">
        <img class="a3" src="${a("airpods-max-2", 0)}" alt="" loading="lazy"><img class="a4" src="${a("apple-watch-s12", 1)}" alt="" loading="lazy">
      </div></section>`;
  }
  if (kind === "pay") {
    const p = byId(PAY_PICK[0]);
    return `<section class="lull lull--pay" data-reveal data-pay aria-labelledby="pay-t">
      <h2 class="h2" id="pay-t">Крупная покупка — спокойным ежемесячным шагом.</h2>
      <div><p class="pay__num"><span data-pay-num data-value="${monthly24(fromPrice(p))}">${sum(monthly24(fromPrice(p)))}</span><small>в месяц</small></p>
        <p class="pay__for" data-pay-for>${esc(p.title)}: от ${sum(fromPrice(p))} при оплате сразу, рассрочка на 24 месяца</p></div>
      <div class="chips pay__chips" role="group" aria-label="Пример для устройства">${PAY_PICK.map((id, i) => `<button class="chip" type="button" data-pay-pick="${id}" aria-pressed="${i === 0}">${esc(byId(id).title)}</button>`).join("")}</div>
      <ul class="pay__terms">
        <li><b>Alif Nasiya</b>До 33 млн сум, от 1 до 24 месяцев</li>
        <li><b>Uzum Nasiya</b>До 25 млн сум, на 6 или 12 месяцев</li>
        <li><b>Онлайн-одобрение</b>Паспорт или ID-карта и банковская карта. Бонусы за рассрочку не начисляются</li>
      </ul></section>`;
  }
  return `<section class="lull lull--svc" data-reveal aria-labelledby="svc-t">
    <div><h2 class="h2" id="svc-t">Сервис, который остаётся с вами после покупки.</h2>
      <p class="lead" style="margin-top:16px">iSupport — официальный сервисный центр техники Apple в iSpace: от диагностики до ремонта.</p></div>
    <ul class="svc__list">
      <li><b>12 мес.</b><span>Гарантия на технику — по серийному номеру, без бумажной волокиты</span></li>
      <li><b>90 дней</b><span>Гарантия на заменённую запчасть после ремонта</span></li>
      <li><b>Оригинал</b><span>Только оригинальные запчасти; цена и сроки согласуются до начала работ</span></li>
    </ul></section>`;
}

const ORDER = [["iphone"], "eco", ["mac"], "pay", ["ipad"], ["watch", "airpods"], "svc", ["home"]];
const GROUP_NAME = { "watch,airpods": "Watch и AirPods" };

function gridHTML(s) {
  if (grouped(s)) {
    return ORDER.map((g) => {
      if (typeof g === "string") return lull(g);
      const items = PRODUCTS.filter((p) => g.includes(p.cat));
      const name = GROUP_NAME[g.join(",")] || CATEGORIES.find((c) => c.key === g[0]).name;
      return `<section class="group" aria-label="${esc(name)}"><div class="group__head"><h3>${esc(name)}</h3>
        <a class="link" href="${href(`/catalog/${g[0]}`)}">${g.length > 1 ? "Только Watch" : `Все ${esc(name)}`} ${icon.next}</a></div>
        <div class="grid" data-n="${items.length}">${items.map((p, i) => cardHTML(p, { eager: g[0] === "iphone" && i < 4 })).join("")}</div></section>`;
    }).join("");
  }
  const list = filter(s);
  if (!list.length) return `<div class="grid"><div class="empty"><p class="h3">Ничего не нашлось</p><p class="muted">Попробуйте другое слово или сбросьте фильтры.</p><button class="btn btn--blue" type="button" data-reset>Показать всё</button></div></div>`;
  return `<div class="grid" style="margin-top:24px">${list.map((p, i) => cardHTML(p, { eager: i < 4 })).join("")}</div>`;
}

export function shopHTML(s, { title = "Выберите своё устройство", h = "h2", id = "shop" } = {}) {
  return `<section class="shop" id="${id}" aria-labelledby="${id}-t">
    <div class="shop__head"><${h} class="${h === "h1" ? "h1" : "h2"}" id="${id}-t">${esc(title)}</${h}><p data-found aria-live="polite">${foundText(s)}</p></div>
    <div class="shop__ctrl" data-ctrl>
      <div class="shop__row">
        <div class="tabs" role="tablist" aria-label="Категории">
          <button class="tab" role="tab" type="button" data-cat="" aria-selected="${!s.cat}">Все</button>
          ${CATEGORIES.map((c) => `<button class="tab" role="tab" type="button" data-cat="${c.key}" aria-selected="${s.cat === c.key}">${esc(c.name)}</button>`).join("")}
        </div>
        <div class="shop__tools">
          <label class="qbox">${icon.search}<span class="sr-only">Поиск по витрине</span><input type="search" data-q value="${esc(s.q)}" placeholder="Найти" autocomplete="off"></label>
          <label><span class="sr-only">Сортировка</span><select class="sel" data-sort>
            <option value="pop" ${s.sort === "pop" ? "selected" : ""}>По разделам</option>
            <option value="asc" ${s.sort === "asc" ? "selected" : ""}>Сначала дешевле</option>
            <option value="desc" ${s.sort === "desc" ? "selected" : ""}>Сначала дороже</option>
            <option value="sale" ${s.sort === "sale" ? "selected" : ""}>Сначала со скидкой</option></select></label>
        </div>
      </div>
      <div class="chips" role="group" aria-label="Быстрый подбор">${SCENARIOS.map((t) => `<button class="chip" type="button" data-tag="${t.key}" aria-pressed="${s.tag === t.key}">${esc(t.name)}</button>`).join("")}</div>
    </div>
    <div data-grid>${gridHTML(s)}</div>
  </section>`;
}

const foundText = (s) => grouped(s) ? `${PRODUCTS.length} устройств в ${CATEGORIES.length} разделах` : `Найдено: ${count(filter(s).length)}`;

/** Подключить витрину. onChange(state) — сохранить фильтры (адрес страницы каталога). */
export function mountShop(root, s, { onChange = () => {} } = {}) {
  const state = { ...s };
  const grid = $("[data-grid]", root), ctrl = $("[data-ctrl]", root);
  const apply = (patch, { animate = true } = {}) => {
    Object.assign(state, patch);
    for (const t of $$("[data-cat]", root)) t.setAttribute("aria-selected", t.dataset.cat === state.cat);
    for (const t of $$("[data-tag]", root)) t.setAttribute("aria-pressed", t.dataset.tag === state.tag);
    $("[data-sort]", root).value = state.sort;
    const swap = () => { grid.innerHTML = gridHTML(state); $("[data-found]", root).textContent = foundText(state); reveal(grid); wirePay(grid); };
    onChange(state);
    if (!animate || env.reduced || !document.startViewTransition) return swap();
    const name = () => $$("[data-card]", grid).forEach((c) => { c.style.viewTransitionName = `c-${c.dataset.card}`; });
    name();
    document.documentElement.dataset.vt = "grid";
    const vt = document.startViewTransition(() => { swap(); name(); });
    vt.finished.finally(() => { $$("[data-card]", grid).forEach((c) => { c.style.viewTransitionName = ""; }); if (document.documentElement.dataset.vt === "grid") delete document.documentElement.dataset.vt; });
    // держим витрину в поле зрения после смены фильтра
    const top = root.getBoundingClientRect().top + scrollY - 60;
    if (scrollY > top + 300) scrollTo({ top, behavior: "auto" });
  };
  root.addEventListener("click", (e) => {
    const c = e.target.closest("[data-cat]"); if (c) return apply({ cat: c.dataset.cat });
    const t = e.target.closest("[data-tag]"); if (t) return apply({ tag: state.tag === t.dataset.tag ? "" : t.dataset.tag });
    if (e.target.closest("[data-reset]")) { $("[data-q]", root).value = ""; return apply({ cat: "", tag: "", q: "", sort: "pop" }); }
  });
  $("[data-sort]", root).addEventListener("change", (e) => apply({ sort: e.target.value }));
  let tm; $("[data-q]", root).addEventListener("input", (e) => { clearTimeout(tm); tm = setTimeout(() => apply({ q: e.target.value.trim() }, { animate: false }), 160); });
  // тонкая линия под панелью фильтров, когда она «прилипла»
  const io = new IntersectionObserver(([en]) => ctrl.style.setProperty("--stuck", en.intersectionRatio < 1 ? 1 : 0), { threshold: [1], rootMargin: "-57px 0px 0px 0px" });
  io.observe(ctrl);
  reveal(grid); wirePay(grid);
  return () => io.disconnect();
}

/* пролёты проявляются один раз */
const revealIO = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" }) : null;
export function reveal(root) { $$("[data-reveal]:not(.is-in)", root).forEach((el) => revealIO ? revealIO.observe(el) : el.classList.add("is-in")); }

function wirePay(root) {
  const box = $("[data-pay]", root); if (!box) return;
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pay-pick]"); if (!b) return;
    const p = byId(b.dataset.payPick), price = fromPrice(p);
    $$("[data-pay-pick]", box).forEach((x) => x.setAttribute("aria-pressed", x === b));
    countTo($("[data-pay-num]", box), monthly24(price));
    $("[data-pay-for]", box).textContent = `${p.title}: от ${sum(price)} при оплате сразу, рассрочка на 24 месяца`;
  });
}
