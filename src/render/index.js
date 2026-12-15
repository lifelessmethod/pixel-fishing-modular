import { app } from "../core/context.js";
import { rect } from "./base.js";
import { drawAmbientLife, drawBackground, drawBoat, drawWeather } from "./scene.js";
import { drawGameplayUI, drawLineAndHook } from "./hook.js";

/**
 * Рисует полный кадр игры с учётом тряски и вспышки награды.
 */
export function render() {
  const shakeX = app.game.shake > 0 && !app.reducedMotion ? Math.round(Math.sin(app.game.elapsed * 83) * 1.5) : 0;
  const shakeY = app.game.shake > 0 && !app.reducedMotion ? Math.round(Math.cos(app.game.elapsed * 97)) : 0;
  app.ctx.save();
  app.ctx.translate(shakeX, shakeY);
  drawBackground();
  drawWeather();
  drawAmbientLife();
  drawBoat();
  drawLineAndHook();
  for (const particle of app.particles) {
    if (particle.active) rect(particle.x, particle.y, particle.size, particle.size, particle.color);
  }
  drawGameplayUI();
  if (app.game.flash > 0) {
    app.ctx.globalAlpha = Math.min(0.35, app.game.flash);
    rect(0, 0, 480, 270, "#fff5c7");
    app.ctx.globalAlpha = 1;
  }
  app.ctx.restore();
}
