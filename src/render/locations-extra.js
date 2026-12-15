import { LOCATIONS } from "../data.js";
import { app } from "../core/context.js";
import { rect } from "./base.js";
import { mixHexColors } from "./lighting.js";

/**
 * Возвращает тему оформления локации по её индексу.
 * @param {number} index Индекс локации в таблице LOCATIONS.
 * @returns {string} Идентификатор темы (bay, reef, abyss или новые).
 */
export function locationTheme(index = app.save.location) {
  return LOCATIONS[index]?.theme || (index === 1 ? "reef" : index === 2 ? "abyss" : "bay");
}

/**
 * Рисует дальний пейзаж локаций с индексом 3 и выше.
 * @param {object} lighting Световая палитра текущей сцены.
 */
export function drawExtraLandscape(lighting) {
  const theme = locationTheme();
  if (theme === "lagoon") drawLagoonLandscape(lighting);
  else if (theme === "volcano") drawVolcanoLandscape(lighting);
  else if (theme === "kelp") drawKelpLandscape(lighting);
  else if (theme === "glacier") drawGlacierLandscape(lighting);
  else if (theme === "cave") drawCaveLandscape(lighting);
  else if (theme === "sargasso") drawSargassoLandscape(lighting);
  else if (theme === "vents") drawVentsLandscape(lighting);
  else if (theme === "canyon") drawCanyonLandscape(lighting);
  else if (theme === "ruins") drawRuinsLandscape(lighting);
  else if (theme === "glow") drawGlowLandscape(lighting);
}

/**
 * Рисует дно и декорации локаций с индексом 3 и выше.
 * @param {object} lighting Световая палитра текущей сцены.
 */
export function drawExtraFloor(lighting) {
  const theme = locationTheme();
  if (theme === "lagoon") floorSand(lighting, "#c9b887", "#8c7c5e");
  else if (theme === "volcano") floorRock(lighting, "#241d22", "#3a2c30");
  else if (theme === "kelp") floorKelp(lighting);
  else if (theme === "glacier") floorSand(lighting, "#b8ccd4", "#7a94a4");
  else if (theme === "cave") floorRock(lighting, "#141824", "#232a3c");
  else if (theme === "sargasso") floorWeeds(lighting, "#6f8c4f", "#4f6f3f");
  else if (theme === "vents") floorVents(lighting);
  else if (theme === "canyon") floorRock(lighting, "#4a3038", "#6b4540");
  else if (theme === "ruins") floorRuins(lighting);
  else if (theme === "glow") floorRock(lighting, "#101c30", "#1c3050");
  drawExtraPebbles(theme, lighting);
}

/**
 * Рисует светящиеся акценты новых локаций (кристаллы, вулкан, жёлоба, свет).
 * @param {object} lighting Световая палитра текущей сцены.
 */
export function drawExtraGlow(lighting) {
  const theme = locationTheme();
  const night = lighting.phase.id === "night";
  const settings = {
    lagoon: null,
    volcano: { color: "#ff8c50", alpha: night ? 0.8 : 0.45, cracks: true },
    kelp: null,
    glacier: null,
    cave: { color: "#c9a8f0", alpha: night ? 0.85 : 0.5, crystals: true },
    sargasso: null,
    vents: { color: "#f0a86c", alpha: night ? 0.9 : 0.6, vents: true },
    canyon: null,
    ruins: null,
    glow: { color: "#7fe0f0", alpha: night ? 0.9 : 0.55, plankton: true }
  }[theme];
  if (!settings) return;
  app.ctx.globalAlpha = settings.alpha;
  if (settings.cracks) {
    for (let index = 0; index < 7; index++) {
      const x = index * 71 + 22;
      rect(x, 262 + (index % 2) * 3, 26, 2, settings.color);
    }
  }
  if (settings.crystals) {
    for (let index = 0; index < 8; index++) {
      const x = index * 61 + 12;
      const height = 6 + (index * 5) % 9;
      rect(x, 270 - height, 4, height, settings.color);
      rect(x + 6, 270 - height + 3, 3, height - 3, settings.color);
    }
  }
  if (settings.vents) {
    for (let index = 0; index < 5; index++) {
      const x = 40 + index * 95;
      rect(x, 246, 10, 24, "#1c1618");
      rect(x + 2, 242, 6, 4, settings.color);
      rect(x + 3, 232 - (app.game.elapsed * 6 + index * 7) % 12, 4, 8, "#6b7c8c");
    }
  }
  if (settings.plankton) {
    for (let index = 0; index < 34; index++) {
      const x = (index * 67 + app.game.elapsed * (index % 3 + 1)) % 480;
      const y = 100 + ((index * 41 + app.game.elapsed * 3) % 150);
      rect(x, y, index % 5 === 0 ? 2 : 1, 1, index % 3 ? settings.color : "#9ee7ef");
    }
  }
  app.ctx.globalAlpha = 1;
}

