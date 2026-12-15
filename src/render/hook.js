import { LOCATIONS } from "../data.js";
import { app } from "../core/context.js";
import { clamp } from "../core/utils.js";
import { currentWeather } from "../game/weather.js";
import { currentTimeOfDay, formatGameTime } from "../game/time-of-day.js";
import { maxDepth } from "../game/fish.js";
import { rect, text } from "./base.js";
import { drawFish } from "./fish.js";

/**
 * Рисует леску, крючок, поплавок и рыбу, связанную с ними.
 */
export function drawLineAndHook() {
  if (app.game.netCastTime > 0) drawNet();
  if (app.game.phase === "idle" || app.game.phase === "charging") return;
  const rodX = 173;
  const rodY = 30;
  app.ctx.strokeStyle = "#c5ded2";
  app.ctx.lineWidth = 1;
  app.ctx.beginPath();
  app.ctx.moveTo(rodX, rodY);
  app.ctx.lineTo(Math.round(app.game.hookX), Math.round(app.game.hookY));
  app.ctx.stroke();
  rect(app.game.hookX - 1, app.game.hookY, 3, 4, "#ef6f6c");
  if (app.game.phase === "waiting" || app.game.phase === "bite") {
    const bob = Math.round(Math.sin(app.game.elapsed * 8) * 2);
    rect(app.game.hookX - 3, app.game.hookY + 5 + bob, 6, 5, "#e8d8a0");
  }
  if (app.game.phase === "reeling") {
    const direction = Math.sin(app.game.elapsed * 7) > 0 ? 1 : -1;
    drawFish(
      app.game.fish,
      app.game.hookX + direction * 13,
      app.game.hookY + 5,
      0.8 + Math.min(0.7, app.game.fish.weight / 80),
      direction
    );
  }
  if (app.game.phase === "caught") {
    const jump = Math.sin(clamp((2.6 - app.game.catchTime) / 2.6, 0, 1) * Math.PI) * 45;
    drawFish(app.game.fish, 220, 84 - jump, app.game.fish.legendary ? 1.7 : 1.25, 1);
  }
}

/**
 * Рисует одну полоску шкалы с рамкой и подписью.
 * @param {number} x Левая координата.
 * @param {number} y Верхняя координата.
 * @param {number} w Ширина.
 * @param {number} h Высота.
 * @param {number} value Значение от 0 до 100.
 * @param {string} color Цвет заполнения.
 * @param {string} label Подпись шкалы.
 */
export function drawBar(x, y, w, h, value, color, label) {
  rect(x - 2, y - 2, w + 4, h + 4, "#09131f");
  rect(x, y, w, h, "#263b46");
  rect(x, y, w * clamp(value, 0, 100) / 100, h, color);
  text(label, x, y - 11, 7, "#e8f1df");
}

/**
 * Рисует шкалу схватки в стиле Fisch.
 * Вертикальная дорожка: зона поимки игрока (держит — поднимается) и метка рыбы,
 * которая тонет и рвётся из стороны в сторону; снизу — прогресс поимки.
 */
export function drawFightBar() {
  const fight = app.game.fight;
  const fish = app.game.fish;
  const trackX = 26;
  const trackY = 78;
  const trackH = 168;
  const trackW = 12;

  // Панель и дорожка.
  rect(0, trackY - 16, 76, trackH + 46, "rgba(9,19,31,0.9)");
  rect(trackX - 2, trackY - 2, trackW + 4, trackH + 4, "#09131f");
  rect(trackX, trackY, trackW, trackH, "#1c3542");

  // Зона поимки.
  const zoneTop = trackY + fight.zoneY * trackH;
  const zoneHeight = fight.zoneH * trackH;
  rect(trackX - 1, zoneTop - 1, trackW + 2, zoneHeight + 2, "#0f2c28");
  rect(trackX, zoneTop, trackW, zoneHeight, "#70d6a5");
  rect(trackX, zoneTop, trackW, 2, "#d9f3e9");

  // Метка рыбы на шкале.
  const fishY = trackY + fight.fishY * trackH;
  const inside = fight.fishY >= fight.zoneY && fight.fishY <= fight.zoneY + fight.zoneH;
  drawFish(fish, trackX + trackW / 2, fishY, 0.42, fight.fishVel > 0.05 ? -1 : 1);

  // Прогресс поимки под дорожкой.
  rect(trackX - 2, trackY + trackH + 8, trackW + 4, 8, "#09131f");
  rect(trackX, trackY + trackH + 10, trackW, 4, "#263b46");
  rect(trackX, trackY + trackH + 10, trackW * clamp(fight.progress, 0, 1), 4, inside ? "#ffd166" : "#ef6f6c");

  text("ВЫВАЖИВАНИЕ", 38, trackY - 10, 6, "#e8f1df", "center");
  text(`${Math.round(fight.progress * 100)}%`, 38, trackY + trackH + 24, 7, "#ffd166", "center");
  if (fight.check?.heavy) text("ТЯЖЕЛЕЕ СНАСТИ!", 38, trackY + trackH + 34, 5, "#ef6f6c", "center");
}

