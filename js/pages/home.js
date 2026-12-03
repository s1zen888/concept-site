/* ==================================================================
   Главная: первый экран с флагманом → полоса доверия → витрина
   с пролётами → помощь с выбором → магазин.
   ================================================================== */
import { byId, heroPhoto, fromPrice, img, fitStyle, PRODUCTS } from "../data/catalog.js";
import { store } from "../core/store.js";
import { esc, sum, monthly24, $, $$ } from "../core/util.js";
import { swatchesHTML, productHref, colorOffer } from "../ui/card.js";
import { photo, swapPhoto, preload } from "../ui/media.js";
import { shopHTML, shopState, mountShop, reveal } from "../ui/shop.js";
import { icon } from "../ui/icons.js";

const HERO = "iphone-18-pro";
export const title = "iSpace — Apple Premium Reseller в Узбекистане: iPhone, Mac, iPad, Watch, AirPods";
export const dark = () => true;

/* ---------- сравнение: значения из характеристик ispace.uz ---------- */
const spec = (p, name) => p.specs.find(([n]) => n === name)?.[1] || "—";
const range = (p) => (p.configs.length > 1 ? `${p.configs[0].label} – ${p.configs.at(-1).label}` : spec(p, "Память"));
const CMP = {
  iphone: {
    ids: ["iphone-18-pro-max", "iphone-18-pro", "iphone-duo", "iphone-air", "iphone-17", "iphone-17e"],
    fit: { "iphone-18-pro-max": "Максимальный экран и профессиональная съёмка", "iphone-18-pro": "Камера Pro в компактном корпусе", "iphone-duo": "Новый формат с большим экраном", "iphone-air": "Самый тонкий и лёгкий", "iphone-17": "Лучший баланс цены и возможностей", "iphone-17e": "Доступный вход в iPhone" },
    rows: [["Чип", (p) => spec(p, "Процессор").replace("Apple ", "")], ["Экран", (p) => `${spec(p, "Разрешение экрана")}, ${spec(p, "Плотность пикселей")}`], ["Корпус", (p) => spec(p, "Материал корпуса")],
      ["Толщина и вес", (p) => `${spec(p, "Толщина")}, ${Math.round(parseFloat(spec(p, "Вес")) * 1000)} г`], ["Память", range], ["Wi‑Fi", (p) => spec(p, "Wi-Fi").replace("IEEE ", "")]],
  },
  mac: {
    ids: ["macbook-air-13-m5", "macbook-air-15-m5", "macbook-pro-14-m6", "macbook-pro-14-m5-pro", "macbook-pro-16-m5-max"],
    fit: { "macbook-air-13-m5": "Учёба, офис и поездки", "macbook-air-15-m5": "Больше экран для работы", "macbook-pro-14-m6": "Профессиональный старт на весь день", "macbook-pro-14-m5-pro": "Фото, код и монтаж", "macbook-pro-16-m5-max": "Монтаж, цвет и 3D без компромиссов" },
    rows: [["Чип", (p) => spec(p, "Процессор").replace("Apple ", "")], ["Графика", (p) => `${spec(p, "Количество ядер GPU")}-ядерная`], ["Экран", (p) => `${spec(p, "Диагональ экрана")} ${spec(p, "Тип дисплея")}, ${spec(p, "Максимальное разрешение")}`],
      ["Оперативная память", (p) => (p.configs.length > 1 ? range(p) : spec(p, "Оперативная память"))], ["SSD", (p) => spec(p, "Память")], ["Аккумулятор", (p) => spec(p, "Емкость батареи").replace("Ватт-часов", "Вт·ч")]],
  },
  ipad: {
    ids: ["ipad-air-13-m4", "ipad-air-11-m4", "ipad-mini-a20-pro"],
    fit: { "ipad-air-13-m4": "Рисование и работа на большом экране", "ipad-air-11-m4": "Учёба и развлечения в дороге", "ipad-mini-a20-pro": "Чтение и заметки в одной руке" },
    rows: [["Чип", (p) => spec(p, "Процессор").replace("Apple ", "")], ["Память", range], ["Камера", (p) => `${spec(p, "Разрешение камеры")}, видео 4K`]],
  },
};
function cmpTable(kind) {
  const c = CMP[kind], ps = c.ids.map(byId);
  return `<table><caption class="sr-only">Сравнение моделей</caption>
    <thead><tr><td></td>${ps.map((p) => `<th scope="col"><a href="${productHref(p, ...Object.values(store.selection(p.id)))}"><img style="${fitStyle(heroPhoto(p))}" src="${img(heroPhoto(p), 240)}" alt="" loading="lazy" width="84" height="84">${esc(p.title)}</a></th>`).join("")}</tr></thead>
    <tbody><tr><th scope="row">Кому подойдёт</th>${ps.map((p) => `<td class="fit">${esc(c.fit[p.id])}</td>`).join("")}</tr>
      ${c.rows.map(([n, f]) => `<tr><th scope="row">${esc(n)}</th>${ps.map((p) => `<td>${esc(f(p))}</td>`).join("")}</tr>`).join("")}
      <tr><th scope="row">Цена</th>${ps.map((p) => `<td><b>от ${sum(fromPrice(p))}</b><br><span class="muted small">${sum(monthly24(fromPrice(p)))}/мес</span></td>`).join("")}</tr></tbody></table>`;
}

