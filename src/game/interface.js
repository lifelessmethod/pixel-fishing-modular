import { LOCATIONS, RARITIES, xpForNext } from "../data.js";
import { app } from "../core/context.js";
import { formatNumber } from "../core/utils.js";
import { currentWeather } from "./weather.js";
import { currentTimeOfDay, formatGameTime } from "./time-of-day.js";
import { locationButtons } from "./locations.js";
import { sizeClass } from "./fish.js";

/**
 * Обновляет карточку последнего улова в боковой панели.
 */
export function lastCatchCard() {
  const fish = app.save.lastCatch;
  if (!fish) {
    app.ui.lastCatch.innerHTML = '<div class="catch-empty">Садок пока пуст.<br>Первый заброс ждёт.</div>';
    return;
  }
  const rarity = RARITIES[fish.rarity] || RARITIES.common;
  const size = sizeClass(fish);
  app.ui.lastCatch.innerHTML = `
    <div class="catch-name">${fish.name}</div>
    <div class="catch-tags"><span class="tag" style="color:${rarity.color}">${rarity.name}</span><span class="tag">${size.name}</span>${fish.mutation !== "none" ? `<span class="tag">${fish.mutationName}</span>` : ""}</div>
    <div class="catch-details"><span>Масса: <b>${fish.weight.toFixed(2)} кг</b></span><span>Глубина: <b>${fish.depth} м</b></span><span>Цена: <b>+${formatNumber(fish.price || 0)} монет</b></span></div>
    <div class="catch-details"><span>В садке: <b>${app.save.hold.length} рыб</b> · продай в магазине</span></div>`;
}

/**
 * Возвращает название действия и подсказку для текущей фазы.
 * @returns {[string, string]} Текст кнопки и пояснение.
 */
export function phaseText() {
  const map = {
    idle: ["ЗАБРОСИТЬ УДОЧКУ", "Нажми действие, затем останови шкалу рядом со 100%."],
    charging: ["ОСТАНОВИТЬ ШКАЛУ", `Точность заброса: ${Math.round(app.game.meter)}%. Цель — 100%.`],
    casting: ["ЛЕСКА ОПУСКАЕТСЯ", `Приманка направляется на глубину ${app.game.depth} м.`],
    waiting: ["ЖДЁМ КЛЁВ", "Смотри на поплавок. При знаке ! нажми действие."],
    bite: ["ПОДСЕЧЬ!", "Клёв! Нажми действие, пока рыба не ушла."],
    reeling: [
      app.game.inputHeld ? "ЗОНА ПОДНИМАЕТСЯ" : "УДЕРЖИВАЙ ДЛЯ ПОДЪЁМА",
      "Держи рыбу в зелёной зоне: удерживай, чтобы поднять её, отпускай, чтобы опустить."
    ],
    caught: ["УЛОВ НА БОРТУ", "Награда уже добавлена в садок и статистику."]
  };
  if (app.save.tool === "net") {
    map.idle = ["ЗАКИНУТЬ СЕТЬ", `Сеть ловит сама: ${1 + app.save.upgrades.net} рыб за раз, глубина ${Math.min(125, 18 + app.save.upgrades.net * 13)} м.`];
    map.netting = [
      "СЕТЬ В ВОДЕ",
      `Вытаскивание через ${Math.ceil(app.game.netTimer)} с. Ничего нажимать не нужно.`
    ];
  }
  return map[app.game.phase] || map.idle;
}

/**
 * Обновляет счётчики, кнопки, погоду и текущую цель прогрессии.
 * @param {boolean} [force=false] Перестраивать ли зависимые списки и карточки.
 */
