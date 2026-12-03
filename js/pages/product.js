/* ==================================================================
   Страница товара. Цвет приходит из адреса (?c=) или из выбора
   в каталоге — это один и тот же выбор (store.selection).
   Конфигуратор: цвет → память/размер → оплата → получение.
   ================================================================== */
import { PRODUCTS, CATEGORIES, byId, colorOf, configOf, photoPath, priceOf, img } from "../data/products.js";
import { store } from "../core/store.js";
import { href, patchQuery } from "../core/router.js";
import { esc, sum, monthly24, $, $$ } from "../core/util.js";
import { mediaHTML, swapImage, preload } from "../ui/media.js";
import { cardHTML, swatchesHTML, badgesHTML } from "../ui/card.js";
import { addToBag } from "../ui/cart.js";
import { icon } from "../ui/icons.js";

const resolve = (route) => {
  const p = byId(route.parts[1]);
  if (!p) return null;
  if (route.query.c) store.select(p.id, { color: colorOf(p, route.query.c).key });
  if (route.query.m) store.select(p.id, { config: configOf(p, route.query.m).key });
  return p;
};

export const title = (route) => { const p = byId(route.parts[1]); return p ? `${p.title} — купить в iSpace` : "Товар не найден — iSpace"; };
export const accent = (route) => { const p = byId(route.parts[1]); return p ? colorOf(p, route.query.c || store.selection(p.id).color).hex : null; };

const segHTML = (name, label, opts, checked, cls = "") => `
  <fieldset class="field">
    <legend class="field__label">${label}</legend>
    <div class="seg ${cls}">${opts.map((o) => `
      <label class="seg__opt"><input type="radio" name="${name}" value="${esc(o.value)}" ${o.value === checked ? "checked" : ""}>
        <span>${esc(o.label)}${o.small ? `<small>${esc(o.small)}</small>` : ""}</span></label>`).join("")}
    </div>
  </fieldset>`;

function related(p) {
  const same = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id);
  const extra = { iphone: ["airpods-pro-3", "belkin-qi2-25w"], mac: ["airpods-max-2", "iphone-18-pro"], ipad: ["macbook-air-13-m5"], watch: ["iphone-17"], airpods: ["iphone-air"], home: ["airpods-5"], acc: ["iphone-17"] }[p.cat] || [];
  return [...same, ...extra.map(byId)].slice(0, 4);
}

