/* ==================================================================
   Состояние приложения.
   — Выбор цвета и конфигурации для каждого товара (sessionStorage):
     каталог и страница товара показывают один и тот же выбор.
   — Корзина (localStorage): устройства и аксессуары.
   Подписка: store.on("bag" | "sel", fn).
   ================================================================== */
import { byId, colorIndex, configIndex, bestCell, ACCESSORIES } from "../data/catalog.js";

const BAG = "ispace.v5.bag", SEL = "ispace.v5.sel";
const read = (st, k, d) => { try { return JSON.parse(st.getItem(k)) ?? d; } catch { return d; } };
const write = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch { /* приватный режим */ } };

const subs = new Map();
const emit = (t) => (subs.get(t) || []).forEach((f) => f());

let bag = read(localStorage, BAG, []).filter((l) => (l.acc ? ACCESSORIES[l.acc] : byId(l.id)));
let sel = read(sessionStorage, SEL, {});

export const store = {
  on(topic, fn) { subs.set(topic, [...(subs.get(topic) || []), fn]); return () => subs.set(topic, subs.get(topic).filter((f) => f !== fn)); },

  /** Текущий выбор: индексы цвета и конфигурации. Без выбора — первая доступная комбинация. */
  selection(id) {
    const p = byId(id), s = sel[id];
    if (!s) { const b = bestCell(p); return { ci: b.ci, ki: b.ki }; }
    return { ci: colorIndex(p, s.c), ki: configIndex(p, s.k) };
  },
  select(id, { ci, ki }) {
    const p = byId(id), cur = this.selection(id);
    const next = { c: p.colors[ci ?? cur.ci].key, k: p.configs[ki ?? cur.ki].key };
    sel = { ...sel, [id]: next };
    write(sessionStorage, SEL, sel);
    emit("sel");
  },

  /* ---------- корзина ---------- */
  get lines() {
    return bag.map((l) => {
      if (l.acc) {
        const [name, price, old, img] = ACCESSORIES[l.acc];
        return { ...l, kind: "acc", name, price, old, img, total: price * l.qty };
      }
      const p = byId(l.id), ci = colorIndex(p, l.c), ki = configIndex(p, l.k), cell = p.cell(ci, ki);
      return { ...l, kind: "product", p, ci, ki, color: p.colors[ci], config: p.configs[ki], price: cell.price, old: cell.old, avail: cell.avail, total: cell.price * l.qty };
    });
  },
  get count() { return bag.reduce((s, l) => s + l.qty, 0); },
  get total() { return this.lines.reduce((s, l) => s + l.total, 0); },
  has(key) { return bag.some((l) => l.key === key); },

  addProduct(id, ci, ki) {
    const p = byId(id), c = p.colors[ci].key, k = p.configs[ki].key;
    return this._add({ key: `${id}|${c}|${k}`, id, c, k });
  },
  addAccessory(acc) { return this._add({ key: `acc|${acc}`, acc }); },
  _add(line) {
    const hit = bag.find((l) => l.key === line.key);
    if (hit) hit.qty = Math.min(hit.qty + 1, 9); else bag = [...bag, { ...line, qty: 1 }];
    this._save();
    return line.key;
  },
  setQty(key, qty) {
    bag = qty <= 0 ? bag.filter((l) => l.key !== key) : bag.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, 9) } : l));
    this._save();
  },
  clear() { bag = []; this._save(); },
  _save() { write(localStorage, BAG, bag); emit("bag"); },
};

addEventListener("storage", (e) => { if (e.key === BAG) { bag = read(localStorage, BAG, []); emit("bag"); } });
