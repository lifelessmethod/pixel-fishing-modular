import { FISH, LOCATIONS, RARITIES, WEATHERS } from "../data.js";
import { app } from "../core/context.js";
import { setCanvasContext } from "../core/state.js";
import { currentWeather } from "../game/weather.js";
import { openModal } from "./modal.js";
import { drawFish } from "../render/fish.js";

/**
 * Открывает журнал с записями обо всех видах рыб.
 * Непойманные виды показываются как скрытые карточки.
 */
export function openJournal() {
  if (app.game.mode === "victory") return;
  const returnMode = app.game.mode;
  app.game.mode = "modal";
  const entries = FISH.map((fish) => {
    const unlocked = app.save.discovered.includes(fish.id);
    const location = LOCATIONS[fish.location].name;
    const portrait = `<canvas class="fish-portrait" width="72" height="48" data-portrait="${fish.id}" role="img" aria-label="${unlocked ? `Портрет: ${fish.name}` : "Силуэт неизвестной рыбы"}"></canvas>`;
    if (!unlocked) {
      return `<article class="fish-entry locked" data-code="openJournal">${portrait}<div class="fish-entry-info"><h3>Неизвестный вид</h3><p>${location} · глубина от ${fish.minDepth} м</p><p>Запись откроется после первой поимки.</p></div></article>`;
    }
    const record = app.save.records[fish.id] || { count: 1, maxWeight: 0 };
    const preferred = WEATHERS.filter((weather) => weather.fish.includes(fish.id)).map((weather) => weather.name).join(", ");
    const activeBonus = currentWeather().fish.includes(fish.id);
    return `<article class="fish-entry" data-code="openJournal">${portrait}<div class="fish-entry-info"><h3>${fish.name}</h3><div class="catch-tags"><span class="tag" style="color:${RARITIES[fish.rarity].color}">${RARITIES[fish.rarity].name}</span><span class="tag">${location}</span>${fish.time ? `<span class="tag">Клюёт ночью</span>` : ""}</div><p>Глубина: от ${fish.minDepth} м · масса: ${fish.min}–${fish.max} кг</p><p>${preferred ? `Любимая погода: ${preferred}` : "Погодных предпочтений нет"}</p>${activeBonus ? '<div class="weather-bonus">Сейчас шанс поимки увеличен в 5 раз</div>' : ""}<div class="fish-record">Поймано: ${record.count} · рекорд: ${Number(record.maxWeight).toFixed(2)} кг</div></div></article>`;
  }).join("");
  openModal(
    `<h2 id="modalTitle">Журнал рыбака</h2><div class="journal-summary"><span>Открыто видов: <strong>${app.save.discovered.length}/${FISH.length}</strong></span><span>Новые записи появляются после поимки</span></div><div class="journal-list">${entries}</div><div class="modal-actions"><button class="primary" type="button" data-close>ЗАКРЫТЬ ЖУРНАЛ</button></div>`,
    "journal",
    returnMode
  );
  paintJournalPortraits();
}

/**
 * Рисует пиксельные портреты в открытом журнале.
 * Используется тот же спрайт, что и для живой рыбы на Canvas.
 */
export function paintJournalPortraits() {
  for (const portrait of app.ui.modal.querySelectorAll("[data-portrait]")) {
    const species = FISH.find((fish) => fish.id === portrait.dataset.portrait);
    const unlocked = app.save.discovered.includes(species.id);
    const portraitContext = portrait.getContext("2d");
    portraitContext.imageSmoothingEnabled = false;
    portraitContext.fillStyle = "#09131f";
    portraitContext.fillRect(0, 0, portrait.width, portrait.height);
    const gameContext = app.ctx;
    try {
      setCanvasContext(portraitContext);
      drawFish(
        { ...species, color: unlocked ? species.color : "#294354", mutation: "none" },
        36,
        25,
        1.35,
        1
      );
    } finally {
      setCanvasContext(gameContext);
    }
  }
}
