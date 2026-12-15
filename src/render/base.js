import { app } from "../core/context.js";

/**
 * Рисует один пиксельный прямоугольник в активном Canvas-контексте.
 * @param {number} x Левая координата.
 * @param {number} y Верхняя координата.
 * @param {number} w Ширина.
 * @param {number} h Высота.
 * @param {string} color Цвет заливки.
 */
export function rect(x, y, w, h, color) {
  app.ctx.fillStyle = color;
  app.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/**
 * Рисует текст в пиксельном моноширинном стиле с тёмной обводкой.
 * @param {string} value Выводимый текст.
 * @param {number} x Горизонтальная координата.
 * @param {number} y Вертикальная координата.
 * @param {number} [size=8] Размер шрифта.
 * @param {string} [color="#e8f1df"] Цвет текста.
 * @param {CanvasTextAlign} [align="left"] Способ выравнивания.
 */
export function text(value, x, y, size = 8, color = "#e8f1df", align = "left") {
  app.ctx.font = `bold ${size}px "Courier New", monospace`;
  app.ctx.textAlign = align;
  app.ctx.textBaseline = "top";
  app.ctx.fillStyle = "#07131f";
  app.ctx.fillText(value, Math.round(x) + 1, Math.round(y) + 1);
  app.ctx.fillStyle = color;
  app.ctx.fillText(value, Math.round(x), Math.round(y));
}
