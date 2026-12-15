import { app } from "../core/context.js";
import { clamp } from "../core/utils.js";
import { random } from "../core/random.js";
import { loseFish, landFish } from "./game-flow.js";
import { maxDepth } from "./fish.js";
import { showToast } from "./feedback.js";

/**
 * Проверяет размер рыбы и возвращает параметры сложности схватки.
 * Большая относительно вида рыба получает меньшую зону поимки,
 * сильнее дёргается и сбивает прогресс; если она тяжелее прочности
 * снасти (удилище), добавляется штраф к скорости вываживания.
 * @param {object} fish Пойманная рыба с полями weight и max.
 * @param {object} upgrades Уровни улучшений игрока.
 * @returns {{size: number, overload: number, zoneH: number, power: number, gravity: number, fill: number, decay: number, heavy: boolean}}
 */
export function checkFishSize(fish, upgrades) {
  const size = clamp(fish.weight / Math.max(0.001, fish.max), 0.1, 1.2);
  const capacity = 18 + upgrades.rod * 12;
  const overload = Math.max(0, fish.weight - capacity);
  const heavy = overload > 0;
  const grip = 1 + app.save.perks.grip * 0.05;
  const zoneH = clamp((0.3 + upgrades.reel * 0.018 - fish.difficulty * 0.025) * (1 - size * 0.25) * grip, 0.16, 0.52);
  const power = (0.3 + fish.difficulty * 0.17) * (0.55 + size * 0.9) * (1 + Math.min(0.8, overload * 0.04));
  const gravity = (0.32 + fish.difficulty * 0.1) * (0.8 + size * 0.5);
  const fill = (0.15 + upgrades.hook * 0.014) * (1 - Math.min(0.5, overload * 0.03));
  const decay = Math.max(0.03, 0.1 - upgrades.line * 0.009) * (1 + size * 0.6) * (1 - app.save.perks.endurance * 0.05);
  return { size, overload, zoneH, power, gravity, fill, decay, heavy };
}

/**
 * Начинает схватку в стиле Fisch.
 * У игрока есть зона поимки, которую он поднимает удержанием действия,
 * а рыба сопротивляется: тонет под своим весом и делает случайные рывки.
 * Прогресс растёт, пока рыба внутри зоны, и падает, когда она вырывается.
 * Параметры схватки зависят от размера рыбы относительно её вида.
 */
export function startFight() {
  const fish = app.game.fish;
  const check = checkFishSize(fish, app.save.upgrades);
  app.game.fight = {
    /** Позиция рыбы на шкале от 0 (верх) до 1 (низ). */
    fishY: 0.15 + random() * 0.35,
    /** Скорость рыбы: положительная — плывёт вниз. */
    fishVel: 0,
    /** Верхняя граница зоны поимки игрока. */
    zoneY: 0.55,
    /** Высота зоны поимки как доля шкалы. */
    zoneH: check.zoneH,
    /** Прогресс поимки от 0 до 1. */
    progress: 0.1,
    /** Таймер до следующего рывка рыбы. */
    twitchTimer: 0.35,
    /** Время непрерывной схватки. */
    fightTime: 0,
    /** Звуковой тик при удержании рыбы в зоне. */
    tickTimer: 0,
    /** Итоги проверки размера рыбы. */
    check
  };
  if (check.heavy) {
    showToast(`Рыба тяжелее снасти (${fish.weight.toFixed(1)} кг)! Вываживание медленнее`, 2.4);
  } else if (check.size < 0.3) {
    showToast("Мелкая рыбёшка — вываживать легко", 1.6);
  }
}

/**
 * Обновляет физику схватки на одном шаге.
 * @param {number} dt Продолжительность шага в секундах.
 */
export function updateFight(dt) {
  const fight = app.game.fight;
  const fish = app.game.fish;
  const upgrades = app.save.upgrades;
  fight.fightTime += dt;

  // Зона игрока: удержание действия поднимает её вверх, отпускание — опускает вниз.
  const liftSpeed = 0.8 + upgrades.reel * 0.02;
  if (app.game.inputHeld) fight.zoneY -= liftSpeed * dt;
  else fight.zoneY += 0.55 * dt;
  fight.zoneY = clamp(fight.zoneY, 0, 1 - fight.zoneH);

  // Рыба: гравитация тянет вниз, рывки бьют в случайную сторону.
  // Сила рывков и гравитации зависят от размера рыбы (проверка в startFight).
  const check = fight.check || checkFishSize(fish, upgrades);
  fight.twitchTimer -= dt;
  if (fight.twitchTimer <= 0) {
    fight.twitchTimer = 0.3 + random() * 0.55;
    const boatCalm = 1 - upgrades.boat * 0.06;
    fight.fishVel += (random() < 0.5 ? -1 : 1) * check.power * boatCalm * (1.2 + random() * 0.8);
  }
  fight.fishVel += check.gravity * dt;
  fight.fishVel *= Math.max(0, 1 - (3 + upgrades.boat * 0.35) * dt);
  fight.fishY = clamp(fight.fishY + fight.fishVel * dt, 0.02, 0.98);

  // Прогресс: растёт внутри зоны, тает снаружи. Тяжёлая рыба заполняет шкалу медленнее.
  const inside = fight.fishY >= fight.zoneY && fight.fishY <= fight.zoneY + fight.zoneH;
  if (inside) {
    fight.progress += check.fill * dt;
    fight.tickTimer -= dt;
    if (fight.tickTimer <= 0) {
      fight.tickTimer = 0.28;
      app.sound.play("click");
    }
  } else {
    fight.progress -= check.decay * dt;
  }
  fight.progress = clamp(fight.progress, 0, 1);

  // Крючок визуально поднимается по мере заполнения шкалы.
  app.game.hookY = 86 + (1 - fight.progress) * (app.game.depth / maxDepth()) * 145;

  if (fight.progress >= 1) landFish();
  else if (fight.progress <= 0 && fight.fightTime > 2.5) loseFish("Рыба сорвалась с крючка");
}
