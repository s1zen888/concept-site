/* ==================================================================
   Корзина и оформление.
   Шаг 1 — состав: количество, удаление, итог и платёж в рассрочку.
   Шаг 2 — оформление: получение, оплата, имя и телефон с проверкой.
   Шаг 3 — подтверждение. Это концепт: данные никуда не отправляются,
   о чём сказано прямо на экране.
   ================================================================== */
import { store } from "../core/store.js";
import { img, heroPhoto, byId, fitStyle } from "../data/catalog.js";
import { href } from "../core/router.js";
import { esc, sum, monthly24, plural, env, countTo, ALIF_LIMIT, $, $$ } from "../core/util.js";
import { icon } from "./icons.js";
import { toast } from "./toast.js";

let dlg, body, foot, title, step = "bag";

export function initCart() {
  dlg = document.createElement("dialog");
  dlg.className = "drawer";
  dlg.setAttribute("aria-labelledby", "bag-t");
  dlg.innerHTML = `<header class="drawer__head"><h2 id="bag-t">Корзина</h2>
      <button class="ibtn" type="button" data-close aria-label="Закрыть корзину">${icon.close}</button></header>
    <div class="drawer__body" data-body></div><footer class="drawer__foot" data-foot></footer>`;
  document.body.appendChild(dlg);
  body = $("[data-body]", dlg); foot = $("[data-foot]", dlg); title = $("#bag-t", dlg);

  dlg.addEventListener("click", (e) => {
    if (e.target === dlg || e.target.closest("[data-close]")) return closeCart();
    const line = e.target.closest("[data-line]"), key = line?.dataset.line;
    const q = key ? store.lines.find((l) => l.key === key)?.qty : 0;
    if (e.target.closest("[data-inc]")) store.setQty(key, q + 1);
    else if (e.target.closest("[data-dec]")) q <= 1 ? removeLine(line) : store.setQty(key, q - 1);
    else if (e.target.closest("[data-rm]")) removeLine(line);
    else if (e.target.closest("[data-checkout]")) { step = "form"; render(); $("input", body)?.focus(); }
    else if (e.target.closest("[data-step-back]")) { step = "bag"; render(); }
    else if (e.target.closest("a[href^='#/']")) closeCart();
  });
  dlg.addEventListener("submit", onSubmit);
  dlg.addEventListener("change", (e) => { if (e.target.name === "pay" || e.target.name === "ship") renderFoot(); });
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeCart(); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-open-bag]")) openCart(); });
  store.on("bag", () => { if (step !== "done") { if (!store.count) step = "bag"; render(); } badge(); });
  render(); badge();
}

function badge() {
  const n = store.count;
  for (const b of $$("[data-bag-n]")) { b.textContent = n; b.hidden = !n; }
  for (const b of $$("[data-open-bag]")) b.setAttribute("aria-label", n ? `Корзина: ${n} ${plural(n, "товар", "товара", "товаров")}` : "Корзина пуста");
}

function removeLine(line) {
  const key = line.dataset.line;
  if (env.reduced) return store.setQty(key, 0);
  line.classList.add("is-gone");
  setTimeout(() => store.setQty(key, 0), 320);
}

const lineHTML = (l) => {
  const isP = l.kind === "product";
  const pic = isP ? img(heroPhoto(l.p, l.ci, l.config.key), 320) : img(l.img, 320);
  const name = isP ? l.p.title : l.name;
  const meta = isP ? [l.color.name, l.p.configs.length > 1 ? l.config.label : null, l.avail === 2 ? "предзаказ" : null].filter(Boolean).join(", ") : "Аксессуар";
  const link = isP ? href(`/p/${l.p.id}`, { c: l.color.key, m: l.p.configs.length > 1 ? l.config.key : null }) : null;
  return `<div class="line" data-line="${esc(l.key)}"><div class="line__in">
    ${link ? `<a class="line__img" href="${link}" tabindex="-1" aria-hidden="true">` : `<span class="line__img">`}<img style="${isP ? fitStyle(heroPhoto(l.p, l.ci, l.config.key)) : fitStyle(l.img)}" src="${pic}" alt="" width="64" height="64" loading="lazy">${link ? "</a>" : "</span>"}
    <div><p class="line__t">${link ? `<a href="${link}">${esc(name)}</a>` : esc(name)}</p><p class="line__m">${esc(meta)}</p><p class="line__p">${sum(l.total)}</p></div>
    <div class="line__c"><div class="stepper" role="group" aria-label="Количество: ${esc(name)}">
      <button type="button" data-dec aria-label="Меньше">${icon.minus}</button><output aria-live="polite">${l.qty}</output>
      <button type="button" data-inc aria-label="Больше" ${l.qty >= 9 ? "disabled" : ""}>${icon.plus}</button></div>
      <button class="line__rm" type="button" data-rm>Удалить</button></div>
  </div></div>`;
};

