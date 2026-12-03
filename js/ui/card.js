/* ==================================================================
   Карточка товара.
   — свотчей ровно столько, сколько цветов у товара (1–5);
   — наведение (тап, фокус, стрелки) на свотч сразу меняет фото,
     цену, ежемесячный платёж и бейджи; выбор запоминается и
     переносится на страницу товара (ссылка получает ?c=&m=);
   — цвет без вариантов в наличии отмечен перечёркнутым свотчем.
   ================================================================== */
import { byId, heroPhoto, bestCell, fromPrice } from "../data/catalog.js";
import { store } from "../core/store.js";
import { href } from "../core/router.js";
import { esc, sum, monthly24, plural, $, $$ } from "../core/util.js";
import { photo, swapPhoto, preload } from "./media.js";
import { icon } from "./icons.js";
import { addProduct } from "./cart.js";

export const productHref = (p, ci, ki) => href(`/p/${p.id}`, { c: p.colors[ci].key, m: p.configs.length > 1 ? p.configs[ki].key : null });

/** Лучшая ячейка внутри цвета и минимальная цена этого цвета среди доступных вариантов. */
export function colorOffer(p, ci) {
  let best = null;
  p.configs.forEach((_, ki) => { const x = p.cell(ci, ki); if (x && x.avail && (!best || x.price < best.price)) best = { ...x, ki }; });
  return best || { ...bestCell(p, ci), avail: 0 };
}

export function badgesHTML(p, cell) {
  const b = [];
  if (p.badge) b.push(`<span class="badge badge--new">${esc(p.badge)}</span>`);
  if (cell?.old) b.push(`<span class="badge badge--sale">−${Math.round(((cell.old - cell.price) / cell.old) * 100)}%</span>`);
  if (cell?.avail === 2) b.push(`<span class="badge badge--pre">Предзаказ</span>`);
  return b.join("");
}

export function swatchesHTML(p, active, { lg = false, offFor = null } = {}) {
  const n = p.colors.length;
  return `<div class="sw${lg ? " sw--lg" : ""}" role="radiogroup" aria-label="Цвет: ${n} ${plural(n, "вариант", "варианта", "вариантов")}">
    ${p.colors.map((c, i) => {
      const off = offFor ? offFor(i) : !p.configs.some((_, k) => p.cell(i, k)?.avail);
      return `<button type="button" class="sw__b" role="radio" data-ci="${i}" aria-checked="${i === active}" tabindex="${i === active ? 0 : -1}"
        aria-label="${esc(c.name)}${off ? ", нет в наличии" : ""}" title="${esc(c.name)}" style="--c:${c.hex}" ${off ? "data-off" : ""}><i></i></button>`;
    }).join("")}</div>`;
}

const priceHTML = (cell, from) => `<b>${from ? "от " : ""}${sum(cell.price)}</b>${cell.old ? `<s>${sum(cell.old)}</s>` : ""}`;

export function cardHTML(p, { eager = false } = {}) {
  const { ci } = store.selection(p.id), offer = colorOffer(p, ci), multi = p.configs.length > 1;
  return `<article class="card" data-card="${p.id}" data-ci="${ci}">
    <div class="card__badges badges" data-badges>${badgesHTML(p, offer)}</div>
    <div class="card__stage stage" aria-hidden="true"><div class="stage__img" data-box>${photo(heroPhoto(p, ci), { alt: "", sizes: "(max-width: 560px) 46vw, (max-width: 1100px) 30vw, 280px", eager, media: p.id })}</div></div>
    <div class="card__body">
      <h3 class="card__title"><a href="${productHref(p, ci, offer.ki)}" data-link>${esc(p.title)}</a></h3>
      <p class="card__line">${esc(p.line)}</p>
      ${swatchesHTML(p, ci)}
      <p class="card__meta" data-cname>${esc(p.colors[ci].name)}</p>
      <div class="card__foot">
        <div><p class="price" data-price>${priceHTML(offer, multi)}</p><p class="card__mo" data-mo>${offer.avail ? `${sum(monthly24(offer.price))}/мес` : "Нет в наличии"}</p></div>
        <button class="card__add" type="button" data-add aria-label="Добавить в корзину: ${esc(p.title)}, ${esc(p.colors[ci].name)}" ${offer.avail ? "" : "disabled"}>${icon.plus}</button>
      </div>
    </div>
  </article>`;
}

/** Переключить цвет карточки (без перерисовки). */
export function applyColor(card, ci) {
  const p = byId(card.dataset.card);
  if (Number(card.dataset.ci) === ci) return;
  card.dataset.ci = ci;
  const offer = colorOffer(p, ci), c = p.colors[ci], multi = p.configs.length > 1;
  swapPhoto($("[data-box]", card), heroPhoto(p, ci), "");
  $("[data-price]", card).innerHTML = priceHTML(offer, multi);
  $("[data-mo]", card).textContent = offer.avail ? `${sum(monthly24(offer.price))}/мес` : "Нет в наличии";
  $("[data-badges]", card).innerHTML = badgesHTML(p, offer);
  $("[data-cname]", card).textContent = c.name;
  $("[data-link]", card).href = productHref(p, ci, offer.ki);
  const add = $("[data-add]", card);
  add.disabled = !offer.avail;
  add.setAttribute("aria-label", `Добавить в корзину: ${p.title}, ${c.name}`);
  for (const b of $$(".sw__b", card)) { const on = Number(b.dataset.ci) === ci; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; }
  store.select(p.id, { ci, ki: offer.ki });
}

/* делегированные обработчики — один раз на документ */
export function initCards() {
  document.addEventListener("pointerover", (e) => {
    const card = e.target.closest?.("[data-card]");
    if (!card) return;
    if (!card.dataset.warm) { // при первом наведении подгружаем фото всех цветов
      card.dataset.warm = "1";
      const p = byId(card.dataset.card);
      preload(p.colors.map((_, i) => heroPhoto(p, i)));
    }
    const sw = e.target.closest(".sw__b");
    if (sw && e.pointerType === "mouse") applyColor(card, Number(sw.dataset.ci));
  });
  document.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-card] .sw__b");
    if (sw) { applyColor(sw.closest("[data-card]"), Number(sw.dataset.ci)); return; }
    const add = e.target.closest("[data-card] [data-add]");
    if (add) {
      const card = add.closest("[data-card]"), p = byId(card.dataset.card), ci = Number(card.dataset.ci);
      addProduct(p.id, ci, colorOffer(p, ci).ki, $("img[data-media]", card) || $("img", card));
    }
  });
  document.addEventListener("focusin", (e) => {
    const sw = e.target.closest?.("[data-card] .sw__b");
    if (sw && sw.matches(":focus-visible")) applyColor(sw.closest("[data-card]"), Number(sw.dataset.ci));
  });
  // стрелки в любой группе свотчей (поведение radiogroup)
  document.addEventListener("keydown", (e) => {
    const sw = e.target.closest?.(".sw__b");
    if (!sw || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    const all = $$(".sw__b", sw.parentElement), i = all.indexOf(sw);
    const next = all[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length];
    e.preventDefault(); next.focus(); next.click();
  });
}
