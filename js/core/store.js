/* ==================================================================
   Состояние: корзина (localStorage) и выбранный цвет каждого товара
   (sessionStorage — чтобы каталог и страница товара видели один выбор).
   Простая подписка: store.on("bag", fn).
   ================================================================== */
import { byId, priceOf, colorOf, configOf } from "../data/products.js";

const BAG_KEY = "ispace.v4.bag";
const SEL_KEY = "ispace.v4.sel";

const read = (storage, key, fallback) => {
  try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (storage, key, value) => {
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* приватный режим — работаем в памяти */ }
};

const listeners = new Map();
const emit = (topic) => (listeners.get(topic) || []).forEach((fn) => fn());

let bag = read(localStorage, BAG_KEY, []).filter((l) => byId(l.id));
let sel = read(sessionStorage, SEL_KEY, {});

export const store = {
  on(topic, fn) {
    if (!listeners.has(topic)) listeners.set(topic, []);
    listeners.get(topic).push(fn);
    return () => listeners.set(topic, listeners.get(topic).filter((f) => f !== fn));
  },

  /* ---------- выбранный цвет и конфигурация ---------- */
  selection(id) {
    const p = byId(id), s = sel[id] || {};
    return { color: colorOf(p, s.color).key, config: configOf(p, s.config).key };
  },
  select(id, patch) {
    sel = { ...sel, [id]: { ...sel[id], ...patch } };
    write(sessionStorage, SEL_KEY, sel);
    emit("sel");
  },

  /* ---------- корзина ---------- */
  get lines() {
    return bag.map((l) => {
      const p = byId(l.id), { price } = priceOf(p, l.color, l.config);
      return { ...l, p, color: colorOf(p, l.color), config: configOf(p, l.config), price, total: price * l.qty };
    });
  },
  get count() { return bag.reduce((s, l) => s + l.qty, 0); },
  get total() { return this.lines.reduce((s, l) => s + l.total, 0); },
  add(id, color, config, qty = 1) {
    const key = `${id}|${color}|${config}`, hit = bag.find((l) => l.key === key);
    if (hit) hit.qty = Math.min(hit.qty + qty, 9);
    else bag = [...bag, { key, id, color, config, qty }];
    this._save();
  },
  setQty(key, qty) {
    bag = qty <= 0 ? bag.filter((l) => l.key !== key) : bag.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, 9) } : l));
    this._save();
  },
  remove(key) { this.setQty(key, 0); },
  _save() { write(localStorage, BAG_KEY, bag); emit("bag"); },
};

/* Корзина синхронизируется между вкладками */
addEventListener("storage", (e) => {
  if (e.key === BAG_KEY) { bag = read(localStorage, BAG_KEY, []); emit("bag"); }
});