function render() {
  const lines = store.lines, n = store.count;
  if (step === "done") return;
  title.textContent = step === "form" ? "Оформление" : "Корзина";
  if (!lines.length) {
    body.innerHTML = `<div class="drawer__empty"><p>В корзине пока пусто</p><p class="muted">Добавьте устройство — мы привезём его по Ташкенту за 1–2 часа.</p>
      <a class="btn btn--blue" href="${href("/catalog")}">Перейти в каталог</a></div>`;
    foot.innerHTML = ""; return;
  }
  if (step === "bag") {
    body.innerHTML = lines.map(lineHTML).join("");
  } else {
    const hasPre = lines.some((l) => l.avail === 2);
    body.innerHTML = `<form class="co" id="co" novalidate>
      <h3>Получение</h3>
      <div class="opts">
        <label class="opt"><input type="radio" name="ship" value="city" checked><span><b>Доставка по Ташкенту</b><small>Яндекс Доставка, 1–2 часа с момента оформления, в среднем 50–60 тыс. сум</small></span></label>
        <label class="opt"><input type="radio" name="ship" value="pickup"><span><b>Самовывоз</b><small>Tashkent City Mall, ул. Батыра Закирова, 7. Каждый день 10:00–23:00</small></span></label>
        <label class="opt"><input type="radio" name="ship" value="region"><span><b>По Узбекистану</b><small>Курьер Fargo, 1–3 дня, 70 000 сум</small></span></label>
      </div>
      <h3>Оплата</h3>
      <div class="opts">
        <label class="opt"><input type="radio" name="pay" value="now" checked><span><b>Сразу</b><small>Visa, Mastercard, Uzcard, Humo, Payme, Click</small></span></label>
        <label class="opt"><input type="radio" name="pay" value="split"><span><b>Рассрочка до 24 месяцев</b><small>Alif Nasiya — до 33 млн сум, Uzum Nasiya — до 25 млн сум. Нужны паспорт или ID-карта и банковская карта</small></span></label>
      </div>
      <h3>Контакты</h3>
      <label class="field"><span>Имя</span><input class="input" name="name" autocomplete="given-name" required aria-describedby="e-name"><small class="field__err" id="e-name"></small></label>
      <label class="field"><span>Телефон</span><input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 90 123-45-67" required aria-describedby="e-tel"><small class="field__err" id="e-tel"></small></label>
      ${hasPre ? `<p class="small muted">В заказе есть предзаказ: цена ознакомительная и может измениться к моменту поставки — так работают предзаказы в iSpace.</p>` : ""}
      <button class="btn btn--ghost" type="button" data-step-back>${icon.back} Вернуться к корзине</button>
    </form>`;
  }
  renderFoot();
}

function renderFoot() {
  const total = store.total, n = store.count;
  const pay = $("input[name=pay]:checked", dlg)?.value || "now";
  const overLimit = total > ALIF_LIMIT;
  foot.innerHTML = `<dl class="sumrow"><dt>Итого, ${n} ${plural(n, "товар", "товара", "товаров")}</dt><dd data-total></dd></dl>
    <p class="small muted">${pay === "split" || step === "bag" ? `В рассрочку на 24 мес. — ${sum(monthly24(total))} в месяц${overLimit ? ". Сумма выше лимита Alif 33 млн сум — менеджер предложит варианты" : ""}.` : "Бонусы iSpace начислятся после покупки — кроме покупок в рассрочку."}</p>
    ${step === "bag"
      ? `<button class="btn btn--blue btn--wide btn--lg" type="button" data-checkout>Оформить заказ</button>`
      : `<button class="btn btn--blue btn--wide btn--lg" type="submit" form="co">Подтвердить заказ</button>`}`;
  countTo($("[data-total]", foot), total);
}

