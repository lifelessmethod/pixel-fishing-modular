import { WEATHERS, weatherFor } from "../data.js";
import { app } from "../core/context.js";
import { random } from "../core/random.js";
import { showToast } from "./feedback.js";

/**
 * Возвращает погодное событие, действующее в текущей локации.
 * @returns {object} Активная погода.
 */
export function currentWeather() {
  return weatherFor(app.save.location, app.game.weatherId);
}

/**
 * Устанавливает погоду для текущей локации и запускает её таймер.
 * @param {string} id Идентификатор погодного события.
 * @param {boolean} [notify=true] Показывать ли уведомление и звук.
 */
export function setWeather(id, notify = true) {
  app.game.weatherId = weatherFor(app.save.location, id).id;
  app.game.weatherTime = 75 + random() * 55;
  if (notify) {
    const weather = currentWeather();
    showToast(`Погода: ${weather.name}. ${weather.description}`, 3.2);
    app.sound.play(weather.id === "clear" ? "click" : "perfect");
  }
  app.requestInterfaceUpdate(true);
}

/**
 * Выбирает следующую погоду, отличную от текущей, для активной локации.
 */
export function changeWeather() {
  const options = WEATHERS.filter(
    (weather) => weather.location === app.save.location && weather.id !== app.game.weatherId
  );
  const next = options[Math.floor(random() * options.length)];
  setWeather(next.id);
}