export function render(route) {
  const p = byId(HERO), { ci } = store.selection(HERO), offer = colorOffer(p, ci);
  return `
  <section class="hero" data-hero aria-labelledby="hero-t" style="--tone:${p.colors[ci].hex}">
    <div class="wrap hero__in">
      <p class="hero__kick">${icon.apple}<span>Apple Premium Reseller в Узбекистане</span></p>
      <h1 class="display" id="hero-t">${esc(p.title)}</h1>
      <p class="lead">${esc(p.line)}</p>
      <div class="hero__buy"><p class="price" data-hprice><b>от ${sum(offer.price)}</b>${offer.old ? `<s>${sum(offer.old)}</s>` : ""}</p>
        <small data-hmo>или ${sum(monthly24(offer.price))}/мес в рассрочку на 24 месяца</small></div>
      <div class="hero__cta"><a class="btn btn--blue btn--lg" href="${productHref(p, ci, offer.ki)}" data-hbuy>Купить</a>
        <button class="btn btn--night btn--lg" type="button" data-to-shop>Весь каталог</button></div>
      <div class="hero__colors">${swatchesHTML(p, ci)}<span data-hcolor>${esc(p.colors[ci].name)}</span></div>
      <a class="hero__stage" href="${productHref(p, ci, offer.ki)}" data-hlink aria-label="${esc(p.title)}, ${esc(p.colors[ci].name)}: открыть страницу товара">
        <span class="hero__light"></span>
        <span class="hero__photo" data-hbox>${photo(heroPhoto(p, ci), { alt: `${p.title}, ${p.colors[ci].name}`, sizes: "(max-width: 900px) 90vw, 760px", eager: true, media: p.id })}</span>
        <span class="hero__floor"></span>
      </a>
    </div>
  </section>

  <div class="wrap">
    <ul class="trust" aria-label="Почему iSpace">
      <li>${icon.shield}<b>Официальная гарантия</b><span>До 12 месяцев и свой сервисный центр iSupport</span></li>
      <li>${icon.id}<b>Регистрация в UZIMEI</b><span>iPhone сразу работает с узбекскими SIM-картами</span></li>
      <li>${icon.truck}<b>Доставка за 1–2 часа</b><span>По Ташкенту или самовывоз из Tashkent City Mall</span></li>
      <li>${icon.card}<b>Рассрочка до 24 месяцев</b><span>Alif Nasiya и Uzum Nasiya, онлайн-одобрение</span></li>
    </ul>

    ${shopHTML(shopState())}

    <section class="cmp" data-reveal aria-labelledby="cmp-t">
      <div class="cmp__head"><h2 class="h2" id="cmp-t">Не можете выбрать? Сравните.</h2>
        <p class="lead">Главные отличия в одной таблице — по характеристикам с ispace.uz.</p>
        <div class="tabs" role="tablist" aria-label="Что сравнить">
          <button class="tab" role="tab" type="button" data-cmp="iphone" aria-selected="true">iPhone</button>
          <button class="tab" role="tab" type="button" data-cmp="mac" aria-selected="false">Mac</button>
          <button class="tab" role="tab" type="button" data-cmp="ipad" aria-selected="false">iPad</button></div></div>
      <div class="cmp__scroll" tabindex="0" aria-label="Таблица сравнения, прокручивается по горизонтали" data-cmp-box>${cmpTable("iphone")}</div>
    </section>

    <section class="visit" data-reveal aria-labelledby="visit-t">
      <div class="visit__card visit__card--dark">
        <h2 class="h2" id="visit-t">Приходите посмотреть и потрогать.</h2>
        <p class="lead" style="color:var(--night-ink-2)">Консультанты покажут технику, помогут перенести данные и настроить устройство.</p>
      </div>
      <div class="visit__card">
        <p class="h3">Tashkent City Mall</p>
        <dl><dt>Адрес</dt><dd>Ташкент, ул. Батыра Закирова, 7</dd><dt>Часы</dt><dd>Ежедневно 10:00–23:00</dd>
          <dt>Телефон</dt><dd><a class="link" href="tel:+998781138331">+998 78 113-83-31</a></dd><dt>Почта</dt><dd><a class="link" href="mailto:info@ispace.uz">info@ispace.uz</a></dd></dl>
        <p class="small muted">Онлайн-заказ можно забрать в часы работы магазина — понадобится номер заказа.</p>
      </div>
    </section>
  </div>`;
}

