import { app } from "../core/context.js";
import { rect } from "./base.js";
import { getTimeLighting, mixHexColors } from "./lighting.js";
import { drawExtraFloor, drawExtraGlow, drawExtraLandscape } from "./locations-extra.js";

/**
 * Рисует небо, воду, освещение и декорации активной локации.
 */
export function drawBackground() {
  const lighting = getTimeLighting();
  rect(0, 0, 480, 44, lighting.skyTop);
  rect(0, 44, 480, 42, lighting.skyBottom);
  drawStars(lighting);
  drawCelestialBody(lighting);
  drawClouds(lighting);
  drawDistantLandscape(lighting);
  drawWater(lighting);
  drawLightRays(lighting);
  drawLocationFloor(lighting);
  if (lighting.nightAlpha > 0) {
    app.ctx.globalAlpha = lighting.nightAlpha;
    rect(0, 0, 480, 270, "#071321");
    app.ctx.globalAlpha = 1;
  }
  if (app.save.location === 2) drawAbyssGlow(lighting);
  else if (app.save.location >= 3) drawExtraGlow(lighting);
}

/**
 * Рисует звёзды, видимые в тёмное время суток.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawStars(lighting) {
  if (lighting.starAlpha <= 0) return;
  app.ctx.globalAlpha = lighting.starAlpha;
  for (let index = 0; index < 34; index++) {
    const x = (index * 83 + 31) % 470;
    const y = 6 + (index * 29) % 58;
    const size = index % 7 === 0 ? 2 : 1;
    rect(x, y, size, size, index % 5 === 0 ? "#fff0a6" : "#cbd5cf");
  }
  app.ctx.globalAlpha = 1;
}

/**
 * Рисует солнце или луну в зависимости от времени суток.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawCelestialBody(lighting) {
  const x = Math.round(lighting.bodyX);
  const y = Math.round(lighting.bodyY);
  app.ctx.globalAlpha = 0.16;
  rect(x - 8, y - 8, 28, 28, lighting.bodyColor);
  app.ctx.globalAlpha = 1;
  if (lighting.celestial === "sun") {
    rect(x, y, 13, 13, lighting.bodyColor);
    rect(x + 3, y + 3, 7, 7, "#fff7c8");
    rect(x + 5, y - 6, 3, 4, lighting.bodyColor);
    rect(x + 5, y + 15, 3, 4, lighting.bodyColor);
    rect(x - 6, y + 5, 4, 3, lighting.bodyColor);
    rect(x + 15, y + 5, 4, 3, lighting.bodyColor);
  } else {
    rect(x, y, 14, 14, lighting.bodyColor);
    rect(x + 7, y - 2, 12, 14, lighting.skyTop);
    rect(x + 3, y + 3, 2, 2, "#f2edd2");
    rect(x + 8, y + 9, 2, 2, "#bfc2b2");
  }
}

/**
 * Рисует объёмные облака, окрашенные текущей фазой суток.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawClouds(lighting) {
  const count = app.save.location === 2 ? 2 : 4;
  const drift = app.reducedMotion ? 0 : (app.game.elapsed * 2) % 620;
  for (let index = 0; index < count; index++) {
    const x = ((index * 167 + 35 - drift + 620) % 620) - 55;
    const y = 15 + (index * 13) % 32;
    const width = 31 + (index % 2) * 12;
    rect(x, y + 5, width, 5, lighting.cloudShade);
    rect(x + 6, y, Math.max(12, width - 16), 6, lighting.cloud);
    rect(x + 13, y - 4, Math.max(8, width - 22), 5, lighting.cloud);
    rect(x + width - 8, y + 2, 10, 5, lighting.cloud);
  }
}

/**
 * Рисует дальний берег, скалы и силуэты для активной локации.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawDistantLandscape(lighting) {
  if (app.save.location === 1) drawReefLandscape(lighting);
  else if (app.save.location === 2) drawAbyssLandscape(lighting);
  else if (app.save.location >= 3) drawExtraLandscape(lighting);
  else drawBayLandscape(lighting);
}

/**
 * Рисует дальние острова, деревья и маяк Тихой бухты.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawBayLandscape(lighting) {
  const silhouette = mixHexColors("#527d75", lighting.skyTop, 0.22);
  const dark = mixHexColors("#355f5e", lighting.skyTop, 0.3);
  rect(16, 69, 65, 5, silhouette);
  rect(28, 64, 35, 5, silhouette);
  rect(41, 60, 12, 4, silhouette);
  rect(19, 61, 5, 8, dark);
  rect(63, 62, 4, 7, dark);
  rect(390, 72, 60, 4, silhouette);
  rect(411, 67, 22, 5, silhouette);
  rect(422, 48, 10, 24, "#e8dcc0");
  rect(420, 44, 14, 5, "#ef6f6c");
  rect(425, 40, 4, 5, "#e8dcc0");
  rect(424, 54, 6, 4, "#24354b");
  rect(424, 64, 6, 4, "#24354b");
  if (lighting.celestial === "moon") {
    app.ctx.globalAlpha = 0.5;
    rect(421, 47, 12, 2, "#ffd166");
    app.ctx.globalAlpha = 1;
  }
  rect(398, 66, 5, 6, dark);
  rect(437, 67, 5, 5, dark);
}

/**
 * Рисует тропические скалы и пальмы за горизонтом Кораллового рифа.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawReefLandscape(lighting) {
  const rock = mixHexColors("#6c5d68", lighting.skyTop, 0.2);
  const dark = mixHexColors("#453f55", lighting.skyTop, 0.28);
  rect(18, 70, 52, 5, rock);
  rect(28, 63, 26, 8, rock);
  rect(35, 56, 13, 8, dark);
  rect(88, 70, 34, 4, rock);
  rect(98, 61, 10, 10, dark);
  rect(365, 71, 83, 4, rock);
  rect(385, 61, 17, 11, dark);
  rect(420, 65, 20, 7, rock);
  rect(44, 51, 3, 14, dark);
  rect(32, 48, 15, 4, dark);
  rect(49, 45, 13, 4, dark);
  rect(397, 48, 3, 15, dark);
  rect(383, 46, 15, 4, dark);
  rect(400, 43, 15, 4, dark);
}

/**
 * Рисует холодные туманные скалы Северной бездны.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawAbyssLandscape(lighting) {
  const rock = mixHexColors("#30384f", lighting.skyTop, 0.18);
  const snow = mixHexColors("#8b94a2", lighting.skyTop, 0.2);
  rect(0, 72, 74, 5, rock);
  rect(18, 62, 31, 11, rock);
  rect(31, 54, 13, 9, rock);
  rect(34, 54, 9, 3, snow);
  rect(330, 71, 150, 6, rock);
  rect(365, 61, 42, 11, rock);
  rect(386, 53, 17, 9, rock);
  rect(389, 53, 12, 3, snow);
  rect(72, 69, 16, 3, rock);
  rect(303, 69, 18, 4, rock);
}

/**
 * Рисует поверхность, глубокие слои воды и солнечный или лунный блик.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawWater(lighting) {
  app.ctx.globalAlpha = lighting.horizonAlpha;
  rect(0, 63, 480, 22, lighting.horizonColor);
  app.ctx.globalAlpha = 1;
  rect(0, 82, 480, 48, lighting.water[0]);
  rect(0, 130, 480, 65, lighting.water[1]);
  rect(0, 195, 480, 75, lighting.water[2]);
  const highlight = mixHexColors(lighting.water[0], "#d9f3df", 0.55);
  const shadow = mixHexColors(lighting.water[1], "#061426", 0.22);
  const waveOffset = app.reducedMotion ? 0 : Math.floor(app.game.elapsed * 8) % 24;
  for (let x = -24; x < 500; x += 24) {
    rect(x + waveOffset, 84, 12, 2, highlight);
    rect(x + 8 - waveOffset, 91, 9, 1, mixHexColors(highlight, lighting.water[0], 0.42));
    rect(x + 4 - waveOffset, 111, 7, 1, shadow);
    rect(x + 14 + waveOffset, 143, 8, 1, mixHexColors(shadow, lighting.water[2], 0.35));
  }
  const glitterX = Math.round(lighting.bodyX) + 5;
  const glitter = lighting.celestial === "moon" ? "#b9d8d5" : "#fff0a6";
  app.ctx.globalAlpha = lighting.celestial === "moon" ? 0.24 : 0.34;
  for (let index = 0; index < 7; index++) {
    const width = 8 - (index % 3);
    rect(glitterX - width / 2 + Math.sin(app.game.elapsed * 2 + index) * 5, 87 + index * 4, width, 1, glitter);
  }
  app.ctx.globalAlpha = 1;
}

/**
 * Рисует лучи света, проникающие под воду.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawLightRays(lighting) {
  app.ctx.globalAlpha = lighting.rayAlpha;
  app.ctx.fillStyle = lighting.rayColor;
  for (let index = 0; index < 6; index++) {
    const topX = 34 + index * 82 + Math.sin(app.game.elapsed * 0.5 + index) * 4;
    app.ctx.beginPath();
    app.ctx.moveTo(topX, 90);
    app.ctx.lineTo(topX - 48, 240);
    app.ctx.lineTo(topX - 17, 240);
    app.ctx.closePath();
    app.ctx.fill();
  }
  app.ctx.globalAlpha = 1;
}

/**
 * Рисует дно и основные декорации активной локации.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawLocationFloor(lighting) {
  if (app.save.location === 1) {
    rect(0, 252, 480, 18, mixHexColors("#392d3d", lighting.water[2], 0.18));
    drawReef();
  } else if (app.save.location === 2) {
    rect(0, 249, 480, 21, "#07111f");
    drawAbyssRocks();
  } else if (app.save.location >= 3) {
    drawExtraFloor(lighting);
  } else {
    drawBayFloor(lighting);
  }
}

/**
 * Рисует песчаное дно, водоросли, камни и морскую звезду Тихой бухты.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawBayFloor(lighting) {
  const sand = mixHexColors("#b99a67", lighting.water[2], 0.28);
  const wetSand = mixHexColors("#77664f", lighting.water[2], 0.25);
  rect(0, 251, 480, 19, sand);
  rect(0, 251, 480, 3, wetSand);
  for (let index = 0; index < 11; index++) {
    const x = index * 46 + 9;
    rect(x, 259 + (index % 3), 12 + (index % 2) * 5, 2, wetSand);
  }
  const sway = app.reducedMotion ? 0 : Math.round(Math.sin(app.game.elapsed * 1.7) * 2);
  const weedColors = ["#4d7b5d", "#5e8f61", "#3d6a59"];
  for (let index = 0; index < 8; index++) {
    const x = 22 + index * 57;
    const height = 12 + (index * 5) % 11;
    rect(x, 270 - height, 3, height, weedColors[index % 3]);
    rect(x + sway, 266 - height, 3, 5, weedColors[(index + 1) % 3]);
  }
  rect(132, 263, 13, 5, "#56666b");
  rect(137, 260, 8, 4, "#6f7f80");
  rect(315, 262, 17, 5, "#56666b");
  rect(321, 258, 8, 5, "#718080");
  rect(232, 262, 3, 2, "#ef6f6c");
  rect(229, 264, 9, 2, "#ef6f6c");
  rect(232, 266, 3, 2, "#ef6f6c");
  rect(232, 264, 2, 2, "#ffd166");
}

/**
 * Рисует кораллы, губки и анемоны на дне Кораллового рифа.
 */
