import { FISH, LOCATIONS, UPGRADES } from "../data.js";
import { app } from "./context.js";
import { STORAGE_KEY, VERSION } from "./constants.js";
import { clamp } from "./utils.js";

/**
 * Создаёт новое пустое сохранение.
 * @returns {object} Начальное состояние прогресса игрока.
 */
export function freshSave() {
  return {
    version: VERSION,
    score: 0,
    coins: 0,
    totalCaught: 0,
    bestWeight: 0,
    unlocked: LOCATIONS.map((location, index) => index === 0),
    location: 0,
    upgrades: Object.fromEntries(UPGRADES.map((upgrade) => [upgrade.id, 0])),
    discovered: [],
    records: {},
    hold: [],
    tool: "rod",
    xp: 0,
    level: 1,
    perkPoints: 0,
    perks: Object.fromEntries(["grip", "luck", "patience", "endurance"].map((id) => [id, 0])),
    lastCatch: null,
    kingCaught: false,
    sound: true
  };
}

/**
 * Загружает и проверяет сохранение из localStorage.
 * Некорректные поля заменяются безопасными значениями.
 * @returns {object} Проверенное состояние прогресса.
 */
export function loadSave() {
  const clean = freshSave();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!raw || raw.version !== VERSION) return clean;
    for (const key of ["score", "coins", "totalCaught", "bestWeight"]) {
      if (Number.isFinite(raw[key]) && raw[key] >= 0) clean[key] = raw[key];
    }
    clean.location = clamp(Number(raw.location) || 0, 0, LOCATIONS.length - 1);
    clean.unlocked = LOCATIONS.map((location, index) => Boolean(raw.unlocked?.[index]) || index === 0);
    if (!clean.unlocked[clean.location]) clean.location = 0;
    for (const upgrade of UPGRADES) {
      clean.upgrades[upgrade.id] = clamp(Math.floor(Number(raw.upgrades?.[upgrade.id]) || 0), 0, upgrade.max);
    }
    clean.tool = raw.tool === "net" && clean.upgrades.net > 0 ? "net" : "rod";
    clean.level = clamp(Math.floor(Number(raw.level) || 1), 1, 99);
    clean.xp = Math.max(0, Math.floor(Number(raw.xp) || 0));
    clean.perkPoints = Math.max(0, Math.floor(Number(raw.perkPoints) || 0));
    for (const perkId of Object.keys(clean.perks)) {
      clean.perks[perkId] = clamp(Math.floor(Number(raw.perks?.[perkId]) || 0), 0, 5);
    }
    clean.kingCaught = Boolean(raw.kingCaught);
    clean.sound = raw.sound !== false;
    clean.discovered = Array.isArray(raw.discovered)
      ? [...new Set(raw.discovered.filter((id) => FISH.some((fish) => fish.id === id)))]
      : [];
    clean.records = raw.records && typeof raw.records === "object" ? raw.records : {};
    clean.hold = Array.isArray(raw.hold)
      ? raw.hold
          .filter((entry) => entry && typeof entry.id === "string" && Number.isFinite(entry.price))
          .slice(-120)
      : [];
    if (raw.lastCatch && typeof raw.lastCatch.name === "string") {
      clean.lastCatch = raw.lastCatch;
      if (!clean.discovered.includes(raw.lastCatch.id)) clean.discovered.push(raw.lastCatch.id);
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return clean;
}

/**
 * Сохраняет текущий прогресс игрока.
 * Ошибка записи показывается как временное уведомление.
 */
export function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(app.save));
  } catch {
    app.showToast?.("Не удалось сохранить прогресс");
  }
}