export function render(route) {
  const p = resolve(route);
  if (!p) return `<section class="wrap notfound"><h1 class="h2">Такого товара нет</h1>
    <p class="lead">Возможно, ссылка устарела. Посмотрите весь каталог.</p><a class="btn btn--ink" href="${href("/catalog")}">Открыть каталог</a></section>`;

  const sel = store.selection(p.id), c = colorOf(p, sel.color), cfg = configOf(p, sel.config);
  const { price, old } = priceOf(p, c, cfg);
  const cat = CATEGORIES.find((x) => x.key === p.cat);
  const isPhone = p.cat === "iphone";

  return `
  <article class="pp wrap" data-pp="${p.id}" style="--accent:${c.hex}">
    <nav class="crumbs" aria-label="Навигация">
      <a class="crumbs__back" href="${href(`/catalog/${p.cat}`)}" data-back>${icon.back}<span>Назад</span></a>
      <a href="${href("/catalog")}">Каталог</a><span aria-hidden="true">/</span>
      <a href="${href(`/catalog/${p.cat}`)}">${esc(cat.name)}</a>
    </nav>

    <div class="pp__grid">
      <div class="pp__stage" data-tilt="7">
        <span class="pp__aura" aria-hidden="true"></span>
        <span class="pp__disc glass" aria-hidden="true"></span>
        <div class="pp__photo">${mediaHTML({ id: p.id, path: photoPath(p, c, cfg), alt: `${p.title}, ${c.name}`, w: 480, eager: true, opaque: p.opaque, label: p.title })}</div>
        ${p.kind3d ? `<button class="btn btn--glass glass pp__3d" type="button" data-3d>${icon.cube}<span>3D</span></button>` : ""}
      </div>

      <div class="pp__panel glass" data-glow>
        <div class="pp__badges" data-badges>${badgesHTML(p, c, cfg)}</div>
        <h1 class="pp__title">${esc(p.title)}</h1>
        <p class="pp__tagline">${esc(p.tagline)}</p>

        <div class="pp__price">
          <p class="price price--lg" data-price></p>
          <p class="pp__mo muted" data-mo></p>
        </div>

        <fieldset class="field">
          <legend class="field__label">Цвет — <span data-cname>${esc(c.name)}</span></legend>
          ${swatchesHTML(p, c.key, { size: "l", named: true })}
        </fieldset>

        ${p.configs.length > 1 ? segHTML("cfg", p.configLabel || "Вариант", p.configs.map((x) => ({ value: x.key, label: x.label, small: priceOf(p, c, x).price ? sum(priceOf(p, c, x).price) : "" })), cfg.key) : ""}

        ${segHTML("pay", "Оплата", [
          { value: "full", label: "Сразу", small: "картой, Payme, Click" },
          { value: "split", label: "Рассрочка 24 мес.", small: "Alif, до 33 млн сум" },
        ], "full")}

        ${segHTML("get", "Получение", [
          { value: "courier", label: "Доставка по Ташкенту", small: "в среднем за 2 часа" },
          { value: "pickup", label: "Самовывоз", small: "Tashkent City Mall, через 30 мин" },
          { value: "region", label: "По Узбекистану", small: "Fargo, 1–3 дня" },
        ], "courier", "seg--stack")}

        <div class="pp__buy" data-buy>
          <button class="btn btn--ink btn--wide" type="button" data-add ${price == null ? "disabled" : ""}>${icon.bag}<span>${price == null ? "Цена по запросу" : "Добавить в корзину"}</span></button>
        </div>

        <ul class="pp__facts">
          <li>${icon.shield}<span>Гарантия до 12 месяцев, сервис iSupport</span></li>
          <li>${icon.gift}<span>Бонусы 0,5–2% от покупки</span></li>
          ${isPhone ? `<li>${icon.check}<span>iPhone с регистрацией в UZIMEI</span></li>` : ""}
          ${p.note ? `<li>${icon.store}<span>${esc(p.note)}: условия уточняйте у консультанта</span></li>` : ""}
        </ul>
      </div>
    </div>

    <section class="sec" aria-labelledby="rel-title">
      <div class="sec-head"><h2 class="h2" id="rel-title">С этим смотрят</h2></div>
      <div class="rail">${related(p).map((x) => cardHTML(x)).join("")}</div>
    </section>

    <div class="buybar glass" data-buybar aria-hidden="true">
      <div class="buybar__info"><p class="buybar__title">${esc(p.title)}</p><p class="price" data-price-bar></p></div>
      <button class="btn btn--ink" type="button" data-add tabindex="-1" ${price == null ? "disabled" : ""}>В корзину</button>
    </div>
  </article>`;
}

