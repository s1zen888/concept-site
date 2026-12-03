/* ==================================================================
   Главная: hero с 3D-сценой из слоёв (свечение, стеклянный диск,
   фото, плашки), флагманы, экосистема, преимущества, магазин.
   ================================================================== */
import { PRODUCTS, CATEGORIES, byId, colorOf, photoPath, priceOf, minPrice, img } from "../data/products.js";
import { store } from "../core/store.js";
import { href } from "../core/router.js";
import { esc, sum, monthly24, plural, $, $$ } from "../core/util.js";
import { mediaHTML, swapImage, preload } from "../ui/media.js";
import { cardHTML, swatchesHTML, priceHTML, productHref } from "../ui/card.js";
import { icon } from "../ui/icons.js";

const HERO_ID = "iphone-18-pro";
const FLAGSHIPS = ["iphone-18-pro-max", "macbook-pro-14-m6", "ipad-air-13-m4", "airpods-max-2"];
// для плиток экосистемы: какой товар и цвет показать
const TILE_PICK = {
  iphone: ["iphone-17", "lavender"], mac: ["macbook-air-13-m5", "sky-blue"], ipad: ["ipad-air-13-m4", "purple"],
  watch: ["apple-watch-s12", "light-gold"], airpods: ["airpods-max-2", "orange"], home: ["yandex-station-midi", "emerald"], acc: ["belkin-qi2-25w", "sand"],
};

export const title = "iSpace — Apple Premium Reseller в Узбекистане";

export function accent() {
  const p = byId(HERO_ID);
  return colorOf(p, store.selection(HERO_ID).color).hex;
}

export function render() {
  const p = byId(HERO_ID), c = colorOf(p, store.selection(HERO_ID).color), cfg = p.configs[0];
  const flag = FLAGSHIPS.map(byId);

  return `
  <section class="hero wrap" aria-labelledby="hero-title" data-hero>
    <div class="hero__copy">
      <p class="hero__kicker">Apple Premium Reseller в Узбекистане</p>
      <h1 class="h1" id="hero-title">${esc(p.title)}</h1>
      <p class="lead">Четыре цвета и до 2 ТБ памяти. По Ташкенту привезём в среднем за 2 часа.</p>
      <div class="hero__pick">
        ${swatchesHTML(p, c.key)}
        <span class="hero__cname" data-cname>${esc(c.name)}</span>
      </div>
      <p class="price hero__price" data-price>${priceHTML(p, c, cfg, { from: true })}</p>
      <p class="muted hero__mo" data-mo>или ${sum(monthly24(priceOf(p, c, cfg).price))}/мес на 24 мес.</p>
      <div class="hero__cta">
        <a class="btn btn--ink" href="${productHref(p, c.key)}" data-hero-buy>Выбрать конфигурацию</a>
        <button class="btn btn--glass glass" type="button" data-3d>${icon.cube}<span>Покрутить в 3D</span></button>
      </div>
    </div>

    <a class="hero__stage" href="${productHref(p, c.key)}" data-tilt="10" data-hero-link aria-label="${esc(p.title)}, ${esc(c.name)} — открыть страницу товара">
      <span class="hero__aura" aria-hidden="true"></span>
      <span class="hero__disc glass" aria-hidden="true"></span>
      <span class="hero__photo">${mediaHTML({ id: p.id, path: photoPath(p, c), alt: `${p.title}, ${c.name}`, w: 480, eager: true, label: p.title })}</span>
      <span class="hero__chip glass hero__chip--a" aria-hidden="true"><b>${p.colors.length}</b> цвета</span>
      <span class="hero__chip glass hero__chip--b" aria-hidden="true">до <b>2 ТБ</b></span>
      <span class="hero__chip glass hero__chip--c" aria-hidden="true">Регистрация в&nbsp;<b>UZIMEI</b></span>
    </a>
  </section>

  <section class="sec wrap" aria-labelledby="flag-title">
    <div class="sec-head">
      <h2 class="h2" id="flag-title">Флагманы сезона</h2>
      <p>Наведите на кружок цвета — карточка покажет этот цвет, и страница товара откроется в нём же.</p>
    </div>
    <div class="rail">${flag.map((x) => cardHTML(x)).join("")}</div>
  </section>

  <section class="sec wrap" aria-labelledby="eco-title">
    <div class="sec-head">
      <h2 class="h2" id="eco-title">Вся экосистема в одном магазине</h2>
      <a class="btn btn--glass glass" href="${href("/catalog")}">Весь каталог · ${PRODUCTS.length} ${plural(PRODUCTS.length, "товар", "товара", "товаров")}</a>
    </div>
    <div class="bento">
      ${CATEGORIES.map((cat) => {
        const items = PRODUCTS.filter((x) => x.cat === cat.key);
        const [pid, ckey] = TILE_PICK[cat.key], tp = byId(pid), tc = colorOf(tp, ckey);
        const from = Math.min(...items.map(minPrice));
        return `<a class="tile tile--${cat.key}" href="${href(`/catalog/${cat.key}`)}" data-tilt="6" style="--accent:${tc.hex}">
          <span class="tile__text">
            <span class="tile__name">${esc(cat.name)}</span>
            <span class="tile__meta">${items.length} ${plural(items.length, "модель", "модели", "моделей")} · от ${sum(from)}</span>
          </span>
          <span class="tile__img"><img src="${imgSrc(tp, tc)}" alt="" loading="lazy" decoding="async" width="360" height="360"></span>
        </a>`;
      }).join("")}
    </div>
  </section>

  <section class="sec wrap" aria-labelledby="why-title">
    <h2 class="h2 why__title" id="why-title">Покупать в iSpace</h2>
    <ul class="why">
      <li class="why__item glass" data-glow>${icon.truck}<h3 class="h3">Доставка за ~2 часа</h3><p>По Ташкенту в среднем за 2 часа. Самовывоз — через 30 минут, по Узбекистану — курьером Fargo за 1–3 дня.</p></li>
      <li class="why__item glass" data-glow>${icon.card}<h3 class="h3">Рассрочка до 24 мес.</h3><p>Alif — до 33 млн сум на 1–24 мес., Uzum — до 25 млн сум на 6 или 12 мес.</p></li>
      <li class="why__item glass" data-glow>${icon.shield}<h3 class="h3">Гарантия и сервис</h3><p>Гарантия до 12 месяцев и собственный сервисный центр iSupport.</p></li>
      <li class="why__item glass" data-glow>${icon.gift}<h3 class="h3">Бонусы 0,5–2%</h3><p>Бонусами можно оплатить до 30% покупки. Карта лояльности — в Apple Wallet.</p></li>
    </ul>
  </section>

  <section class="sec wrap">
    <div class="store glass" data-glow>
      <div class="store__text">
        <h2 class="h2">Приходите посмотреть вживую</h2>
        <p class="lead">${icon.pin}<span>Tashkent City Mall, ул. Батыра Закирова, 7. Каждый день с 10:00 до 23:00.</span></p>
        <p class="store__contacts"><a href="tel:+998781138331">+998 78 113-83-31</a><a href="https://t.me/+998900458111" rel="noopener">Telegram</a><a href="mailto:info@ispace.uz">info@ispace.uz</a></p>
      </div>
      <a class="btn btn--ink" href="${href("/catalog")}">Открыть каталог ${icon.arrow}</a>
    </div>
  </section>`;
}

