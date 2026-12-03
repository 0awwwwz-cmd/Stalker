import { GameLanguage, GameSeason, KeyBindings } from '../types/game';

export const LANGUAGE_OPTIONS: { id: GameLanguage; label: string; nativeLabel: string }[] = [
  { id: 'ru', label: 'Русский', nativeLabel: 'Русский' },
  { id: 'uk', label: 'Українська', nativeLabel: 'Українська' },
  { id: 'en', label: 'English', nativeLabel: 'English' },
];

export const SEASON_ORDER: GameSeason[] = ['spring', 'summer', 'autumn', 'winter'];

export const COMPASS_CARDINALS: Record<GameLanguage, { deg: number; label: string }[]> = {
  ru: [
    { deg: 0, label: 'С' },
    { deg: 45, label: 'СВ' },
    { deg: 90, label: 'В' },
    { deg: 135, label: 'ЮВ' },
    { deg: 180, label: 'Ю' },
    { deg: 225, label: 'ЮЗ' },
    { deg: 270, label: 'З' },
    { deg: 315, label: 'СЗ' },
  ],
  uk: [
    { deg: 0, label: 'Пн' },
    { deg: 45, label: 'ПнСх' },
    { deg: 90, label: 'Сх' },
    { deg: 135, label: 'ПдСх' },
    { deg: 180, label: 'Пд' },
    { deg: 225, label: 'ПдЗх' },
    { deg: 270, label: 'Зх' },
    { deg: 315, label: 'ПнЗх' },
  ],
  en: [
    { deg: 0, label: 'N' },
    { deg: 45, label: 'NE' },
    { deg: 90, label: 'E' },
    { deg: 135, label: 'SE' },
    { deg: 180, label: 'S' },
    { deg: 225, label: 'SW' },
    { deg: 270, label: 'W' },
    { deg: 315, label: 'NW' },
  ],
};

export const KEY_ACTION_LABELS: Record<GameLanguage, Record<keyof KeyBindings, string>> = {
  ru: {
    moveForward: 'Вперёд',
    moveBackward: 'Назад',
    moveLeft: 'Влево',
    moveRight: 'Вправо',
    sprint: 'Бег (Спринт)',
    crouch: 'Присесть',
    jump: 'Прыжок',
    interact: 'Действие / Говорить',
    reload: 'Перезарядка',
    aim: 'Прицел (перекл.)',
    grenade: 'Бросить гранату',
    bolt: 'Бросить болт',
    medkit: 'Аптечка',
    bandage: 'Бинт',
    flashlight: 'Фонарик',
    pda: 'Открыть КПК',
    weapon1: 'Слот 1 (Пистолет)',
    weapon2: 'Слот 2 (Основное)',
    weapon3: 'Слот 3 (Топор)',
  },
  uk: {
    moveForward: 'Вперед',
    moveBackward: 'Назад',
    moveLeft: 'Ліворуч',
    moveRight: 'Праворуч',
    sprint: 'Біг (Спринт)',
    crouch: 'Присісти',
    jump: 'Стрибок',
    interact: 'Дія / Говорити',
    reload: 'Перезарядка',
    aim: 'Приціл (перекл.)',
    grenade: 'Кинути гранату',
    bolt: 'Кинути болт',
    medkit: 'Аптечка',
    bandage: 'Бинт',
    flashlight: 'Ліхтарик',
    pda: 'Відкрити КПК',
    weapon1: 'Слот 1 (Пістолет)',
    weapon2: 'Слот 2 (Основна)',
    weapon3: 'Слот 3 (Сокира)',
  },
  en: {
    moveForward: 'Move Forward',
    moveBackward: 'Move Backward',
    moveLeft: 'Move Left',
    moveRight: 'Move Right',
    sprint: 'Sprint',
    crouch: 'Crouch',
    jump: 'Jump',
    interact: 'Interact / Talk',
    reload: 'Reload',
    aim: 'Toggle Aim',
    grenade: 'Throw Grenade',
    bolt: 'Throw Bolt',
    medkit: 'Use Medkit',
    bandage: 'Use Bandage',
    flashlight: 'Flashlight',
    pda: 'Open PDA',
    weapon1: 'Slot 1 (Pistol)',
    weapon2: 'Slot 2 (Primary)',
    weapon3: 'Slot 3 (Axe)',
  },
};

export interface Translations {
  // Title & Cutscene
  gameTitle: string;
  sectorTag: string;
  settingsAndSaves: string;
  titleSubtitle: string;
  titleHeadline: string;
  titleBody: string;
  controlsLabel: string;
  graphicsLabel: string;
  pcMouse: string;
  phone: string;
  gfxLow: string;
  gfxMed: string;
  gfxHigh: string;
  continueBtn: string;
  newGameCutscene: string;
  skipToBunkerBtn: string;
  bunkerShort: string;
  zoneShort: string;
  forestShort: string;
  cardMovement: string;
  cardCombat: string;
  cardSurvival: string;
  cardPda: string;
  cutsceneBattleTag: string;
  cutsceneHeliTag: string;
  cutsceneCrashTag: string;
  cutsceneWakeupTag: string;
  skip: string;
  fireBtn: string;
  cutsceneHintMobile: string;
  cutsceneHintPc: string;
  cutsceneEliminated: string;
  crashAlert: string;

  // Settings Modal
  settingsTitle: string;
  backToGame: string;
  exitToMainMenu: string;
  exitToMenuShort: string;
  close: string;
  languageTitle: string;
  languageDesc: string;
  controlModeTitle: string;
  controlModeDesc: string;
  pcTitle: string;
  pcDesc: string;
  mobileTitle: string;
  mobileDesc: string;
  sensitivityTitle: string;
  sensitivityDesc: string;
  keybindingsTitle: string;
  keybindingsDesc: string;
  pressKeyPrompt: string;
  resetDefaults: string;
  graphicsTitle: string;
  gfxLowDesc: string;
  gfxMedDesc: string;
  gfxHighDesc: string;
  savesTitle: string;
  quickSaveSlot1: string;
  autosaveLabel: string;
  slotLabel: string;
  emptySlot: string;
  saveBtn: string;
  loadBtn: string;
  bunkerFull: string;
  zoneFull: string;
  forestFull: string;
  seasonTitle: string;
  seasonDesc: string;
  seasonSpring: string;
  seasonSummer: string;
  seasonAutumn: string;
  seasonWinter: string;
  seasonSpringDesc: string;
  seasonSummerDesc: string;
  seasonAutumnDesc: string;
  seasonWinterDesc: string;
  winterFireplaceQuestTitle: string;
  winterFireplaceQuestDesc: string;
  winterQuestAcceptBtn: string;
  winterQuestActiveLabel: string;
  winterLogsLabel: string;
  winterDiscountBadge: string;
  winterDiscountMaxHint: string;
  fireplaceHeatLabel: string;
  fireplaceExtinguishedShort: string;
  fireplaceExtinguishedFull: string;
  forFireplace: string;
  axeMeleeHud: string;
  chainsawMeleeHud: string;
  axeHintHud: string;

