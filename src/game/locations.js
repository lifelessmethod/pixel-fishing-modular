import { LOCATIONS } from "../data.js";
import { app } from "../core/context.js";
import { persist } from "../core/save.js";
import { showToast } from "./feedback.js";
import { setWeather } from "./weather.js";

/**
 * Перестраивает список кнопок локаций с учётом прогресса игрока.
 */
export function locationButtons() {
  app.ui.locations.replaceChildren();
  LOCATIONS.forEach((location, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `location-button${app.save.location === index ? " active" : ""}`;
    button.dataset.location = String(index);
    button.dataset.code = "selectLocation";
    const status = app.save.unlocked[index]
      ? (app.save.location === index ? "ВЫБРАНО" : "ОТКРЫТО")
      : `${location.cost} М · ${location.requiredCatch} РЫБ`;
    button.innerHTML = `<span>${location.name}</span><small>${status}</small>`;
    button.setAttribute("aria-pressed", String(app.save.location === index));
    app.ui.locations.append(button);
  });
}

/**
 * Выбирает или открывает локацию при соблюдении условий прогресса.
 * Смена разрешена только до начала нового заброса.
 * @param {number} index Индекс локации в таблице LOCATIONS.
 */
export function selectLocation(index) {
  if (app.game.mode !== "playing" || app.game.phase !== "idle") {
    showToast("Локацию можно сменить только перед забросом");
    return;
  }
  const location = LOCATIONS[index];
  if (!app.save.unlocked[index]) {
    if (app.save.totalCaught < location.requiredCatch) {
      showToast(`Нужно поймать рыбы: ${app.save.totalCaught}/${location.requiredCatch}`);
      return;
    }
    if (app.save.coins < location.cost) {
      showToast(`Нужно ещё ${location.cost - app.save.coins} монет`);
      return;
    }
    app.save.coins -= location.cost;
    app.save.unlocked[index] = true;
    app.sound.play("buy");
    showToast(`Открыта локация: ${location.name}`);
  }
  app.save.location = index;
  setWeather("clear", false);
  persist();
  app.requestInterfaceUpdate(true);
}