export function drawReef() {
  const corals = ["#9b6170", "#527c70", "#d08a5b", "#7f6a9b", "#4f8f84"];
  for (let index = 0; index < 14; index++) {
    const x = 8 + index * 36;
    const height = 8 + (index * 7) % 18;
    const color = corals[index % corals.length];
    rect(x, 264 - height, 5, height, color);
    rect(x - 4, 258 - height, 5, 4, color);
    rect(x + 4, 253 - height, 5, 5, color);
    if (index % 3 === 0) rect(x + 10, 265, 5, 3, "#d8c976");
    if (index % 4 === 1) {
      rect(x + 10, 260, 2, 6, "#80d4ae");
      rect(x + 13, 258, 2, 8, "#80d4ae");
      rect(x + 16, 261, 2, 5, "#80d4ae");
    }
  }
  rect(198, 247, 46, 4, "#5b4b63");
  rect(205, 241, 32, 6, "#5b4b63");
  rect(213, 237, 17, 5, "#6c5a6e");
}

/**
 * Рисует каменистое дно и обломки Северной бездны.
 */
export function drawAbyssRocks() {
  for (let index = 0; index < 13; index++) {
    const x = index * 40 - 8;
    const height = 7 + (index * 13) % 24;
    rect(x, 270 - height, 31, height, "#0b172a");
    rect(x + 6, 264 - height, 18, 6, "#0b172a");
    rect(x + 20, 270 - height - 4, 8, 5, "#101f35");
  }
  rect(292, 232, 46, 4, "#151d2c");
  rect(300, 224, 5, 10, "#151d2c");
  rect(310, 220, 5, 14, "#151d2c");
  rect(323, 226, 4, 8, "#151d2c");
  rect(295, 228, 35, 3, "#243043");
}

