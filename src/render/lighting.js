import { LOCATIONS } from "../data.js";
import { app } from "../core/context.js";
import { clamp } from "../core/utils.js";
import { currentTimeOfDay } from "../game/time-of-day.js";

/** Визуальные модификаторы для каждой фазы суток. */
const PHASE_MODIFIERS = {
  dawn: {
    brightness: 0.78,
    skyTint: "#e78a64",
    skyTintWeight: 0.3,
    waterTint: "#5f7280",
    waterTintWeight: 0.22,
    rayColor: "#ffd6a0",
    rayAlpha: 0.13,
    starAlpha: 0.18,
    cloud: "#f1c49a",
    cloudShade: "#b87576",
    celestial: "sun",
    bodyColor: "#ffd166",
    horizonColor: "#f29f7c",
    horizonAlpha: 0.24
  },
  day: {
    brightness: 1,
    skyTint: null,
    skyTintWeight: 0,
    waterTint: null,
    waterTintWeight: 0,
    rayColor: "#d9f3df",
    rayAlpha: 0.09,
    starAlpha: 0,
    cloud: "#e9edd9",
    cloudShade: "#b7d5c9",
    celestial: "sun",
    bodyColor: "#fff0a6",
    horizonColor: "#e9edd9",
    horizonAlpha: 0.08
  },
  dusk: {
    brightness: 0.62,
    skyTint: "#d86d77",
    skyTintWeight: 0.38,
    waterTint: "#3f5268",
    waterTintWeight: 0.28,
    rayColor: "#ffc27a",
    rayAlpha: 0.11,
    starAlpha: 0.32,
    cloud: "#d99891",
    cloudShade: "#805f78",
    celestial: "sun",
    bodyColor: "#ff9f6e",
    horizonColor: "#ef6f6c",
    horizonAlpha: 0.22
  },
  night: {
    brightness: 0.34,
    skyTint: "#0c1830",
    skyTintWeight: 0.72,
    waterTint: "#061426",
    waterTintWeight: 0.46,
    rayColor: "#7cc8d8",
    rayAlpha: 0.045,
    starAlpha: 1,
    cloud: "#24354b",
    cloudShade: "#132236",
    celestial: "moon",
    bodyColor: "#d8d8c5",
    horizonColor: "#36536a",
    horizonAlpha: 0.12
  }
};

/**
 * Преобразует HEX-цвет в массив RGB.
 * @param {string} color Цвет вида #RRGGBB.
 * @returns {[number, number, number]} Компоненты цвета.
 */
function hexToRgb(color) {
  const normalized = color.replace("#", "");
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16)
  ];
}

/**
 * Преобразует RGB-компоненты в HEX-строку.
 * @param {number} red Красный канал.
 * @param {number} green Зелёный канал.
 * @param {number} blue Синий канал.
 * @returns {string} Цвет вида #RRGGBB.
 */
function rgbToHex(red, green, blue) {
  const channel = (value) => clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0");
  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}

/**
 * Смешивает два HEX-цвета с заданной пропорцией.
 * @param {string} first Первый цвет.
 * @param {string} second Второй цвет.
 * @param {number} weight Доля второго цвета от 0 до 1.
 * @returns {string} Результирующий цвет.
 */
export function mixHexColors(first, second, weight) {
  const amount = clamp(weight, 0, 1);
  const a = hexToRgb(first);
  const b = hexToRgb(second);
  return rgbToHex(
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount
  );
}

/**
 * Осветляет или затемняет цвет, сохраняя его оттенок.
 * @param {string} color Исходный HEX-цвет.
 * @param {number} brightness Коэффициент яркости.
 * @returns {string} Скорректированный цвет.
 */
export function scaleHexColor(color, brightness) {
  const [red, green, blue] = hexToRgb(color);
  return rgbToHex(red * brightness, green * brightness, blue * brightness);
}

/**
 * Возвращает полную световую палитру для текущей локации и времени суток.
 * @returns {object} Цвета неба, воды, света и параметры небесного тела.
 */
export function getTimeLighting() {
  const location = LOCATIONS[app.save.location];
  const phase = currentTimeOfDay();
  const modifier = PHASE_MODIFIERS[phase.id];
  const skyTop = modifier.skyTint
    ? mixHexColors(scaleHexColor(location.sky[0], modifier.brightness), modifier.skyTint, modifier.skyTintWeight)
    : scaleHexColor(location.sky[0], modifier.brightness);
  const skyBottom = modifier.skyTint
    ? mixHexColors(scaleHexColor(location.sky[1], modifier.brightness), modifier.skyTint, modifier.skyTintWeight)
    : scaleHexColor(location.sky[1], modifier.brightness);
  const water = location.water.map((color) =>
    modifier.waterTint
      ? mixHexColors(scaleHexColor(color, modifier.brightness), modifier.waterTint, modifier.waterTintWeight)
      : scaleHexColor(color, modifier.brightness)
  );
  const daylight = clamp((app.game.timeHours - 6) / 12, 0, 1);
  const moonlight = clamp((app.game.timeHours - 20) / 8, 0, 1);
  return {
    phase,
    skyTop,
    skyBottom,
    water,
    rayColor: modifier.rayColor,
    rayAlpha: modifier.rayAlpha,
    starAlpha: modifier.starAlpha,
    cloud: modifier.cloud,
    cloudShade: modifier.cloudShade,
    horizonColor: modifier.horizonColor,
    horizonAlpha: modifier.horizonAlpha,
    celestial: modifier.celestial,
    bodyColor: modifier.bodyColor,
    bodyX: modifier.celestial === "moon" ? 385 - moonlight * 285 : 25 + daylight * 430,
    bodyY: modifier.celestial === "moon" ? 22 : 42 - Math.sin(daylight * Math.PI) * 20,
    nightAlpha: phase.id === "night" ? 0.18 : phase.id === "dusk" ? 0.05 : 0
  };
}
