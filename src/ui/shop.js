import { UPGRADES, upgradeCost } from "../data.js";
import { app } from "../core/context.js";
import { formatNumber } from "../core/utils.js";
import { persist } from "../core/save.js";
import { setHasSave } from "../core/state.js";
import { showToast } from "../game/feedback.js";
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
 * Перерисовывает список улучшений с актуальными ценами и уровнями.
 * @param {string} [returnMode=app.game.returnMode] Режим игры после закрытия окна.
 */
export function renderShop(returnMode = app.game.returnMode) {
  const rows = UPGRADES.map((upgrade) => {
    const level = app.save.upgrades[upgrade.id];
    const maxed = level >= upgrade.max;
    const cost = maxed ? 0 : upgradeCost(upgrade, level);
    return `<div class="upgrade" data-code="buyUpgrade"><div><h3>${upgrade.name}</h3><p>${upgrade.description}</p><div class="upgrade-level">Уровень ${level}/${upgrade.max}</div></div><button type="button" data-upgrade="${upgrade.id}" ${maxed || app.save.coins < cost ? "disabled" : ""}>${maxed ? "МАКСИМУМ" : `${cost} МОНЕТ`}</button></div>`;
  }).join("");
  openModal(
    `<h2 id="modalTitle">Морская мастерская</h2><p>Баланс: <strong>${formatNumber(app.save.coins)} монет</strong>. Улучшения действуют сразу.</p><div class="upgrade-list">${rows}</div><div class="modal-actions"><button class="primary" type="button" data-close>НАЗАД К РЫБАЛКЕ</button></div>`,
    "shop",
    returnMode
  );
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
