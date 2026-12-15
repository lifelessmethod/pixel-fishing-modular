import { app } from "../core/context.js";
import { showToast } from "./feedback.js";

/** Полный суточный цикл в игровых секундах. */
export const DAY_LENGTH_SECONDS = 360;

/** Описание фаз времени суток и их границ. */
const TIME_PHASES = [
  { id: "night", name: "Ночь", start: 0, end: 5 },
  { id: "dawn", name: "Рассвет", start: 5, end: 8 },
  { id: "day", name: "День", start: 8, end: 17 },
  { id: "dusk", name: "Закат", start: 17, end: 21 },
  { id: "night", name: "Ночь", start: 21, end: 24 }
];

/**
 * Нормализует часы в диапазоне от 0 до 24.
 * @param {number} hours Исходное значение часов.
 * @returns {number} Время внутри суток.
 */
function normalizeHours(hours) {
  return ((Number(hours) || 0) % 24 + 24) % 24;
}

/**
 * Находит фазу суток для указанного времени.
 * @param {number} hours Время в часах от 0 до 24.
 * @returns {object} Идентификатор и название фазы.
 */
function phaseForHour(hours) {
  const hour = normalizeHours(hours);
  return TIME_PHASES.find((phase) => hour >= phase.start && hour < phase.end) || TIME_PHASES[1];
}

/**
 * Переводит внутренние игровые часы в читаемое время.
 * @param {number} [hours=app.game.timeHours] Время в часах.
 * @returns {string} Время в формате ЧЧ:ММ.
 */
export function formatGameTime(hours = app.game.timeHours) {
  const normalized = normalizeHours(hours);
  const hour = Math.floor(normalized);
  const minute = Math.floor((normalized - hour) * 60);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/**
 * Возвращает текущую фазу суток.
 * @returns {object} Активная фаза с полями id и name.
 */
export function currentTimeOfDay() {
  return phaseForHour(app.game.timeHours);
}

/**
 * Двигает внутренние часы игры и сообщает о смене фазы суток.
 * @param {number} dt Продолжительность шага в секундах.
 */
export function advanceTimeOfDay(dt) {
  const previousPhase = currentTimeOfDay().id;
  app.game.timeHours = normalizeHours(app.game.timeHours + dt * (24 / DAY_LENGTH_SECONDS));
  const nextPhase = currentTimeOfDay();
  if (nextPhase.id !== previousPhase) {
    showToast(`Время суток: ${nextPhase.name}`, 2.4);
    app.requestInterfaceUpdate(true);
  }
}

/**
 * Принудительно задаёт время суток для проверок и демонстрации.
 * @param {number} hours Время в часах от 0 до 24.
 */
export function setTimeOfDay(hours) {
  app.game.timeHours = normalizeHours(hours);
  app.requestInterfaceUpdate(true);
}