const imgSrc = (p, c) => img(photoPath(p, c), 360);

export function mount(view) {
  const hero = $("[data-hero]", view), p = byId(HERO_ID);
  preload(p.colors.map((c) => photoPath(p, c)), 480);

  const apply = (key) => {
    const c = colorOf(p, key), cfg = p.configs[0];
    if (hero.dataset.color === c.key) return;
    hero.dataset.color = c.key;
    document.documentElement.style.setProperty("--accent", c.hex);
    swapImage($(".media", hero), photoPath(p, c), `${p.title}, ${c.name}`, 480);
    $("[data-cname]", hero).textContent = c.name;
    $("[data-price]", hero).innerHTML = priceHTML(p, c, cfg, { from: true });
    for (const a of $$("[data-hero-buy], [data-hero-link]", hero)) a.href = productHref(p, c.key);
    $("[data-hero-link]", hero).setAttribute("aria-label", `${p.title}, ${c.name} — открыть страницу товара`);
    for (const s of $$(".swatch", hero)) { const on = s.dataset.color === c.key; s.setAttribute("aria-checked", on); s.tabIndex = on ? 0 : -1; }
    store.select(HERO_ID, { color: c.key });
  };
  hero.dataset.color = store.selection(HERO_ID).color;
  hero.addEventListener("pointerover", (e) => { const s = e.target.closest(".swatch"); if (s && e.pointerType === "mouse") apply(s.dataset.color); });
  hero.addEventListener("click", (e) => {
    const s = e.target.closest(".swatch"); if (s) apply(s.dataset.color);
    if (e.target.closest("[data-3d]")) import("../ui/viewer3d.js").then((m) => m.open("phone", p.title, colorOf(p, hero.dataset.color).hex));
  });
}

/** Куда «прилетает» фото при возврате со страницы товара. */
export const sharedTarget = (view, id) => $(`[data-media="${CSS.escape(id)}"]`, view);
