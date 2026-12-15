import { app } from "../core/context.js";
import { random } from "../core/random.js";

/**
 * Запускает пул частиц в заданной точке.
 * Неактивные объекты из пула переиспользуются без создания мусора в кадре.
 * @param {number} x Горизонтальная координата.
 * @param {number} y Вертикальная координата.
 * @param {string} color Цвет частиц.
 * @param {number} [count=10] Максимальное количество частиц.
 * @param {boolean} [splash=false] Направлять ли частицы вверх для брызг.
 */
export function spawnParticles(x, y, color, count = 10, splash = false) {
  let spawned = 0;
  for (const particle of app.particles) {
    if (particle.active) continue;
    particle.active = true;
    particle.x = x;
    particle.y = y;
    particle.vx = (random() - 0.5) * (splash ? 65 : 42);
    particle.vy = splash ? -25 - random() * 55 : (random() - 0.5) * 38;
    particle.life = 0.45 + random() * 0.55;
    particle.color = color;
    particle.size = random() > 0.65 ? 2 : 1;
    if (++spawned >= count) break;
  }
}

/**
 * Показывает временное уведомление и продублирует его для screen-reader.
 * @param {string} text Текст уведомления.
 * @param {number} [duration=1.8] Время показа в секундах.
 */
export function showToast(text, duration = 1.8) {
  app.ui.toast.textContent = text;
  app.ui.toast.hidden = false;
  app.ui.live.textContent = text;
  app.game.toastTimer = duration;
}

/**
 * Возвращает рыбалку в состояние ожидания нового заброса.
 */
export function resetFishing() {
  app.game.phase = "idle";
  app.game.fish = null;
  app.game.depth = 0;
  app.game.hookY = 86;
  app.game.inputHeld = false;
  app.game.accuracy = 0;
  app.game.fight = null;
  app.game.netTimer = 0;
  app.game.netDuration = 0;
}