export function mount(view) {
  const hero = $("[data-hero]", view), p = byId(HERO);
  preload(p.colors.map((_, i) => heroPhoto(p, i)));
  hero.addEventListener("pointerover", (e) => { const b = e.target.closest(".sw__b"); if (b && e.pointerType === "mouse") pick(Number(b.dataset.ci)); });
  hero.addEventListener("click", (e) => { const b = e.target.closest(".sw__b"); if (b) pick(Number(b.dataset.ci)); });
  function pick(ci) {
    if (Number(hero.dataset.ci) === ci) return;
    hero.dataset.ci = ci;
    const offer = colorOffer(p, ci), c = p.colors[ci], to = productHref(p, ci, offer.ki);
    hero.style.setProperty("--tone", c.hex);
    swapPhoto($("[data-hbox]", hero), heroPhoto(p, ci), `${p.title}, ${c.name}`);
    $("[data-hcolor]", hero).textContent = c.name;
    $("[data-hprice]", hero).innerHTML = `<b>от ${sum(offer.price)}</b>${offer.old ? `<s>${sum(offer.old)}</s>` : ""}`;
    $("[data-hmo]", hero).textContent = `или ${sum(monthly24(offer.price))}/мес в рассрочку на 24 месяца`;
    $("[data-hbuy]", hero).href = to; $("[data-hlink]", hero).href = to;
    $("[data-hlink]", hero).setAttribute("aria-label", `${p.title}, ${c.name}: открыть страницу товара`);
    for (const b of $$(".sw__b", hero)) { const on = Number(b.dataset.ci) === ci; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; }
    store.select(HERO, { ci, ki: offer.ki });
  }
  hero.dataset.ci = store.selection(HERO).ci;
  $("[data-to-shop]", hero).addEventListener("click", () => document.getElementById("shop").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

  const off = mountShop($("#shop", view), shopState());
  const cmp = $(".cmp", view);
  cmp.addEventListener("click", (e) => {
    const t = e.target.closest("[data-cmp]"); if (!t) return;
    $$("[data-cmp]", cmp).forEach((x) => x.setAttribute("aria-selected", x === t));
    $("[data-cmp-box]", cmp).innerHTML = cmpTable(t.dataset.cmp);
  });
  reveal(view);
  return off;
}

export const sharedTarget = (view, id) => $(`[data-media="${CSS.escape(id)}"]`, view);