/**
 * Рисует белые песчаные острова и пальмы Лазурной лагуны.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawLagoonLandscape(lighting) {
  const sand = mixHexColors("#e8dcc0", lighting.skyTop, 0.18);
  const dark = mixHexColors("#8cb8a0", lighting.skyTop, 0.25);
  rect(10, 70, 90, 5, sand);
  rect(24, 64, 55, 6, sand);
  rect(40, 59, 24, 5, sand);
  rect(52, 48, 3, 12, dark);
  rect(40, 45, 15, 4, dark);
  rect(55, 43, 13, 4, dark);
  rect(360, 72, 100, 4, sand);
  rect(385, 65, 45, 7, sand);
  rect(430, 50, 3, 16, dark);
  rect(418, 47, 15, 4, dark);
  rect(432, 44, 13, 4, dark);
}

/**
 * Рисует вулкан и чёрные скалы Вулканического берега.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawVolcanoLandscape(lighting) {
  const rock = mixHexColors("#2c2226", lighting.skyTop, 0.15);
  const lava = mixHexColors("#ff7a3c", lighting.skyTop, 0.05);
  rect(0, 72, 120, 5, rock);
  rect(20, 62, 70, 11, rock);
  rect(45, 52, 26, 11, rock);
  rect(52, 54, 12, 3, lava);
  rect(315, 70, 165, 6, rock);
  rect(345, 58, 55, 13, rock);
  rect(370, 50, 18, 9, rock);
  rect(375, 52, 9, 2, lava);
  app.ctx.globalAlpha = 0.5;
  rect(50, 44, 16, 8, "#7c6a70");
  rect(373, 42, 12, 8, "#7c6a70");
  app.ctx.globalAlpha = 1;
}

/**
 * Рисует гладкий зелёный берег Леса водорослей.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawKelpLandscape(lighting) {
  const hill = mixHexColors("#3f7a54", lighting.skyTop, 0.2);
  const dark = mixHexColors("#2c5a42", lighting.skyTop, 0.28);
  rect(0, 71, 150, 5, hill);
  rect(30, 64, 80, 8, hill);
  rect(340, 72, 140, 4, hill);
  rect(370, 64, 70, 8, dark);
  for (let index = 0; index < 6; index++) {
    const x = 20 + index * 78;
    rect(x, 58, 3, 14, dark);
    rect(x - 5, 55, 13, 4, dark);
  }
}

/**
 * Рисует айсберги Ледяного фьорда.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawGlacierLandscape(lighting) {
  const ice = mixHexColors("#d8ecf4", lighting.skyTop, 0.14);
  const shade = mixHexColors("#8cb4cc", lighting.skyTop, 0.2);
  rect(0, 72, 100, 5, shade);
  rect(12, 58, 46, 15, ice);
  rect(24, 48, 22, 11, ice);
  rect(150, 71, 60, 4, shade);
  rect(160, 60, 30, 12, ice);
  rect(340, 70, 140, 6, shade);
  rect(360, 54, 60, 17, ice);
  rect(380, 44, 25, 11, ice);
  rect(430, 62, 25, 9, ice);
}

/**
 * Рисует тёмный свод Подводной пещеры с глыбами.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawCaveLandscape(lighting) {
  const rock = mixHexColors("#232a3c", lighting.skyTop, 0.15);
  const dark = mixHexColors("#141a28", lighting.skyTop, 0.2);
  for (let index = 0; index < 8; index++) {
    const x = index * 64 + 8;
    const height = 10 + (index * 11) % 22;
    rect(x, 0, 26, height, dark);
    rect(x + 8, height, 10, 8 + (index % 3) * 4, dark);
  }
  rect(0, 70, 90, 6, rock);
  rect(380, 69, 100, 6, rock);
  rect(410, 60, 30, 10, dark);
}

/**
 * Рисует плавучие заросли Моря саргассов.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawSargassoLandscape(lighting) {
  const weed = mixHexColors("#7fa050", lighting.skyTop, 0.2);
  const dark = mixHexColors("#4f7038", lighting.skyTop, 0.28);
  for (let index = 0; index < 9; index++) {
    const x = index * 57 + 6;
    const w = 26 + (index * 9) % 22;
    rect(x, 66 + (index % 3) * 2, w, 5, weed);
    rect(x + 5, 62 + (index % 2) * 2, w - 12, 5, weed);
    rect(x + 10, 59, Math.max(8, w - 20), 4, dark);
  }
}

/**
 * Рисует дымку над гидротермальными трубами на горизонте.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawVentsLandscape(lighting) {
  const rock = mixHexColors("#1c222e", lighting.skyTop, 0.12);
  const glow = "#f0a86c";
  rect(0, 71, 480, 5, rock);
  for (let index = 0; index < 6; index++) {
    const x = 30 + index * 78;
    rect(x, 60, 12, 12, rock);
    app.ctx.globalAlpha = 0.5;
    rect(x + 2, 52 - (app.game.elapsed * 4 + index * 5) % 8, 8, 9, "#5c6a78");
    app.ctx.globalAlpha = 1;
    rect(x + 3, 58, 6, 3, glow);
  }
}

/**
 * Рисует слоистые красные стены Подводного каньона.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawCanyonLandscape(lighting) {
  const rock = mixHexColors("#7a4a44", lighting.skyTop, 0.16);
  const light = mixHexColors("#a86a52", lighting.skyTop, 0.2);
  rect(0, 70, 130, 6, rock);
  rect(0, 58, 70, 13, rock);
  rect(10, 48, 40, 11, light);
  rect(330, 71, 150, 5, rock);
  rect(360, 60, 80, 12, rock);
  rect(380, 50, 40, 11, light);
  rect(180, 72, 90, 4, rock);
}

/**
 * Рисует колонны и арки Затонувших руин.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawRuinsLandscape(lighting) {
  const stone = mixHexColors("#8ca4a0", lighting.skyTop, 0.18);
  const dark = mixHexColors("#5c7470", lighting.skyTop, 0.26);
  rect(0, 72, 480, 4, stone);
  for (let index = 0; index < 5; index++) {
    const x = 30 + index * 96;
    const height = 14 + (index * 7) % 14;
    rect(x, 76 - height, 8, height, stone);
    rect(x - 2, 76 - height - 3, 12, 4, dark);
    if (index % 2 === 0) {
      rect(x + 8, 76 - height + 2, 22, 5, stone);
      rect(x + 26, 76 - height + 7, 7, height - 5, stone);
    }
  }
  rect(210, 56, 18, 16, dark);
  rect(214, 50, 10, 7, stone);
}

/**
 * Рисует силуэт скал Светящейся бухты.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawGlowLandscape(lighting) {
  const rock = mixHexColors("#1c2c44", lighting.skyTop, 0.12);
  rect(0, 71, 110, 5, rock);
  rect(20, 62, 50, 10, rock);
  rect(350, 70, 130, 6, rock);
  rect(375, 58, 45, 13, rock);
}

/**
 * Заливает песчаное дно с влажной кромкой.
 * @param {object} lighting Световая палитра текущей сцены.
 * @param {string} dry Цвет сухого песка.
 * @param {string} wet Цвет влажной полосы.
 */
