import { app } from "../core/context.js";
import { persist } from "../core/save.js";
import { doAction, startGame, toggleGear } from "../game/game-flow.js";
import { resetFishing } from "../game/feedback.js";
import { selectLocation } from "../game/locations.js";
import { closeModal } from "./modal.js";
import { openJournal } from "./journal.js";
import { openPause, openRestart, confirmRestart } from "./menus.js";
import { openShop, renderShop, buyUpgrade, sellFish, sellAllHold, openPerks, renderPerks, buyPerk } from "./shop.js";

/**
 * Переключает звук и сохраняет выбранное состояние.
 */
export function toggleSound() {
  app.sound.enabled = !app.sound.enabled;
  app.save.sound = app.sound.enabled;
  persist();
  if (app.sound.enabled) {
    app.sound.unlock();
    app.sound.play("click");
  }
  app.requestInterfaceUpdate(true);
}

/**
 * Подключает клавиатуру, мышь и все кнопки интерфейса.
 */
export function bindInput() {
  /** Обрабатывает нажатие действия указателем. */
  function handlePointerAction(event) {
    event.preventDefault();
    if (app.game.phase === "reeling" && app.game.mode === "playing") app.game.inputHeld = true;
    else doAction();
  }

  /** Отпускает леску после любого завершения нажатия указателя. */
  function handlePointerRelease() {
    app.game.inputHeld = false;
  }

  /** Обрабатывает клавиатурные команды управления. */
  function handleKeyDown(event) {
    if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    if (event.code === "Space") {
      if (app.ui.modalBackdrop.hidden && app.game.mode === "playing") {
        if (app.game.phase === "reeling") app.game.inputHeld = true;
        else doAction();
      } else if (app.game.mode === "title") startGame();
    }
    if (event.code === "KeyP" || event.code === "Escape") {
      if (app.game.mode === "playing") openPause();
      else if (app.game.mode === "paused") {
        app.game.mode = "playing";
        closeModal(false);
      } else if (
        app.game.mode === "modal" &&
        ["shop", "journal", "restart", "perks"].includes(app.ui.modal.dataset.kind)
      ) {
        closeModal();
      }
    }
    if (event.code === "KeyM") toggleSound();
  }

  /** Отпускает леску при отпускании пробела. */
  function handleKeyUp(event) {
    if (event.code === "Space") app.game.inputHeld = false;
  }

  /** Отменяет удержание лески при потере фокуса окном. */
  function handleWindowBlur() {
    app.game.inputHeld = false;
  }

  /** Ставит игру на паузу, когда вкладка становится невидимой. */
  function handleVisibilityChange() {
    if (document.hidden && app.game.mode === "playing") openPause();
  }

  /** Выбирает локацию по нажатой кнопке списка. */
  function handleLocationClick(event) {
    const button = event.target.closest("[data-location]");
    if (button) selectLocation(Number(button.dataset.location));
  }

  /** Обрабатывает все внутренние кнопки модальных окон. */
  function handleModalClick(event) {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.upgrade) buyUpgrade(button.dataset.upgrade);
    if (button.dataset.perk) buyPerk(button.dataset.perk);
    if (button.dataset.sell !== undefined) sellFish(Number(button.dataset.sell));
    if (button.hasAttribute("data-sellall")) sellAllHold();
    if (button.hasAttribute("data-close")) {
      if (app.game.mode === "paused") app.game.mode = "playing";
      closeModal(app.game.mode !== "paused");
    }
    if (button.hasAttribute("data-resume")) {
      app.game.mode = "playing";
      closeModal(false);
    }
    if (button.hasAttribute("data-shop")) {
      app.game.mode = "modal";
      renderShop("playing");
    }
    if (button.hasAttribute("data-perks-open")) {
      app.game.mode = "modal";
      renderPerks("playing");
    }
    if (button.hasAttribute("data-restart")) {
      app.game.mode = "playing";
      openRestart();
    }
    if (button.hasAttribute("data-confirm-restart")) confirmRestart();
    if (button.hasAttribute("data-continue")) {
      app.game.mode = "playing";
      resetFishing();
      closeModal(false);
    }
    if (button.hasAttribute("data-title")) {
      app.game.mode = "title";
      closeModal(false);
      resetFishing();
      app.ui.title.hidden = false;
      app.ui.start.textContent = "ПРОДОЛЖИТЬ РЫБАЛКУ";
      app.requestInterfaceUpdate(true);
    }
  }

  /** Закрывает кликабельные модальные окна по щелчку вне их содержимого. */
  function handleBackdropClick(event) {
    if (
      event.target === app.ui.modalBackdrop &&
      ["shop", "journal", "restart", "perks"].includes(app.ui.modal.dataset.kind)
    ) {
      closeModal();
    }
  }

  app.ui.start.addEventListener("click", startGame);
  app.ui.action.addEventListener("pointerdown", handlePointerAction);
  app.canvas.addEventListener("pointerdown", handlePointerAction);
  window.addEventListener("pointerup", handlePointerRelease);
  window.addEventListener("pointercancel", handlePointerRelease);
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", handleWindowBlur);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  document.querySelector("#journalButton").addEventListener("click", openJournal);
  document.querySelector("#shopButton").addEventListener("click", openShop);
  document.querySelector("#perksButton").addEventListener("click", openPerks);
  document.querySelector("#soundButton").addEventListener("click", toggleSound);
  document.querySelector("#pauseButton").addEventListener("click", openPause);
  document.querySelector("#restartButton").addEventListener("click", openRestart);
  app.ui.gear.addEventListener("click", toggleGear);
  app.ui.locations.addEventListener("click", handleLocationClick);
  app.ui.modal.addEventListener("click", handleModalClick);
  app.ui.modalBackdrop.addEventListener("click", handleBackdropClick);
}
