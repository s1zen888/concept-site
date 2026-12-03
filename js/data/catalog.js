/* ==================================================================
   Модель каталога: данные ispace.uz (raw.js) + наши тексты (content.js).
   Каждый товар:
     id, cat, title, line, tags, badge, features
     colors:  [{ key, name, hex, photos(configKey) → [пути] }]
     configs: [{ key, label }]
     cell(ci, ki) → { price, old, avail }  avail: 1 в наличии, 2 предзаказ, 0 нет
     acc:     id аксессуаров
     specs:   [[название, значение]]
   ================================================================== */
import RAW, { BG, FIT } from "./raw.js";
import { CONTENT, CATEGORIES, SCENARIOS, GUIDES } from "./content.js";
import { ACCESSORIES, ACC_SETS } from "./accessories.js";

export { CATEGORIES, SCENARIOS, GUIDES, ACCESSORIES };

/** Цвет фона фото: null — прозрачное или белое (кладём на белую сцену), иначе — заливаем сцену этим цветом. */
export const photoBg = (short) => BG[short] || null;
/** CSS-трансформация, которая приводит предмет к единому размеру и ставит в центр кадра. */
export const fitStyle = (short) => { const f = FIT[short]; return f ? `--fit:scale(${f[0]}) translate(${f[1]}%, ${f[2]}%)` : ""; };

const CDN = "https://prod-cdn.prod.asbis.io/s3size/el:t/f:webp/rt:fill";
/** Короткий путь «hash/name» → URL нужной ширины на CDN iSpace. */
export const img = (short, w = 800) => {
  if (!short) return "";
  const [hash] = short.split("/");
  return `${CDN}/w:${w}/plain/s3://cms/product/${hash.slice(0, 2)}/${hash.slice(2, 4)}/${short}.webp`;
};

// латиница в адресах: #/p/iphone-17?c=serebristyy&m=256-gb
const TR = { а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"ts",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya" };
const slug = (s) => s.toLowerCase().replace(/[а-яё]/g, (ch) => TR[ch] ?? "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cleanVal = (v) => String(v).replace(/<br\s*\/?>/g, ", ").replace(/\s+/g, " ").trim();

export const PRODUCTS = Object.entries(CONTENT).map(([id, meta]) => {
  const r = RAW[id];
  const configs = (r.k.length ? r.k : ["Стандарт"]).map((label) => ({ key: slug(shortLabel(id, label)), label: shortLabel(id, label) }));
  const colors = r.c.map(([name, hex, photos], i) => ({
    key: slug(name || `color-${i}`), name: name || "Белый", hex,
    photos: (cfgKey) => (Array.isArray(photos) ? photos : photos[r.k[configs.findIndex((c) => c.key === cfgKey)]] || Object.values(photos)[0]),
  }));
  const cell = (ci, ki) => {
    const x = r.m[ci]?.[ki];
    return x ? { price: x[0], old: x[1] || null, avail: x[2] } : null;
  };
  const acc = [...new Set([...(r.x || []).filter((a) => ACCESSORIES[a]), ...ACC_SETS[meta.cat]])].slice(0, 6);
  const specs = r.s.map(([n, v]) => [n, cleanVal(v)]).filter(([n]) => !(n === "Память" && r.k.length));
  return { id, ...meta, configs, colors, cell, acc, specs };
});

function shortLabel(id, label) {
  if (id === "airpods-5") return label.includes("беспровод") ? "С беспроводным футляром" : "С обычным футляром";
  return label;
}

export const byId = (id) => PRODUCTS.find((p) => p.id === id);

/** Главное фото цвета: первое «вырезанное» (без тёмного фона) — для карточек и витрины. */
export function heroPhoto(p, ci = 0, cfgKey = p.configs[0].key) {
  const list = p.colors[ci].photos(cfgKey);
  return list.find((x) => !BG[x]) || list[0];
}
export const colorIndex = (p, key) => Math.max(0, p.colors.findIndex((c) => c.key === key));
export const configIndex = (p, key) => Math.max(0, p.configs.findIndex((c) => c.key === key));

/** Первая доступная комбинация: сначала в наличии, потом предзаказ. */
export function bestCell(p, ci = null) {
  const rows = ci == null ? p.colors.map((_, i) => i) : [ci];
  for (const want of [1, 2, 0]) for (const c of rows) for (let k = 0; k < p.configs.length; k++) {
    const x = p.cell(c, k); if (x && x.avail === want) return { ci: c, ki: k, ...x };
  }
  return { ci: rows[0], ki: 0, ...p.cell(rows[0], 0) };
}

/** «от …»: минимальная цена среди всех вариантов, которые можно купить или предзаказать. */
export function fromPrice(p) {
  let min = Infinity;
  p.colors.forEach((_, ci) => p.configs.forEach((_, ki) => { const x = p.cell(ci, ki); if (x && x.avail && x.price < min) min = x.price; }));
  if (min === Infinity) p.colors.forEach((_, ci) => p.configs.forEach((_, ki) => { const x = p.cell(ci, ki); if (x && x.price < min) min = x.price; }));
  return min;
}
export const hasSale = (p) => p.colors.some((_, ci) => p.configs.some((_, ki) => p.cell(ci, ki)?.old));
export const isAvailable = (p) => p.colors.some((_, ci) => p.configs.some((_, ki) => p.cell(ci, ki)?.avail));
