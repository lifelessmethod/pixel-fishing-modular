import { initCodeInspector } from "./inspector.js";
import { app } from "./core/context.js";
import { initializeApp } from "./core/state.js";
import { showToast } from "./game/feedback.js";
import { updateInterface } from "./game/interface.js";
import { bindInput } from "./ui/input.js";
import { startGameLoop } from "./game/loop.js";
import { createDebugHooks } from "./debug.js";

initializeApp();
app.showToast = showToast;
app.requestInterfaceUpdate = updateInterface;
app.ui.start.textContent = app.hasSave ? "ПРОДОЛЖИТЬ РЫБАЛКУ" : "НАЧАТЬ РЫБАЛКУ";
initCodeInspector();
bindInput();
updateInterface(true);
startGameLoop();
createDebugHooks();
requestAnimationFrame(() => {
  window.__GAME_READY__ = true;
});
