import { SoundEngine } from "../audio.js";
import { app } from "./context.js";
import { initRandom, random } from "./random.js";
import { loadSave } from "./save.js";

/**
 * Находит DOM-элементы и собирает начальное состояние приложения.
 * @returns {object} Общий контекст игры.
 */
export function initializeApp() {
  const canvas = document.querySelector("#gameCanvas");
  const context = canvas.getContext("2d", { alpha: false });
  context.imageSmoothingEnabled = false;

  const $ = (selector) => document.querySelector(selector);
  app.canvas = canvas;
  app.ctx = context;
  app.ui = {
    score: $("#scoreValue"),
    coins: $("#coinsValue"),
    caught: $("#caughtValue"),
    weather: $("#weatherValue"),
    weatherText: $("#weatherText"),
    time: $("#timeValue"),
    depth: $("#depthValue"),
    location: $("#locationCaption"),
    phase: $("#phaseCaption"),
    action: $("#actionButton"),
    gear: $("#gearButton"),
    hint: $("#actionHint"),
    title: $("#titleOverlay"),
    start: $("#startButton"),
    toast: $("#toast"),
    locations: $("#locationList"),
    quest: $("#questText"),
    questProgress: $("#questProgress"),
    lastCatch: $("#lastCatch"),
    modalBackdrop: $("#modalBackdrop"),
    modal: $("#modal"),
    sound: $("#soundButton"),
    pause: $("#pauseButton"),
    holdBadge: $("#holdBadge"),
    level: $("#levelValue"),
    xp: $("#xpValue"),
    xpFill: $("#xpFill"),
    perkBadge: $("#perkBadge"),
    live: $("#liveStatus")
  };

  app.query = new URLSearchParams(location.search);
  app.showToast = () => {};
  initRandom(Number(app.query.get("seed")) || ((Date.now() ^ 0x9e3779b9) >>> 0));
  app.sound = new SoundEngine();
  app.save = loadSave();
  app.sound.enabled = app.save.sound;
  app.hasSave = app.save.totalCaught > 0 || app.save.score > 0 || app.save.coins > 0;
  app.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  app.requestInterfaceUpdate = () => {};

  app.game = {
    mode: "title",
    phase: "idle",
    returnMode: "playing",
    meter: 0,
    meterDirection: 1,
    accuracy: 0,
    castTime: 0,
    waitTime: 0,
    biteWindow: 0,
    depth: 0,
    hookX: 330,
    hookY: 86,
    fish: null,
    fight: null,
    inputHeld: false,
    weatherId: "clear",
    weatherTime: 55,
    timeHours: 8.25,
    catchTime: 0,
    netTimer: 0,
    netDuration: 0,
    netDepth: 0,
    shake: 0,
    flash: 0,
    elapsed: 0,
    uiTimer: 0,
    toastTimer: 0,
    fps: 60,
    frames: 0,
    fpsTime: 0
  };

  app.ambientFish = Array.from({ length: 12 }, () => ({
    x: random() * 480,
    y: 115 + random() * 140,
    speed: 3 + random() * 7,
    size: 1 + Math.floor(random() * 3),
    direction: random() > 0.5 ? 1 : -1,
    tone: Math.floor(random() * 3)
  }));
  app.bubbles = Array.from({ length: 24 }, () => ({
    x: random() * 480,
    y: 90 + random() * 180,
    speed: 4 + random() * 8,
    size: random() > 0.7 ? 2 : 1
  }));
  app.particles = Array.from({ length: 72 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    color: "#fff",
    size: 1
  }));
  return app;
}

/**
 * Временно перенаправляет Canvas-контекст для рисования портретов.
 * @param {CanvasRenderingContext2D} value Новый контекст рисования.
 */
export function setCanvasContext(value) {
  app.ctx = value;
}

/**
 * Заменяет текущее сохранение.
 * @param {object} value Новое состояние прогресса.
 */
export function setSave(value) {
  app.save = value;
}

/**
 * Обновляет признак наличия сохранённого прогресса.
 * @param {boolean} value Есть ли прогресс для кнопки продолжения.
 */
export function setHasSave(value) {
  app.hasSave = Boolean(value);
}
