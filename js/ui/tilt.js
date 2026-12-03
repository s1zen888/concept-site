/* ==================================================================
   3D-наклон, параллакс и световой блик за курсором.
   Один делегированный обработчик на весь документ, поэтому работает
   и для карточек, которые появляются после фильтрации.

   [data-tilt]        — элемент наклоняется (по умолчанию до 7°)
   [data-tilt="12"]   — свой максимальный угол
   [data-glow]        — только блик, без наклона (шапка, панели)
   Внутри: CSS читает --rx, --ry (углы), --mx, --my (блик, %),
           --px, --py (от -0.5 до 0.5, для слоёв параллакса).

   На тач-экранах, при prefers-reduced-motion и в лёгком режиме
   наклон не включается — остаётся статичная стеклянная подложка.
   ================================================================== */
import { env } from "../core/util.js";

let active = null, rect = null, raf = 0, px = 0, py = 0;

function reset(el) {
  el.classList.remove("is-tilting");
  for (const k of ["--rx", "--ry", "--px", "--py"]) el.style.removeProperty(k);
}

function apply() {
  raf = 0;
  if (!active) return;
  const x = Math.min(Math.max((px - rect.left) / rect.width, 0), 1);
  const y = Math.min(Math.max((py - rect.top) / rect.height, 0), 1);
  const s = active.style;
  s.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
  s.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  if (active.hasAttribute("data-tilt")) {
    const max = Number(active.dataset.tilt) || 7;
    s.setProperty("--rx", `${((0.5 - y) * max).toFixed(2)}deg`);
    s.setProperty("--ry", `${((x - 0.5) * max).toFixed(2)}deg`);
    s.setProperty("--px", (x - 0.5).toFixed(3));
    s.setProperty("--py", (y - 0.5).toFixed(3));
  }
}

function onMove(e) {
  if (e.pointerType !== "mouse" || !env.finePointer) return;
  const el = env.reduced ? e.target.closest?.("[data-glow]") : e.target.closest?.("[data-tilt], [data-glow]");
  if (el !== active) {
    if (active) reset(active);
    active = el;
    if (!active) return;
    rect = active.getBoundingClientRect();
    active.classList.add("is-tilting");
  }
  px = e.clientX; py = e.clientY;
  if (!raf) raf = requestAnimationFrame(apply);
}

export function initTilt() {
  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", (e) => { if (!e.relatedTarget && active) { reset(active); active = null; } });
  addEventListener("scroll", () => { if (active) rect = active.getBoundingClientRect(); }, { passive: true });
}

/** Сбросить наклон (например, перед переходом на другую страницу). */
export function releaseTilt() { if (active) reset(active); active = null; }
