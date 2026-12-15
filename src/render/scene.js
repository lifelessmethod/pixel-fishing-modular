import { LOCATIONS } from "../data.js";
import { app } from "../core/context.js";
import { rect } from "./base.js";

/**
 * Рисует небо, воду, волны и декорации активной локации.
 */
export function drawBackground() {
  const location = LOCATIONS[app.save.location];
  rect(0, 0, 480, 44, location.sky[0]);
  rect(0, 44, 480, 42, location.sky[1]);
  if (app.save.location === 2) {
    for (let index = 0; index < 18; index++) {
      rect((index * 71 + 23) % 470, 8 + (index * 17) % 43, index % 4 === 0 ? 2 : 1, 1, "#cbd5cf");
    }
    rect(390, 18, 19, 12, "#d8d8c5");
    rect(386, 22, 27, 8, "#d8d8c5");
    rect(390, 30, 19, 3, "#7b7890");
  } else {
    const drift = app.reducedMotion ? 0 : (app.game.elapsed * 2) % 540;
    for (let index = 0; index < 3; index++) {
      const x = ((index * 183 + 25 - drift + 540) % 540) - 30;
      const y = 18 + index * 11;
      rect(x, y, 35, 5, "#e9edd9");
      rect(x + 7, y - 4, 18, 4, "#e9edd9");
      rect(x + 12, y + 5, 28, 3, "#b7d5c9");
    }
  }
  rect(16, 69, 65, 5, "#527d75");
  rect(28, 64, 35, 5, "#527d75");
  rect(41, 60, 12, 4, "#527d75");
  rect(390, 72, 60, 4, "#527d75");
  rect(411, 67, 22, 5, "#527d75");
  rect(0, 82, 480, 48, location.water[0]);
  rect(0, 130, 480, 65, location.water[1]);
  rect(0, 195, 480, 75, location.water[2]);
  const waveOffset = app.reducedMotion ? 0 : Math.floor(app.game.elapsed * 8) % 24;
  for (let x = -24; x < 500; x += 24) {
    rect(x + waveOffset, 84, 12, 2, "#9ed6cc");
    rect(x + 8 - waveOffset, 91, 9, 1, "#4b9fa2");
    rect(x + 4 - waveOffset, 111, 7, 1, "#2e7380");
    rect(x + 14 + waveOffset, 143, 8, 1, "#20526a");
  }
  app.ctx.globalAlpha = 0.09;
  for (let index = 0; index < 5; index++) {
    app.ctx.fillStyle = "#d9f3df";
    app.ctx.beginPath();
    app.ctx.moveTo(60 + index * 95, 90);
    app.ctx.lineTo(15 + index * 100, 240);
    app.ctx.lineTo(42 + index * 100, 240);
    app.ctx.closePath();
    app.ctx.fill();
  }
  app.ctx.globalAlpha = 1;
  if (app.save.location === 1) drawReef();
  if (app.save.location === 2) drawAbyssRocks();
}

/**
 * Рисует кораллы на дне Кораллового рифа.
 */
export function drawReef() {
  for (let index = 0; index < 9; index++) {
    const x = 12 + index * 58;
    const height = 8 + (index * 7) % 16;
    const color = index % 2 ? "#9b6170" : "#527c70";
    rect(x, 264 - height, 5, height, color);
    rect(x - 4, 258 - height, 5, 4, color);
    rect(x + 4, 253 - height, 5, 5, color);
  }
}

/**
 * Рисует тёмные камни Северной бездны.
 */
export function drawAbyssRocks() {
  for (let index = 0; index < 11; index++) {
    const x = index * 48 - 8;
    const height = 7 + (index * 13) % 21;
    rect(x, 270 - height, 32, height, "#0b172a");
    rect(x + 6, 264 - height, 18, 6, "#0b172a");
    if (index % 3 === 0) rect(x + 17, 260 - height, 2, 2, "#6aa2a0");
  }
}

/**
 * Рисует визуальный эффект активной погоды.
 */
