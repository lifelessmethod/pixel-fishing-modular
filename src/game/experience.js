import { xpForNext } from "../data.js";
import { app } from "../core/context.js";
import { persist } from "../core/save.js";
import { spawnParticles, showToast } from "./feedback.js";

/**
 * Добавляет опыт за пойманную рыбу и обрабатывает повышения уровня.
 * За каждый уровень рыбак получает очко для дерева перков.
 * @param {object} fish Пойманная рыба с полями points и rarity.
 */
export function gainXp(fish) {
  const rarityBonus = { common: 1, uncommon: 1.2, rare: 1.6, epic: 2.2, mythic: 3 }[fish.rarity] || 1;
  app.save.xp += Math.max(1, Math.round(fish.points * 0.1 * rarityBonus));
  let leveled = false;
  while (app.save.xp >= xpForNext(app.save.level)) {
    app.save.xp -= xpForNext(app.save.level);
    app.save.level++;
    app.save.perkPoints++;
    leveled = true;
  }
  if (leveled) {
    spawnParticles(240, 120, "#ffd166", 30, true);
    app.game.flash = 0.3;
    app.sound.play("perfect");
    showToast(`Новый уровень рыбака: ${app.save.level}! +1 очко перка (кнопка «Перки»)`, 4);
    persist();
    app.requestInterfaceUpdate(true);
  }
}

/**
 * Тратит очко перка на выбранную ветку дерева навыков.
 * @param {string} perkId Идентификатор перка из PERKS.
 * @returns {boolean} Удалось ли вложить очко.
 */
export function spendPerk(perkId) {
  const perk = app.save.perks[perkId];
  if (perk === undefined || perk >= 5 || app.save.perkPoints < 1) return false;
  app.save.perks[perkId]++;
  app.save.perkPoints--;
  persist();
  app.sound.play("buy");
  showToast(`Прокачано: уровень ${app.save.perks[perkId]}/5`);
  app.requestInterfaceUpdate(true);
  return true;
}