  // Player HUD
  bunkerTitle: string;
  zoneTitle: string;
  forestTitle: string;
  forestTag: string;
  forestHint: string;
  factionDuty: string;
  factionFreedom: string;
  factionBandit: string;
  factionMerc: string;
  factionLoner: string;
  nightLabel: string;
  dayLabel: string;
  eliminatedStat: string;
  targetPrefix: string;
  exitDoorHint: string;
  openPdaHint: string;
  pdaBtn: string;
  menuBtn: string;
  radarTag: string;
  bunkerTag: string;
  missionLabel: string;
  goToExitDoor: string;
  takeMissionSid: string;
  turnInDocsSid: string;
  storyDone: string;
  toObjective: string;
  radNorm: string;
  radGreenFull: string;
  radGreenShort: string;
  radYellowFull: string;
  radYellowShort: string;
  radOrangeFull: string;
  radOrangeShort: string;
  radRedFull: string;
  radRedShort: string;
  emissionWarning: string;
  emissionActive: string;
  emissionSheltered: string;
  emissionSeekShelter: string;
  forbiddenZoneRad: string;
  radContamination: string;
  leaveSector: string;
  clickForFps: string;
  fpsQuickHint: string;
  anomalyDetector: string;
  dangerClose: string;
  nearby: string;
  bleedingHint: string;
  campfireTag: string;
  sprintHud: string;
  staminaHud: string;
  reloadingHud: string;
  medkitHud: string;
  bandageHud: string;
  grenadeHud: string;
  lightHud: string;

  // Mobile Controls
  mobRun: string;
  mobRunOn: string;
  mobMed: string;
  mobBand: string;
  mobGren: string;
  mobBolt: string;
  mobGun: string;
  mobJump: string;
  mobAim: string;
  mobFire: string;

  // Faction Leader Modal
  leaveBtn: string;
  initQuestsHeader: string;
  memberOf: string;
  statusDone: string;
  statusProgress: string;
  statusAvailable: string;
  preCompletedBadge: string;
  rewardLabel: string;
  onMapBtn: string;
  acceptQuestBtn: string;
  turnInQuestBtn: string;
  skipCompletedQuestBtn: string;
  joinSectionTitle: string;
  oathRewardPrefix: string;
  dutyJoinWarn: string;
  freedomJoinWarn: string;
  joinFactionBtn: string;
  completeTasksFirst: string;
  warMissionHeader: string;
  dutyAllyInfo: string;
  freedomAllyInfo: string;

  // Trader Modal
  traderTitle: string;
  traderGreetQuest: string;
  traderGreetDefault: string;
  closeEsc: string;
  exitShort: string;
  questPrefix: string;
  turnInDocsBtn: string;
  buyFromSid: string;
  sellFromPack: string;
  yourPack: string;
  itemsCount: string;
  packEmpty: string;
  equippedNow: string;
  forQuest: string;
  secretKey: string;
  sidStock: string;
  catAll: string;
  catWeapon: string;
  catSuit: string;
  catFood: string;
  catMed: string;
  catGrenade: string;
  catAmmo: string;
  catArtifact: string;
  ownedBadge: string;
  requiresAllQuestsBadge: string;
  armorStat: string;
  anomStat: string;
  radStat: string;
  dmgStat: string;
  magStat: string;
  artHealStat: string;
  artStaminaStat: string;

  // Corpse Loot Modal
  corpseTitle: string;
  corpseEmpty: string;
  takeBtn: string;
  takeAllBtn: string;
  corpseFooterHint: string;

  // Stalker Dialogue Modal
  campfireGreeting: string;
  zoneGreeting: string;
  askStory: string;
  askTip: string;
  askJoke: string;
  playGuitar: string;
  pullOutPocket: string;
  sausage: string;
  bread: string;
  vodka: string;

  // Painting Clue Modal
  paintingTitle: string;
  paintingDesc: string;

  // PDA Modal
  pdaTitle: string;
  tabMap: string;
  tabQuests: string;
  tabInventory: string;
  closeTab: string;
  forbiddenBorder: string;
  campfireLabel: string;
  youLabel: string;
  storyRoute: string;
  trackCompass: string;
  secretStashes: string;
  lootedLabel: string;
  expectedLoot: string;
  waypointSet: string;
  setWaypoint: string;
  docsFoundHint: string;
  readyTurnInHint: string;
  activeHint: string;
  availableHint: string;
  activeArrowHint: string;
  showOnMap: string;
  equippedLabel: string;
  equipBtn: string;
  useBtn: string;

  // Death & Victory & Guidance
  victoryTitle: string;
  victoryBody: string;
  deathTitle: string;
  deathBody: string;
  loadLatestSave: string;
  wakeInBunker: string;
  guidanceTurnInSid: string;
  guidanceTurnInCmd: string;
  guidanceTargetCount: string;
  guidanceToObj: string;
  guidanceTakeSid: string;
  guidanceDoneTitle: string;
  guidanceDoneInstr: string;
}

