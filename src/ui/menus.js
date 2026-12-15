import { app } from "../core/context.js";
import { STORAGE_KEY } from "../core/constants.js";
import { formatNumber } from "../core/utils.js";
import { freshSave } from "../core/save.js";
import { setHasSave, setSave } from "../core/state.js";
import { setRandomSeed } from "../core/random.js";
import { showToast, resetFishing } from "../game/feedback.js";
import { setWeather } from "../game/weather.js";
import { openModal, closeModal } from "./modal.js";

/**
 * Открывает окно паузы и останавливает игровой ввод.
 */
export function openPause() {
  if (app.game.mode !== "playing") return;
  app.game.mode = "paused";
  app.game.inputHeld = false;
  openModal(
    `<h2 id="modalTitle">Пауза</h2><p>Рыбалка, погода и время суток остановлены.</p><div class="modal-actions"><button class="primary" type="button" data-resume>ПРОДОЛЖИТЬ</button><button type="button" data-shop>МАГАЗИН</button><button type="button" data-perks-open>ПЕРКИ</button><button class="danger" type="button" data-restart>ПЕРЕЗАПУСК</button></div>`,
    "pause",
    "playing"
  );
}

/**
 * Открывает подтверждение полного удаления прогресса.
 */
export function openRestart() {
  if (app.game.mode === "title" && !app.hasSave) return;
  const returnMode = app.game.mode;
  app.game.mode = "modal";
  app.game.inputHeld = false;
  openModal(
    `<h2 id="modalTitle">Начать заново?</h2><p>Все очки, монеты, улов, локации и улучшения будут удалены. Это действие нельзя отменить.</p><div class="modal-actions"><button class="danger" type="button" data-confirm-restart>УДАЛИТЬ ПРОГРЕСС</button><button class="primary" type="button" data-close>ОТМЕНА</button></div>`,
    "restart",
    returnMode
  );
}

/**
 * Полностью удаляет сохранение и начинает новую игру.
 */
export function confirmRestart() {
  localStorage.removeItem(STORAGE_KEY);
  setSave(freshSave());
  setHasSave(false);
  app.sound.enabled = true;
  setRandomSeed((Date.now() ^ 0x9e3779b9) >>> 0);
  app.game.mode = "playing";
  setWeather("clear", false);
  resetFishing();
  closeModal(false);
  app.ui.title.hidden = true;
  app.requestInterfaceUpdate(true);
  showToast("Новая игра начата");
}

/**
 * Показывает экран победы с итоговой статистикой экспедиции.
 */
export function openVictory() {
  openModal(
    `<h2 id="modalTitle">Легенда поймана!</h2><p>Король глубин на борту. Экспедиция завершена, но ты можешь продолжить ловлю, собирать мутации и ставить рекорды.</p><div class="result-grid"><div class="result-cell"><b>${formatNumber(app.save.score)}</b><span>ВСЕГО ОЧКОВ</span></div><div class="result-cell"><b>${app.save.totalCaught}</b><span>ВСЕГО РЫБ</span></div><div class="result-cell"><b>${app.save.bestWeight.toFixed(1)}</b><span>РЕКОРД, КГ</span></div></div><div class="modal-actions"><button class="primary" type="button" data-continue>ПРОДОЛЖИТЬ ЛОВЛЮ</button><button type="button" data-title>В ГЛАВНОЕ МЕНЮ</button></div>`,
    "victory",
    "victory"
  );
}