/**
 * Рисует светящиеся минералы и глубоководные источники света.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawAbyssGlow(lighting) {
  const glow = lighting.phase.id === "night" ? "#7cc8d8" : "#4d8f93";
  app.ctx.globalAlpha = lighting.phase.id === "night" ? 0.75 : 0.38;
  for (let index = 0; index < 9; index++) {
    const x = index * 54 + 18;
    const y = 248 + (index * 7) % 17;
    rect(x, y, 2, 2, glow);
    rect(x + 8, y + 4, 1, 1, "#d9ffff");
  }
  rect(66, 244, 2, 10, "#6aa2a0");
  rect(247, 241, 2, 13, "#6aa2a0");
  rect(413, 245, 2, 9, "#6aa2a0");
  app.ctx.globalAlpha = 1;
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
 * Рисует фоновых рыб, пузыри и мелкий светящийся планктон.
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
  const lighting = getTimeLighting();
  const planktonColor = lighting.phase.id === "night" ? "#9ee7ef" : "#d9f3df";
  app.ctx.globalAlpha = lighting.phase.id === "night" ? 0.42 : 0.14;
  for (let index = 0; index < 24; index++) {
    const x = (index * 67 + app.game.elapsed * (index % 3 + 1)) % 480;
    const y = 105 + ((index * 41 + app.game.elapsed * 3) % 145);
    rect(x, y, index % 5 === 0 ? 2 : 1, 1, planktonColor);
  }
  app.ctx.globalAlpha = 1;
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