const RU: Translations = {
  gameTitle: 'Зона Отчуждения: Периметр',
  sectorTag: 'Сектор Кордон · 2012',
  settingsAndSaves: 'Настройки и сохранения',
  titleSubtitle: 'Тактический 3D-шутер от первого лица',
  titleHeadline: 'Прорыв через «Монолит». Выживание в Зоне.',
  titleBody:
    'Ваш отряд попал в засаду фанатиков «Монолита». Эвакуационный вертолёт подбит на подлёте к периметру. Очнитесь в бункере Сидоровича, снарядитесь оружием, бронёй и отправляйтесь в заброшенную деревню — искать артефакты, тайники по КПК и секретные документы.',
  controlsLabel: 'Управление',
  graphicsLabel: 'Графика',
  pcMouse: 'ПК (Мышь)',
  phone: 'Телефон',
  gfxLow: 'Низкая',
  gfxMed: 'Средняя',
  gfxHigh: 'Высокая',
  continueBtn: 'Продолжить',
  newGameCutscene: 'Новая игра (Катсцена)',
  skipToBunkerBtn: 'Сразу в бункер',
  bunkerShort: 'Бункер',
  zoneShort: 'Зона',
  forestShort: 'Зимний лес',
  cardMovement: 'Управление',
  cardCombat: 'Бой',
  cardSurvival: 'Выживание',
  cardPda: 'КПК и торговля',
  cutsceneBattleTag: 'ЭФИР: БОЙ С «МОНОЛИТОМ» · СЕКТОР ПРИПЯТЬ-ЮГ',
  cutsceneHeliTag: 'БОРТ «ЯСТРЕБ-2» · ЭВАКУАЦИЯ ИЗ ЗОНЫ',
  cutsceneCrashTag: 'ТРЕВОГА: ПОПАДАНИЕ РПГ · ОТКАЗ НЕСУЩЕГО ВИНТА',
  cutsceneWakeupTag: 'БУНКЕР СИДОРОВИЧА · КОРДОН',
  skip: 'Пропустить',
  fireBtn: 'ОГОНЬ',
  cutsceneHintMobile: 'Водите пальцем по экрану для прицела и жмите ОГОНЬ · Устранено:',
  cutsceneHintPc: 'Кликайте (ЛКМ) чтобы отстреливаться от монолитовцев · Устранено:',
  cutsceneEliminated: 'Устранено:',
  crashAlert: 'ВНИМАНИЕ: СБОЙ ДВИГАТЕЛЯ · ПАДЕНИЕ',

  settingsTitle: 'Настройки и сохранения',
  backToGame: 'Вернуться в игру',
  exitToMainMenu: 'Выйти в главное меню',
  exitToMenuShort: 'В меню',
  close: 'Закрыть',
  languageTitle: 'Язык игры',
  languageDesc: 'Выберите язык интерфейса, подсказок и меню.',
  controlModeTitle: 'Способ управления',
  controlModeDesc: 'Переключайтесь между клавиатурой/мышью и сенсорным управлением в любой момент.',
  pcTitle: 'Компьютер (ПК)',
  pcDesc: 'Клавиатура + обзор мышью · ЛКМ огонь',
  mobileTitle: 'Телефон / Планшет',
  mobileDesc: 'Виртуальный джойстик и сенсорные кнопки',
  sensitivityTitle: 'Чувствительность обзора',
  sensitivityDesc: 'Скорость поворота камеры мышью на ПК и пальцем на телефоне.',
  keybindingsTitle: 'Настройка клавиш (ПК)',
  keybindingsDesc: 'Нажмите на кнопку действия, затем нажмите нужную клавишу. Esc — отмена.',
  pressKeyPrompt: 'Нажмите клавишу...',
  resetDefaults: 'Сбросить клавиши',
  graphicsTitle: 'Качество графики',
  gfxLowDesc: 'Без теней · Макс. FPS для телефонов',
  gfxMedDesc: 'Баланс качества и скорости',
  gfxHighDesc: 'Мягкие тени и макс. детализация',
  savesTitle: 'Сохранения (Локальное хранилище)',
  quickSaveSlot1: 'Быстро сохранить в Слот 1 [F5]',
  autosaveLabel: 'Автосохранение',
  slotLabel: 'Слот',
  emptySlot: 'Пустой слот',
  saveBtn: 'Сохранить',
  loadBtn: 'Загрузить',
  bunkerFull: 'Бункер Сидоровича',
  zoneFull: 'Зона (Кордон)',
  forestFull: 'Зимний лес (Лесосека)',
  seasonTitle: 'Сезон года',
  seasonDesc: 'Меняет погоду и природу Зоны. Зимой в бункере появляется камин и работа с топором!',
  seasonSpring: 'Весна',
  seasonSummer: 'Лето',
  seasonAutumn: 'Осень',
  seasonWinter: 'Зима',
  seasonSpringDesc: 'Свежая зелень и лёгкий ветер',
  seasonSummerDesc: 'Тёплое солнце и густой лес',
  seasonAutumnDesc: 'Золотая листва и листопад',
  seasonWinterDesc: 'Снег, камин в бункере и дрова',
  winterFireplaceQuestTitle: 'Зимнее задание: Дрова для камина',
  winterFireplaceQuestDesc:
    'На дворе мороз! Возьми топор у камина, наруби деревьев и подкидывай дрова в камин. За каждое полено +350 RU, за 6 — скидка 15%, за 12 — скидка 30%. Прогреешь камин до 100% — доплачу 3 000 RU! Но следи за огнём: если остынет до 0%, камин потухнет навсегда и платить я перестану.',
  winterQuestAcceptBtn: 'Взять задание',
  winterQuestActiveLabel: 'Камин',
  winterLogsLabel: 'поленьев в камине',
  winterDiscountBadge: 'Скидка Сидоровича',
  winterDiscountMaxHint: 'Максимальная скидка за усердную работу!',
  fireplaceHeatLabel: 'Огонь',
  fireplaceExtinguishedShort: 'ПОТУХ',
  fireplaceExtinguishedFull: 'Камин потух (0%) — выплаты закрыты',
  forFireplace: 'Для камина',
  axeMeleeHud: 'Топор · Рубить деревья',
  chainsawMeleeHud: 'Бензопила · 1 удар = ёлка',
  axeHintHud: 'Топор',

  bunkerTitle: 'Бункер Сидоровича',
  zoneTitle: 'Зона Отчуждения · Кордон',
  forestTitle: 'Зимний лес · Лесосека',
  forestTag: 'ЛЕС',
  forestHint: 'Рубите ёлки — машина у въезда вернёт в Кордон',
  factionDuty: '«Долг»',
  factionFreedom: '«Свобода»',
  factionBandit: 'Бандиты',
  factionMerc: 'Наёмники',
  factionLoner: 'Одиночка',
  nightLabel: 'Ночь',
  dayLabel: 'День',
  eliminatedStat: 'Устранено',
  targetPrefix: 'Цель',
  exitDoorHint: 'Выйдите через стальную дверь в Зону',
  openPdaHint: 'Откройте КПК для выбора нычки',
  pdaBtn: 'КПК',
  menuBtn: 'Меню',
  radarTag: 'РАДАР',
  bunkerTag: 'БУНКЕР',
  missionLabel: 'Миссия',
  goToExitDoor: 'К двери выхода в Зону',
  takeMissionSid: 'Взять миссию у Сидоровича',
  turnInDocsSid: 'Сдать документы Сидоровичу',
  storyDone: 'Сюжет завершён',
  toObjective: 'К цели · ближе к финалу',
  radNorm: 'Норма',
  radGreenFull: 'Зелёный уровень',
  radGreenShort: 'Зелёный',
  radYellowFull: 'Жёлтый уровень',
  radYellowShort: 'Жёлтый',
  radOrangeFull: 'Оранжевый уровень',
  radOrangeShort: 'Оранжевый',
  radRedFull: 'Красный уровень',
  radRedShort: 'Красный',
  emissionWarning: 'ВНИМАНИЕ: НАЧИНАЕТСЯ ВЫБРОС',
  emissionActive: 'ВЫБРОС В РАЗГАРЕ',
  emissionSheltered: 'Вы в укрытии — выброс не опасен',
  emissionSeekShelter: 'НАЙДИТЕ УКРЫТИЕ! Бегите в бункер Сидоровича!',
  forbiddenZoneRad: 'ЗАПРЕТНАЯ ЗОНА · РАДИАЦИЯ',
  radContamination: 'РАДИАЦИОННОЕ ЗАРАЖЕНИЕ',
  leaveSector: 'Покиньте опасный сектор!',
  clickForFps: 'Нажмите на экран для обзора мышью (FPS)',
  fpsQuickHint: 'Мышь/Стрелки — обзор · ПКМ — прицел · Колесо — оружие',
  anomalyDetector: 'Детектор аномалий:',
  dangerClose: 'ОПАСНО БЛИЗКО',
  nearby: 'РЯДОМ',
  bleedingHint: 'Кровотечение — перевяжитесь бинтом:',
  campfireTag: '[У костра]',
  sprintHud: 'БЕГ',
  staminaHud: 'Вынос.',
  reloadingHud: 'ПЕРЕЗАРЯДКА...',
  medkitHud: 'Апт.',
  bandageHud: 'Бинт',
  grenadeHud: 'Гран.',
  lightHud: 'Свет',

  mobRun: 'БЕГ',
  mobRunOn: 'БЕГ: ВКЛ',
  mobMed: 'АПТ',
  mobBand: 'БИНТ',
  mobGren: 'ГР',
  mobBolt: 'Болт',
  mobGun: 'Ствол',
  mobJump: 'Прыжок',
  mobAim: 'ПРИЦЕЛ',
  mobFire: 'ОГОНЬ',

  leaveBtn: 'Уйти',
  initQuestsHeader: 'Задания для вступления',
  memberOf: 'Вы состоите в',
  statusDone: 'Выполнено',
  statusProgress: 'Прогресс:',
  statusAvailable: 'Доступно',
  preCompletedBadge: 'Выполнено заранее',
  rewardLabel: 'Награда:',
  onMapBtn: 'На карте',
  acceptQuestBtn: 'Взять задание',
  turnInQuestBtn: 'Сдать задание',
  skipCompletedQuestBtn: 'Пропустить (уже выполнено)',
  joinSectionTitle: 'Вступление в группировку',
  oathRewardPrefix: 'Награда при присяге:',
  dutyJoinWarn: 'Внимание: после вступления в «Долг» группировка «Свобода» станет вашим врагом!',
  freedomJoinWarn:
    'Союзники: бандиты и наёмники будут за вас! Внимание: группировка «Долг» станет вашим врагом!',
  joinFactionBtn: 'Вступить в',
  completeTasksFirst: 'Выполните задания',
  warMissionHeader: 'Боевое задание группировки',
  dutyAllyInfo: '«Свобода», бандиты и наёмники враждебны.',
  freedomAllyInfo: 'Бандиты и наёмники — ваши союзники и сражаются на вашей стороне.',

  traderTitle: 'Сидорович · Торговля',
  traderGreetQuest: 'О, Меченый! Вижу, принёс важные бумаги. Давай их сюда, расплачусь по-царски!',
  traderGreetDefault:
    'Ну заходи, сталкер. Покупай стволы, костюмы, еду, аптечки, бинты и гранаты — в Зоне без припасов долго не живут.',
  closeEsc: 'Закрыть [Esc]',
  exitShort: 'Выход',
  questPrefix: 'Задание:',
  turnInDocsBtn: 'Сдать документы',
  buyFromSid: 'Купить у Сидоровича',
  sellFromPack: 'Продать из рюкзака',
  yourPack: 'Ваш рюкзак (Продажа)',
  itemsCount: 'Предметов:',
  packEmpty: 'Рюкзак пуст',
  equippedNow: 'Экипировано сейчас',
  forQuest: 'Для задания',
  secretKey: 'Секретный ключ',
  sidStock: 'Ассортимент Сидоровича',
  catAll: 'Всё',
  catWeapon: 'Оружие',
  catSuit: 'Костюмы',
  catFood: 'Еда',
  catMed: 'Мед.',
  catGrenade: 'Гранаты',
  catAmmo: 'Патроны',
  catArtifact: 'Артефакты',
  ownedBadge: 'Есть',
  requiresAllQuestsBadge: 'После всех квестов',
  armorStat: 'Броня',
  anomStat: 'Аном.',
  radStat: 'Рад.',
  dmgStat: 'Урон',
  magStat: 'Маг.',
  artHealStat: 'Лечение',
  artStaminaStat: 'Вынос.',

  corpseTitle: 'Обыск трупа:',
  corpseEmpty: 'На теле больше ничего не осталось.',
  takeBtn: 'Взять',
  takeAllBtn: 'Забрать всё',
  corpseFooterHint: 'Можно забрать по одной вещи или всё сразу',

  campfireGreeting: '«Присаживайся к костру, бродяга! Погрейся, перекуси. Что интересует?»',
  zoneGreeting: '«Здорово, сталкер! Живой после того вертолёта? Как сам, что нового в округе?»',
  askStory: 'Расскажи историю из Зоны',
  askTip: 'Что творится вокруг? Где хабар?',
  askJoke: 'Расскажи сталкерский анекдот',
  playGuitar: 'Достать гитару и сыграть',
  pullOutPocket: 'Достать из кармана у костра:',
  sausage: 'Колбасу',
  bread: 'Хлеб',
  vodka: 'Водку «Казаки»',

  paintingTitle: 'Старая картина в бункере',
  paintingDesc:
    'Потрёпанное полотно висит здесь со времён первого похода. Кто-то нарисовал старый грузовик у дороги, кривую сухую сосну и валун, а рядом оставил белый меловой крест... В КПК такого места точно нет.',

  pdaTitle: 'КПК СТАЛКЕРА · СЕТЬ «КОРДОН»',
  tabMap: 'Карта и нычки',
  tabQuests: 'Опасные задания',
  tabInventory: 'Рюкзак',
  closeTab: 'Закрыть',
  forbiddenBorder: 'Граница Запретной зоны (Радиация)',
  campfireLabel: 'Костёр · 3 сталкера',
  youLabel: 'Вы',
  storyRoute: 'Сюжетный маршрут',
  trackCompass: 'Вести по компасу',
  secretStashes: 'Секретные нычки в КПК',
  lootedLabel: 'Обыскано',
  expectedLoot: 'Предположительный хабар:',
  waypointSet: 'Метка установлена на компасе',
  setWaypoint: 'Поставить метку на компас',
  docsFoundHint: 'Документы найдены — отнесите Сидоровичу',
  readyTurnInHint: 'Готово — сдайте:',
  activeHint: 'Активно',
  availableHint: 'Доступно:',
  activeArrowHint: 'Активно — стрелка ведёт к цели',
  showOnMap: 'Показать на карте',
  equippedLabel: 'Надето',
  equipBtn: 'Экипировать',
  useBtn: 'Применить',

  victoryTitle: 'Все важные документы собраны!',
  victoryBody: 'Вы раскрыли заговор против вашего вертолёта и можете свободно исследовать Зону.',
  deathTitle: 'ВЫ ПОГИБЛИ В ЗОНЕ',
  deathBody: 'Зона не прощает ошибок. Местные сталкеры подобрали вас и дотащили обратно к бункеру Сидоровича.',
  loadLatestSave: 'Загрузить последнее сохранение',
  wakeInBunker: 'Очнуться в бункере Сидоровича',
  guidanceTurnInSid: 'Сдать документы Сидоровичу (ближе к финалу)',
  guidanceTurnInCmd: 'Сдать задание командиру:',
  guidanceTargetCount: 'Цель:',
  guidanceToObj: 'Идти к цели миссии (ближе к финалу)',
  guidanceTakeSid: 'Взять миссию у Сидоровича в бункере',
  guidanceDoneTitle: 'Финал пройден',
  guidanceDoneInstr: 'Все сюжетные миссии выполнены!',
};

