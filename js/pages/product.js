/* ==================================================================
   Страница товара — один шаблон для всех 25 товаров каталога.
   Цвет и конфигурация приходят из адреса (?c=&m=) или из выбора в
   каталоге. Любое изменение мгновенно обновляет фото, название цвета,
   цену, платёж в рассрочку, наличие, бонусы и адрес страницы.
   ================================================================== */
import { PRODUCTS, CATEGORIES, GUIDES, ACCESSORIES, byId, colorIndex, configIndex, heroPhoto, photoBg, fitStyle, img, fromPrice } from "../data/catalog.js";
import { store } from "../core/store.js";
import { href, patchQuery } from "../core/router.js";
import { esc, sum, num, monthly24, plural, BONUS_RATE, ALIF_LIMIT, countTo, env, $, $$ } from "../core/util.js";
import { photo, swapPhoto } from "../ui/media.js";
import { cardHTML, swatchesHTML, badgesHTML } from "../ui/card.js";
import { addProduct, addAccessory, openCart } from "../ui/cart.js";
import { icon } from "../ui/icons.js";
import { toast } from "../ui/toast.js";

const CFG_LABEL = { iphone: "Память", ipad: "Память", mac: "Оперативная память", watch: "Размер корпуса", airpods: "Футляр" };
const AVAIL = { 1: ["В наличии", ""], 2: ["Предзаказ", "avail--pre"], 0: ["Нет в наличии", "avail--off"] };

const resolve = (route) => {
  const p = byId(route.parts[1]);
  if (!p) return null;
  if (route.query.c || route.query.m) {
    const cur = store.selection(p.id);
    store.select(p.id, { ci: route.query.c ? colorIndex(p, route.query.c) : cur.ci, ki: route.query.m ? configIndex(p, route.query.m) : cur.ki });
  }
  return p;
};

export const title = (route) => { const p = byId(route.parts[1]); return p ? `${p.title} — купить в iSpace, цена в Ташкенте` : "Товар не найден — iSpace"; };
export const dark = () => false;

/* ---------- части разметки ---------- */
const optsHTML = (name, items, checked, one = false) => `<div class="opts${one ? " opts--1" : ""}">${items.map((o) => `
  <label class="opt${o.off ? " opt--off" : ""}"><input type="radio" name="${name}" value="${esc(o.value)}" ${o.value === checked ? "checked" : ""}>
    <span><b>${esc(o.label)}</b>${o.small ? `<small>${o.small}</small>` : ""}${o.tag ? `<em class="${o.tagCls || ""}">${o.tag}</em>` : ""}</span></label>`).join("")}</div>`;

function cfgItems(p, ci) {
  return p.configs.map((c, ki) => {
    const x = p.cell(ci, ki);
    return { value: String(ki), label: c.label, small: x ? sum(x.price) : "—", off: !x || !x.avail, tag: !x ? "Нет такого варианта" : x.avail === 2 ? "Предзаказ" : x.avail === 0 ? "Нет в наличии" : "", tagCls: x?.avail === 2 ? "pre" : "off" };
  });
}

