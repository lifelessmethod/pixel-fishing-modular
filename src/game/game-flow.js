import { app } from "../core/context.js";
import { formatNumber } from "../core/utils.js";
import { persist } from "../core/save.js";
import { setHasSave } from "../core/state.js";
import { showToast, spawnParticles, resetFishing } from "./feedback.js";
import { closeModal } from "../ui/modal.js";
import { maxDepth, createFish } from "./fish.js";
import { openVictory } from "../ui/menus.js";

/**
 * Начинает или продолжает игру после главного экрана.
 */
export function startGame() {
  app.sound.unlock();
  app.game.mode = "playing";
  resetFishing();
  app.ui.title.hidden = true;
  closeModal(false);
  app.requestInterfaceUpdate(true);
  showToast("Останови шкалу рядом со 100%");
}

/**
 * Выполняет основное действие в зависимости от фазы рыбалки.
 * Одно нажатие запускает шкалу, второе фиксирует глубину, на клёв начинает вываживание.
 */
export function doAction() {
  if (app.game.mode !== "playing") return;
  app.sound.unlock();
  if (app.game.phase === "idle") {
    app.game.phase = "charging";
    app.game.meter = 0;
    app.game.meterDirection = 1;
    app.sound.play("click");
  } else if (app.game.phase === "charging") {
    app.game.accuracy = Math.round(app.game.meter);
    app.game.depth = Math.round(12 + (maxDepth() - 12) * app.game.accuracy / 100);
    app.game.hookX = 285 + app.game.accuracy * 0.85;
    app.game.castTime = 0;
    app.game.phase = "casting";
    app.sound.play(app.game.accuracy >= 97 ? "perfect" : "cast");
    if (app.game.accuracy >= 97) showToast("Идеальный заброс: 100% глубины");
  } else if (app.game.phase === "bite") {
    app.game.phase = "reeling";
    app.game.fish = createFish(app.game.depth);
    app.game.fight = null;
    app.game.shake = 0.16;
    spawnParticles(app.game.hookX, app.game.hookY, "#d9f3e9", 12, true);
    app.sound.play("cast");
    showToast("Удерживай рыбу в зоне поимки!");
  }
}

/**
 * Завершает неудачную попытку и возвращает рыбалку к новому забросу.
 * @param {string} reason Текст причины потери рыбы.
 */
export function loseFish(reason) {
  app.sound.play("fail");
  showToast(reason);
  spawnParticles(app.game.hookX, app.game.hookY, "#ef6f6c", 8);
  resetFishing();
}

/**
 * Засчитывает пойманную рыбу: начисляет награды и обновляет журнал.
 */
export function landFish() {
  const fish = app.game.fish;
  app.game.phase = "caught";
  app.game.catchTime = 2.6;
  app.game.inputHeld = false;
  app.save.score += fish.points;
  const isNewSpecies = !app.save.discovered.includes(fish.id);
  const basePrice = Math.max(4, Math.round(fish.points * 0.27));
  const price = isNewSpecies ? basePrice * 2 : basePrice;
  if (isNewSpecies) app.save.discovered.push(fish.id);
  const record = app.save.records[fish.id] || { count: 0, maxWeight: 0 };
  record.count = Math.floor(Number(record.count) || 0) + 1;
  record.maxWeight = Math.max(Number(record.maxWeight) || 0, fish.weight);
  app.save.records[fish.id] = record;
  app.save.hold.push({ ...fish, price, isNew: isNewSpecies });
  app.save.totalCaught++;
  app.save.bestWeight = Math.max(app.save.bestWeight, fish.weight);
  app.save.lastCatch = { ...fish, price };
  if (fish.legendary) app.save.kingCaught = true;
  setHasSave(true);
  persist();
  spawnParticles(app.game.hookX, 88, fish.color, fish.legendary ? 36 : 22, true);
  app.game.flash = fish.legendary ? 0.5 : 0.18;
  app.game.shake = fish.legendary ? 0.5 : 0.2;
  app.sound.play(fish.rarity === "epic" || fish.legendary ? "rare" : "catch");
  showToast(
    isNewSpecies
      ? `Новый вид: ${fish.name}! Продажа даст ${price} монет (×2)`
      : `+${formatNumber(fish.points)} очков · ${fish.name} в садке (+${price} монет)`,
    2.8
  );
  app.requestInterfaceUpdate(true);
}

/**
 * Переводит игру в состояние победы после поимки легендарной рыбы.
 */
export function showVictory() {
  app.game.mode = "victory";
  openVictory();
}
