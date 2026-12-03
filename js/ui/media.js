/* ==================================================================
   Фото товара: плавная смена (crossfade), предзагрузка, запасной вид.
   Разметка: <div class="media" data-label="…"><img data-media="id" …></div>
   ================================================================== */
import { img } from "../data/products.js";
import { esc } from "../core/util.js";

/** srcset для двух плотностей экрана. */
export const srcset = (path, w) => `${img(path, w)} 1x, ${img(path, Math.min(w * 2, 1600))} 2x`;

export function mediaHTML({ id, path, alt, w = 520, eager = false, opaque = false, label = "" }) {
  return `<div class="media${opaque ? " media--opaque" : ""}" data-label="${esc(label)}" data-path="${esc(path)}" data-id="${esc(id)}">
    <img data-media="${esc(id)}" src="${img(path, w)}" srcset="${srcset(path, w)}" alt="${esc(alt)}"
      width="${w}" height="${w}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
}

/** Плавно заменить фото. Новый кадр появляется поверх, старый уходит после загрузки.
    Если за время загрузки выбрали другой цвет, устаревший кадр отбрасывается. */
export function swapImage(media, path, alt, w = 520) {
  const tpl = media.querySelector("img");
  if (!tpl || media.dataset.path === path) return;
  media.dataset.path = path;
  const fresh = tpl.cloneNode();
  fresh.src = img(path, w); fresh.srcset = srcset(path, w); fresh.alt = alt;
  fresh.removeAttribute("loading"); fresh.removeAttribute("style");
  fresh.className = "is-entering";
  fresh.dataset.media = media.dataset.id;
  const show = (ok) => {
    if (media.dataset.path !== path) return;
    const olds = [...media.querySelectorAll("img")];
    media.classList.toggle("is-broken", !ok);
    media.appendChild(fresh);
    requestAnimationFrame(() => requestAnimationFrame(() => fresh.classList.remove("is-entering")));
    for (const o of olds) { o.removeAttribute("data-media"); o.classList.add("is-leaving"); setTimeout(() => o.remove(), 400); }
  };
  fresh.decode().then(() => show(true), () => show(false));
}

const seen = new Set();
export function preload(paths, w = 520) {
  for (const p of paths) {
    const u = img(p, w);
    if (seen.has(u)) continue;
    seen.add(u); const i = new Image(); i.decoding = "async"; i.src = u;
  }
}

/* Если CDN недоступен — показываем аккуратную заглушку с названием товара */
document.addEventListener("error", (e) => {
  const t = e.target;
  if (t instanceof HTMLImageElement && t.dataset.media !== undefined) t.closest(".media")?.classList.add("is-broken");
}, true);
document.addEventListener("load", (e) => {
  const t = e.target;
  if (t instanceof HTMLImageElement && t.dataset.media !== undefined) t.closest(".media")?.classList.remove("is-broken");
}, true);
