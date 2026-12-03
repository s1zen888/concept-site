/* ==================================================================
   Фото: srcset до 1600 px (CDN iSpace отдаёт исходники 1600×1600),
   плавная смена кадра без «мигания», предзагрузка.
   ================================================================== */
import { img, fitStyle } from "../data/catalog.js";
import { esc } from "../core/util.js";

const WIDTHS = [320, 480, 640, 960, 1280, 1600];
export const srcset = (short) => WIDTHS.map((w) => `${img(short, w)} ${w}w`).join(", ");

/** <img> с адаптивной шириной. sizes — сколько места занимает фото на экране. */
export function photo(short, { alt = "", sizes = "50vw", eager = false, media = "", cls = "", fit = true } = {}) {
  const st = fit ? fitStyle(short) : "";
  return `<img ${st ? `style="${st}"` : ""} ${media ? `data-media="${esc(media)}"` : ""} ${cls ? `class="${cls}"` : ""} src="${img(short, 640)}" srcset="${srcset(short)}" sizes="${sizes}"
    alt="${esc(alt)}" width="1600" height="1600" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" data-path="${esc(short)}">`;
}

/**
 * Плавно сменить кадр внутри контейнера. Новый кадр грузится заранее,
 * появляется поверх старого; устаревший запрос отбрасывается.
 */
export function swapPhoto(box, short, alt) {
  const cur = box.querySelector("img:last-of-type");
  if (!cur || box.dataset.path === short) return;
  box.dataset.path = short;
  const next = cur.cloneNode();
  next.src = img(short, 640); next.srcset = srcset(short); next.alt = alt; next.dataset.path = short;
  next.removeAttribute("loading"); next.className = "is-in";
  next.setAttribute("style", box.dataset.nofit ? "" : fitStyle(short));
  const media = cur.getAttribute("data-media");
  const show = () => {
    if (box.dataset.path !== short) return;
    const old = [...box.querySelectorAll("img")];
    box.appendChild(next);
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove("is-in")));
    old.forEach((o) => { o.removeAttribute("data-media"); o.classList.add("is-out"); setTimeout(() => o.remove(), 500); });
    if (media) next.setAttribute("data-media", media);
  };
  next.decode().then(show, show);
}

const seen = new Set();
export function preload(shorts, w = 640) {
  for (const s of shorts) { const u = img(s, w); if (seen.has(u)) continue; seen.add(u); const i = new Image(); i.decoding = "async"; i.src = u; }
}
