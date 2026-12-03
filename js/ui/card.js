/* ==================================================================
   Карточка товара + смена цвета при наведении.
   Свотчей ровно столько, сколько цветов у товара (1–5).
   Наведение (или фокус, или тап) на свотч:
     — плавно меняет фото, акцентный цвет свечения, цену и бейджи;
     — запоминает выбор (store.select), поэтому страница товара
       откроется в этом же цвете, а ссылка получает ?c=<цвет>.
   ================================================================== */
import { byId, colorOf, priceOf, photoPath, configOf } from "../data/products.js";
import { store } from "../core/store.js";
import { href } from "../core/router.js";
import { esc, sum, monthly24, plural, $, $$ } from "../core/util.js";
import { mediaHTML, swapImage, preload } from "./media.js";
import { icon } from "./icons.js";
import { addToBag } from "./cart.js";

export const productHref = (p, color) => href(`/p/${p.id}`, { c: color });

export function badgesHTML(p, color, config) {
  const { price, old } = priceOf(p, color, config);
  const out = [];
  if (p.note) out.push(`<span class="badge badge--note">${esc(p.note)}</span>`);
  if (old && price) out.push(`<span class="badge badge--sale">−${Math.round(((old - price) / old) * 100)}%</span>`);
  return out.join("");
}

export function priceHTML(p, color, config, { from = false } = {}) {
  const { price, old } = priceOf(p, color, config);
  if (price == null) return `<span class="price__now">Цена по запросу</span>`;
  return `<span class="price__now">${from ? "от " : ""}${sum(price)}</span>${old ? `<s class="price__old">${sum(old)}</s>` : ""}`;
}

export const monthlyHTML = (p, color, config) => {
  const { price } = priceOf(p, color, config);
  return price == null ? "Уточните цену у консультанта" : `или ${sum(monthly24(price))}/мес на 24 мес.`;
};

export function swatchesHTML(p, active, { size = "s", named = false } = {}) {
  const n = p.colors.length;
  return `<div class="swatches swatches--${size}" role="radiogroup" aria-label="Цвет: ${n} ${plural(n, "вариант", "варианта", "вариантов")}">
    ${p.colors.map((c) => `<button type="button" class="swatch" role="radio" data-color="${esc(c.key)}"
        aria-checked="${c.key === active}" tabindex="${c.key === active ? 0 : -1}" aria-label="${esc(c.name)}"
        style="--sw:${c.hex}"><span class="swatch__dot"></span>${named ? `<span class="swatch__name">${esc(c.name)}</span>` : ""}</button>`).join("")}
  </div>`;
}

export function cardHTML(p, { eager = false } = {}) {
  const sel = store.selection(p.id), c = colorOf(p, sel.color), cfg = p.configs[0];
  const multi = p.configs.length > 1;
  return `<article class="pcard" data-card="${p.id}" data-color="${c.key}" data-tilt style="--accent:${c.hex}">
    <a class="pcard__stage" href="${productHref(p, c.key)}" tabindex="-1" aria-hidden="true">
      <span class="pcard__aura"></span>
      ${mediaHTML({ id: p.id, path: photoPath(p, c, cfg), alt: `${p.title}, ${c.name}`, w: 480, eager, opaque: p.opaque, label: p.title })}
    </a>
    <div class="pcard__badges" data-badges>${badgesHTML(p, c, cfg)}</div>
    <div class="pcard__body">
      <h3 class="pcard__title"><a class="pcard__link" href="${productHref(p, c.key)}">${esc(p.title)}</a></h3>
      <p class="pcard__meta"><span data-cname>${esc(c.name)}</span>${multi ? ` · ${esc(`${p.configs[0].label} – ${p.configs.at(-1).label}`)}` : ""}</p>
      ${swatchesHTML(p, c.key)}
      <p class="price" data-price>${priceHTML(p, c, cfg, { from: multi })}</p>
      <p class="pcard__mo" data-mo>${monthlyHTML(p, c, cfg)}</p>
    </div>
    <button class="pcard__add" type="button" data-add aria-label="Добавить в корзину: ${esc(p.title)}, ${esc(c.name)}"
      ${priceOf(p, c, cfg).price == null ? "disabled" : ""}>${icon.plus}</button>
  </article>`;
}

/** Применить цвет к карточке. */
export function applyColor(card, key) {
  const p = byId(card.dataset.card), c = colorOf(p, key), cfg = p.configs[0];
  if (card.dataset.color === c.key) return;
  card.dataset.color = c.key;
  card.style.setProperty("--accent", c.hex);
  swapImage($(".media", card), photoPath(p, c, cfg), `${p.title}, ${c.name}`, 480);
  $("[data-cname]", card).textContent = c.name;
  $("[data-price]", card).innerHTML = priceHTML(p, c, cfg, { from: p.configs.length > 1 });
  $("[data-mo]", card).textContent = monthlyHTML(p, c, cfg);
  $("[data-badges]", card).innerHTML = badgesHTML(p, c, cfg);
  for (const a of $$("a", card)) a.setAttribute("href", productHref(p, c.key));
  const add = $("[data-add]", card);
  add.disabled = priceOf(p, c, cfg).price == null;
  add.setAttribute("aria-label", `Добавить в корзину: ${p.title}, ${c.name}`);
  for (const s of $$(".swatch", card)) {
    const on = s.dataset.color === c.key;
    s.setAttribute("aria-checked", on); s.tabIndex = on ? 0 : -1;
  }
  store.select(p.id, { color: c.key });
}

/* ---------- делегированные обработчики: подключаются один раз ---------- */
export function initCards() {
  // наведение мыши на свотч — сразу меняем цвет
  document.addEventListener("pointerover", (e) => {
    const card = e.target.closest?.("[data-card]");
    if (!card) return;
    if (!card.dataset.preloaded) { // при первом наведении на карточку подгружаем все цвета
      card.dataset.preloaded = "1";
      const p = byId(card.dataset.card);
      preload(p.colors.map((c) => photoPath(p, c, p.configs[0])), 480);
    }
    const sw = e.target.closest(".swatch");
    if (sw && e.pointerType === "mouse") applyColor(card, sw.dataset.color);
  });

  document.addEventListener("click", (e) => {
    const sw = e.target.closest(".pcard .swatch");
    if (sw) { applyColor(sw.closest("[data-card]"), sw.dataset.color); return; }
    const add = e.target.closest(".pcard [data-add]");
    if (add) {
      const card = add.closest("[data-card]"), p = byId(card.dataset.card);
      const color = colorOf(p, card.dataset.color || store.selection(p.id).color).key;
      addToBag(p.id, color, configOf(p).key, $("[data-media]", card));
    }
  });

  document.addEventListener("focusin", (e) => {
    const sw = e.target.closest?.(".pcard .swatch");
    if (sw && e.target.matches(":focus-visible")) applyColor(sw.closest("[data-card]"), sw.dataset.color);
  });

  // стрелки внутри группы свотчей (поведение radiogroup)
  document.addEventListener("keydown", (e) => {
    const sw = e.target.closest?.(".swatch");
    if (!sw || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    const all = $$(".swatch", sw.parentElement), i = all.indexOf(sw);
    const next = all[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length];
    e.preventDefault(); next.focus(); next.click();
  });
}
