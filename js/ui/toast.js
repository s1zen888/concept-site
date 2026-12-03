/* Короткое уведомление внизу экрана. Озвучивается скринридером (aria-live).
   Показывается через Popover API — так оно оказывается поверх открытой корзины. */
let box, timer, hideTimer;
const canPop = typeof HTMLElement !== "undefined" && "popover" in HTMLElement.prototype;

export function toast(text, { action, onAction } = {}) {
  if (!box) {
    box = document.createElement("div");
    box.className = "toast glass";
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    if (canPop) box.popover = "manual";
    document.body.appendChild(box);
  }
  clearTimeout(hideTimer);
  box.innerHTML = "";
  const p = document.createElement("span"); p.textContent = text; box.appendChild(p);
  if (action) {
    const b = document.createElement("button"); b.type = "button"; b.className = "toast__btn"; b.textContent = action;
    b.addEventListener("click", () => { hide(); onAction?.(); }); box.appendChild(b);
  }
  if (canPop) { // заново поднимаем в верхний слой, чтобы быть над модальным окном
    if (box.matches(":popover-open")) box.hidePopover();
    box.showPopover();
  }
  requestAnimationFrame(() => box.classList.add("is-on"));
  clearTimeout(timer); timer = setTimeout(hide, 3600);
}
function hide() {
  if (!box) return;
  box.classList.remove("is-on");
  if (canPop) hideTimer = setTimeout(() => box.matches(":popover-open") && box.hidePopover(), 450);
}