function onSubmit(e) {
  e.preventDefault();
  const f = e.target, name = f.name.value.trim(), tel = f.tel.value.replace(/\D/g, "");
  const errs = { name: name.length < 2 ? "Укажите имя" : "", tel: /^(998)?\d{9}$/.test(tel) ? "" : "Нужен номер в формате +998 XX XXX-XX-XX" };
  for (const [k, msg] of Object.entries(errs)) { f[k].setAttribute("aria-invalid", !!msg); $(`#e-${k}`, f).textContent = msg; }
  const bad = Object.keys(errs).find((k) => errs[k]);
  if (bad) { f[bad].focus(); return; }
  const lines = store.lines, total = store.total, ship = f.ship.value, pay = f.pay.value;
  const no = `ISP-${String(Date.now()).slice(-6)}`;
  step = "done";
  title.textContent = "Заказ сформирован";
  body.innerHTML = `<div class="co__ok" role="status">${icon.done}
    <p class="h3">Спасибо, ${esc(name)}!</p>
    <p>Номер заказа <b>${no}</b>. ${lines.length} ${plural(lines.length, "позиция", "позиции", "позиций")} на ${sum(total)}.</p>
    <p class="muted">${ship === "pickup" ? "Самовывоз из Tashkent City Mall." : ship === "region" ? "Доставка Fargo, 1–3 дня." : "Доставка Яндекс Доставкой по Ташкенту, 1–2 часа."} ${pay === "split" ? "Оплата в рассрочку — менеджер поможет с одобрением." : "Оплата при оформлении."}</p>
    <p class="small muted">Это демонстрация концепта: заказ не отправлен в iSpace, звонка не будет.</p></div>`;
  foot.innerHTML = `<button class="btn btn--dark btn--wide" type="button" data-close>Продолжить покупки</button>`;
  store.clear();
  step = "done";
  dlg.addEventListener("close", () => { step = "bag"; render(); }, { once: true });
}

export function openCart() { if (!dlg.open) { if (step === "done") { step = "bag"; render(); } dlg.classList.remove("is-closing"); dlg.showModal(); } }
export function closeCart() {
  if (!dlg.open) return;
  if (env.reduced) return dlg.close();
  dlg.classList.add("is-closing");
  setTimeout(() => { dlg.close(); dlg.classList.remove("is-closing"); }, 280);
}

/** Фото «улетает» в корзину. */
function fly(fromImg) {
  const target = document.querySelector(".hdr [data-open-bag]");
  if (!fromImg || !target || env.reduced) return;
  const a = fromImg.getBoundingClientRect(), b = target.getBoundingClientRect();
  if (!a.width) return;
  const g = fromImg.cloneNode(); g.removeAttribute("data-media"); g.removeAttribute("class");
  Object.assign(g.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, objectFit: "contain", zIndex: 400, pointerEvents: "none", margin: 0, mixBlendMode: "multiply" });
  document.body.appendChild(g);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  g.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${dx * .5}px, ${dy * .5 - 80}px) scale(.42)`, opacity: .95, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.06)`, opacity: .3 },
  ], { duration: 760, easing: "cubic-bezier(.45,0,.2,1)" }).finished.then(() => {
    g.remove();
    target.querySelector("[data-bag-n]")?.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 380 });
  });
}

export function addProduct(id, ci, ki, fromImg) {
  const p = byId(id), cell = p.cell(ci, ki);
  if (!cell?.avail) return false;
  store.addProduct(id, ci, ki);
  fly(fromImg);
  toast(`${p.title}, ${p.colors[ci].name}${p.configs.length > 1 ? `, ${p.configs[ki].label}` : ""} — в корзине`, { action: "Открыть", onAction: openCart });
  return true;
}
export function addAccessory(acc, name, fromImg) {
  store.addAccessory(acc);
  fly(fromImg);
  toast(`${name} — в корзине`, { action: "Открыть", onAction: openCart });
}
