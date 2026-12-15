import { app } from "../core/context.js";
import { clamp } from "../core/utils.js";
import { random } from "../core/random.js";
import { resetFishing, spawnParticles } from "./feedback.js";
import { changeWeather } from "./weather.js";
import { advanceTimeOfDay } from "./time-of-day.js";
import { maxDepth } from "./fish.js";
import { loseFish, landFish, showVictory } from "./game-flow.js";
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
      app.game.waitTime = Math.max(0.75, 1.5 + random() * 1.8 - app.save.upgrades.lure * 0.16);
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
    const fish = app.game.fish;
    app.game.fightTime += dt;
    const capacity = 18 + app.save.upgrades.rod * 12;
    const overload = Math.max(0, fish.weight - capacity) / Math.max(1, capacity);
    if (app.game.inputHeld) {
      app.game.tension += (17 + fish.difficulty * 10 + overload * 20 - app.save.upgrades.line * 1.5) * dt;
      let speed = 16 + app.save.upgrades.reel * 3.2 - fish.difficulty * 2.3;
      if (app.game.tension > 82) speed *= 0.5;
      app.game.reelProgress += speed * dt;
    } else {
      app.game.tension -= (25 + app.save.upgrades.line * 3.2) * dt;
      app.game.reelProgress -= (1.1 + fish.difficulty * 1.3) * dt;
    }
    app.game.tension = clamp(app.game.tension, 0, 105);
    app.game.reelProgress = clamp(app.game.reelProgress, 0, 100);
    app.game.hookY = 86 + (1 - app.game.reelProgress / 100) * (app.game.depth / maxDepth()) * 145;
    if (app.game.tension >= 100) loseFish("Леска порвалась от натяжения");
    else if (app.game.reelProgress >= 100) landFish();
    else if (app.game.fightTime > 3 && app.game.reelProgress <= 0) loseFish("Рыба сорвалась с крючка");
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