function faqItems(p) {
  const isPhone = p.cat === "iphone", sim = p.cat === "iphone" || p.cat === "ipad";
  const serial = {
    iphone: "На iPhone: «Настройки» → «Основные» → «Об этом устройстве». Номер можно проверить на checkcoverage.apple.com — там видно модель и статус гарантии.",
    ipad: "На iPad: «Настройки» → «Основные» → «Об этом устройстве». Затем проверьте номер на checkcoverage.apple.com.",
    mac: "На Mac: меню Apple → «Об этом Mac». Серийный номер есть и на нижней панели корпуса. Проверка — на checkcoverage.apple.com.",
    watch: "На часах: «Настройки» → «Основные» → «Об этом устройстве». Проверка — на checkcoverage.apple.com.",
    airpods: "Подключите наушники к iPhone, откройте «Настройки» → Bluetooth → значок ⓘ рядом с AirPods. Проверка — на checkcoverage.apple.com.",
    home: "Серийный номер указан на коробке и на корпусе устройства. Сверьте его с гарантийным талоном при получении.",
  }[p.cat];
  const items = [
    ["Как купить в рассрочку?", `<p>Выберите «Рассрочка» при оформлении. Партнёры iSpace: Alif Nasiya — до 33 млн сум на срок от 1 до 24 месяцев, Uzum Nasiya — до 25 млн сум на 6 или 12 месяцев.</p><p>Понадобятся паспорт или ID-карта и банковская карта, на которую приходит зарплата. Решение принимает партнёр после проверки. Бонусы iSpace за покупку в рассрочку не начисляются.</p>`],
    ["Как проверить серийный номер?", `<p>${serial}</p>${isPhone ? "<p>iPhone из iSpace продаются с регистрацией в UZIMEI — телефон сразу работает с узбекскими SIM-картами.</p>" : ""}`],
    ["Какая гарантия?", `<p>Гарантия — до 12 месяцев, определяется по серийному номеру. Ремонт и диагностику выполняет сервисный центр iSupport: оригинальные запчасти, цена и сроки согласуются до начала работ, на заменённую деталь — гарантия 90 дней.</p>`],
    ["Как быстро доставят?", `<p>По Ташкенту — Яндекс Доставка за 1–2 часа с момента оформления, в среднем 50–60 тыс. сум. По Узбекистану — курьер Fargo за 1–3 дня, 70 000 сум. Самовывоз — Tashkent City Mall, ул. Батыра Закирова, 7, ежедневно с 10:00 до 23:00.</p><p>После заказа менеджер позвонит и уточнит время.</p>`],
    ["Можно ли вернуть товар?", sim
      ? `<p>Обмен и возврат возможны в течение 10 дней, если товар не был в употреблении. Исключение по закону — устройства с поддержкой SIM-карт надлежащего качества: смартфоны и планшеты. Если обнаружится брак, его устранят по гарантии.</p>`
      : `<p>Да, в течение 10 календарных дней, если товар не был в употреблении и сохранены упаковка, пломбы и ярлыки. Деньги вернут на ту же карту, с которой платили.</p>`],
  ];
  if (p.colors.some((_, ci) => p.configs.some((_, ki) => p.cell(ci, ki)?.avail === 2)))
    items.push(["Как работает предзаказ?", `<p>Цена предзаказа ознакомительная и может измениться к моменту поставки в Узбекистан. Срок поставки зависит от склада — его назовёт менеджер при оформлении.</p>`]);
  return items;
}

function related(p) {
  const same = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id);
  const extra = { iphone: ["airpods-pro-3", "apple-watch-s12"], mac: ["ipad-air-13-m4", "airpods-max-2"], ipad: ["macbook-air-13-m5", "airpods-5"], watch: ["iphone-17", "airpods-pro-3"], airpods: ["iphone-air", "apple-watch-s12"], home: ["airpods-5", "ipad-mini-a20-pro"] }[p.cat];
  return [...same, ...extra.map(byId)].slice(0, 6);
}

