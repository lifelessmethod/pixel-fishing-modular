/** Таблица погодных событий для всех локаций. */
export const WEATHERS = [
  { id: "clear", location: 0, name: "Ясно", description: "Обычные шансы на все виды", fish: [] },
  { id: "rain", location: 0, name: "Дождь", description: "Чаще клюют скумбрия и лаврак", fish: ["mackerel", "bass"] },
  { id: "cold", location: 0, name: "Холодный туман", description: "Чаще клюют камбала, лаврак и стерлядь", fish: ["flounder", "bass", "sturgeon"] },
  { id: "clear", location: 1, name: "Ясно", description: "Обычные шансы на все виды", fish: [] },
  { id: "bloom", location: 1, name: "Цветение рифа", description: "Чаще клюют клоун, попугай и скат", fish: ["clown", "parrot", "ray"] },
  { id: "rain", location: 1, name: "Тропический ливень", description: "Чаще клюёт жёлтопёрый тунец", fish: ["tuna"] },
  { id: "clear", location: 2, name: "Ясно", description: "Обычные шансы на все виды", fish: [] },
  { id: "aurora", location: 2, name: "Северное сияние", description: "Чаще клюют удильщик и Король глубин", fish: ["lantern", "king"] },
  { id: "storm", location: 2, name: "Глубокий шторм", description: "Чаще клюют хаулиодия, ремнетел и гоблиновая акула", fish: ["fang", "oar", "goblin"] }
];

/**
 * Находит погоду по локации и идентификатору.
 * Если событие не подходит, возвращает первую погоду этой локации.
 * @param {number} location Индекс локации.
 * @param {string} id Идентификатор погоды.
 * @returns {object} Погодное событие.
 */
export function weatherFor(location, id) {
  return WEATHERS.find((weather) => weather.location === location && weather.id === id) || WEATHERS.find((weather) => weather.location === location);
}

export const LOCATIONS = [
  {
    id: "bay", name: "Тихая бухта", short: "БУХТА", cost: 0, requiredCatch: 0,
    description: "Спокойная вода и некрупная рыба",
    sky: ["#79c9c5", "#d6e6c8"], water: ["#287d8c", "#155369", "#0b344e"],
    accent: "#ffd166"
  },
  {
    id: "reef", name: "Коралловый риф", short: "РИФ", cost: 900, requiredCatch: 12,
    description: "Больше редких видов и мутаций",
    sky: ["#f29f7c", "#ffd69a"], water: ["#257f87", "#15556b", "#102f4c"],
    accent: "#ef6f6c"
  },
  {
    id: "abyss", name: "Северная бездна", short: "БЕЗДНА", cost: 3000, requiredCatch: 35,
    description: "Глубоководная рыба и Король глубин",
    sky: ["#48516e", "#8a7c91"], water: ["#263f5d", "#152a48", "#091a32"],
    accent: "#9ad1d4"
  }
];

export const RARITIES = {
  common: { name: "Обычная", color: "#b8c9c3", multiplier: 1 },
  uncommon: { name: "Необычная", color: "#70d6a5", multiplier: 1.6 },
  rare: { name: "Редкая", color: "#59c3c3", multiplier: 2.7 },
  epic: { name: "Эпическая", color: "#c595e8", multiplier: 4.5 },
  legendary: { name: "Легендарная", color: "#ffd166", multiplier: 8 },
  mythic: { name: "Мифическая", color: "#ff8a5c", multiplier: 13 }
};

export const MUTATIONS = [
  { id: "none", name: "Без мутации", chance: 0.82, multiplier: 1, color: null },
  { id: "golden", name: "Золотая", chance: 0.07, multiplier: 2.4, color: "#ffd166" },
  { id: "crystal", name: "Кристальная", chance: 0.05, multiplier: 3.2, color: "#9ee7ef" },
  { id: "shadow", name: "Теневая", chance: 0.035, multiplier: 4, color: "#8e79a8" },
  { id: "albino", name: "Альбинос", chance: 0.025, multiplier: 4.8, color: "#fff4dc" }
];

