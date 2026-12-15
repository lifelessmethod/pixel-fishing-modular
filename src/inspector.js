/** Короткие примеры кода для интерактивных элементов игры. */
const SNIPPETS = {
  startGame: `function startGame() {
  app.sound.unlock();
  app.game.mode = "playing";
  resetFishing();
  app.ui.title.hidden = true;
  app.requestInterfaceUpdate(true);
}`,
  doAction: `function doAction() {
  if (app.game.mode !== "playing") return;
  if (app.game.phase === "idle") app.game.phase = "charging";
  else if (app.game.phase === "charging") {
    app.game.accuracy = Math.round(app.game.meter);
    app.game.phase = "casting";
  } else if (app.game.phase === "bite") {
    app.game.phase = "reeling";
    app.game.fish = createFish(app.game.depth);
  }
}`,
  updateInterface: `function updateInterface(force = false) {
  if (!force && app.game.uiTimer > 0) return;
  app.ui.score.textContent = formatNumber(app.save.score);
  app.ui.coins.textContent = formatNumber(app.save.coins);
  app.ui.caught.textContent = formatNumber(app.save.totalCaught);
  app.ui.weather.textContent = currentWeather().name;
}`,
  currentTimeOfDay: `function currentTimeOfDay() {
  return phaseForHour(app.game.timeHours);
}

// Полный суточный цикл:
app.game.timeHours += dt * (24 / DAY_LENGTH_SECONDS);`,
  render: `function render() {
  drawBackground();
  drawWeather();
  drawAmbientLife();
  drawBoat();
  drawLineAndHook();
  drawGameplayUI();
}`,
  openJournal: `function openJournal() {
  const entries = FISH.map((fish) => {
    const unlocked = app.save.discovered.includes(fish.id);
    // Создание HTML-карточки и портрета рыбы
  }).join("");
  paintJournalPortraits();
}`,
  openPerks: `function openPerks() {
  if (app.game.mode === "victory") return;
  const returnMode = app.game.mode;
  app.game.mode = "modal";
  renderPerks(returnMode);
}`,
  openShop: `function openShop() {
  const returnMode = app.game.mode;
  app.game.mode = "modal";
  renderShop(returnMode);
}`,
  buyUpgrade: `function buyUpgrade(id) {
  const level = app.save.upgrades[id];
  const cost = upgradeCost(upgrade, level);
  app.save.coins -= cost;
  app.save.upgrades[id]++;
  persist();
}`,
  sellFish: `function sellFish(index) {
  const entry = app.save.hold[index];
  app.save.hold.splice(index, 1);
  app.save.coins += entry.price;
  persist();
}`,
  sellAllHold: `function sellAllHold() {
  const total = app.save.hold.reduce((s, e) => s + e.price, 0);
  app.save.hold = [];
  app.save.coins += total;
  persist();
}`,
  selectLocation: `function selectLocation(index) {
  const location = LOCATIONS[index];
  app.save.coins -= location.cost;
  app.save.unlocked[index] = true;
  app.save.location = index;
  setWeather("clear", false);
  persist();
}`,
  currentWeather: `function currentWeather() {
  return weatherFor(app.save.location, app.game.weatherId);
}

// Бонус активной погоды:
weather.fish.includes(fish.id) ? 5 : 1;`,
  gainXp: `function gainXp(fish) {
  const rarityBonus = { common: 1, uncommon: 1.2, ... }[fish.rarity] || 1;
  app.save.xp += Math.max(1, Math.round(fish.points * 0.1 * rarityBonus));
  while (app.save.xp >= xpForNext(app.save.level)) {
    app.save.xp -= xpForNext(app.save.level);
    app.save.level++;
    app.save.perkPoints++;
  }
}`,
  spendPerk: `function spendPerk(perkId) {
  if (app.save.perkPoints < 1) return false;
  app.save.perks[perkId]++;
  app.save.perkPoints--;
  persist();
}`,
  toggleGear: `function toggleGear() {
  if (app.save.upgrades.net < 1) {
    showToast("Сеть ещё не куплена...");
    return;
  }
  app.save.tool = app.save.tool === "net" ? "rod" : "net";
  persist();
  resetFishing();
}`,
  startNetting: `function startNetting() {
  const level = app.save.upgrades.net;
  app.game.phase = "netting";
  app.game.netDuration = Math.max(4.5, 13 - level * 0.9);
  app.game.netTimer = app.game.netDuration;
  app.game.netDepth = Math.min(maxDepth(), 18 + level * 13);
}`,
  haulNet: `function haulNet() {
  const count = 1 + app.save.upgrades.net;
  for (let index = 0; index < count; index++) {
    registerCatch(createFish(app.game.netDepth), true);
  }
  app.game.phase = "caught";
}`,
  landFish: `function landFish() {
  const fish = app.game.fish;
  app.save.score += fish.points;
  app.save.coins += coins;
  app.save.totalCaught++;
  app.save.records[fish.id] = record;
  app.save.lastCatch = { ...fish, coins };
  persist();
}`,
  toggleSound: `function toggleSound() {
  app.sound.enabled = !app.sound.enabled;
  app.save.sound = app.sound.enabled;
  persist();
  app.requestInterfaceUpdate(true);
}`,
  openPause: `function openPause() {
  if (app.game.mode !== "playing") return;
  app.game.mode = "paused";
  app.game.inputHeld = false;
  // Открытие модального окна паузы
}`,
  openRestart: `function openRestart() {
  app.game.mode = "modal";
  app.game.inputHeld = false;
  // Открытие подтверждения удаления прогресса
}`,
  openModal: `function openModal(html, kind, returnMode) {
  app.game.returnMode = returnMode;
  app.ui.modal.innerHTML = html;
  app.ui.modal.dataset.kind = kind;
  app.ui.modalBackdrop.hidden = false;
}`,
  updateFight: `function updateFight(dt) {
  // Проверка размера: зона, сила рывков и
  // скорость зависят от массы рыбы
  const check = checkFishSize(fish, upgrades);
  // Зона игрока: удержание поднимает, отпускание опускает
  if (app.game.inputHeld) fight.zoneY -= liftSpeed * dt;
  else fight.zoneY += 0.55 * dt;
  // Рыба тонет и делает случайные рывки
  fight.fishVel += (random() < 0.5 ? -1 : 1) * check.power;
  // Прогресс растёт, пока рыба внутри зоны
  if (inside) fight.progress += check.fill * dt;
  else fight.progress -= check.decay * dt;
}`
};