export function render(route) {
  const p = resolve(route);
  if (!p) return `<section class="wrap notfound"><h1 class="h1">Такого товара нет</h1><p class="lead">Возможно, ссылка устарела. Посмотрите весь каталог — там 25 устройств.</p><a class="btn btn--blue" href="${href("/catalog")}">Открыть каталог</a></section>`;
  const { ci, ki } = store.selection(p.id), cat = CATEGORIES.find((c) => c.key === p.cat);
  const photos = p.colors[ci].photos(p.configs[ki].key), first = heroPhoto(p, ci, p.configs[ki].key);
  const order = [first, ...photos.filter((x) => x !== first)];
  const guide = p.configs.length > 1 && GUIDES[p.cat];
  const accs = p.acc.map((a) => [a, ...ACCESSORIES[a]]);
  const show = order.find((x) => photoBg(x)) || order[1];

  return `
  <div class="wrap" data-pp="${p.id}">
    <nav class="crumbs" aria-label="Навигация">
      <a class="back" href="${href(`/catalog/${p.cat}`)}" data-back>${icon.back}<span>Назад</span></a>
      <a href="${href("/catalog")}">Каталог</a><span aria-hidden="true">/</span>
      <a href="${href(`/catalog/${p.cat}`)}">${esc(cat.name)}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${esc(p.title)}</span>
    </nav>

    <div class="pp">
      <section class="gal" aria-label="Фото ${esc(p.title)}">
        <div class="gal__main stage" data-main tabindex="0" aria-label="Фото 1 из ${order.length}. Нажмите, чтобы увеличить">
          <div class="stage__img" data-box>${photo(first, { alt: `${p.title}, ${p.colors[ci].name}`, sizes: "(max-width: 960px) 92vw, 640px", eager: true, media: p.id })}</div>
          ${order.length > 1 ? `<button class="gal__nav gal__nav--prev" type="button" data-prev aria-label="Предыдущее фото">${icon.back}</button>
          <button class="gal__nav gal__nav--next" type="button" data-next aria-label="Следующее фото">${icon.next}</button>
          <span class="gal__count" data-count>1 / ${order.length}</span>` : ""}
        </div>
        ${order.length > 1 ? `<div class="gal__thumbs" data-thumbs></div>` : ""}
      </section>

      <div class="buy" data-buy>
        <div><div class="badges" data-badges></div><h1 class="buy__title">${esc(p.title)}</h1><p class="buy__line">${esc(p.line)}</p></div>
        <div class="buy__price" aria-live="polite"><p class="price" data-price></p><p class="buy__mo" data-mo></p><p data-avail></p></div>
        <fieldset class="grp"><legend>Цвет — <span data-cname>${esc(p.colors[ci].name)}</span></legend><div data-sw>${swatchesHTML(p, ci, { lg: true })}</div></fieldset>
        ${p.configs.length > 1 ? `<fieldset class="grp"><legend>${CFG_LABEL[p.cat] || "Вариант"}</legend><div data-cfg>${optsHTML("cfg", cfgItems(p, ci), String(ki))}</div></fieldset>` : ""}
        <fieldset class="grp"><legend>Оплата</legend>${optsHTML("pay", [
          { value: "now", label: "Сразу", small: "Картой, Payme или Click" },
          { value: "split", label: "Рассрочка 24 мес.", small: "Alif Nasiya, <span data-split></span>" },
        ], "now")}</fieldset>
        <fieldset class="grp"><legend>Получение</legend>${optsHTML("ship", [
          { value: "city", label: "Доставка по Ташкенту", small: "Яндекс Доставка, 1–2 часа с момента заказа" },
          { value: "pickup", label: "Самовывоз — Tashkent City Mall", small: "ул. Батыра Закирова, 7, ежедневно 10:00–23:00" },
          { value: "region", label: "По Узбекистану", small: "Курьер Fargo, 1–3 дня, 70 000 сум" },
        ], "city", true)}</fieldset>
        <div class="buy__cta" data-cta><button class="btn btn--blue btn--wide btn--lg" type="button" data-add></button><p class="buy__note" data-note></p></div>
        <ul class="assure">
          <li>${icon.shield}<span><b>Гарантия до 12 месяцев</b>Сервисный центр iSupport, оригинальные запчасти</span></li>
          <li>${icon.gift}<span data-bonus></span></li>
          ${p.cat === "iphone" ? `<li>${icon.id}<span><b>Регистрация в UZIMEI</b>Телефон сразу работает с узбекскими SIM-картами</span></li>` : `<li>${icon.apple}<span><b>Официальный реселлер Apple</b>Только оригинальная техника для Узбекистана</span></li>`}
        </ul>
      </div>
    </div>

    <section class="sec" aria-labelledby="f-t"><div class="sec__head"><h2 class="h2" id="f-t">Почему ${esc(p.title)}</h2></div>
      <div class="feats">${p.features.map(([k, t, d]) => `<article class="feat"><p class="feat__k">${esc(k)}</p><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join("")}</div>
    </section>

    ${show ? `<figure class="showcase ${photoBg(show) ? "" : "showcase--cut"}" style="--sbg:${photoBg(show) || "#fff"}" data-reveal>${photo(show, { alt: `${p.title} — фото производителя`, sizes: "(max-width: 1240px) 100vw, 1100px" })}</figure>` : ""}

    ${guide ? `<section class="sec" aria-labelledby="g-t"><div class="sec__head"><h2 class="h2" id="g-t">${esc(guide.title)}</h2></div>
      <ul class="guide">${guide.items.map(([k, t, d], i) => {
        const target = guideTarget(p, k, i, guide.items.length);
        return `<li><b>${esc(k)}</b><strong>${esc(t)}</strong><p>${esc(d)}</p>${target != null ? `<button class="btn btn--ghost" type="button" data-pick="${target}">Выбрать ${esc(p.configs[target].label)}</button>` : ""}</li>`;
      }).join("")}</ul></section>` : ""}

    ${accs.length ? `<section class="sec" aria-labelledby="a-t"><div class="sec__head"><h2 class="h2" id="a-t">Идеально дополнят</h2><p class="muted">Добавляются в корзину одним нажатием</p></div>
      <div class="accs">${accs.map(([id, name, price, old, pic]) => `<article class="acc"><img style="${fitStyle(pic)}" src="${img(pic, 480)}" srcset="${img(pic, 480)} 1x, ${img(pic, 960)} 2x" alt="" loading="lazy" width="480" height="480">
        <p>${esc(name)}</p><div class="acc__f"><p class="price"><b>${sum(price)}</b>${old ? `<s>${sum(old)}</s>` : ""}</p>
        <button class="btn btn--ghost" type="button" data-acc="${id}" aria-label="Добавить в корзину: ${esc(name)}">${icon.plus}<span>В корзину</span></button></div></article>`).join("")}</div></section>` : ""}

    ${p.specs.length ? `<section class="sec" aria-labelledby="s-t"><div class="sec__head"><h2 class="h2" id="s-t">Характеристики</h2><p class="muted">По данным ispace.uz</p></div>
      <dl class="specs">${p.specs.map(([n, v]) => `<div><dt>${esc(n)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>` : ""}

    <section class="sec" aria-labelledby="q-t"><div class="sec__head"><h2 class="h2" id="q-t">Частые вопросы</h2></div>
      <div class="faq">${faqItems(p).map(([q, a], i) => `<details ${i === 0 ? "open" : ""}><summary>${esc(q)}${icon.plus}</summary><div class="faq__a">${a}</div></details>`).join("")}</div></section>

    <section class="sec" aria-labelledby="r-t"><div class="sec__head"><h2 class="h2" id="r-t">С этим смотрят</h2></div>
      <div class="rail">${related(p).map((x) => cardHTML(x)).join("")}</div></section>

  <div class="bar" data-bar aria-hidden="true"><div class="wrap bar__in">
    <img data-bar-img src="${img(first, 160)}" alt="" width="48" height="48">
    <div class="bar__t"><b>${esc(p.title)}</b><span data-bar-sub></span></div>
    <div class="bar__p"><b data-bar-price></b><span data-bar-mo></span></div>
    <button class="btn btn--blue" type="button" data-add tabindex="-1">В корзину</button>
  </div></div>
  </div>`;
}

/** Какая конфигурация соответствует пункту гида (по порядку, крайние — к краям списка). */
function guideTarget(p, k, i, n) {
  const exact = p.configs.findIndex((c) => k.startsWith(c.label) || c.label.startsWith(k.split("–")[0]));
  if (exact >= 0) return exact;
  if (i === n - 1) return p.configs.length - 1;
  return Math.min(i, p.configs.length - 1);
}

export function mount(view) {
  const root = $("[data-pp]", view);
  if (!root) return;
  const p = byId(root.dataset.pp);
  let { ci, ki } = store.selection(p.id), pay = "now", ship = "city", gi = 0;

  const gal = $("[data-main]", root), box = $("[data-box]", root), thumbs = $("[data-thumbs]", root);
  const list = () => { const ph = p.colors[ci].photos(p.configs[ki].key), f = heroPhoto(p, ci, p.configs[ki].key); return [f, ...ph.filter((x) => x !== f)]; };

  const showPhoto = (i) => {
    const L = list(); gi = (i + L.length) % L.length;
    const short = L[gi], bg = photoBg(short);
    gal.style.setProperty("--gbg", bg || "#fff");
    gal.style.setProperty("--shadow", bg ? 0 : 1);
    gal.classList.toggle("is-photo", !!bg);
    gal.classList.remove("is-zoom");
    swapPhoto(box, short, `${p.title}, ${p.colors[ci].name}, фото ${gi + 1}`);
    gal.setAttribute("aria-label", `Фото ${gi + 1} из ${L.length}. Нажмите, чтобы увеличить`);
    const c = $("[data-count]", root); if (c) c.textContent = `${gi + 1} / ${L.length}`;
    $$("button", thumbs || document.createElement("i")).forEach((b, k) => b.setAttribute("aria-current", k === gi));
  };
  const drawThumbs = () => {
    if (!thumbs) return;
    thumbs.innerHTML = list().map((s, k) => { const bg = photoBg(s); return `<button type="button" aria-label="Фото ${k + 1}" aria-current="${k === gi}" style="--tb:${bg || "#fff"}" ${bg ? "data-photo" : ""}><img style="${fitStyle(s)}" src="${img(s, 240)}" alt="" loading="lazy" width="120" height="120"></button>`; }).join("");
  };
  drawThumbs();

  const paint = ({ photos = true } = {}) => {
    const c = p.colors[ci], cell = p.cell(ci, ki);
    const price = cell?.price ?? fromPrice(p), avail = cell ? cell.avail : 0;
    $("[data-cname]", root).textContent = c.name;
    $("[data-badges]", root).innerHTML = badgesHTML(p, cell);
    const priceEl = $("[data-price]", root), mo = $("[data-mo]", root);
    if (pay === "split") {
      priceEl.innerHTML = `<b data-n></b><span class="muted" style="font-size:.6em">/мес × 24</span>`;
      countTo($("[data-n]", priceEl), monthly24(price), (v) => sum(v));
      mo.innerHTML = `Цена при оплате сразу — <b>${sum(price)}</b>. Платёж рассчитан как на ispace.uz; итоговые условия назовёт банк-партнёр${price > ALIF_LIMIT ? ". Сумма выше лимита Alif 33 млн сум — менеджер предложит первоначальный взнос или другой вариант" : ""}.`;
    } else {
      priceEl.innerHTML = `<b data-n></b>${cell?.old ? `<s>${sum(cell.old)}</s>` : ""}`;
      countTo($("[data-n]", priceEl), price);
      mo.innerHTML = `или <b>${sum(monthly24(price))}/мес</b> в рассрочку на 24 месяца`;
    }
    const [aText, aCls] = AVAIL[avail];
    $("[data-avail]", root).innerHTML = `<span class="avail ${aCls}">${aText}${avail === 1 && ship === "city" ? " — привезём за 1–2 часа" : avail === 1 && ship === "pickup" ? " — заберите сегодня" : ""}</span>`;
    $("[data-split]", root).textContent = `${sum(monthly24(price))}/мес`;
    // кнопки
    for (const b of $$("[data-add]", root)) {
      b.disabled = !avail;
      b.classList.remove("is-done");
      if (b.closest("[data-cta]")) b.innerHTML = avail === 2 ? `${icon.bag}<span>Оформить предзаказ</span>` : avail ? `${icon.bag}<span>Добавить в корзину</span>` : "<span>Нет в наличии</span>";
    }
    const okHere = p.configs.map((x, k) => (p.cell(ci, k)?.avail ? x.label : null)).filter(Boolean);
    const okColors = p.colors.filter((_, i) => p.cell(i, ki)?.avail).map((x) => x.name);
    $("[data-note]", root).textContent = avail
      ? (avail === 2 ? "Цена предзаказа ознакомительная и может измениться к поставке." : pay === "split" ? "Одобрение рассрочки — онлайн, после оформления." : "")
      : okHere.length ? `В цвете ${c.name} есть: ${okHere.join(", ")}.` : okColors.length ? `${p.configs.length > 1 ? `С вариантом ${p.configs[ki].label} в наличии` : "В наличии"}: ${okColors.join(", ")}.` : "Сейчас нет в наличии — уточните поставку у консультанта.";
    // бонусы
    const rate = BONUS_RATE[p.cat];
    $("[data-bonus]", root).innerHTML = pay === "split"
      ? `<b>Бонусы iSpace</b>При покупке в рассрочку бонусы не начисляются`
      : rate ? `<b>+${num(Math.round(price * rate))} бонусов</b>${String(rate * 100).replace(".", ",")}% вернётся на карту лояльности, 1 бонус = 1 сум` : `<b>Бонусы iSpace</b>От 0,5% до 2% от покупки на карту лояльности`;
    // свотчи и конфигурации
    for (const b of $$("[data-sw] .sw__b", root)) {
      const i = Number(b.dataset.ci), on = i === ci, off = !p.cell(i, ki)?.avail;
      b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1;
      b.toggleAttribute("data-off", off); b.setAttribute("aria-label", `${p.colors[i].name}${off ? ", нет в наличии" : ""}`);
    }
    const cfg = $("[data-cfg]", root);
    if (cfg) cfgItems(p, ci).forEach((o, k) => {
      const lab = cfg.querySelectorAll(".opt")[k], sp = lab.querySelector("span");
      lab.classList.toggle("opt--off", o.off);
      lab.querySelector("input").checked = k === ki;
      sp.querySelector("small").textContent = o.small;
      let em = sp.querySelector("em");
      if (o.tag) { if (!em) { em = document.createElement("em"); sp.appendChild(em); } em.textContent = o.tag; em.className = o.tagCls; } else em?.remove();
    });
    // липкая панель
    $("[data-bar-sub]", root).textContent = [c.name, p.configs.length > 1 ? p.configs[ki].label : null].filter(Boolean).join(", ");
    $("[data-bar-price]", root).textContent = sum(price);
    $("[data-bar-mo]", root).textContent = `или ${sum(monthly24(price))}/мес`;
    const bi = $("[data-bar-img]", root), hp = heroPhoto(p, ci, p.configs[ki].key);
    bi.src = img(hp, 160); bi.setAttribute("style", fitStyle(hp));
    if (photos) { drawThumbs(); showPhoto(0); }
  };
  paint({ photos: false });

  const commit = () => { store.select(p.id, { ci, ki }); patchQuery({ c: p.colors[ci].key, m: p.configs.length > 1 ? p.configs[ki].key : null }); };

  root.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-sw] .sw__b");
    if (sw) { const i = Number(sw.dataset.ci); if (i !== ci) { ci = i; commit(); paint(); } return; }
    if (e.target.closest("[data-prev]")) return showPhoto(gi - 1);
    if (e.target.closest("[data-next]")) return showPhoto(gi + 1);
    const th = e.target.closest("[data-thumbs] button");
    if (th) return showPhoto([...thumbs.children].indexOf(th));
    if (e.target.closest("[data-main]") && env.finePointer && !photoBg(list()[gi])) { gal.classList.toggle("is-zoom"); return; }
    const pick = e.target.closest("[data-pick]");
    if (pick) { ki = Number(pick.dataset.pick); commit(); paint(); $("[data-cfg]", root)?.scrollIntoView({ behavior: env.reduced ? "auto" : "smooth", block: "center" }); return; }
    const add = e.target.closest("[data-add]");
    if (add) {
      if (addProduct(p.id, ci, ki, $("img[data-media]", box) || $("img", box))) {
        const main = $("[data-cta] [data-add]", root);
        main.classList.add("is-done"); main.innerHTML = `${icon.check}<span>В корзине — оформить</span>`;
        main.onclick = () => { if (main.classList.contains("is-done")) { openCart(); } };
        setTimeout(() => { main.onclick = null; if (main.isConnected) paint({ photos: false }); }, 2600);
      }
      return;
    }
    const acc = e.target.closest("[data-acc]");
    if (acc) {
      const [name] = ACCESSORIES[acc.dataset.acc];
      addAccessory(acc.dataset.acc, name, acc.closest(".acc")?.querySelector("img"));
      acc.innerHTML = `${icon.check}<span>Добавлено</span>`;
      setTimeout(() => { if (acc.isConnected) acc.innerHTML = `${icon.plus}<span>В корзину</span>`; }, 2200);
    }
  });
  root.addEventListener("change", (e) => {
    if (e.target.name === "cfg") { ki = Number(e.target.value); commit(); paint(); }
    if (e.target.name === "pay") { pay = e.target.value; paint({ photos: false }); }
    if (e.target.name === "ship") { ship = e.target.value; paint({ photos: false }); }
  });
  // зум за курсором
  gal.addEventListener("pointermove", (e) => {
    if (!gal.classList.contains("is-zoom")) return;
    const r = gal.getBoundingClientRect(), im = $("img:last-of-type", box);
    im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  gal.addEventListener("pointerleave", () => gal.classList.remove("is-zoom"));
  gal.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") showPhoto(gi - 1); if (e.key === "ArrowRight") showPhoto(gi + 1); });
  // свайп на телефоне
  let sx = null;
  gal.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
  gal.addEventListener("pointerup", (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) showPhoto(gi + (dx < 0 ? 1 : -1)); });

  // липкая панель — когда основная кнопка ушла с экрана
  const bar = $("[data-bar]", root);
  const io = new IntersectionObserver(([en]) => {
    const on = !en.isIntersecting && en.boundingClientRect.top < innerHeight;
    bar.classList.toggle("is-on", on); bar.setAttribute("aria-hidden", !on); $("button", bar).tabIndex = on ? 0 : -1;
  });
  io.observe($("[data-cta]", root));
  return () => io.disconnect();
}

/** Цель перехода из каталога и исходник при возврате. */
export const sharedTarget = (view) => $("[data-main] img[data-media]", view);

/** После перехода — фото в полном разрешении (тот же кадр). */
export function upgrade(view) {
  const im = $("[data-main] img[data-media]", view);
  if (!im || im.srcset) return;
  const path = im.dataset.path, hi = new Image();
  hi.srcset = im.getAttribute("data-srcset") || ""; hi.src = img(path, 1280);
  hi.decode().then(() => { if (im.isConnected) im.src = img(path, 1280); }, () => {});
}