export const FISH = [
  { id: "sprat", location: 0, name: "Морская килька", rarity: "common", minDepth: 0, min: 0.2, max: 1.1, base: 20, difficulty: 0.6, color: "#b7d7c8", shape: 0 },
  { id: "mackerel", location: 0, name: "Полосатая скумбрия", rarity: "common", minDepth: 12, min: 0.8, max: 3.4, base: 34, difficulty: 0.85, color: "#70a9a1", shape: 1 },
  { id: "flounder", location: 0, name: "Каменная камбала", rarity: "uncommon", minDepth: 25, min: 1.6, max: 6.8, base: 60, difficulty: 1, color: "#b29a72", shape: 2 },
  { id: "bass", location: 0, name: "Серебряный лаврак", rarity: "rare", minDepth: 48, min: 3, max: 11, base: 105, difficulty: 1.2, color: "#c1d6cf", shape: 1 },
  { id: "clown", location: 1, name: "Рифовый клоун", rarity: "common", minDepth: 0, min: 0.3, max: 1.5, base: 42, difficulty: 0.8, color: "#ee8d54", shape: 0 },
  { id: "parrot", location: 1, name: "Рыба-попугай", rarity: "uncommon", minDepth: 18, min: 1.2, max: 5.5, base: 76, difficulty: 1.05, color: "#53c4a5", shape: 2 },
  { id: "ray", location: 1, name: "Пятнистый скат", rarity: "rare", minDepth: 38, min: 5, max: 22, base: 150, difficulty: 1.45, color: "#7294a1", shape: 3 },
  { id: "tuna", location: 1, name: "Жёлтопёрый тунец", rarity: "epic", minDepth: 58, min: 12, max: 48, base: 245, difficulty: 1.7, color: "#d6be64", shape: 1 },
  { id: "lantern", location: 2, name: "Светящийся удильщик", rarity: "uncommon", minDepth: 0, min: 1, max: 5, base: 105, difficulty: 1.2, color: "#7fa49f", shape: 4 },
  { id: "fang", location: 2, name: "Клыкастая хаулиодия", rarity: "rare", minDepth: 24, min: 2, max: 9, base: 190, difficulty: 1.6, color: "#7986a3", shape: 0 },
  { id: "oar", location: 2, name: "Ремнетел-змеевик", rarity: "epic", minDepth: 52, min: 8, max: 35, base: 310, difficulty: 1.85, color: "#bd7081", shape: 5 },
  { id: "king", location: 2, name: "Король глубин", rarity: "legendary", minDepth: 96, min: 35, max: 95, base: 700, difficulty: 2.05, color: "#e0b85e", shape: 4, legendary: true },
  { id: "anchovy", location: 0, name: "Европейская анчоус", rarity: "common", minDepth: 5, min: 0.05, max: 0.4, base: 16, difficulty: 0.55, color: "#a9c3d4", shape: 0 },
  { id: "goby", location: 0, name: "Песчаная бычок-песочник", rarity: "uncommon", minDepth: 8, min: 0.1, max: 0.9, base: 48, difficulty: 0.9, color: "#c2a37e", shape: 2 },
  { id: "seahorse", location: 0, name: "Морской конёк", rarity: "rare", minDepth: 20, min: 0.05, max: 0.25, base: 120, difficulty: 1.15, color: "#d9a05e", shape: 4 },
  { id: "moonjelly", location: 0, name: "Лунная медуза", rarity: "uncommon", minDepth: 15, min: 0.4, max: 2.2, base: 66, difficulty: 0.95, color: "#c9d8e8", shape: 3, time: "night" },
  { id: "sturgeon", location: 0, name: "Стерлядь-великан", rarity: "epic", minDepth: 55, min: 8, max: 32, base: 265, difficulty: 1.7, color: "#8fa3a8", shape: 1, time: "night" },
  { id: "butterfly", location: 1, name: "Рыба-бабочка", rarity: "common", minDepth: 5, min: 0.2, max: 1.2, base: 46, difficulty: 0.8, color: "#e8c95c", shape: 2 },
  { id: "surgeon", location: 1, name: "Палеточный хирург", rarity: "uncommon", minDepth: 12, min: 0.5, max: 2.6, base: 82, difficulty: 1.05, color: "#4f7fc4", shape: 1 },
  { id: "seadragon", location: 1, name: "Иглохвостый конёк", rarity: "rare", minDepth: 28, min: 0.1, max: 0.6, base: 165, difficulty: 1.4, color: "#c98f5e", shape: 4 },
  { id: "napoleon", location: 1, name: "Рыба-наполеон", rarity: "epic", minDepth: 42, min: 10, max: 45, base: 330, difficulty: 1.8, color: "#6fa08f", shape: 2 },
  { id: "moray", location: 1, name: "Пятнистая мурена", rarity: "epic", minDepth: 55, min: 4, max: 18, base: 355, difficulty: 1.9, color: "#7d9a58", shape: 5, time: "night" },
  { id: "leafy", location: 1, name: "Морской дракон", rarity: "mythic", minDepth: 30, min: 0.1, max: 0.5, base: 980, difficulty: 2.3, color: "#8fce9a", shape: 4, time: "night" },
  { id: "barreleye", location: 2, name: "Рыба-стеклохвост", rarity: "rare", minDepth: 10, min: 0.2, max: 1.4, base: 210, difficulty: 1.5, color: "#7d9bb0", shape: 0 },
  { id: "viperfish", location: 2, name: "Гадюкозубая хаулиодия", rarity: "uncommon", minDepth: 15, min: 0.3, max: 2.4, base: 130, difficulty: 1.35, color: "#5e6f92", shape: 0, time: "night" },
  { id: "gulper", location: 2, name: "Рыба-пеликан", rarity: "epic", minDepth: 40, min: 2, max: 12, base: 360, difficulty: 1.95, color: "#4a3f5e", shape: 0 },
  { id: "coffin", location: 2, name: "Рыба-гроб", rarity: "rare", minDepth: 28, min: 1, max: 6, base: 230, difficulty: 1.6, color: "#6b5a4e", shape: 2 },
  { id: "goblin", location: 2, name: "Гоблиновая акула", rarity: "epic", minDepth: 60, min: 15, max: 60, base: 430, difficulty: 2.1, color: "#8e7f9e", shape: 1, time: "night" },
  { id: "squid", location: 2, name: "Колоссальный кальмар", rarity: "mythic", minDepth: 70, min: 60, max: 220, base: 1250, difficulty: 2.5, color: "#c4698e", shape: 5, time: "night" }
];

export const UPGRADES = [
  { id: "rod", name: "Карбоновое удилище", description: "+10 м предельной глубины и +12 кг прочности", max: 7, baseCost: 140 },
  { id: "reel", name: "Морская катушка", description: "Больше зона поимки на шкале вываживания", max: 7, baseCost: 160 },
  { id: "line", name: "Плетёная леска", description: "Рыба медленнее сбивает прогресс вываживания", max: 7, baseCost: 150 },
  { id: "lure", name: "Сияющая приманка", description: "Быстрее клёв и выше шанс редкой мутации", max: 7, baseCost: 180 },
  { id: "hook", name: "Острый крючок", description: "Быстрее заполняется шкала поимки", max: 7, baseCost: 210 },
  { id: "boat", name: "Прочная лодка", description: "Рыба дёргается слабее и дольше устаёт", max: 5, baseCost: 280 }
];

/**
 * Считает стоимость следующего уровня улучшения.
 * Цена растёт линейно от текущего уровня.
 * @param {object} upgrade Описание ветки улучшения.
 * @param {number} level Текущий уровень.
 * @returns {number} Стоимость в монетах.
 */
export function upgradeCost(upgrade, level) {
  return Math.round(upgrade.baseCost * (1 + level * 1.05));
}
