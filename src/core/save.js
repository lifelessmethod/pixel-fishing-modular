import { FISH, LOCATIONS, RARITIES, UPGRADES } from "../data.js";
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
 * Проверяет и восстанавливает одну запись о рыбе (садок, последний улов).
 * Отбрасывает записи, которые невозможно починить, и нормализует поля,
 * без которых падает отрисовка (масса, редкость, мутация, цена).
 * @param {object} entry Сырая запись из сохранения.
 * @returns {object|null} Безопасная запись или null, если она непригодна.
 */
function sanitizeCatch(entry) {
  if (!entry || typeof entry !== "object") return null;
  const species = FISH.find((fish) => fish.id === entry.id) || null;
  const name = typeof entry.name === "string" && entry.name.trim() ? entry.name : species?.name;
  if (!name) return null;
  const rarity = RARITIES[entry.rarity] ? entry.rarity : species?.rarity;
  if (!rarity) return null;
  const weight = Number(entry.weight);
  if (!Number.isFinite(weight) || weight <= 0) return null;
  const safe = {
    ...entry,
    name,
    rarity,
    weight,
    max: Number.isFinite(Number(entry.max)) && Number(entry.max) > 0 ? Number(entry.max) : species?.max || weight,
    price: Number.isFinite(Number(entry.price)) && Number(entry.price) >= 0 ? Math.round(Number(entry.price)) : 0,
    points: Number.isFinite(Number(entry.points)) && Number(entry.points) >= 0 ? Math.round(Number(entry.points)) : 0,
    depth: Number.isFinite(Number(entry.depth)) && Number(entry.depth) >= 0 ? Math.round(Number(entry.depth)) : 0,
    mutation: typeof entry.mutation === "string" ? entry.mutation : "none",
    mutationName: typeof entry.mutationName === "string" ? entry.mutationName : "",
    shape: Number.isFinite(Number(entry.shape)) ? Number(entry.shape) : species?.shape || 0,
    color: typeof entry.color === "string" ? entry.color : species?.color || "#8fb8a8",
    legendary: Boolean(entry.legendary) || Boolean(species?.legendary),
    difficulty: Number.isFinite(Number(entry.difficulty)) ? Number(entry.difficulty) : species?.difficulty || 1,
    isNew: Boolean(entry.isNew)
  };
  return safe;
}

/**
 * Проверяет запись журнала: счётчик пойманных и рекордную массу.
 * @param {object} value Сырое значение записи.
 * @returns {object|null} Нормализованная запись или null.
 */
function sanitizeRecord(value) {
  if (!value || typeof value !== "object") return null;
  const count = Math.floor(Number(value.count));
  const maxWeight = Number(value.maxWeight);
  if (!Number.isFinite(count) || count < 0 || !Number.isFinite(maxWeight) || maxWeight < 0) return null;
  return { count, maxWeight };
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
    clean.records = {};
    if (raw.records && typeof raw.records === "object" && !Array.isArray(raw.records)) {
      for (const [id, value] of Object.entries(raw.records)) {
        const record = sanitizeRecord(value);
        if (record && FISH.some((fish) => fish.id === id)) clean.records[id] = record;
      }
    }
    clean.hold = Array.isArray(raw.hold)
      ? raw.hold.map(sanitizeCatch).filter(Boolean).slice(-120)
      : [];
    const lastCatch = sanitizeCatch(raw.lastCatch);
    if (lastCatch) {
      clean.lastCatch = lastCatch;
      if (!clean.discovered.includes(lastCatch.id) && FISH.some((fish) => fish.id === lastCatch.id)) {
        clean.discovered.push(lastCatch.id);
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      /* перезапись необязательна: игра работает и с исправленным объектом в памяти */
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