/**
 * Рисует интерфейс прямо на игровом Canvas: шкалу, глубину и состояние вываживания.
 */
export function drawGameplayUI() {
  if (app.game.mode === "title") return;
  const location = LOCATIONS[app.save.location];
  text(location.short, 10, 9, 8, location.accent);
  text(`${formatGameTime()} · ${currentTimeOfDay().name.toUpperCase()}`, 240, 9, 7, "#d5e5d8", "center");
  text(currentWeather().name.toUpperCase(), 470, 9, 7, "#d5e5d8", "right");
  if (app.game.phase === "charging") {
    rect(80, 224, 320, 29, "#09131f");
    rect(84, 228, 312, 21, "#203e4b");
    rect(369, 232, 23, 13, app.game.meter >= 97 ? "#fff0a6" : "#70d6a5");
    rect(100, 234, 280, 6, "#375b64");
    rect(364, 232, 16, 10, "#ffd166");
    const marker = 100 + app.game.meter * 2.8;
    rect(marker - 2, 228, 5, 18, "#ef6f6c");
    text(`${Math.round(app.game.meter)}%`, 240, 211, 9, app.game.meter >= 97 ? "#ffd166" : "#e8f1df", "center");
    text("ЦЕЛЬ 100%", 385, 215, 7, "#ffd166", "right");
  }
  if (app.game.depth > 0 && app.game.phase !== "caught") {
    rect(455, 102, 2, 130, "#527586");
    const markerY = 102 + app.game.depth / maxDepth() * 130;
    rect(450, markerY, 12, 2, "#ffd166");
    text(`${app.game.depth}М`, 447, markerY - 3, 6, "#e8f1df", "right");
  }
  if (app.game.phase === "bite") {
    const pulse = Math.floor(app.game.elapsed * 10) % 2;
    text("!", app.game.hookX, app.game.hookY - 30 - pulse * 3, 22, "#ffd166", "center");
    text("ПОДСЕЧЬ", app.game.hookX, app.game.hookY - 42, 8, "#e8f1df", "center");
  }
  if (app.game.phase === "reeling" && app.game.fight) {
    drawFightBar();
  }
  if (app.game.phase === "caught" && app.game.fish) {
    text(
      app.game.fish.name.toUpperCase(),
      240,
      184,
      app.game.fish.name.length > 22 ? 9 : 11,
      app.game.fish.legendary ? "#ffd166" : "#e8f1df",
      "center"
    );
    text(`${app.game.fish.weight.toFixed(2)} КГ · ${app.game.fish.mutationName.toUpperCase()}`, 240, 200, 7, "#c4d9cf", "center");
  }
}

/**
 * Рисует автоматическую сеть: полотно от лодки плавно опускается на глубину.
 */
function drawNet() {
  const x = 300;
  const top = 88;
  const progress = 1 - clamp(app.game.netCastTime / 2.2, 0, 1);
  const bottom = Math.round(top + 150 * progress);
  const sway = app.reducedMotion ? 0 : Math.round(Math.sin(app.game.elapsed * 2.2) * 3);
  app.ctx.globalAlpha = 0.75;
  app.ctx.strokeStyle = "#c5ded2";
  app.ctx.lineWidth = 1;
  for (let offset = -16; offset <= 16; offset += 8) {
    app.ctx.beginPath();
    app.ctx.moveTo(x + offset * 0.4, top);
    app.ctx.lineTo(x + offset + sway, bottom);
    app.ctx.stroke();
  }
  for (let y = top + 8; y < bottom; y += 9) {
    const spread = 0.4 + ((y - top) / Math.max(1, bottom - top)) * 0.6;
    app.ctx.beginPath();
    app.ctx.moveTo(x - 16 * spread + sway * 0.5, y);
    app.ctx.lineTo(x + 16 * spread + sway * 0.5, y);
    app.ctx.stroke();
  }
  app.ctx.globalAlpha = 1;
  rect(x - 18 + sway, bottom - 2, 36, 3, "#8fb8a8");
}
