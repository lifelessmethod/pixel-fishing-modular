import { app } from "../core/context.js";
import { clamp } from "../core/utils.js";
import { random } from "../core/random.js";
import { resetFishing, spawnParticles } from "./feedback.js";
import { changeWeather } from "./weather.js";
import { advanceTimeOfDay } from "./time-of-day.js";
import { maxDepth } from "./fish.js";
import { loseFish, showVictory, castNet, haulNet, netInterval } from "./game-flow.js";
import { startFight, updateFight } from "./reeling.js";
import { render } from "../render/index.js";

const STEP = 1 / 60;
let previousTime = performance.now();
let accumulator = 0;

/**
 * Обновляет игровую логику на одном фиксированном шаге.
 * @param {number} dt Продолжительность шага в секундах.
 */
export function update(dt) {
  app.game.elapsed += dt;
  if (app.game.mode === "playing") advanceTimeOfDay(dt);
  app.game.uiTimer -= dt;
  app.game.frames++;
  app.game.fpsTime += dt;
  if (app.game.fpsTime >= 1) {
    app.game.fps = Math.round(app.game.frames / app.game.fpsTime);
    app.game.frames = 0;
    app.game.fpsTime = 0;
  }
  if (app.game.toastTimer > 0) {
    app.game.toastTimer -= dt;
    if (app.game.toastTimer <= 0) app.ui.toast.hidden = true;
  }
  app.game.shake = Math.max(0, app.game.shake - dt);
  app.game.flash = Math.max(0, app.game.flash - dt);

  for (const fish of app.ambientFish) {
    fish.x += fish.speed * fish.direction * dt;
    if (fish.direction > 0 && fish.x > 500) fish.x = -20;
    if (fish.direction < 0 && fish.x < -20) fish.x = 500;
  }
  for (const bubble of app.bubbles) {
    bubble.y -= bubble.speed * dt;
    if (bubble.y < 90) {
      bubble.y = 265;
      bubble.x = random() * 480;
    }
  }
  for (const particle of app.particles) {
    if (!particle.active) continue;
    particle.life -= dt;
    if (particle.life <= 0) {
      particle.active = false;
      continue;
    }
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 70 * dt;
  }

  app.sound.update(dt, app.game.mode === "playing");
  if (app.game.mode !== "playing") {
    app.requestInterfaceUpdate();
    return;
  }

  app.game.weatherTime -= dt;
  if (app.game.weatherTime <= 0) changeWeather();

  updateNet(dt);

  if (app.game.phase === "charging") {
    app.game.meter += app.game.meterDirection * (92 + app.save.location * 8) * dt;
    if (app.game.meter >= 100) {
      app.game.meter = 100;
      app.game.meterDirection = -1;
    }
    if (app.game.meter <= 0) {
      app.game.meter = 0;
      app.game.meterDirection = 1;
    }
  } else if (app.game.phase === "casting") {
    app.game.castTime += dt;
    const t = clamp(app.game.castTime / 0.85, 0, 1);
    app.game.hookY = 86 + (app.game.depth / maxDepth()) * 145 * (t * t * (3 - 2 * t));
    if (t >= 1) {
      app.game.phase = "waiting";
      app.game.waitTime = Math.max(0.75, 1.5 + random() * 1.8 - app.save.upgrades.lure * 0.16 - app.save.perks.patience * 0.12);
      spawnParticles(app.game.hookX, 88, "#b7e4df", 9, true);
    }
  } else if (app.game.phase === "waiting") {
    app.game.waitTime -= dt;
    if (app.game.waitTime <= 0) {
      app.game.phase = "bite";
      app.game.biteWindow = 0.88 + app.save.upgrades.lure * 0.05;
      app.game.shake = 0.12;
      app.sound.play("bite");
    }
  } else if (app.game.phase === "bite") {
    app.game.biteWindow -= dt;
    if (app.game.biteWindow <= 0) loseFish("Рыба ушла с приманкой");
  } else if (app.game.phase === "reeling") {
    if (!app.game.fight) startFight();
    updateFight(dt);
  } else if (app.game.phase === "caught") {
    app.game.catchTime -= dt;
    if (app.game.catchTime <= 0) {
      if (app.game.fish?.legendary) showVictory();
      else resetFishing();
    }
  }
  app.requestInterfaceUpdate();
}

/**
 * Обновляет фоновую автоматическую сеть.
 * Раз в интервал (30–25 с в зависимости от уровня) сеть кидается сама
 * и через короткую анимацию опускания приносит улов, не мешая удочке.
 * @param {number} dt Продолжительность шага в секундах.
 */
function updateNet(dt) {
  const level = app.save.upgrades.net;
  if (level < 1) return;
  if (app.game.netCastTime > 0) {
    app.game.netCastTime -= dt;
    if (app.game.netCastTime <= 0) {
      app.game.netCastTime = 0;
      app.game.netCooldown = netInterval(level);
      haulNet();
    }
    return;
  }
  app.game.netCooldown -= dt;
  if (app.game.netCooldown <= 0) castNet();
}

/**
 * Выполняет один кадр анимации и планирует следующий.
 * @param {number} now Время кадра от performance.now().
 */
export function loop(now) {
  const frameTime = Math.min(0.1, (now - previousTime) / 1000);
  previousTime = now;
  accumulator += frameTime;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
  }
  render();
  requestAnimationFrame(loop);
}

/**
 * Запускает игровой цикл с фиксированным шагом обновления.
 */
export function startGameLoop() {
  previousTime = performance.now();
  requestAnimationFrame(loop);
}
