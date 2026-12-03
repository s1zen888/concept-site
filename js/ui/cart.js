/* ==================================================================
   Корзина: стеклянная панель справа (на телефоне — снизу).
   <dialog> даёт фокус-ловушку и Esc «из коробки».
   Количество, удаление, пересчёт суммы и платежа в рассрочку.
   ================================================================== */
import { store } from "../core/store.js";
import { img } from "../data/products.js";
import { photoPath } from "../data/products.js";
import { esc, sum, monthly24, plural, env, $ } from "../core/util.js";
import { icon } from "./icons.js";
import { toast } from "./toast.js";
import { href } from "../core/router.js";

let dlg, list, foot, countEl;

export function initCart() {
  dlg = document.createElement("dialog");
  dlg.className = "drawer glass";
  dlg.setAttribute("aria-labelledby", "bag-title");
  dlg.innerHTML = `
    <header class="drawer__head">
      <h2 id="bag-title">Корзина <span class="drawer__count" data-bag-count></span></h2>
      <button class="icon-btn" type="button" data-bag-close aria-label="Закрыть корзину">${icon.close}</button>
    </header>
    <div class="drawer__list" data-bag-list></div>
    <footer class="drawer__foot" data-bag-foot></footer>`;
  document.body.appendChild(dlg);
  list = $("[data-bag-list]", dlg); foot = $("[data-bag-foot]", dlg); countEl = $("[data-bag-count]", dlg);

  dlg.addEventListener("click", (e) => {
    if (e.target === dlg || e.target.closest("[data-bag-close]")) return closeCart();
    const line = e.target.closest("[data-line]");
    const key = line?.dataset.line;
    if (e.target.closest("[data-inc]")) store.setQty(key, store.lines.find((l) => l.key === key).qty + 1);
    else if (e.target.closest("[data-dec]")) {
      const q = store.lines.find((l) => l.key === key).qty;
      q <= 1 ? removeLine(line) : store.setQty(key, q - 1);
    } else if (e.target.closest("[data-remove]")) removeLine(line);
    else if (e.target.closest("[data-checkout]")) {
      toast("Это концепт: оформление заказа пока не подключено.");
    } else if (e.target.closest("a[href^='#/']")) closeCart();
  });
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeCart(); });

  document.addEventListener("click", (e) => { if (e.target.closest("[data-open-bag]")) openCart(); });
  store.on("bag", render);
  render();
}

function removeLine(line) {
  const key = line.dataset.line;
  if (env.reduced) return store.remove(key);
  line.classList.add("is-removing");
  line.addEventListener("transitionend", () => store.remove(key), { once: true });
  setTimeout(() => store.remove(key), 450); // если transitionend не придёт
}

let shownTotal = 0;
function animateTotal(el, to) {
  const from = shownTotal; shownTotal = to;
  if (env.reduced || from === to) { el.textContent = sum(to); return; }
  const t0 = performance.now(), d = 420;
  const step = (t) => {
    const k = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - k, 3);
    el.textContent = sum(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function render() {
  const lines = store.lines, n = store.count;
  for (const b of document.querySelectorAll("[data-bag-badge]")) {
    b.textContent = n || ""; b.hidden = !n;
  }
  countEl.textContent = n ? `· ${n} ${plural(n, "товар", "товара", "товаров")}` : "";
  if (!lines.length) {
    list.innerHTML = `<div class="drawer__empty">
      <p class="drawer__empty-title">В корзине пока пусто</p>
      <p>Выберите товар в каталоге — он появится здесь.</p>
      <a class="btn btn--ink" href="${href("/catalog")}">Открыть каталог</a></div>`;
    foot.innerHTML = ""; shownTotal = 0;
    return;
  }
  list.innerHTML = lines.map((l) => `
    <div class="line" data-line="${esc(l.key)}" style="--accent:${l.color.hex}">
      <div class="line__inner">
        <a class="line__thumb${l.p.opaque ? " media--opaque" : ""}" href="${href(`/p/${l.id}`, { c: l.color.key })}">
          <img src="${img(photoPath(l.p, l.color, l.config), 160)}" alt="" width="64" height="64" loading="lazy"></a>
        <div class="line__info">
          <p class="line__title">${esc(l.p.title)}</p>
          <p class="line__meta">${esc(l.color.name)}${l.p.configs.length > 1 ? ` · ${esc(l.config.label)}` : ""}</p>
          <p class="line__price">${sum(l.total)}</p>
        </div>
        <div class="line__ctrl">
          <div class="stepper" role="group" aria-label="Количество: ${esc(l.p.title)}">
            <button type="button" data-dec aria-label="Уменьшить">${icon.minus}</button>
            <output aria-live="polite">${l.qty}</output>
            <button type="button" data-inc aria-label="Увеличить" ${l.qty >= 9 ? "disabled" : ""}>${icon.plus}</button>
          </div>
          <button class="line__remove" type="button" data-remove aria-label="Удалить ${esc(l.p.title)}">${icon.trash}</button>
        </div>
      </div>
    </div>`).join("");
  const total = store.total;
  foot.innerHTML = `
    <dl class="sumrow"><dt>Итого</dt><dd data-total></dd></dl>
    <p class="drawer__mo">или ${sum(monthly24(total))}/мес на 24 мес. через Alif (до 33 млн сум)</p>
    <p class="drawer__note">${icon.truck} По Ташкенту — в среднем за 2 часа, самовывоз через 30 минут.</p>
    <button class="btn btn--ink btn--wide" type="button" data-checkout>Оформить заказ</button>`;
  animateTotal($("[data-total]", foot), total);
}

export function openCart() {
  if (dlg.open) return;
  dlg.classList.remove("is-closing");
  dlg.showModal();
}
export function closeCart() {
  if (!dlg.open) return;
  if (env.reduced) return dlg.close();
  dlg.classList.add("is-closing");
  setTimeout(() => { dlg.close(); dlg.classList.remove("is-closing"); }, 260);
}

/** Добавить товар: фото «улетает» в иконку корзины, бейдж подпрыгивает. */
export function addToBag(id, color, config, fromImg) {
  store.add(id, color, config);
  const target = document.querySelector(".hdr [data-open-bag]");
  const badge = target?.querySelector("[data-bag-badge]");
  if (fromImg && target && !env.reduced) {
    const a = fromImg.getBoundingClientRect(), b = target.getBoundingClientRect();
    const ghost = fromImg.cloneNode();
    ghost.removeAttribute("data-media");
    Object.assign(ghost.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
      objectFit: "contain", zIndex: 90, pointerEvents: "none", margin: 0 });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    ghost.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 60}px) scale(.45)`, opacity: 0.9, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0.2 },
    ], { duration: 720, easing: "cubic-bezier(.45,0,.2,1)" }).finished.then(() => {
      ghost.remove();
      badge?.animate([{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
    });
  }
  const l = store.lines.find((x) => x.key === `${id}|${color}|${config}`);
  toast(`Добавлено: ${l.p.title}, ${l.color.name}`, { action: "Открыть корзину", onAction: openCart });
}
