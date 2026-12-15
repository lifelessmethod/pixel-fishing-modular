import { UPGRADES, upgradeCost, RARITIES } from "../data.js";
import { app } from "../core/context.js";
import { formatNumber } from "../core/utils.js";
import { persist } from "../core/save.js";
import { setHasSave } from "../core/state.js";
import { showToast } from "../game/feedback.js";
import { sizeClass } from "../game/fish.js";
import { openModal } from "./modal.js";

/**
 * Открывает мастерскую улучшений снастей.
 */
export function openShop() {
  if (app.game.mode === "victory") return;
  const returnMode = app.game.mode;
  app.game.mode = "modal";
  renderShop(returnMode);
}

/**
 * Перерисовывает окно магазина: продажа рыбы из садка и покупка снастей.
 * @param {string} [returnMode=app.game.returnMode] Режим игры после закрытия окна.
 */
export function renderShop(returnMode = app.game.returnMode) {
  const holdValue = app.save.hold.reduce((sum, entry) => sum + entry.price, 0);
  const holdRows = app.save.hold.length
    ? `<div class="hold-list">${app.save.hold.map((entry, index) =>
        `<div class="hold-row"><div class="hold-info"><span class="hold-name">${entry.name}${entry.isNew ? ' <span class="tag" style="color:var(--accent)">новый вид ×2</span>' : ""}</span><span class="hold-meta">${RARITIES[entry.rarity].name} · ${sizeClass(entry).name.toLowerCase()} · ${entry.weight.toFixed(2)} кг${entry.mutation !== "none" ? ` · ${entry.mutationName}` : ""}</span></div><span class="hold-price">+${formatNumber(entry.price)}</span><button type="button" data-sell="${index}" data-code="sellFish">ПРОДАТЬ</button></div>`
      ).join("")}</div><div class="modal-actions"><button type="button" data-sellall ${holdValue <= 0 ? "disabled" : ""}>ПРОДАТЬ ВСЁ · +${formatNumber(holdValue)} МОНЕТ</button></div>`
    : `<p class="hold-empty">Садок пуст. Пойманная рыба попадает сюда, а монеты начисляются только за продажу. За новый вид — двойная цена.</p>`;
  const rows = UPGRADES.map((upgrade) => {
    const level = app.save.upgrades[upgrade.id];
    const maxed = level >= upgrade.max;
    const cost = maxed ? 0 : upgradeCost(upgrade, level);
    return `<div class="upgrade" data-code="buyUpgrade"><div><h3>${upgrade.name}</h3><p>${upgrade.description}</p><div class="upgrade-level">Уровень ${level}/${upgrade.max}</div></div><button type="button" data-upgrade="${upgrade.id}" ${maxed || app.save.coins < cost ? "disabled" : ""}>${maxed ? "МАКСИМУМ" : `${cost} МОНЕТ`}</button></div>`;
  }).join("");
  openModal(
    `<h2 id="modalTitle">Рыбный рынок</h2><p>Баланс: <strong>${formatNumber(app.save.coins)} монет</strong>.</p><h3 class="section-title">Садок · ${app.save.hold.length} рыб</h3>${holdRows}<h3 class="section-title">Снасти</h3><div class="upgrade-list">${rows}</div><div class="modal-actions"><button class="primary" type="button" data-close>НАЗАД К РЫБАЛКЕ</button></div>`,
    "shop",
    returnMode
  );
}

/**
 * Продаёт одну рыбу из садка по индексу и начисляет монеты.
 * @param {number} index Позиция рыбы в садке.
 */
export function sellFish(index) {
  const entry = app.save.hold[index];
  if (!entry) return;
  app.save.hold.splice(index, 1);
  app.save.coins += entry.price;
  setHasSave(true);
  persist();
  app.sound.play("buy");
  showToast(`Продано: ${entry.name} · +${formatNumber(entry.price)} монет`);
  renderShop(app.game.returnMode);
  app.requestInterfaceUpdate(true);
}

/**
 * Продаёт всю рыбу из садка одной сделкой.
 */
export function sellAllHold() {
  if (!app.save.hold.length) return;
  const total = app.save.hold.reduce((sum, entry) => sum + entry.price, 0);
  app.save.hold = [];
  app.save.coins += total;
  setHasSave(true);
  persist();
  app.sound.play("rare");
  showToast(`Садок продан: +${formatNumber(total)} монет`);
  renderShop(app.game.returnMode);
  app.requestInterfaceUpdate(true);
}

/**
 * Покупает улучшение, если у игрока хватает монет и есть свободный уровень.
 * @param {string} id Идентификатор ветки улучшения.
 */
export function buyUpgrade(id) {
  const upgrade = UPGRADES.find((item) => item.id === id);
  if (!upgrade) return;
  const level = app.save.upgrades[id];
  if (level >= upgrade.max) return;
  const cost = upgradeCost(upgrade, level);
  if (app.save.coins < cost) {
    showToast("Недостаточно монет");
    return;
  }
  app.save.coins -= cost;
  app.save.upgrades[id]++;
  setHasSave(true);
  persist();
  app.sound.play("buy");
  renderShop(app.game.returnMode);
  app.requestInterfaceUpdate(true);
}
