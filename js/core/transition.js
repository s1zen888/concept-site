/* ==================================================================
   Переход между страницами с общим элементом (фото товара).

   1. View Transitions API (Chrome/Edge 111+, Safari 18+):
      фото получает view-transition-name="shared" в старом и новом DOM,
      браузер сам анимирует его положение и размер; остальная страница
      уходит/приходит по CSS-анимациям из css/transitions.css.
   2. Запасной FLIP (Firefox до поддержки VT и старые браузеры):
      клон фото летит из старого прямоугольника в новый через transform.
   3. prefers-reduced-motion или лёгкий режим — мгновенная смена.

   Работает в обе стороны: при «назад» исходником служит фото на странице
   товара, целью — фото в карточке каталога (находим по data-media=id).
   ================================================================== */
import { env, nextFrame } from "./util.js";

const root = document.documentElement;
const EASE = "cubic-bezier(.2,.75,.15,1)";
let running = null;

/** Прямоугольник, который реально занимает картинка внутри object-fit: contain. */
function contentRect(img) {
  const r = img.getBoundingClientRect(), nw = img.naturalWidth, nh = img.naturalHeight;
  if (!nw || !nh) return r;
  const ar = nw / nh;
  let w = r.width, h = r.height;
  if (w / h > ar) w = h * ar; else h = w / ar;
  return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
}

/**
 * @param {object} o
 * @param {() => Promise<void>|void} o.update  рендер новой страницы (+ прокрутка)
 * @param {"forward"|"back"|"none"} o.direction
 * @param {Element|null} o.from    фото в старом DOM
 * @param {() => Element|null} o.to  поиск фото в новом DOM
 */
export async function transition({ update, direction = "forward", from = null, to = () => null }) {
  if (running) running.skipTransition?.();

  // Без анимации: первая загрузка, уменьшенное движение
  if (direction === "none" || env.reduced) { await update(); return; }

  if (document.startViewTransition) {
    root.dataset.vt = direction;
    if (from) from.style.viewTransitionName = "shared";
    let target = null;
    const vt = document.startViewTransition(async () => {
      if (from) from.style.viewTransitionName = "";
      await update();
      target = from ? to() : null;
      if (target) target.style.viewTransitionName = "shared";
    });
    running = vt;
    try { await vt.finished; } catch { /* пропущен новым переходом */ }
    if (target) target.style.viewTransitionName = "";
    if (running === vt) { running = null; delete root.dataset.vt; }
    return;
  }

  /* ---------- FLIP-запасной вариант ---------- */
  const first = from && from.isConnected ? contentRect(from) : null;
  const ghost = first ? from.cloneNode() : null;
  await update();
  const view = document.getElementById("view");
  view.animate(
    direction === "back"
      ? [{ opacity: 0, transform: "scale(.985)" }, { opacity: 1, transform: "none" }]
      : [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
    { duration: 420, easing: EASE },
  );
  const target = first ? to() : null;
  if (!first || !target) return;
  await nextFrame();
  const last = contentRect(target);
  Object.assign(ghost.style, {
    position: "fixed", left: `${first.left}px`, top: `${first.top}px`, width: `${first.width}px`, height: `${first.height}px`,
    margin: 0, zIndex: 80, pointerEvents: "none", transformOrigin: "0 0", objectFit: "contain", viewTransitionName: "none",
  });
  ghost.removeAttribute("data-media");
  document.body.appendChild(ghost);
  target.style.opacity = "0";
  const s = last.width / first.width;
  await ghost.animate(
    [{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${last.left - first.left}px, ${last.top - first.top}px) scale(${s})` }],
    { duration: 620, easing: EASE },
  ).finished.catch(() => {});
  target.style.opacity = "";
  ghost.remove();
}