const UK: Translations = {
  gameTitle: 'Зона Відчуження: Периметр',
  sectorTag: 'Сектор Кордон · 2012',
  settingsAndSaves: 'Налаштування та збереження',
  titleSubtitle: 'Тактичний 3D-шутер від першої особи',
  titleHeadline: 'Прорив крізь «Моноліт». Виживання в Зоні.',
  titleBody:
    'Ваш загін потрапив у засідку фанатиків «Моноліту». Евакуаційний гелікоптер підбито на підльоті до периметра. Прокиньтеся в бункері Сидоровича, озбройтеся, одягніть броню й вирушайте в покинуте село — шукати артефакти, схованки за КПК та секретні документи.',
  controlsLabel: 'Керування',
  graphicsLabel: 'Графіка',
  pcMouse: 'ПК (Миша)',
  phone: 'Телефон',
  gfxLow: 'Низька',
  gfxMed: 'Середня',
  gfxHigh: 'Висока',
  continueBtn: 'Продовжити',
  newGameCutscene: 'Нова гра (Катсцена)',
  skipToBunkerBtn: 'Одразу в бункер',
  bunkerShort: 'Бункер',
  zoneShort: 'Зона',
  forestShort: 'Зимовий ліс',
  cardMovement: 'Керування',
  cardCombat: 'Бій',
  cardSurvival: 'Виживання',
  cardPda: 'КПК і торгівля',
  cutsceneBattleTag: 'ЕФІР: БІЙ З «МОНОЛІТОМ» · СЕКТОР ПРИПʼЯТЬ-ПІВДЕНЬ',
  cutsceneHeliTag: 'БОРТ «ЯСТРУБ-2» · ЕВАКУАЦІЯ ІЗ ЗОНИ',
  cutsceneCrashTag: 'ТРИВОГА: ВЛУЧАННЯ РПГ · ВІДМОВА НЕСНОГО ГВИНТА',
  cutsceneWakeupTag: 'БУНКЕР СИДОРОВИЧА · КОРДОН',
  skip: 'Пропустити',
  fireBtn: 'ВОГОНЬ',
  cutsceneHintMobile: 'Водіть пальцем по екрану для прицілу і тисніть ВОГОНЬ · Знищено:',
  cutsceneHintPc: 'Клікайте (ЛКМ), щоб відстрілюватись від монолітівців · Знищено:',
  cutsceneEliminated: 'Знищено:',
  crashAlert: 'УВАГА: ЗБІЙ ДВИГУНА · ПАДІННЯ',

  settingsTitle: 'Налаштування та збереження',
  backToGame: 'Повернутися в гру',
  exitToMainMenu: 'Вийти в головне меню',
  exitToMenuShort: 'У меню',
  close: 'Закрити',
  languageTitle: 'Мова гри',
  languageDesc: 'Оберіть мову інтерфейсу, підказок та меню.',
  controlModeTitle: 'Спосіб керування',
  controlModeDesc: 'Перемикайтесь між клавіатурою/мишею та сенсорним керуванням у будь-який момент.',
  pcTitle: 'Компʼютер (ПК)',
  pcDesc: 'Клавіатура + огляд мишею · ЛКМ вогонь',
  mobileTitle: 'Телефон / Планшет',
  mobileDesc: 'Віртуальний джойстик і сенсорні кнопки',
  sensitivityTitle: 'Чутливість огляду',
  sensitivityDesc: 'Швидкість повороту камери мишею на ПК і пальцем на телефоні.',
  keybindingsTitle: 'Налаштування клавіш (ПК)',
  keybindingsDesc: 'Натисніть на кнопку дії, потім натисніть потрібну клавішу. Esc — скасування.',
  pressKeyPrompt: 'Натисніть клавішу...',
  resetDefaults: 'Скинути клавіші',
  graphicsTitle: 'Якість графіки',
  gfxLowDesc: 'Без тіней · Макс. FPS для телефонів',
  gfxMedDesc: 'Баланс якості та швидкості',
  gfxHighDesc: 'Мʼякі тіні й макс. деталізація',
  savesTitle: 'Збереження (Локальне сховище)',
  quickSaveSlot1: 'Швидко зберегти в Слот 1 [F5]',
  autosaveLabel: 'Автозбереження',
  slotLabel: 'Слот',
  emptySlot: 'Порожній слот',
  saveBtn: 'Зберегти',
  loadBtn: 'Завантажити',
  bunkerFull: 'Бункер Сидоровича',
  zoneFull: 'Зона (Кордон)',
  forestFull: 'Зимовий ліс (Лісосіка)',
  seasonTitle: 'Сезон року',
  seasonDesc: 'Змінює погоду та природу Зони. Взимку в бункері зʼявляється камін і робота із сокирою!',
  seasonSpring: 'Весна',
  seasonSummer: 'Літо',
  seasonAutumn: 'Осінь',
  seasonWinter: 'Зима',
  seasonSpringDesc: 'Свіжа зелень і легкий вітер',
  seasonSummerDesc: 'Тепле сонце та густий ліс',
  seasonAutumnDesc: 'Золоте листя й листопад',
  seasonWinterDesc: 'Сніг, камін у бункері та дрова',
  winterFireplaceQuestTitle: 'Зимове завдання: Дрова для каміна',
  winterFireplaceQuestDesc:
    'Надворі мороз! Візьми сокиру біля каміна, нарубай дерев і підкидай дрова в камін. За кожне поліно +350 RU, за 6 — знижка 15%, за 12 — знижка 30%. Прогрієш камін до 100% — доплачу 3 000 RU! Але стеж за вогнем: якщо охолоне до 0%, камін згасне назавжди й платити я перестану.',
  winterQuestAcceptBtn: 'Взяти завдання',
  winterQuestActiveLabel: 'Камін',
  winterLogsLabel: 'поліна у каміні',
  winterDiscountBadge: 'Знижка Сидоровича',
  winterDiscountMaxHint: 'Максимальна знижка за старанну роботу!',
  fireplaceHeatLabel: 'Вогонь',
  fireplaceExtinguishedShort: 'ЗГАС',
  fireplaceExtinguishedFull: 'Камін згас (0%) — виплати закрито',
  forFireplace: 'Для каміна',
  axeMeleeHud: 'Сокира · Рубати дерева',
  chainsawMeleeHud: 'Бензопила · 1 удар = ялинка',
  axeHintHud: 'Сокира',

  bunkerTitle: 'Бункер Сидоровича',
  zoneTitle: 'Зона Відчуження · Кордон',
  forestTitle: 'Зимовий ліс · Лісосіка',
  forestTag: 'ЛІС',
  forestHint: 'Рубайте ялинки — машина біля в’їзду поверне в Кордон',
  factionDuty: '«Долг»',
  factionFreedom: '«Свобода»',
  factionBandit: 'Бандити',
  factionMerc: 'Найманці',
  factionLoner: 'Одинак',
  nightLabel: 'Ніч',
  dayLabel: 'День',
  eliminatedStat: 'Знищено',
  targetPrefix: 'Ціль',
  exitDoorHint: 'Вийдіть через сталеві двері в Зону',
  openPdaHint: 'Відкрийте КПК для вибору схованки',
  pdaBtn: 'КПК',
  menuBtn: 'Меню',
  radarTag: 'РАДАР',
  bunkerTag: 'БУНКЕР',
  missionLabel: 'Місія',
  goToExitDoor: 'До дверей виходу в Зону',
  takeMissionSid: 'Взяти місію в Сидоровича',
  turnInDocsSid: 'Здати документи Сидоровичу',
  storyDone: 'Сюжет завершено',
  toObjective: 'До цілі · ближче до фіналу',
  radNorm: 'Норма',
  radGreenFull: 'Зелений рівень',
  radGreenShort: 'Зелений',
  radYellowFull: 'Жовтий рівень',
  radYellowShort: 'Жовтий',
  radOrangeFull: 'Помаранчевий рівень',
  radOrangeShort: 'Помаранч.',
  radRedFull: 'Червоний рівень',
  radRedShort: 'Червоний',
  emissionWarning: 'УВАГА: ПОЧИНАЄТЬСЯ ВИКИД',
  emissionActive: 'ВИКИД У РОЗПАЛІ',
  emissionSheltered: 'Ви в укритті — викид не небезпечний',
  emissionSeekShelter: 'ЗНАЙДІТЬ УКРИТТЯ! Біжіть у бункер Сидоровича!',
  forbiddenZoneRad: 'ЗАБОРОНЕНА ЗОНА · РАДІАЦІЯ',
  radContamination: 'РАДІАЦІЙНЕ ЗАРАЖЕННЯ',
  leaveSector: 'Залиште небезпечний сектор!',
  clickForFps: 'Натисніть на екран для огляду мишею (FPS)',
  fpsQuickHint: 'Миша/Стрілки — огляд · ПКМ — приціл · Колесо — зброя',
  anomalyDetector: 'Детектор аномалій:',
  dangerClose: 'НЕБЕЗПЕЧНО БЛИЗЬКО',
  nearby: 'ПОРУЧ',
  bleedingHint: 'Кровотеча — перевʼяжіться бинтом:',
  campfireTag: '[Біля багаття]',
  sprintHud: 'БІГ',
  staminaHud: 'Витр.',
  reloadingHud: 'ПЕРЕЗАРЯДКА...',
  medkitHud: 'Апт.',
  bandageHud: 'Бинт',
  grenadeHud: 'Гран.',
  lightHud: 'Світло',

  mobRun: 'БІГ',
  mobRunOn: 'БІГ: УВІМК',
  mobMed: 'АПТ',
  mobBand: 'БИНТ',
  mobGren: 'ГР',
  mobBolt: 'Болт',
  mobGun: 'Зброя',
  mobJump: 'Стрибок',
  mobAim: 'ПРИЦІЛ',
  mobFire: 'ВОГОНЬ',

  leaveBtn: 'Піти',
  initQuestsHeader: 'Завдання для вступу',
  memberOf: 'Ви в лавах',
  statusDone: 'Виконано',
  statusProgress: 'Прогрес:',
  statusAvailable: 'Доступно',
  preCompletedBadge: 'Виконано заздалегідь',
  rewardLabel: 'Нагорода:',
  onMapBtn: 'На мапі',
  acceptQuestBtn: 'Взяти завдання',
  turnInQuestBtn: 'Здати завдання',
  skipCompletedQuestBtn: 'Пропустити (вже виконано)',
  joinSectionTitle: 'Вступ до угруповання',
  oathRewardPrefix: 'Нагорода при присязі:',
  dutyJoinWarn: 'Увага: після вступу до «Долгу» угруповання «Свобода» стане вашим ворогом!',
  freedomJoinWarn:
    'Союзники: бандити й найманці будуть за вас! Увага: угруповання «Долг» стане вашим ворогом!',
  joinFactionBtn: 'Вступити до',
  completeTasksFirst: 'Виконайте завдання',
  warMissionHeader: 'Бойове завдання угруповання',
  dutyAllyInfo: '«Свобода», бандити й найманці ворожі.',
  freedomAllyInfo: 'Бандити й найманці — ваші союзники та воюють на вашому боці.',

  traderTitle: 'Сидорович · Торгівля',
  traderGreetQuest: 'О, Мічений! Бачу, приніс важливі папери. Давай сюди, розрахуюся по-царськи!',
  traderGreetDefault:
    'Ну заходь, сталкере. Купуй стволи, костюми, їжу, аптечки, бинти й гранати — у Зоні без припасів довго не живуть.',
  closeEsc: 'Закрити [Esc]',
  exitShort: 'Вихід',
  questPrefix: 'Завдання:',
  turnInDocsBtn: 'Здати документи',
  buyFromSid: 'Купити в Сидоровича',
  sellFromPack: 'Продати з рюкзака',
  yourPack: 'Ваш рюкзак (Продаж)',
  itemsCount: 'Предметів:',
  packEmpty: 'Рюкзак порожній',
  equippedNow: 'Екіпіровано зараз',
  forQuest: 'Для завдання',
  secretKey: 'Секретний ключ',
  sidStock: 'Асортимент Сидоровича',
  catAll: 'Усе',
  catWeapon: 'Зброя',
  catSuit: 'Костюми',
  catFood: 'Їжа',
  catMed: 'Мед.',
  catGrenade: 'Гранати',
  catAmmo: 'Набої',
  catArtifact: 'Артефакти',
  ownedBadge: 'Є',
  requiresAllQuestsBadge: 'Після всіх квестів',
  armorStat: 'Броня',
  anomStat: 'Аном.',
  radStat: 'Рад.',
  dmgStat: 'Шкода',
  magStat: 'Маг.',
  artHealStat: 'Лікування',
  artStaminaStat: 'Витр.',

  corpseTitle: 'Обшук тіла:',
  corpseEmpty: 'На тілі більше нічого не залишилося.',
  takeBtn: 'Взяти',
  takeAllBtn: 'Забрати все',
  corpseFooterHint: 'Можна забрати по одній речі або все одразу',

  campfireGreeting: '«Присідай до багаття, бродяго! Погрійся, перекуси. Що цікавить?»',
  zoneGreeting: '«Здоров, сталкере! Живий після того гелікоптера? Як сам, що нового довкола?»',
  askStory: 'Розкажи історію із Зони',
  askTip: 'Що коїться довкола? Де хабар?',
  askJoke: 'Розкажи сталкерський анекдот',
  playGuitar: 'Дістати гітару й зіграти',
  pullOutPocket: 'Дістати з кишені біля багаття:',
  sausage: 'Ковбасу',
  bread: 'Хліб',
  vodka: 'Горілку «Козаки»',

  paintingTitle: 'Стара картина в бункері',
  paintingDesc:
    'Пошарпане полотно висить тут із часів першого походу. Хтось намалював стару вантажівку біля дороги, криву суху сосну та валун, а поруч залишив білий крейдяний хрест... У КПК такого місця точно немає.',

  pdaTitle: 'КПК СТАЛКЕРА · МЕРЕЖА «КОРДОН»',
  tabMap: 'Мапа й схованки',
  tabQuests: 'Небезпечні завдання',
  tabInventory: 'Рюкзак',
  closeTab: 'Закрити',
  forbiddenBorder: 'Межа Забороненої зони (Радіація)',
  campfireLabel: 'Багаття · 3 сталкери',
  youLabel: 'Ви',
  storyRoute: 'Сюжетний маршрут',
  trackCompass: 'Вести за компасом',
  secretStashes: 'Секретні схованки в КПК',
  lootedLabel: 'Обшукано',
  expectedLoot: 'Ймовірний хабар:',
  waypointSet: 'Мітку встановлено на компасі',
  setWaypoint: 'Поставити мітку на компас',
  docsFoundHint: 'Документи знайдено — віднесіть Сидоровичу',
  readyTurnInHint: 'Готово — здайте:',
  activeHint: 'Активно',
  availableHint: 'Доступно:',
  activeArrowHint: 'Активно — стрілка веде до цілі',
  showOnMap: 'Показати на мапі',
  equippedLabel: 'Одягнено',
  equipBtn: 'Екіпірувати',
  useBtn: 'Застосувати',

  victoryTitle: 'Усі важливі документи зібрано!',
  victoryBody: 'Ви викрили змову проти вашого гелікоптера і можете вільно досліджувати Зону.',
  deathTitle: 'ВИ ЗАГИНУЛИ В ЗОНІ',
  deathBody: 'Зона не пробачає помилок. Місцеві сталкери підібрали вас і дотягли назад до бункера Сидоровича.',
  loadLatestSave: 'Завантажити останнє збереження',
  wakeInBunker: 'Прокинутися в бункері Сидоровича',
  guidanceTurnInSid: 'Здати документи Сидоровичу (ближче до фіналу)',
  guidanceTurnInCmd: 'Здати завдання командиру:',
  guidanceTargetCount: 'Ціль:',
  guidanceToObj: 'Йти до цілі місії (ближче до фіналу)',
  guidanceTakeSid: 'Взяти місію в Сидоровича в бункері',
  guidanceDoneTitle: 'Фінал пройдено',
  guidanceDoneInstr: 'Усі сюжетні місії виконано!',
};

