/* ==================================================================
   Поиск по каталогу: окно поверх страницы (Ctrl+K, «/» или иконка).
   Понимает русские слова: «айфон», «макбук», «наушники», «колонка».
   Стрелки — выбор, Enter — открыть товар.
   ================================================================== */
import { PRODUCTS, heroPhoto, fromPrice, img, fitStyle, CATEGORIES } from "../data/catalog.js";
import { navigate, href } from "../core/router.js";
import { esc, sum, $, $$ } from "../core/util.js";
import { icon } from "./icons.js";

const KW = {
  iphone: "айфон iphone телефон смартфон", mac: "мак макбук macbook ноутбук", ipad: "айпад ipad планшет",
  watch: "часы вотч watch смарт-часы", airpods: "эйрподс аирподс airpods наушники", home: "колонка станция алиса яндекс klipsch звук умный дом",
};
const hay = (p) => `${p.title} ${p.line} ${KW[p.cat]} ${p.colors.map((c) => c.name).join(" ")} ${p.configs.map((c) => c.label).join(" ")}`.toLowerCase();

export function find(q) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return PRODUCTS.filter((p) => words.every((w) => hay(p).includes(w)));
}

let dlg, input, list, active = -1, results = [];

export function initSearch() {
  dlg = document.createElement("dialog");
  dlg.className = "search";
  dlg.setAttribute("aria-label", "Поиск по каталогу");
  dlg.innerHTML = `<div class="search__bar">${icon.search}
      <input type="search" placeholder="Поиск: «айфон», «макбук», «наушники»" aria-label="Что ищем?" role="combobox" aria-expanded="true" aria-controls="sres" aria-autocomplete="list" autocomplete="off" enterkeyhint="go">
      <button class="ibtn" type="button" data-close aria-label="Закрыть поиск">${icon.close}</button></div>
    <div class="search__list" id="sres" role="listbox" aria-label="Результаты"></div>`;
  document.body.appendChild(dlg);
  input = $("input", dlg); list = $("#sres", dlg);
  input.addEventListener("input", draw);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1); }
    if (e.key === "Enter") { const a = $$(".sres", list)[Math.max(active, 0)]; if (a) { e.preventDefault(); go(a.getAttribute("href")); } }
  });
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg || e.target.closest("[data-close]")) return dlg.close();
    const a = e.target.closest("a[href^='#/']"); if (a) { e.preventDefault(); go(a.getAttribute("href")); }
  });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-open-search]")) open(); });
  addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement?.tagName || "");
    if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); open(); }
  });
}

function open() { if (dlg.open) return; dlg.showModal(); input.value = ""; draw(); input.focus(); }
function go(to) { dlg.close(); navigate(to); }
function move(d) {
  const items = $$(".sres", list); if (!items.length) return;
  active = (active + d + items.length) % items.length;
  items.forEach((x, i) => x.setAttribute("aria-selected", i === active));
  input.setAttribute("aria-activedescendant", items[active].id); items[active].scrollIntoView({ block: "nearest" });
}
function draw() {
  const q = input.value; active = -1; input.removeAttribute("aria-activedescendant");
  if (!q.trim()) {
    list.innerHTML = `<p class="search__hint">Разделы</p>${CATEGORIES.map((c) => `<a class="sres" role="option" id="s-${c.key}" href="${href(`/catalog/${c.key}`)}"><span></span><span><b>${esc(c.name)}</b></span><span>${PRODUCTS.filter((p) => p.cat === c.key).length}</span></a>`).join("")}`;
    return;
  }
  results = find(q);
  list.innerHTML = results.length
    ? `<p class="search__hint" aria-live="polite">Найдено: ${results.length}</p>` + results.slice(0, 8).map((p, i) => `<a class="sres" role="option" id="s-${i}" href="${href(`/p/${p.id}`)}">
        <img style="${fitStyle(heroPhoto(p))}" src="${img(heroPhoto(p), 160)}" alt="" width="56" height="56" loading="lazy"><span><b>${esc(p.title)}</b><small>${esc(p.line)}</small></span><span>от ${sum(fromPrice(p))}</span></a>`).join("")
    : `<p class="search__hint" aria-live="polite">Ничего не нашлось по запросу «${esc(q)}». Попробуйте «iPhone», «Mac» или «наушники».</p>`;
}
