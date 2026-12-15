import { app } from "../core/context.js";
import { rect } from "./base.js";

/**
 * Рисует локальный прямоугольник внутри трансформации рыбы.
 * @param {number} x Локальная координата.
 * @param {number} y Локальная координата.
 * @param {number} w Ширина.
 * @param {number} h Высота.
 * @param {string} color Цвет.
 */
export function rectLocal(x, y, w, h, color) {
  rect(x, y, w, h, color);
}

/**
 * Рисует пиксельную рыбу одного из шести силуэтов.
 * @param {object} fish Пойманная или справочная рыба.
 * @param {number} x Центр рыбы по горизонтали.
 * @param {number} y Центр рыбы по вертикали.
 * @param {number} [scale=1] Масштаб спрайта.
 * @param {number} [direction=1] Направление: 1 вправо, -1 влево.
 */
export function drawFish(fish, x, y, scale = 1, direction = 1) {
  if (!fish) return;
  app.ctx.save();
  app.ctx.translate(Math.round(x), Math.round(y));
  app.ctx.scale(direction * scale, scale);
  const color = fish.color || "#91b8ad";
  const dark = "#152b3c";
  const light = fish.mutation === "golden" ? "#fff0a6" : "#d9eee2";

  /** Рисует многоугольник по локальным точкам. */
  function drawPolygon(points, fillColor) {
    app.ctx.fillStyle = fillColor;
    app.ctx.beginPath();
    app.ctx.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < points.length; index++) app.ctx.lineTo(points[index][0], points[index][1]);
    app.ctx.closePath();
    app.ctx.fill();
  }

  if (fish.shape === 3) {
    drawPolygon([[-15, 0], [-9, -3], [-6, -7], [5, -7], [9, -3], [15, 0], [8, 4], [-8, 4]], dark);
    drawPolygon([[-11, 0], [-5, -4], [5, -4], [11, 0], [6, 2], [-6, 2]], color);
    rectLocal(12, 0, 12, 2, color);
    rectLocal(4, -3, 2, 2, light);
  } else if (fish.shape === 5) {
    drawPolygon([[-22, -2], [-14, -4], [8, -4], [15, -7], [19, -4], [19, 3], [13, 5], [5, 3], [-13, 3], [-22, 6], [-19, 1]], dark);
    drawPolygon([[-18, -1], [-10, -2], [9, -2], [15, -4], [16, 1], [11, 2], [4, 1], [-11, 1], [-18, 3]], color);
    rectLocal(12, -3, 2, 2, light);
    rectLocal(13, -3, 1, 1, dark);
  } else {
    const high = fish.shape === 2 ? 5 : 7;
    drawPolygon([[-8, 0], [-19, -high], [-17, -2], [-17, 2], [-19, high]], dark);
    drawPolygon([[-10, 0], [-16, -high + 2], [-15, 0], [-16, high - 2]], color);
    drawPolygon([[-10, -3], [-6, -3], [-6, -high], [5, -high], [5, -5], [10, -5], [10, -3], [13, -3], [13, 3], [9, 3], [9, 5], [4, 5], [4, high], [-6, high], [-6, 4], [-10, 4]], dark);
    drawPolygon([[-7, -2], [-4, -2], [-4, -high + 2], [4, -high + 2], [4, -3], [9, -3], [9, -1], [11, -1], [11, 2], [7, 2], [7, 3], [2, 3], [2, high - 2], [-4, high - 2], [-4, 2], [-7, 2]], color);
    drawPolygon([[-4, -high], [-1, -high - 4], [3, -high]], color);
    rectLocal(7, -3, 3, 3, light);
    rectLocal(9, -3, 1, 2, dark);
    rectLocal(-3, 2, 4, 2, light);
    if (fish.shape === 1) {
      rectLocal(-2, -high + 2, 2, 4, dark);
      rectLocal(3, -3, 2, 4, dark);
    }
    if (fish.shape === 4) {
      rectLocal(3, -high - 7, 2, 7, color);
      rectLocal(3, -high - 9, 5, 3, light);
    }
  }
  if (fish.mutation === "crystal") {
    rectLocal(-4, -11, 3, 4, "#d9ffff");
    rectLocal(1, -10, 3, 3, "#d9ffff");
  }
  app.ctx.restore();
}
