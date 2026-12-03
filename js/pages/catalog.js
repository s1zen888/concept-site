/* Каталог: та же витрина, что на главной, но фильтры живут в адресе:
   #/catalog/iphone?for=creative&q=pro&sort=asc — ссылкой можно поделиться. */
import { CATEGORIES } from "../data/catalog.js";
import { $ } from "../core/util.js";
import { shopHTML, shopState, mountShop, reveal } from "../ui/shop.js";

export const dark = () => false;
export const title = (route) => {
  const c = CATEGORIES.find((x) => x.key === route.parts[1]);
  return `${c ? `${c.name} — купить в Ташкенте` : "Каталог техники Apple"} — iSpace`;
};

export function render(route) {
  const s = shopState(route);
  return `<div class="wrap" style="padding-top:clamp(28px,4vw,48px)">${shopHTML(s, { title: "Каталог", h: "h1", id: "shop" })}</div>`;
}

export function mount(view, route) {
  const root = $("#shop", view);
  root.style.marginTop = "0";
  const off = mountShop(root, shopState(route), {
    onChange: (s) => {
      // категория — часть пути, остальное — параметры; без новой записи в истории
      const q = new URLSearchParams(Object.entries({ for: s.tag, q: s.q, sort: s.sort === "pop" ? "" : s.sort }).filter(([, v]) => v));
      history.replaceState(history.state, "", `#/catalog${s.cat ? `/${s.cat}` : ""}${q.toString() ? `?${q}` : ""}`);
      document.title = title({ parts: ["catalog", s.cat] });
    },
  });
  if (route.query.focus === "search") requestAnimationFrame(() => $("[data-q]", root).focus());
  reveal(view);
  return off;
}

export const sharedTarget = null;
