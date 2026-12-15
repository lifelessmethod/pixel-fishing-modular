import { FISH, MUTATIONS, RARITIES } from "../data.js";
import { app } from "../core/context.js";
import { random } from "../core/random.js";
import { currentWeather } from "./weather.js";
import { currentTimeOfDay } from "./time-of-day.js";

/**
 * Возвращает максимальную глубину, доступную текущему удилищу.
 * @returns {number} Предельная глубина в метрах.
 */
export function maxDepth() {
  return 55 + app.save.upgrades.rod * 10;
}

/**
 * Выбирает мутацию рыбы с учётом уровня приманки.
 * @returns {object} Выпавшая мутация.
 */
export function chooseMutation() {
  let roll = random() - app.save.upgrades.lure * 0.009;
  for (let index = MUTATIONS.length - 1; index >= 1; index--) {
    if (roll < MUTATIONS[index].chance) return MUTATIONS[index];
  }
  return MUTATIONS[0];
}

/**
 * Собирает полное описание пойманного экземпляра.
 * Масса, мутация, редкость и глубина превращаются в очки.
 * @param {object} species Исходный вид рыбы.
 * @param {number} depth Глубина заброса в метрах.
 * @returns {object} Пойманная рыба с наградой.
 */
export function buildCatch(species, depth) {
  const weight = species.min + (species.max - species.min) * (0.12 + Math.pow(random(), 1.8) * 0.88);
  const mutation = chooseMutation();
  const rarity = RARITIES[species.rarity];
  const points = Math.round(
    species.base * (0.65 + weight / species.max) * rarity.multiplier * mutation.multiplier * (1 + depth / 170)
  );
  return {
    id: species.id,
    name: species.name,
    rarity: species.rarity,
    rarityName: rarity.name,
    weight,
    max: species.max,
    points,
    mutation: mutation.id,
    mutationName: mutation.name,
    depth: Math.round(depth),
    color: mutation.color || species.color,
    shape: species.shape,
    difficulty: species.difficulty,
    legendary: Boolean(species.legendary)
  };
}

/**
 * Определяет размерный класс экземпляра по его массе относительно максимума вида.
 * От класса зависит сложность вываживания: крупные особи сопротивляются сильнее.
 * @param {object} fish Пойманная рыба с полями weight и max.
 * @returns {object} Класс размера: id и русское название.
 */
export function sizeClass(fish) {
  const ratio = fish.max > 0 ? fish.weight / fish.max : 0;
  if (ratio >= 0.92) return { id: "trophy", name: "Трофейный" };
  if (ratio >= 0.7) return { id: "large", name: "Крупный" };
  if (ratio >= 0.4) return { id: "medium", name: "Средний" };
  return { id: "small", name: "Мелкий" };
}

/**
 * Создаёт рыбу для подсечки на выбранной глубине.
 * Погода и приманка меняют веса видов и шанс легендарной рыбы.
 * @param {number} depth Глубина нахождения приманки.
 * @returns {object} Сгенерированная рыба.
 */
export function createFish(depth) {
  const location = app.save.location;
  const weather = currentWeather();
  const phase = currentTimeOfDay().id;
  const candidates = FISH.filter(
    (fish) =>
      fish.location === location &&
      !fish.legendary &&
      fish.minDepth <= depth &&
      (!fish.time || fish.time === phase)
  );
  const available = candidates.length
    ? candidates
    : FISH.filter(
        (fish) =>
          fish.location === location &&
          !fish.legendary &&
          fish.minDepth === 0 &&
          (!fish.time || fish.time === phase)
      );
  const kingBonus = weather.fish.includes("king") ? 3.5 : 1;
  if (location === 2 && depth >= 96 && random() < (0.025 + app.save.upgrades.lure * 0.01) * kingBonus) {
    return buildCatch(FISH.find((fish) => fish.legendary), depth);
  }
  const weights = { common: 58, uncommon: 25, rare: 10, epic: 3.5, mythic: 0.9 };
  const weightFor = (fish) =>
    (weights[fish.rarity] + (fish.rarity === "common" ? 0 : app.save.upgrades.lure * 1.4)) *
    (fish.rarity === "common" ? 1 : 1 + app.save.perks.luck * 0.15) *
    (weather.fish.includes(fish.id) ? 5 : 1);
  let total = 0;
  for (const fish of available) total += weightFor(fish);
  let roll = random() * total;
  let selected = available[0];
  for (const fish of available) {
    roll -= weightFor(fish);
    if (roll <= 0) {
      selected = fish;
      break;
    }
  }
  return buildCatch(selected, depth);
}