const EN: Translations = {
  gameTitle: 'Exclusion Zone: Perimeter',
  sectorTag: 'Cordon Sector · 2012',
  settingsAndSaves: 'Settings & Saves',
  titleSubtitle: 'Tactical First-Person 3D Shooter',
  titleHeadline: 'Breakthrough Against Monolith. Survive the Zone.',
  titleBody:
    'Your squad was ambushed by Monolith fanatics. Your evacuation chopper was shot down approaching the perimeter. Wake up in Sidorovich’s bunker, gear up with weapons and armor, and venture into the abandoned village to recover artifacts, PDA stashes, and classified documents.',
  controlsLabel: 'Controls',
  graphicsLabel: 'Graphics',
  pcMouse: 'PC (Mouse)',
  phone: 'Mobile',
  gfxLow: 'Low',
  gfxMed: 'Medium',
  gfxHigh: 'High',
  continueBtn: 'Continue',
  newGameCutscene: 'New Game (Cutscene)',
  skipToBunkerBtn: 'Straight to Bunker',
  bunkerShort: 'Bunker',
  zoneShort: 'Zone',
  forestShort: 'Winter Forest',
  cardMovement: 'Movement',
  cardCombat: 'Combat',
  cardSurvival: 'Survival',
  cardPda: 'PDA & Trade',
  cutsceneBattleTag: 'COMMS: MONOLITH AMBUSH · PRIPYAT-SOUTH SECTOR',
  cutsceneHeliTag: 'HAWK-2 CHOPPER · ZONE EVACUATION',
  cutsceneCrashTag: 'ALERT: RPG IMPACT · MAIN ROTOR FAILURE',
  cutsceneWakeupTag: 'SIDOROVICH BUNKER · CORDON',
  skip: 'Skip',
  fireBtn: 'FIRE',
  cutsceneHintMobile: 'Drag finger to aim and press FIRE · Eliminated:',
  cutsceneHintPc: 'Click (LMB) to fight off Monolith troops · Eliminated:',
  cutsceneEliminated: 'Eliminated:',
  crashAlert: 'WARNING: ENGINE FAILURE · GOING DOWN',

  settingsTitle: 'Settings & Saves',
  backToGame: 'Resume Game',
  exitToMainMenu: 'Exit to Main Menu',
  exitToMenuShort: 'Main Menu',
  close: 'Close',
  languageTitle: 'Language',
  languageDesc: 'Choose interface, HUD, and menu language.',
  controlModeTitle: 'Control Mode',
  controlModeDesc: 'Switch between keyboard/mouse and touch controls at any time.',
  pcTitle: 'Computer (PC)',
  pcDesc: 'Keyboard + Mouse Look · LMB Fire',
  mobileTitle: 'Phone / Tablet',
  mobileDesc: 'Virtual thumbstick and touch buttons',
  sensitivityTitle: 'Look Sensitivity',
  sensitivityDesc: 'Camera turn speed for PC mouse look and mobile touch look.',
  keybindingsTitle: 'Keybindings (PC)',
  keybindingsDesc: 'Click an action button, then press any key to bind it. Press Esc to cancel.',
  pressKeyPrompt: 'Press any key...',
  resetDefaults: 'Reset Defaults',
  graphicsTitle: 'Graphics Quality',
  gfxLowDesc: 'No shadows · Max FPS for phones',
  gfxMedDesc: 'Balanced visuals and framerate',
  gfxHighDesc: 'Soft shadows and high detail',
  savesTitle: 'Saves (Local Storage)',
  quickSaveSlot1: 'Quick Save to Slot 1 [F5]',
  autosaveLabel: 'Autosave',
  slotLabel: 'Slot',
  emptySlot: 'Empty slot',
  saveBtn: 'Save',
  loadBtn: 'Load',
  bunkerFull: "Sidorovich's Bunker",
  zoneFull: 'The Zone (Cordon)',
  forestFull: 'Winter Forest (Logging)',
  seasonTitle: 'Season',
  seasonDesc: 'Changes weather and Zone foliage. Winter unlocks the bunker fireplace & woodcutting job!',
  seasonSpring: 'Spring',
  seasonSummer: 'Summer',
  seasonAutumn: 'Autumn',
  seasonWinter: 'Winter',
  seasonSpringDesc: 'Fresh moss and crisp breeze',
  seasonSummerDesc: 'Warm sun and dense forest',
  seasonAutumnDesc: 'Golden canopy and falling leaves',
  seasonWinterDesc: 'Snowfall, fireplace & woodcutting',
  winterFireplaceQuestTitle: 'Winter Job: Firewood for the Hearth',
  winterFireplaceQuestDesc:
    'Freezing outside! Grab the axe by the fireplace, chop trees, and keep feeding logs into the hearth. Pays +350 RU per log (6 logs = 15% discount, 12 = 30%). Heat it to 100% for a +3,000 RU bonus! Watch the embers: if it cools to 0%, it goes out permanently and payouts stop.',
  winterQuestAcceptBtn: 'Accept Job',
  winterQuestActiveLabel: 'Fireplace',
  winterLogsLabel: 'logs burned',
  winterDiscountBadge: "Sidorovich's Discount",
  winterDiscountMaxHint: 'Max discount unlocked for hard work!',
  fireplaceHeatLabel: 'Heat',
  fireplaceExtinguishedShort: 'OUT',
  fireplaceExtinguishedFull: 'Fireplace out (0%) — payouts closed',
  forFireplace: 'For fireplace',
  axeMeleeHud: 'Axe · Chop trees',
  chainsawMeleeHud: 'Chainsaw · 1-hit tree cut',
  axeHintHud: 'Axe',

  bunkerTitle: "Sidorovich's Bunker",
  zoneTitle: 'Exclusion Zone · Cordon',
  forestTitle: 'Winter Forest · Logging Site',
  forestTag: 'FOREST',
  forestHint: 'Chop pines for firewood — car at entry drives back to Cordon',
  factionDuty: 'Duty',
  factionFreedom: 'Freedom',
  factionBandit: 'Bandits',
  factionMerc: 'Mercenaries',
  factionLoner: 'Loner',
  nightLabel: 'Night',
  dayLabel: 'Day',
  eliminatedStat: 'Kills',
  targetPrefix: 'Target',
  exitDoorHint: 'Walk out through the steel door into the Zone',
  openPdaHint: 'Open PDA to select a stash waypoint',
  pdaBtn: 'PDA',
  menuBtn: 'Menu',
  radarTag: 'RADAR',
  bunkerTag: 'BUNKER',
  missionLabel: 'Mission',
  goToExitDoor: 'Head to the Zone exit door',
  takeMissionSid: 'Accept mission from Sidorovich',
  turnInDocsSid: 'Deliver documents to Sidorovich',
  storyDone: 'Story complete',
  toObjective: 'To objective · closer to finale',
  radNorm: 'Clear',
  radGreenFull: 'Green Level',
  radGreenShort: 'Green',
  radYellowFull: 'Yellow Level',
  radYellowShort: 'Yellow',
  radOrangeFull: 'Orange Level',
  radOrangeShort: 'Orange',
  radRedFull: 'Red Level',
  radRedShort: 'Red',
  emissionWarning: 'WARNING: EMISSION INCOMING',
  emissionActive: 'EMISSION IN PROGRESS',
  emissionSheltered: 'You are sheltered — safe from emission',
  emissionSeekShelter: "FIND SHELTER! Run to Sidorovich's bunker!",
  forbiddenZoneRad: 'FORBIDDEN ZONE · RADIATION',
  radContamination: 'RADIATION EXPOSURE',
  leaveSector: 'Leave the dangerous sector!',
  clickForFps: 'Click screen for FPS mouse look',
  fpsQuickHint: 'Mouse/Arrows — look · RMB — aim · Scroll — switch weapon',
  anomalyDetector: 'Anomaly Detector:',
  dangerClose: 'DANGER CLOSE',
  nearby: 'NEARBY',
  bleedingHint: 'Bleeding — apply bandage:',
  campfireTag: '[Campfire]',
  sprintHud: 'RUN',
  staminaHud: 'Stam.',
  reloadingHud: 'RELOADING...',
  medkitHud: 'Med',
  bandageHud: 'Band',
  grenadeHud: 'Gren',
  lightHud: 'Light',

  mobRun: 'RUN',
  mobRunOn: 'RUN: ON',
  mobMed: 'MED',
  mobBand: 'BAND',
  mobGren: 'GREN',
  mobBolt: 'Bolt',
  mobGun: 'Gun',
  mobJump: 'Jump',
  mobAim: 'AIM',
  mobFire: 'FIRE',

  leaveBtn: 'Leave',
  initQuestsHeader: 'Initiation Quests',
  memberOf: 'Member of',
  statusDone: 'Completed',
  statusProgress: 'Progress:',
  statusAvailable: 'Available',
  preCompletedBadge: 'Done in advance',
  rewardLabel: 'Reward:',
  onMapBtn: 'Show on Map',
  acceptQuestBtn: 'Accept Quest',
  turnInQuestBtn: 'Turn In Quest',
  skipCompletedQuestBtn: 'Skip (Already Done)',
  joinSectionTitle: 'Join Faction',
  oathRewardPrefix: 'Oath Reward:',
  dutyJoinWarn: 'Warning: joining Duty makes Freedom hostile toward you!',
  freedomJoinWarn:
    'Allies: Bandits & Mercenaries will fight on your side! Warning: Duty becomes hostile!',
  joinFactionBtn: 'Join',
  completeTasksFirst: 'Complete tasks',
  warMissionHeader: 'Faction War Mission',
  dutyAllyInfo: 'Freedom, Bandits, and Mercenaries are hostile.',
  freedomAllyInfo: 'Bandits and Mercenaries are your allies and fight alongside you.',

  traderTitle: 'Sidorovich · Trade',
  traderGreetQuest: "Ah, Marked One! You brought the files. Hand 'em over and I'll pay well!",
  traderGreetDefault:
    'Step inside, stalker. Stock up on guns, suits, food, medkits, bandages, and grenades — you need gear out there.',
  closeEsc: 'Close [Esc]',
  exitShort: 'Exit',
  questPrefix: 'Quest:',
  turnInDocsBtn: 'Hand Over Docs',
  buyFromSid: 'Buy from Sidorovich',
  sellFromPack: 'Sell from Backpack',
  yourPack: 'Your Backpack (Sell)',
  itemsCount: 'Items:',
  packEmpty: 'Backpack is empty',
  equippedNow: 'Currently equipped',
  forQuest: 'Quest item',
  secretKey: 'Secret key',
  sidStock: "Sidorovich's Stock",
  catAll: 'All',
  catWeapon: 'Weapons',
  catSuit: 'Suits',
  catFood: 'Food',
  catMed: 'Med',
  catGrenade: 'Grenades',
  catAmmo: 'Ammo',
  catArtifact: 'Artifacts',
  ownedBadge: 'Owned',
  requiresAllQuestsBadge: 'After all quests',
  armorStat: 'Armor',
  anomStat: 'Anom.',
  radStat: 'Rad.',
  dmgStat: 'DMG',
  magStat: 'Mag',
  artHealStat: 'Heal',
  artStaminaStat: 'Stam.',

  corpseTitle: 'Search Corpse:',
  corpseEmpty: 'Nothing left on the body.',
  takeBtn: 'Take',
  takeAllBtn: 'Take All',
  corpseFooterHint: 'Take individual items or loot everything at once',

  campfireGreeting: '"Grab a spot by the fire, wanderer! Warm up and have a bite. What’s up?"',
  zoneGreeting: '"Hey, stalker! Survived that chopper crash? What’s the word around Cordon?"',
  askStory: 'Tell a story from the Zone',
  askTip: "What's going on nearby? Any loot?",
  askJoke: 'Tell a stalker joke',
  playGuitar: 'Play the guitar',
  pullOutPocket: 'Pull out by the campfire:',
  sausage: 'Sausage',
  bread: 'Bread',
  vodka: 'Cossacks Vodka',

  paintingTitle: 'Old Bunker Painting',
  paintingDesc:
    'A weathered canvas hanging here since the first expedition. Someone painted an old roadside truck, a crooked dry pine, and a boulder with a faint white chalk cross... Definitely not marked on any PDA.',

  pdaTitle: 'STALKER PDA · CORDON NETWORK',
  tabMap: 'Map & Stashes',
  tabQuests: 'Active Quests',
  tabInventory: 'Backpack',
  closeTab: 'Close',
  forbiddenBorder: 'Forbidden Zone Border (Radiation)',
  campfireLabel: 'Campfire · 3 Stalkers',
  youLabel: 'You',
  storyRoute: 'Story Route',
  trackCompass: 'Track on Compass',
  secretStashes: 'Secret PDA Stashes',
  lootedLabel: 'Looted',
  expectedLoot: 'Expected loot:',
  waypointSet: 'Compass waypoint active',
  setWaypoint: 'Set Compass Waypoint',
  docsFoundHint: 'Documents found — deliver to Sidorovich',
  readyTurnInHint: 'Ready — turn in to:',
  activeHint: 'Active',
  availableHint: 'Available:',
  activeArrowHint: 'Active — compass arrow points to target',
  showOnMap: 'Show on Map',
  equippedLabel: 'Equipped',
  equipBtn: 'Equip',
  useBtn: 'Use',

  victoryTitle: 'All Classified Documents Recovered!',
  victoryBody: 'You uncovered the conspiracy behind your helicopter ambush and are free to explore the Zone.',
  deathTitle: 'YOU DIED IN THE ZONE',
  deathBody: 'The Zone forgives no mistakes. Local stalkers dragged you back to Sidorovich’s bunker.',
  loadLatestSave: 'Load Latest Save',
  wakeInBunker: "Wake Up in Sidorovich's Bunker",
  guidanceTurnInSid: 'Deliver documents to Sidorovich',
  guidanceTurnInCmd: 'Turn in quest to commander:',
  guidanceTargetCount: 'Target:',
  guidanceToObj: 'Head to mission objective',
  guidanceTakeSid: 'Take mission from Sidorovich in bunker',
  guidanceDoneTitle: 'Story Completed',
  guidanceDoneInstr: 'All story missions completed!',
};

const DICTIONARIES: Record<GameLanguage, Translations> = {
  ru: RU,
  uk: UK,
  en: EN,
};

export function getTranslations(lang: GameLanguage): Translations {
  return DICTIONARIES[lang] || RU;
}