/** Файлы-источники функций, показываемые вместе с фрагментами кода. */
const SOURCES = {
  startGame: "src/game/game-flow.js",
  doAction: "src/game/game-flow.js",
  updateInterface: "src/game/interface.js",
  render: "src/render/index.js",
  openJournal: "src/ui/journal.js",
  openShop: "src/ui/shop.js",
  openPerks: "src/ui/shop.js",
  buyUpgrade: "src/ui/shop.js",
  sellFish: "src/ui/shop.js",
  sellAllHold: "src/ui/shop.js",
  selectLocation: "src/game/locations.js",
  currentWeather: "src/game/weather.js",
  currentTimeOfDay: "src/game/time-of-day.js",
  landFish: "src/game/game-flow.js",
  toggleGear: "src/game/game-flow.js",
  gainXp: "src/game/experience.js",
  spendPerk: "src/game/experience.js",
  startNetting: "src/game/game-flow.js",
  haulNet: "src/game/game-flow.js",
  toggleSound: "src/ui/input.js",
  openPause: "src/ui/menus.js",
  openRestart: "src/ui/menus.js",
  openModal: "src/ui/modal.js",
  updateFight: "src/game/reeling.js"
};

/**
 * Включает инспектор кода: подсказка появляется только при зажатом Shift.
 */
export function initCodeInspector() {
  const panel = document.createElement("aside");
  panel.id = "codeInspector";
  panel.setAttribute("aria-live", "polite");
  panel.innerHTML = "<strong></strong><span class=\"source\"></span><pre><code></code></pre>";
  document.body.append(panel);

  const title = panel.querySelector("strong");
  const source = panel.querySelector(".source");
  const code = panel.querySelector("code");
  let hovered = null;
  let shiftHeld = false;

  /**
   * Размещает панель рядом с курсором, не выходя за пределы экрана.
   * @param {{ clientX: number, clientY: number }} event Событие указателя или заменяющий объект.
   */
  function positionPanel(event) {
    const width = Math.min(470, window.innerWidth - 24);
    const left = Math.min(event.clientX + 16, window.innerWidth - width - 12);
    const top = Math.min(event.clientY + 18, window.innerHeight - panel.offsetHeight - 12);
    panel.style.left = `${Math.max(12, left)}px`;
    panel.style.top = `${Math.max(12, top)}px`;
  }

  /**
   * Показывает функцию элемента или его HTML-разметку вместе с файлом-источником.
   * @param {Element|null} element Элемент под курсором.
   * @param {{ clientX: number, clientY: number }} event Позиция для размещения панели.
   */
  function showCode(element, event) {
    if (!element || element === panel || panel.contains(element)) return;
    const owner = element.closest("[data-code]");
    const functionName = owner?.dataset.code;
    const sourceFile = SOURCES[functionName] || "index.html";
    title.textContent = functionName
      ? `${element.tagName.toLowerCase()} → ${functionName}()`
      : `${element.tagName.toLowerCase()} → HTML-элемент`;
    source.textContent = `Файл: ${sourceFile}`;
    code.textContent = functionName
      ? `// ${sourceFile}\n${SNIPPETS[functionName] || `Обработчик: ${functionName}()`}`
      : element.cloneNode(false).outerHTML;
    panel.classList.add("visible");
    positionPanel(event);
  }

  /** Запоминает элемент под курсором и обновляет подсказку при активном Shift. */
  document.addEventListener("pointerover", (event) => {
    hovered = event.target instanceof Element ? event.target : null;
    if (shiftHeld) showCode(hovered, event);
  });

  /** Обновляет подсказку при движении курсора с зажатым Shift. */
  document.addEventListener("pointermove", (event) => {
    hovered = event.target instanceof Element ? event.target : null;
    if (shiftHeld) showCode(hovered, event);
  });

  /** Начинает показ подсказки, если Shift был нажат уже над элементом. */
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Shift") return;
    shiftHeld = true;
    if (hovered) showCode(hovered, { clientX: innerWidth / 2, clientY: innerHeight / 2 });
  });

  /** Скрывает подсказку сразу после отпускания Shift. */
  window.addEventListener("keyup", (event) => {
    if (event.key !== "Shift") return;
    shiftHeld = false;
    panel.classList.remove("visible");
  });

  /** Скрывает подсказку при потере фокуса окном. */
  window.addEventListener("blur", () => {
    shiftHeld = false;
    panel.classList.remove("visible");
  });
}
