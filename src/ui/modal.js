import { app } from "../core/context.js";

/**
 * Открывает модальное окно указанного типа.
 * @param {string} html HTML-разметка содержимого окна.
 * @param {string} kind Тип окна: journal, shop, pause, restart или victory.
 * @param {string} [returnMode=app.game.mode] Режим игры после закрытия окна.
 */
export function openModal(html, kind, returnMode = app.game.mode) {
  app.game.returnMode = returnMode;
  app.ui.modal.innerHTML = html;
  app.ui.modal.dataset.kind = kind;
  app.ui.modal.classList.toggle("wide", kind === "journal");
  app.ui.modalBackdrop.hidden = false;
  requestAnimationFrame(() => {
    app.ui.modal.scrollTop = 0;
    app.ui.modal.querySelector("button")?.focus({ preventScroll: true });
  });
}

/**
 * Закрывает модальное окно и при необходимости возвращает прежний режим игры.
 * @param {boolean} [restore=true] Восстанавливать ли режим, из которого открыто окно.
 */
export function closeModal(restore = true) {
  app.ui.modalBackdrop.hidden = true;
  app.ui.modal.replaceChildren();
  if (restore && app.game.mode === "modal") app.game.mode = app.game.returnMode;
  app.requestInterfaceUpdate(true);
}
