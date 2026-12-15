/**
 * Ограничивает число заданным диапазоном.
 * @param {number} value Проверяемое значение.
 * @param {number} min Нижняя граница.
 * @param {number} max Верхняя граница.
 * @returns {number} Значение внутри диапазона.
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Форматирует число для русскоязычного интерфейса.
 * @param {number} value Исходное число.
 * @returns {string} Число без дробной части с разделителями разрядов.
 */
export function formatNumber(value) {
  return Math.floor(value).toLocaleString("ru-RU");
}