export function updateInterface(force = false) {
  if (!force && app.game.uiTimer > 0) return;
  app.game.uiTimer = 0.08;
  app.ui.score.textContent = formatNumber(app.save.score);
  app.ui.coins.textContent = formatNumber(app.save.coins);
  app.ui.caught.textContent = formatNumber(app.save.totalCaught);
  const weather = currentWeather();
  const time = currentTimeOfDay();
  app.ui.weather.textContent = weather.name;
  app.ui.time.textContent = formatGameTime();
  app.ui.time.setAttribute("title", time.name);
  app.ui.weatherText.innerHTML = `<strong>${weather.name}</strong> · ${time.name}, ${formatGameTime()}<br>${weather.description}. Событие действует ещё ${Math.ceil(app.game.weatherTime)} с.`;
  app.ui.depth.textContent = app.game.depth ? `${app.game.depth} м` : "—";
  app.ui.location.textContent = LOCATIONS[app.save.location].name.toUpperCase();
  const [actionText, hint] = phaseText();
  app.ui.action.textContent = actionText;
  app.ui.hint.textContent = hint;
  app.ui.action.disabled = app.game.mode !== "playing" || ["casting", "waiting", "caught", "netting"].includes(app.game.phase);
  app.ui.gear.textContent = app.save.tool === "net" ? "СНАСТЬ: СЕТЬ" : "СНАСТЬ: УДОЧКА";
  app.ui.gear.disabled = app.game.mode !== "playing";
  app.ui.gear.classList.toggle("active", app.save.tool === "net");
  app.ui.pause.disabled = app.game.mode === "title" || app.game.mode === "victory";
  const holdCount = app.save.hold.length;
  app.ui.holdBadge.hidden = holdCount === 0;
  app.ui.holdBadge.textContent = holdCount > 0 ? String(holdCount) : "";
  app.ui.level.textContent = String(app.save.level);
  const xpNeed = xpForNext(app.save.level);
  app.ui.xp.textContent = `${formatNumber(app.save.xp)}/${formatNumber(xpNeed)}`;
  app.ui.xpFill.style.width = `${Math.min(100, Math.round((app.save.xp / xpNeed) * 100))}%`;
  app.ui.perkBadge.hidden = app.save.perkPoints === 0;
  app.ui.perkBadge.textContent = app.save.perkPoints > 0 ? String(app.save.perkPoints) : "";
  app.ui.sound.textContent = app.sound.enabled ? "ЗВУК: ДА" : "ЗВУК: НЕТ";
  app.ui.sound.setAttribute("aria-pressed", String(app.sound.enabled));
  app.ui.phase.textContent = app.game.phase === "reeling" && app.game.fight
    ? `ВЫВАЖИВАНИЕ ${Math.round(app.game.fight.progress * 100)}%`
    : "ПРОБЕЛ / КЛИК — ДЕЙСТВИЕ";
  if (force) {
    locationButtons();
    lastCatchCard();
  }
  if (app.save.kingCaught) {
    app.ui.quest.innerHTML = "<strong>Король глубин пойман!</strong><br>Можно продолжать коллекцию и улучшать рекорды.";
    app.ui.questProgress.style.width = "100%";
  } else {
    const nextIndex = LOCATIONS.findIndex((location, index) => !app.save.unlocked[index]);
    if (nextIndex !== -1) {
      const target = LOCATIONS[nextIndex];
      app.ui.quest.innerHTML = `Открой <strong>${target.name}</strong>: поймай ${target.requiredCatch} рыб и накопи ${target.cost} монет.`;
      app.ui.questProgress.style.width = `${Math.round((Math.min(1, app.save.totalCaught / target.requiredCatch) * 0.5 + Math.min(1, app.save.coins / target.cost) * 0.5) * 100)}%`;
    } else if (app.save.upgrades.rod < 5) {
      app.ui.quest.innerHTML = "Улучши <strong>удилище до 5 уровня</strong>: Король глубин живёт не выше 96 метров.";
      app.ui.questProgress.style.width = `${65 + app.save.upgrades.rod * 5}%`;
    } else {
      app.ui.quest.innerHTML = "Поймай <strong>Короля глубин</strong> от 96 м. Во время северного сияния его шанс заметно выше.";
      app.ui.questProgress.style.width = "95%";
    }
  }
}