export function drawWeather() {
  const id = app.game.weatherId;
  if (id === "rain" || id === "storm") {
    if (id === "storm") {
      app.ctx.globalAlpha = 0.22;
      rect(0, 0, 480, 270, "#071321");
      app.ctx.globalAlpha = 1;
    }
    const count = id === "storm" ? 58 : 36;
    for (let index = 0; index < count; index++) {
      const x = (index * 43 + app.game.elapsed * 47) % 520 - 20;
      const y = (index * 29 + app.game.elapsed * (id === "storm" ? 120 : 85)) % 105;
      rect(x, y, 1, id === "storm" ? 7 : 5, "#b9d8d5");
    }
  } else if (id === "cold") {
    app.ctx.globalAlpha = 0.2;
    for (let index = 0; index < 5; index++) {
      rect((index * 117 + app.game.elapsed * 5) % 560 - 60, 42 + index * 10, 100, 5, "#e3eee5");
    }
    app.ctx.globalAlpha = 1;
  } else if (id === "aurora") {
    app.ctx.globalAlpha = 0.28;
    for (let index = 0; index < 4; index++) {
      const y = 13 + index * 9 + Math.round(Math.sin(app.game.elapsed * 0.8 + index) * 3);
      rect(40 + index * 18, y, 310 - index * 30, 4, index % 2 ? "#70d6a5" : "#7cc8d8");
    }
    app.ctx.globalAlpha = 1;
  } else if (id === "bloom") {
    for (let index = 0; index < 32; index++) {
      const x = (index * 67 + 19) % 470;
      const y = 105 + ((index * 31 - app.game.elapsed * 5 + 400) % 150);
      rect(x, y, index % 4 === 0 ? 2 : 1, 1, index % 3 ? "#d8c976" : "#80d4ae");
    }
  }
}

/**
 * Рисует фоновых рыб и пузыри, придающие воде движение.
 */
export function drawAmbientLife() {
  const colors = ["#123d50", "#17495a", "#1d5160"];
  for (const fish of app.ambientFish) {
    const x = Math.round(fish.x);
    const y = Math.round(fish.y);
    const scale = fish.size;
    const color = colors[fish.tone];
    rect(x, y, 5 * scale, 2 * scale, color);
    rect(x + (fish.direction > 0 ? -2 * scale : 5 * scale), y - scale, 2 * scale, 4 * scale, color);
  }
  for (const bubble of app.bubbles) {
    app.ctx.strokeStyle = "#4d7e89";
    app.ctx.lineWidth = 1;
    app.ctx.strokeRect(Math.round(bubble.x), Math.round(bubble.y), bubble.size, bubble.size);
  }
}

/**
 * Рисует лодку, рыбака, удилище и флажок с учётом покачивания волны.
 */
export function drawBoat() {
  const bob = app.reducedMotion ? 0 : Math.round(Math.sin(app.game.elapsed * 2.2) * 1.5);
  const y = 77 + bob;
  rect(55, 95 + bob, 130, 3, "#174c5c");
  rect(62, y + 4, 119, 11, "#482e32");
  rect(70, y + 15, 101, 5, "#482e32");
  rect(58, y, 126, 6, "#e6b25f");
  rect(64, y + 6, 113, 7, "#a85145");
  rect(73, y + 13, 96, 4, "#713b3b");
  rect(83, y + 17, 76, 3, "#2d2931");
  rect(68, y - 2, 42, 3, "#f4d17a");
  rect(153, y - 2, 25, 3, "#f4d17a");
  rect(111, y - 28, 13, 15, "#142637");
  rect(109, y - 24, 16, 18, "#e9b84f");
  rect(112, y - 34, 11, 10, "#d99a72");
  rect(108, y - 36, 18, 4, "#f3c85c");
  rect(112, y - 39, 12, 4, "#f3c85c");
  rect(121, y - 30, 2, 2, "#172433");
  rect(108, y - 7, 6, 9, "#263e4b");
  rect(120, y - 7, 6, 9, "#263e4b");
  rect(123, y - 22, 14, 4, "#e9b84f");
  rect(135, y - 21, 4, 4, "#d99a72");
  app.ctx.strokeStyle = "#252c32";
  app.ctx.lineWidth = 2;
  app.ctx.beginPath();
  app.ctx.moveTo(136, y - 20);
  app.ctx.lineTo(173, y - 47);
  app.ctx.stroke();
  app.ctx.strokeStyle = "#d4be72";
  app.ctx.lineWidth = 1;
  app.ctx.beginPath();
  app.ctx.moveTo(137, y - 21);
  app.ctx.lineTo(173, y - 47);
  app.ctx.stroke();
  rect(134, y - 18, 5, 5, "#ef6f6c");
  rect(72, y - 26, 2, 25, "#273945");
  rect(74, y - 25, 12, 7, "#ef6f6c");
}
