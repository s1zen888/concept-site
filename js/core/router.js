/* ==================================================================
   Роутер на hash: работает с любого статического хостинга,
   прямые ссылки (#/p/iphone-17?c=sage) и кнопки «назад/вперёд».

   В history.state храним { i, scroll }:
     i — порядковый номер записи, по нему понимаем направление (вперёд/назад);
     scroll — позиция прокрутки, чтобы вернуть каталог на то же место.
   ================================================================== */

let onChange = () => {};
let index = 0;

export function parse(hash = location.hash) {
  const raw = hash.replace(/^#/, "") || "/";
  const [path, qs = ""] = raw.split("?");
  const parts = path.split("/").filter(Boolean);
  return { path: "/" + parts.join("/"), parts, query: Object.fromEntries(new URLSearchParams(qs)) };
}

export const href = (path, query = {}) => {
  const q = new URLSearchParams(Object.entries(query).filter(([, v]) => v != null && v !== ""));
  const s = q.toString();
  return `#${path}${s ? "?" + s : ""}`;
};

const saveScroll = () => history.replaceState({ ...(history.state || {}), i: index, scroll: scrollY }, "");

/** Переход по ссылке приложения. source — элемент, из которого «вылетает» фото. */
export function navigate(to, { replace = false, source = null } = {}) {
  if (to === location.hash) return;
  if (replace) {
    history.replaceState({ ...(history.state || {}), i: index }, "", to);
    onChange({ route: parse(), direction: "none", source, scroll: null, replace: true });
    return;
  }
  saveScroll();
  index += 1;
  history.pushState({ i: index, scroll: 0 }, "", to);
  onChange({ route: parse(), direction: "forward", source, scroll: 0 });
}

/** Обновить query без перерисовки страницы (смена цвета, фильтры). */
export function patchQuery(query) {
  const { path, query: cur } = parse();
  history.replaceState(history.state, "", href(path, { ...cur, ...query }));
}

export function back(fallback = "#/catalog") {
  if (index > 0) history.back();
  else navigate(fallback);
}

export function start(handler) {
  onChange = handler;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  history.replaceState({ i: 0, scroll: 0, ...(history.state || {}) }, "");
  index = history.state.i ?? 0;

  addEventListener("popstate", (e) => {
    const st = e.state || { i: 0, scroll: 0 };
    // перед уходом запоминаем прокрутку текущей страницы — нужна при «вперёд»
    const direction = (st.i ?? 0) < index ? "back" : "forward";
    index = st.i ?? 0;
    onChange({ route: parse(), direction, source: null, scroll: st.scroll ?? 0 });
  });

  // ссылки приложения перехватываем, чтобы запускать анимацию перехода
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#/']");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const source = a.closest("[data-card]")?.querySelector("[data-media]") || a.querySelector("[data-media]") || null;
    navigate(a.getAttribute("href"), { source });
  });

  onChange({ route: parse(), direction: "none", source: null, scroll: history.state.scroll ?? 0, initial: true });
}

/** Сохранить прокрутку текущей записи (вызывается перед уходом «назад»). */
export const rememberScroll = saveScroll;