function floorSand(lighting, dry, wet) {
  const sand = mixHexColors(dry, lighting.water[2], 0.26);
  const wetSand = mixHexColors(wet, lighting.water[2], 0.24);
  rect(0, 251, 480, 19, sand);
  rect(0, 251, 480, 3, wetSand);
  for (let index = 0; index < 11; index++) {
    rect(index * 46 + 9, 259 + (index % 3), 12 + (index % 2) * 5, 2, wetSand);
  }
}

/**
 * Заливает каменистое дно с неровными глыбами.
 * @param {object} lighting Световая палитра текущей сцены.
 * @param {string} base Цвет глубокой породы.
 * @param {string} top Цвет верхних камней.
 */
function floorRock(lighting, base, top) {
  const deep = mixHexColors(base, lighting.water[2], 0.2);
  const stone = mixHexColors(top, lighting.water[2], 0.22);
  rect(0, 250, 480, 20, deep);
  for (let index = 0; index < 12; index++) {
    const x = index * 42 - 6;
    const height = 6 + (index * 9) % 14;
    rect(x, 270 - height, 30, height, stone);
    rect(x + 7, 265 - height, 14, 5, deep);
  }
}

/**
 * Рисует густые колонны водорослей Леса водорослей.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function floorKelp(lighting) {
  floorSand(lighting, "#7a8c58", "#4f6038");
  const sway = app.reducedMotion ? 0 : Math.round(Math.sin(app.game.elapsed * 1.4) * 3);
  const colors = ["#4f8a4f", "#6aa860", "#3a6f4f"];
  for (let index = 0; index < 12; index++) {
    const x = 10 + index * 41;
    const height = 22 + (index * 9) % 26;
    for (let segment = 0; segment < 3; segment++) {
      rect(x + sway * (segment > 1 ? 1 : 0), 270 - height + segment * (height / 3), 4, height / 3 + 2, colors[(index + segment) % 3]);
    }
    rect(x + sway - 4, 262 - height, 5, 10, colors[(index + 1) % 3]);
    rect(x + sway + 4, 258 - height, 5, 12, colors[index % 3]);
  }
}

/**
 * Рисует плавающие заросли и пузырьки Моря саргассов.
 * @param {object} lighting Световая палитра текущей сцены.
 * @param {string} a Основной цвет зарослей.
 * @param {string} b Тёмный цвет зарослей.
 */
