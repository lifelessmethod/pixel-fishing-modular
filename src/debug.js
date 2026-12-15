import { FISH, LOCATIONS, xpForNext } from "./data.js";
import { netInterval } from "./game/game-flow.js";
import { app } from "./core/context.js";
import { clamp } from "./core/utils.js";
import { persist } from "./core/save.js";
import { resetFishing } from "./game/feedback.js";
import { buildCatch, createFish } from "./game/fish.js";
import { doAction, landFish } from "./game/game-flow.js";
import { setWeather, currentWeather } from "./game/weather.js";
import { currentTimeOfDay, setTimeOfDay } from "./game/time-of-day.js";

/**
 * Создаёт стабильный объект для автоматических проверок игры.
 * @returns {object} Текущие режим, фаза и основные счётчики.
 */
function createProbe() {
  return {
    mode: app.game.mode,
    phase: app.game.phase,
    meter: app.game.meter,
    accuracy: app.game.accuracy,
    depth: app.game.depth,
    fight: app.game.fight
      ? {
          progress: app.game.fight.progress,
          fishY: app.game.fight.fishY,
          zoneY: app.game.fight.zoneY,
          zoneH: app.game.fight.zoneH
        }
      : null,
    score: app.save.score,
    coins: app.save.coins,
    caught: app.save.totalCaught,
    hold: app.save.hold.length,
    location: app.save.location,
    upgrades: { ...app.save.upgrades },
    fps: app.game.fps,
    weather: currentWeather().id,
    weatherTime: app.game.weatherTime,
    time: app.game.timeHours,
    timeOfDay: currentTimeOfDay().id,
    discovered: [...app.save.discovered],
    records: { ...app.save.records },
    particles: app.particles.reduce((sum, particle) => sum + (particle.active ? 1 : 0), 0),
    locations: LOCATIONS.length,
    fishCount: FISH.length,
    netCooldown: Math.round(app.game.netCooldown * 10) / 10,
    netCasting: app.game.netCastTime > 0,
    level: app.save.level,
    xp: app.save.xp,
    perkPoints: app.save.perkPoints,
    perks: { ...app.save.perks }
  };
}

/**
 * Подключает отладочную панель только по явному параметру ?test=1.
 */
export function createDebugHooks() {
  window.__gameProbe = createProbe;
  if (app.query.get("test") !== "1") return;
  window.__gameDebug = {
    /** Выполняет стандартное игровое действие. */ action: doAction,
    /** Устанавливает значение шкалы точности во время заброса. */
    setMeter(value) {
      if (app.game.phase === "charging") app.game.meter = clamp(value, 0, 100);
    },
    /** Немедленно переводит ожидание в фазу клёва. */
    forceBite() {
      if (["waiting", "casting"].includes(app.game.phase)) {
        app.game.phase = "bite";
        app.game.biteWindow = 2;
      }
    },
    /** Создаёт и сразу засчитывает рыбу выбранной редкости. */
    forceCatch(rarity = "common") {
      if (app.game.mode !== "playing") return;
      const species =
        FISH.find((fish) => fish.rarity === rarity && fish.location === app.save.location) ||
        FISH.find((fish) => fish.location === app.save.location);
      app.game.fish = buildCatch(species, Math.max(app.game.depth, species.minDepth));
      app.game.depth = Math.max(app.game.depth, species.minDepth);
      landFish();
    },
    /** Добавляет монеты к текущему балансу. */
    addCoins(value) {
      app.save.coins += value;
      persist();
      app.requestInterfaceUpdate(true);
    },
    /** Задаёт общее количество пойманных рыб. */
    setCaught(value) {
      app.save.totalCaught = value;
      persist();
      app.requestInterfaceUpdate(true);
    },
    /** Открывает локацию и делает её активной. */
    setLocation(index) {
      app.save.unlocked[index] = true;
      app.save.location = index;
      setWeather("clear", false);
      resetFishing();
      app.requestInterfaceUpdate(true);
    },
    /** Принудительно устанавливает погоду текущей локации. */
    setWeather(id) {
      setWeather(id, false);
    },
    /** Принудительно устанавливает время суток для визуальных проверок. */
    setTime(hours) {
      setTimeOfDay(hours);
    },
    /** Почти обнуляет таймер погодного события. */
    tickWeather() {
      app.game.weatherTime = 0.02;
    },
    /** Генерирует выборку видов рыб для проверки вероятностей. */
    sampleSpecies(depth, count = 100) {
      return Array.from({ length: count }, () => createFish(depth).id);
    },
    /** Немедленно создаёт условия победы. */
    win() {
      app.game.fish = buildCatch(FISH.find((fish) => fish.legendary), 100);
      landFish();
      app.game.catchTime = 0.02;
    },
    /** Покупает уровень сети напрямую (для проверки автолова). */
    setNetLevel(level) {
      app.save.upgrades.net = clamp(Math.floor(level), 0, 7);
      if (app.save.upgrades.net < 1) {
        app.game.netCastTime = 0;
      } else {
        app.game.netCooldown = netInterval(app.save.upgrades.net);
      }
      persist();
      app.requestInterfaceUpdate(true);
    },
    /** Форсирует бросок сети уже на следующем шаге цикла. */
    forceNetCast() {
      app.game.netCooldown = 0.01;
      app.game.netCastTime = 0;
    },
    /** Начисляет опыт напрямую (для проверки уровней и перков). */
    addXp(value) {
      const s = app.save;
      s.xp += Math.max(0, Math.floor(value));
      while (s.xp >= xpForNext(s.level)) {
        s.xp -= xpForNext(s.level);
        s.level++;
        s.perkPoints++;
      }
      persist();
      app.requestInterfaceUpdate(true);
    },
    /** Возвращает внутренние объекты состояния для диагностики. */
    snapshot: () => ({ game: app.game, save: app.save })
  };
}
