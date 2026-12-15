import { app } from "../core/context.js";
import { formatNumber } from "../core/utils.js";
import { persist } from "../core/save.js";
import { setHasSave } from "../core/state.js";
import { showToast, spawnParticles, resetFishing } from "./feedback.js";
import { closeModal } from "../ui/modal.js";
import { maxDepth, createFish } from "./fish.js";
import { gainXp } from "./experience.js";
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
  if (app.save.tool === "net") {
    if (app.game.phase === "idle") startNetting();
    return;
  }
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
  registerCatch(app.game.fish);
}

/**
 * Переключает активную снасть между удочкой и сетью.
 * Сеть доступна только после покупки первого уровня на рынке.
 */
export function toggleGear() {
  if (app.save.upgrades.net < 1) {
    showToast("Сеть ещё не куплена — найди её на рынке");
    return;
  }
  app.save.tool = app.save.tool === "net" ? "rod" : "net";
  persist();
  resetFishing();
  showToast(app.save.tool === "net" ? "Снасть: сеть — ловит сама, несколько рыб за раз" : "Снасть: удочка — точный заброс и вываживание");
  app.requestInterfaceUpdate(true);
}

/**
 * Запускает автоматическую ловлю сетью.
 * Глубина и скорость вытаскивания растут с уровнем сети.
 */
export function startNetting() {
  const level = app.save.upgrades.net;
  app.game.phase = "netting";
  app.game.netDuration = Math.max(4.5, 13 - level * 0.9);
  app.game.netTimer = app.game.netDuration;
  app.game.netDepth = Math.min(maxDepth(), 18 + level * 13);
  app.game.depth = app.game.netDepth;
  app.game.hookX = 300;
  app.game.hookY = 86;
  app.game.inputHeld = false;
  app.sound.play("cast");
  showToast("Сеть ушла на глубину " + app.game.netDepth + " м. Жди вытаскивания!");
}

/**
 * Засчитывает одну пойманную рыбу: награды, журнал, садок.
 * @param {object} fish Пойманная рыба.
 * @param {boolean} [quiet=false] Тихий режим без тоста и эффектов (для сети).
 */
export function registerCatch(fish, quiet = false) {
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
  gainXp(fish);
  if (quiet) return;
  app.game.phase = "caught";
  app.game.catchTime = 2.6;
  app.game.inputHeld = false;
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
 * Вытаскивает сеть и засчитывает весь улов разом.
 */
export function haulNet() {
  const level = app.save.upgrades.net;
  const count = 1 + level;
  const caught = [];
  for (let index = 0; index < count; index++) {
    const fish = createFish(app.game.netDepth);
    registerCatch(fish, true);
    caught.push(fish);
  }
  app.game.fish = caught.find((fish) => fish.legendary) || caught[caught.length - 1];
  app.game.phase = "caught";
  app.game.catchTime = 2.6;
  app.game.inputHeld = false;
  app.game.hookY = 86;
  setHasSave(true);
  persist();
  spawnParticles(app.game.hookX, 100, "#b7e4df", 26, true);
  app.game.flash = 0.22;
  app.game.shake = 0.25;
  app.sound.play("catch");
  const newCount = caught.filter((fish) => app.save.discovered.includes(fish.id)).length;
  showToast(`Сеть принесла ${count} рыб! Весь улов в садке`, 3);
  app.requestInterfaceUpdate(true);
}

/**
 * Переводит игру в состояние победы после поимки легендарной рыбы.
 */
export function showVictory() {
  app.game.mode = "victory";
  openVictory();
}