export function mount(view, route) {
  const root = $("[data-pp]", view);
  if (!root) return;
  const p = byId(root.dataset.pp);
  let { color, config } = store.selection(p.id);
  let pay = "full";

  // заранее грузим все цвета: и крупные для страницы, и мелкие для карточек каталога (для обратного перехода)
  preload(p.colors.map((c) => photoPath(p, c, config)), 480);

  const paint = ({ photo = true } = {}) => {
    const c = colorOf(p, color), cfg = configOf(p, config), { price, old } = priceOf(p, c, cfg);
    root.style.setProperty("--accent", c.hex);
    document.documentElement.style.setProperty("--accent", c.hex);
    if (photo) swapImage($(".pp__photo .media", root), photoPath(p, c, cfg), `${p.title}, ${c.name}`, 480);
    $("[data-cname]", root).textContent = c.name;
    $("[data-badges]", root).innerHTML = badgesHTML(p, c, cfg);
    const priceEl = $("[data-price]", root), moEl = $("[data-mo]", root);
    if (price == null) { priceEl.innerHTML = `<span class="price__now">Цена по запросу</span>`; moEl.textContent = "Позвоните или напишите — подскажем цену и наличие."; }
    else if (pay === "split") {
      priceEl.innerHTML = `<span class="price__now">${sum(monthly24(price))}/мес</span><span class="price__old price__old--plain">× 24 мес.</span>`;
      moEl.textContent = `Итого в рассрочку ${sum(monthly24(price) * 24)}. Цена при оплате сразу — ${sum(price)}.`;
    } else {
      priceEl.innerHTML = `<span class="price__now">${sum(price)}</span>${old ? `<s class="price__old">${sum(old)}</s>` : ""}`;
      moEl.textContent = `или ${sum(monthly24(price))}/мес на 24 мес.`;
    }
    $("[data-price-bar]", root).innerHTML = price == null ? "Цена по запросу" : `<span class="price__now">${sum(price)}</span>`;
    for (const b of $$("[data-add]", root)) b.disabled = price == null;
    for (const s of $$(".swatch", root.querySelector(".pp__panel"))) { const on = s.dataset.color === c.key; s.setAttribute("aria-checked", on); s.tabIndex = on ? 0 : -1; }
    // цены вариантов зависят от цвета (например, у AirPods Max 2)
    for (const i of $$("input[name=cfg]", root)) { const pr = priceOf(p, c, configOf(p, i.value)).price; i.nextElementSibling.querySelector("small").textContent = pr ? sum(pr) : ""; }
  };
  paint({ photo: false });

  const setColor = (key) => {
    const k = colorOf(p, key).key; if (k === color) return;
    color = k; store.select(p.id, { color }); patchQuery({ c: color }); paint();
  };
  const panel = $(".pp__panel", root);
  panel.addEventListener("click", (e) => { const s = e.target.closest(".swatch"); if (s) setColor(s.dataset.color); });
  panel.addEventListener("change", (e) => {
    if (e.target.name === "cfg") { config = e.target.value; store.select(p.id, { config }); patchQuery({ m: config }); paint(); }
    if (e.target.name === "pay") { pay = e.target.value; paint({ photo: false }); }
  });

  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-add]")) addToBag(p.id, color, config, $(".pp__photo [data-media]", root));
    if (e.target.closest("[data-3d]")) import("../ui/viewer3d.js").then((m) => m.open(p.kind3d, p.title, colorOf(p, color).hex));
  });

  // мобильная панель покупки: появляется, когда основная кнопка ушла с экрана
  const bar = $("[data-buybar]", root);
  const io = new IntersectionObserver(([en]) => {
    const show = !en.isIntersecting;
    bar.classList.toggle("is-on", show); bar.setAttribute("aria-hidden", !show);
    $("button", bar).tabIndex = show ? 0 : -1;
  });
  io.observe($("[data-buy]", root));
  return () => io.disconnect();
}

/** Фото на странице товара — цель перехода из каталога и исходник при возврате. */
export const sharedTarget = (view) => $(".pp__photo [data-media]", view);

/** После перехода подменяем фото на более чёткое (тот же кадр, крупнее). */
export function upgrade(view) {
  const m = $(".pp__photo .media", view);
  const im = m && $("img[data-media]", m);
  if (!im) return;
  const hi = new Image();
  const path = m.dataset.path;
  hi.src = img(path, 960);
  hi.decode().then(() => {
    if (m.dataset.path !== path || !im.isConnected) return;
    im.srcset = `${img(path, 960)} 1x, ${img(path, 1600)} 2x`;
    im.src = img(path, 960);
  }, () => {});
}
