/* Мелкие помощники: DOM, форматирование, деньги, окружение. */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Экранирование текста для шаблонов. Любые данные идут в HTML только через него. */
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

const nf = new Intl.NumberFormat("ru-RU");
export const num = (n) => nf.format(n);
export const sum = (n) => `${nf.format(n)} сум`;

/** Платёж в рассрочку на 24 мес. — так его считает ispace.uz: цена × 1,75 / 24 (округляем до тысячи). */
export const monthly24 = (price) => Math.round((price * 1.75) / 24 / 1000) * 1000;
export const ALIF_LIMIT = 33_000_000;

/** Бонусы iSpace: 0,5% за iPhone, Mac, iPad; 0,6% за Apple Watch и AirPods; 1,5% за аксессуары. */
export const BONUS_RATE = { iphone: 0.005, mac: 0.005, ipad: 0.005, watch: 0.006, airpods: 0.006, acc: 0.015 };

export const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

export const env = {
  get reduced() { return matchMedia("(prefers-reduced-motion: reduce)").matches; },
  get finePointer() { return matchMedia("(hover: hover) and (pointer: fine)").matches; },
};

export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/** Плавно «докрутить» число (цены, итог корзины). */
const tweens = new WeakMap();
export function countTo(el, to, fmt = sum, ms = 420) {
  const from = Number(el.dataset.value ?? to);
  el.dataset.value = to;
  cancelAnimationFrame(tweens.get(el));
  if (env.reduced || from === to || !el.isConnected) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(from + (to - from) * e));
    if (k < 1) tweens.set(el, requestAnimationFrame(step)); else el.textContent = fmt(to);
  };
  tweens.set(el, requestAnimationFrame(step));
}
