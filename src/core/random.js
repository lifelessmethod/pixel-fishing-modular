let seed = 1;

/**
 * Инициализирует генератор случайных чисел.
 * @param {number} value Начальное значение генератора.
 */
export function initRandom(value) {
  seed = (Number(value) || 1) >>> 0;
}

/**
 * Задаёт новое начальное значение генератора.
 * Используется при полном перезапуске игры.
 * @param {number} value Новое значение генератора.
 */
export function setRandomSeed(value) {
  seed = (Number(value) || 1) >>> 0;
}

/**
 * Возвращает следующее число от 0 до 1.
 * Генератор Mulberry32 делает случайные события воспроизводимыми по seed.
 * @returns {number} Случайное значение из интервала [0, 1).
 */
export function random() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