function floorWeeds(lighting, a, b) {
  floorSand(lighting, "#5c6a44", "#3c4a30");
  const weed = mixHexColors(a, lighting.water[2], 0.18);
  const dark = mixHexColors(b, lighting.water[2], 0.2);
  for (let index = 0; index < 10; index++) {
    const x = index * 50 + 5;
    const w = 24 + (index * 7) % 18;
    rect(x, 258 + (index % 2) * 4, w, 5, weed);
    rect(x + 4, 254 + (index % 3), w - 10, 5, dark);
  }
}

/**
 * Рисует кипящие трубы и раскалённые трещины дна Гидротермальных источников.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function floorVents(lighting) {
  floorRock(lighting, "#181418", "#2c2024");
  const glow = lighting.phase.id === "night" ? "#ffb066" : "#d07844";
  for (let index = 0; index < 6; index++) {
    const x = 26 + index * 80;
    rect(x, 246, 12, 24, "#100c10");
    rect(x + 2, 242, 8, 5, glow);
    rect(x + 3, 236 - (app.game.elapsed * 8 + index * 9) % 10, 6, 9, "#4c5a68");
  }
  rect(140, 265, 40, 2, glow);
  rect(320, 262, 55, 2, glow);
}

/**
 * Рисует мозаичное дно и разбитые колонны Затонувших руин.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function floorRuins(lighting) {
  floorSand(lighting, "#9aa89c", "#6c7a70");
  const stone = mixHexColors("#b8c4bc", lighting.water[2], 0.22);
  const dark = mixHexColors("#78887e", lighting.water[2], 0.24);
  for (let index = 0; index < 8; index++) {
    rect(index * 62 + 10, 256 + (index % 2) * 4, 20, 3, dark);
  }
  rect(90, 240, 34, 6, stone);
  rect(96, 234, 24, 7, stone);
  rect(300, 244, 10, 26, stone);
  rect(298, 240, 14, 5, dark);
  rect(390, 250, 26, 5, stone);
  rect(404, 244, 8, 7, dark);
}

/**
 * Рисует тематические мелкие детали дна новых локаций.
 * @param {string} theme Идентификатор темы локации.
 * @param {object} lighting Световая палитра текущей сцены.
 */
function drawExtraPebbles(theme, lighting) {
  if (theme === "lagoon") {
    for (let index = 0; index < 6; index++) {
      const x = 40 + index * 74;
      rect(x, 264, 7, 5, mixHexColors("#f0e8d8", lighting.water[2], 0.2));
      rect(x + 2, 262, 3, 2, "#fff4f0");
    }
  } else if (theme === "glacier") {
    for (let index = 0; index < 5; index++) {
      const x = 55 + index * 92;
      rect(x, 260, 16, 6, mixHexColors("#e8f4f8", lighting.water[2], 0.18));
      rect(x + 3, 257, 9, 4, mixHexColors("#c8e4f0", lighting.water[2], 0.18));
    }
  } else if (theme === "ruins") {
    rect(170, 262, 12, 4, "#c9b86f");
    rect(172, 259, 8, 3, "#e8d88f");
  } else if (theme === "glow") {
    const glow = lighting.phase.id === "night" ? "#9ee7ef" : "#5c8c9c";
    app.ctx.globalAlpha = lighting.phase.id === "night" ? 0.7 : 0.35;
    for (let index = 0; index < 12; index++) {
      rect(index * 43 + 16, 256 + (index * 7) % 10, 2, 2, glow);
    }
    app.ctx.globalAlpha = 1;
  }
}
