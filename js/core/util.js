/* Мелкие помощники: DOM, форматирование, окружение. */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Экранирование текста для шаблонов. Все данные идут через него. */
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

const nf = new Intl.NumberFormat("ru-RU");
export const sum = (n) => `${nf.format(n)} сум`;

/** Платёж в рассрочку на 24 мес. — та же формула, что на ispace.uz: цена × 1,75 / 24. */
export const monthly24 = (price) => Math.round((price * 1.75) / 24 / 1000) * 1000;

export const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

/* ---------- окружение: движение, тач, слабое железо ---------- */
const mq = (q) => matchMedia(q);
export const env = {
  get reduced() { return mq("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("lite"); },
  get finePointer() { return mq("(hover: hover) and (pointer: fine)").matches; },
};

/** Лёгкий режим: мало ядер/памяти, «экономия трафика» или ?lite=1 в адресе. */
export function detectLite() {
  const q = new URLSearchParams(location.search);
  if (q.has("lite")) return q.get("lite") !== "0";
  const n = navigator, cores = n.hardwareConcurrency || 8, mem = n.deviceMemory || 8;
  return Boolean(n.connection?.saveData) || cores <= 2 || mem <= 2;
}

/** Ждём следующий кадр — нужно, чтобы браузер применил стили перед анимацией. */
export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
