export type SeoLang = "en" | "ko";

export const L = {
  // Common
  backHome: { en: "← Back to dstcraft.com", ko: "← dstcraft.com 홈으로" },

  // Page kind labels (top-right header)
  craftingGuide: { en: "Crafting Guide", ko: "제작 가이드" },
  cookingGuide: { en: "Cooking Guide", ko: "요리 가이드" },
  bossGuide: { en: "Boss Guide", ko: "보스 가이드" },
  characterGuide: { en: "Character Guide", ko: "캐릭터 가이드" },
  skillTreeGuide: { en: "Skill Tree Guide", ko: "스킬트리 가이드" },
  browseAll: { en: "Browse All", ko: "전체 둘러보기" },
  cookpotSimulator: { en: "Crock Pot Simulator", ko: "요리솥 시뮬레이터" },
  // Farming guide (/farming)
  farmingGuide: { en: "Farming Guide", ko: "농사 가이드" },
  farmingPageHeading: {
    en: "DST Farming Guide\nNo-Fertilizer Crop Combos by Season",
    ko: "굶지마 투게더 농사 가이드\n계절별 무비료 작물 조합",
  },
  farmingIntro: {
    en: "Crop combinations whose nutrients cancel out within a single farm tile, calculated from the game's own data for every season.",
    ko: "텃밭 타일 하나 안에서 양분이 서로 상쇄되는 작물 조합을 게임 데이터에서 계절별로 계산했습니다.",
  },
  openFarming: { en: "Open the farming tab", ko: "농사 탭 열기" },
  // WX-78 circuits (/wx78-circuits, #230)
  wx78Circuits: { en: "WX-78 Circuits", ko: "WX-78 회로 전체" },
  wx78CircuitsIntro: {
    en: "All of WX-78's circuits by board, with slots, effects, what to scan and what they cost to craft.",
    ko: "굶지마 투게더 WX-78의 회로를 회로판별로 모았습니다. 소켓 수와 효과, 스캔할 대상, 제작 재료를 볼 수 있습니다.",
  },
  openCircuitBoard: { en: "Open the skill tree and circuit board", ko: "스킬트리·회로판 열기" },
  wx78CircuitsAll: { en: "All WX-78 circuits →", ko: "WX-78 회로 전체 보기 →" },
  // Seasonal events (/events, /event/<slug>, #234)
  events: { en: "Seasonal Events", ko: "이벤트 모음" },
  eventsIntro: {
    en: "What you can craft in each Don't Starve Together event: Winter's Feast, Hallowed Nights, Midsummer Cawnival and the Lunar New Year events.",
    ko: "굶지마 투게더의 겨울 축제, 신비의 밤, 한여름 까악제, 설날 이벤트에서 만들 수 있는 아이템과 재료를 이벤트별로 모았습니다.",
  },
  // Game updates (/updates, #234)
  updates: { en: "Game Updates", ko: "게임 업데이트" },
  updatesIntro: {
    en: "New recipes, recipe changes and new items in recent Don't Starve Together updates, found by comparing the game files before and after each update.",
    ko: "굶지마 투게더의 최근 업데이트에서 새로 생긴 제작법과 재료가 바뀐 제작법, 새 아이템을 모았습니다. 업데이트 전후의 게임 파일을 비교해 뽑은 목록입니다.",
  },
  eventItemsAll: { en: "All {x} recipes →", ko: "{x} 제작법 모두 보기 →" },
  // Gear comparison (/weapons, /armor, #242)
  weaponsCompare: { en: "Weapon Damage Comparison", ko: "무기 공격력 비교" },
  weaponsCompareIntro: {
    en: "Damage, planar damage and durability of every Don't Starve Together weapon side by side, from the in-game Scrapbook.",
    ko: "굶지마 투게더 무기의 공격력, 차원 공격력, 내구도를 한 표에서 비교합니다. 수치는 인게임 스크랩북 기준입니다.",
  },
  weaponsCompareAll: { en: "Compare all weapons →", ko: "무기 공격력 비교 →" },
  armorCompare: { en: "Armor Comparison", ko: "방어구 비교" },
  armorCompareIntro: {
    en: "Damage absorption, durability and planar defense of every Don't Starve Together armor and helmet, from the in-game Scrapbook.",
    ko: "굶지마 투게더 갑옷과 투구의 방어율, 내구도, 차원 방어를 한 표에서 비교합니다. 수치는 인게임 스크랩북 기준입니다.",
  },
  armorCompareAll: { en: "Compare all armor →", ko: "방어구 비교 →" },
  // Damage calculator (/damage-calculator, #236)
  damageCalc: { en: "Damage Calculator", ko: "데미지 계산기" },
  damageCalcIntro: {
    en: "Pick a boss, character and buffs to see how much each weapon deals per hit, how many hits the kill takes and how many weapons you need to bring.",
    ko: "보스와 캐릭터, 버프를 고르면 무기마다 한 번에 들어가는 피해와 처치까지 때릴 횟수, 필요한 무기 개수를 보여 줍니다.",
  },
  damageCalcOpen: { en: "Hits to kill with each weapon →", ko: "무기별로 몇 대 때려야 하는지 계산하기 →" },
  // Console commands (/console, #229)
  consoleGuide: { en: "Console Commands & Spawn Codes", ko: "콘솔 명령어·소환 코드" },
  consolePageHeading: {
    en: "DST Console Commands\nand Spawn Codes",
    ko: "굶지마 투게더 콘솔 명령어\n아이템·보스 소환 코드",
  },
  consoleIntro: {
    en: "Don't Starve Together console commands checked against the game's own scripts, plus the prefab ID of every item, food, creature and boss.",
    ko: "게임 스크립트와 대조한 굶지마 투게더 콘솔 명령어와 아이템·음식·생물·보스의 소환 코드(프리팹 ID) 모음입니다.",
  },
  openConsole: { en: "Open the command builder", ko: "명령어 만들기 열기" },
  spawnCode: { en: "Spawn Code", ko: "소환 코드" },
  spawnCodeGive: { en: "Enter this in the console to put one in your inventory.", ko: "콘솔에 입력하면 인벤토리에 하나 들어옵니다." },
  spawnCodeSpawn: { en: "Enter this in the console to spawn one at the cursor.", ko: "콘솔에 입력하면 커서 위치에 하나 나타납니다." },
  spawnCodeAll: { en: "All console commands →", ko: "콘솔 명령어 전체 보기 →" },
  // Creature catalog (/creatures, #149)
  creatureCatalog: { en: "Creature Catalog", ko: "생물 도감" },
  creatureCatalogHeading: { en: "DST Creature Catalog", ko: "굶지마 투게더 생물 도감" },
  creatureCatalogIntro: {
    en: "All {n} creatures from the in-game Scrapbook, grouped by its categories — health, damage, sanity aura and the Scrapbook's notes for each. Giants are covered on the boss pages.",
    ko: "인게임 스크랩북의 생물 {n}종을 스크랩북 분류대로 모았습니다. 체력·공격력·정신력 오라와 스크랩북 설명을 볼 수 있습니다. 거인은 보스 페이지에서 다룹니다.",
  },
  creatureCatalogShort: {
    en: "Every Scrapbook creature by category — health, damage and sanity aura.",
    ko: "스크랩북의 모든 생물을 분류별로 — 체력·공격력·정신력 오라.",
  },
  creatureCatalogRelated: { en: "Related in the Scrapbook", ko: "스크랩북 관련 항목" },
  // Creature detail pages (/creature/<slug>, #160)
  creatureTitleSuffix: { en: "Don't Starve Together Creature Guide", ko: "Don't Starve Together 생물 정보" },
  creatureIntro: {
    en: "{name} is listed under “{cat}” in the Don't Starve Together in-game Scrapbook. The stats and notes below are the Scrapbook's own.",
    ko: "{name} 굶지마 투게더 인게임 스크랩북의 '{cat}' 분류에 실린 생물입니다. 아래 수치와 설명은 스크랩북에 나오는 그대로입니다.",
  },
  creatureIntroNoCat: {
    en: "{name} is a creature from the Don't Starve Together in-game Scrapbook. The stats and notes below are the Scrapbook's own.",
    ko: "{name} 굶지마 투게더 인게임 스크랩북에 실린 생물입니다. 아래 수치와 설명은 스크랩북에 나오는 그대로입니다.",
  },
  creatureScrapbook: { en: "Stats and Notes", ko: "수치 · 설명" },
  creatureLoot: { en: "Drops", ko: "전리품" },
  creatureLootNote: {
    en: "Dropped when killed, from the game code's loot table. Each line is rolled separately — the badge is how many times. Chances below 100% are base values (luck can change them). If it dies while burning, meats and other cookable drops come out cooked.",
    ko: "처치했을 때 떨어지는 전리품이에요 (게임 코드의 전리품 표 기준). 줄마다 따로 굴리고, 배지 숫자는 그 횟수예요. 100% 미만 확률은 기본값이라 행운 효과로 달라질 수 있고, 불에 타면서 죽으면 고기처럼 익힐 수 있는 전리품은 익힌 것으로 나와요.",
  },
  creatureLootPick: { en: "{n} of these", ko: "이 중 {n}개" },
  creatureLootPickNote: {
    en: "Lines marked “{n} of these” are not rolled separately: exactly {n} of them drops, picked by the game's weights (the percentage).",
    ko: "'이 중 {n}개'로 표시된 줄은 따로 굴리지 않고, 그 가운데 {n}개만 게임의 가중치(표시된 확률)대로 뽑혀요.",
  },
  // 바다 물고기 낚시 수치 (#212) — ocean-fish.ts (oceanfishdef.lua)
  fishFacts: { en: "Fishing Facts", ko: "낚시 정보" },
  fishFactsNote: {
    en: "From the game's fish definitions. Each fish gets a weight picked evenly between the lightest and heaviest value when it spawns.",
    ko: "게임의 물고기 정의에서 읽은 값이에요. 무게는 물고기가 생길 때 최소와 최대 사이에서 고르게 정해져요.",
  },
  fishWeight: { en: "Weight", ko: "무게" },
  fishHeavyLoot: { en: "Heavier drops from", ko: "묵직한 전리품 기준" },
  fishHeavyLootValue: { en: "{w} or more (top {p}% of the range)", ko: "{w} 이상 (범위의 위쪽 {p}%)" },
  fishSchool: { en: "School size", ko: "한 떼의 마릿수" },
  fishSeason: { en: "Season", ko: "나타나는 계절" },
  fishSeasonAll: { en: "All year", ko: "사계절" },
  fishSeasonOnly: { en: "{s} only", ko: "{s}에만" },
  fishFrom: { en: "Comes from", ko: "나오는 곳" },
  fishLures: { en: "Bait and Lure Preferences", ko: "미끼 선호도" },
  fishLuresNote: {
    en: "The game multiplies a lure's pull by how much this fish likes that type — higher is better, and it ignores ×0 lures completely. The lure's own strength, the time of day and the weather count too. Crop seeds work the same as Seeds.",
    ko: "게임은 미끼가 물고기를 끄는 힘에 이 물고기의 미끼 종류별 배수를 곱해요. 높을수록 잘 끌리고, ×0인 미끼에는 아예 관심을 보이지 않아요. 미끼 자체의 힘과 시간대, 날씨도 함께 영향을 줘요. 농작물 씨앗은 '씨앗'과 똑같이 쓰여요.",
  },
  fishNoLure: { en: "Bare hook (no lure)", ko: "미끼 없는 낚싯바늘" },
  fishCooked: { en: "Cooked on a fire", ko: "불에 구우면" },
  fishPerish: { en: "Spoils into", ko: "상하면" },
  fishCrockPot: { en: "Crock Pot values", ko: "요리솥 태그 값" },
  creatureSameCategory: { en: "More in “{cat}”", ko: "'{cat}' 분류의 다른 생물" },
  creatureOpenCatalog: { en: "Open Creature Catalog →", ko: "생물 도감 열기 →" },
  creatureCatalogDetail: { en: "Details →", ko: "상세 보기 →" },
  // Item catalog (/items, #148)
  itemCatalog: { en: "Item Catalog", ko: "아이템 도감" },
  itemCatalogHeading: { en: "DST Item Catalog", ko: "굶지마 투게더 아이템 도감" },
  itemCatalogIntro: {
    en: "All {n} items from the in-game Scrapbook, grouped by its categories. {c} craftable items link to their recipe pages; of the other {u} (gems, trinkets, ornaments, turfs, boss drops and more), {d} have their own detail page and the rest show their stats right here.",
    ko: "인게임 스크랩북의 아이템 {n}개를 스크랩북 분류대로 모았습니다. 제작할 수 있는 {c}개는 제작법 페이지로 이어지고, 나머지 {u}개(보석·잡동사니·장식품·바닥·보스 전리품 등) 중 {d}개는 상세 페이지로, 그 밖의 아이템은 이 페이지에서 바로 스펙을 볼 수 있습니다.",
  },
  itemCatalogShort: {
    en: "Every Scrapbook item by category — including stats for items you can't craft.",
    ko: "스크랩북의 모든 아이템을 분류별로 — 제작할 수 없는 아이템의 스펙까지.",
  },
  itemCatalogOther: { en: "Other", ko: "기타" },
  itemCatalogCraftable: { en: "Craftable — see recipe", ko: "제작 가능 — 제작법 보기" },
  itemCatalogNotCraftable: { en: "Not craftable", ko: "제작 불가" },
  itemCatalogNoStats: { en: "No stats in the Scrapbook.", ko: "스크랩북에 표시되는 수치가 없습니다." },
  itemCatalogDetail: { en: "Not craftable — see details", ko: "제작 불가 — 상세 보기" },
  catalogItemTitleSuffix: { en: "Don't Starve Together Item Guide", ko: "Don't Starve Together 아이템 정보" },
  catalogItemIntro: {
    en: "{name} is listed under “{cat}” in the Don't Starve Together in-game Scrapbook. The stats and description below are the Scrapbook's own.",
    ko: "{name} 굶지마 투게더 인게임 스크랩북의 '{cat}' 분류에 실린 아이템입니다. 아래 수치와 설명은 스크랩북에 나오는 그대로입니다.",
  },
  catalogItemIntroNoCat: {
    en: "{name} is an item from the Don't Starve Together in-game Scrapbook. The stats and description below are the Scrapbook's own.",
    ko: "{name} 굶지마 투게더 인게임 스크랩북에 실린 아이템입니다. 아래 수치와 설명은 스크랩북에 나오는 그대로입니다.",
  },
  catalogItemScrapbook: { en: "Stats and Description", ko: "수치 · 설명" },
  catalogItemUsedIn: { en: "Crafting recipes that use this", ko: "이 아이템을 재료로 쓰는 제작법" },
  droppedBy: { en: "Dropped by", ko: "떨어뜨리는 생물" },
  droppedByNote: {
    en: "Creatures and bosses that drop this when killed, from the game code's loot tables. Each chance is rolled separately (×n = rolled n times) and is the base value. Only creatures whose loot table we could read directly are listed.",
    ko: "처치하면 이 아이템을 떨어뜨리는 생물·보스예요 (게임 코드의 전리품 표 기준). 확률은 줄마다 따로 굴리는 기본값이고 ×n은 굴리는 횟수예요. 전리품 표를 직접 확인한 생물만 실었어요.",
  },
  catalogItemUsedInCount: {
    en: "It is an ingredient in {n} crafting recipes, listed below.",
    ko: "제작법 {n}개의 재료로 쓰이며, 목록은 아래에 있습니다.",
  },
  catalogItemOpenCatalog: { en: "Open Item Catalog →", ko: "아이템 도감 열기 →" },
  farmingCropTable: { en: "Crops: seasons, nutrients and water", ko: "작물별 제철 · 양분 · 물" },

  // Sections
  howToCook: { en: "How to Cook", ko: "조리 방법" },
  howToCraft: { en: "How to Craft", ko: "제작 방법" },
  howToGet: { en: "How to Get", ko: "얻는 방법" },
  whereToGet: { en: "Where to Get", ko: "얻는 곳" },
  howToPlay: { en: "How to Play", ko: "플레이 방법" },

  about: { en: "About", ko: "소개" },
  stats: { en: "Stats", ko: "스탯" },
  baseStats: { en: "Base Stats", ko: "기본 스탯" },
  perksAndAbilities: { en: "Perks & Abilities", ko: "특성 및 능력" },
  abilitiesExplained: { en: "Abilities Explained", ko: "능력 설명" },
  exclusiveItems: { en: "Exclusive Items", ko: "전용 아이템" },
  faq: { en: "Frequently Asked Questions", ko: "자주 묻는 질문" },
  requirements: { en: "Requirements", ko: "필요 재료" },
  recommendedIngredients: { en: "Recommended Ingredients", ko: "추천 재료" },
  bestIngredientsFor: { en: "Best Ingredients for", ko: "추천 조합:" },
  cookingStation: { en: "Cooking Station", ko: "조리 도구" },
  craftingStation: { en: "Crafting Station", ko: "제작대" },
  materialsRequired: { en: "Materials Required", ko: "필요한 재료" },
  craftYield: { en: "makes {n} per craft", ko: "한 번에 {n}개 제작" },
  tradeYield: { en: "{n} per trade", ko: "한 번 거래에 {n}개" },
  healthCost: { en: "Health Cost", ko: "체력 소모" },
  sanityCost: { en: "Sanity Cost", ko: "정신력 소모" },
  sculptResults: { en: "Result by Material", ko: "재료별 결과물" },
  sketchSource: { en: "Where to Get the Sketch", ko: "도면 입수처" },
  usesAndTips: { en: "Uses and Tips", ko: "용도 및 팁" },
  categories: { en: "Categories", ko: "카테고리" },
  usedIn: { en: "Used In", ko: "사용처" },
  drops: { en: "Drops / Loot", ko: "전리품" },
  lootAndDrops: { en: "Loot and Drops", ko: "전리품 및 드롭" },
  skillBranches: { en: "Skill Branches", ko: "스킬 갈래" },
  skillPointsTitle: { en: "How Skill Points Work", ko: "스킬 포인트 모으기" },
  skillRequires: { en: "Requires", ko: "선행 스킬" },
  skillRequiresOr: { en: " or ", ko: " 또는 " },
  skillUnlocks: { en: "Unlocks", ko: "해금 아이템" },
  otherSkillTrees: { en: "Other Skill Trees", ko: "다른 스킬트리" },
  otherCharacters: { en: "Other Characters", ko: "다른 캐릭터" },
  viewAllCharacters: { en: "View all characters →", ko: "모든 캐릭터 보기 →" },

  // Recipe meta
  perish: { en: "Perish", ko: "부패" },
  cookTime: { en: "Cook Time", ko: "조리 시간" },
  temperature: { en: "Temperature", ko: "온도" },
  specialEffect: { en: "Special Effect", ko: "특수 효과" },
  never: { en: "Never", ko: "없음" },
  days: { en: "days", ko: "일" },

  // Difficulty labels
  diffEasy: { en: "Easy", ko: "쉬움" },
  diffNormal: { en: "Normal", ko: "보통" },
  diffHard: { en: "Hard", ko: "어려움" },
  difficultyLabel: { en: "Difficulty", ko: "난이도" },

  // Food types
  ftMeat: { en: "Meat", ko: "고기" },
  ftVeggie: { en: "Veggie", ko: "채소" },
  ftGoodies: { en: "Goodies", ko: "디저트" },
  ftRoughage: { en: "Roughage", ko: "거친음식" },
  ftNonfood: { en: "Non-Food", ko: "비식품" },
  ftGeneric: { en: "Generic", ko: "일반" },
  ftSeeds: { en: "Seeds", ko: "씨앗류" },

  warlyExclusive: { en: "Warly Exclusive", ko: "월리 전용" },
  itemSameCategory: { en: "More in “{cat}”", ko: "'{cat}' 분류의 다른 아이템" },
  characterExclusive: { en: "Character Exclusive", ko: "캐릭터 전용" },
  onlyXCanCraft: { en: "Only {x} can craft this item.", ko: "{x} 전용 제작 아이템입니다." },

  // Boss categories (also used in seo-text Korean)
  bcSeasonal: { en: "Seasonal Boss", ko: "계절 보스" },
  bcStory: { en: "Story Boss", ko: "스토리 보스" },
  bcUnderground: { en: "Underground Boss", ko: "지하 보스" },
  bcRaid: { en: "Raid Boss", ko: "레이드 보스" },
  bcOcean: { en: "Ocean Boss", ko: "바다 보스" },
  bcEvent: { en: "Event Boss", ko: "이벤트 보스" },
  bcMini: { en: "Mini Boss", ko: "미니 보스" },

  blueprint: { en: "Blueprint", ko: "설계도" },
  pickOne: { en: "Pick 1", ko: "1개 선택" },

  // CTAs
  findMoreCookpot: { en: "Find more DST crock pot recipes", ko: "더 많은 DST 요리솥 레시피" },
  findMoreCrafting: { en: "Find more DST crafting recipes", ko: "더 많은 DST 제작 레시피" },
  ctaCookHelper: {
    en: "Simulate crock pot combinations and find crafting recipes",
    ko: "요리솥 조합을 시뮬레이션하고 제작 레시피를 찾아보세요",
  },
  ctaSearchAll: {
    en: "Search all items, crock pot recipes, and character-specific crafts",
    ko: "모든 아이템, 요리솥 레시피, 캐릭터 전용 제작 아이템을 검색해보세요",
  },
  openCookingGuide: { en: "Open Cooking Guide →", ko: "요리 가이드 열기 →" },
  openCraftingGuide: { en: "Open Crafting Guide →", ko: "제작 가이드 열기 →" },
  openBossGuide: { en: "Open Boss Guide →", ko: "보스 가이드 열기 →" },
  openSimulator: { en: "Open Simulator →", ko: "시뮬레이터 열기 →" },
  openSkillTreeSimulator: { en: "Open Skill Tree Simulator →", ko: "스킬트리 시뮬레이터 열기 →" },

  seeAllBossGuides: { en: "See all DST boss guides", ko: "DST 보스 가이드 전체 보기" },
  bossGuideHelper: {
    en: "Boss drops, crafting recipes, and crock pot guides",
    ko: "보스 드롭, 제작 레시피, 요리솥 가이드",
  },

  findCharCrafting: { en: "Find {x}'s crafting recipes", ko: "{x}의 제작 레시피 찾기" },
  charCraftingHelper: {
    en: "Browse all character-specific items, crock pot recipes, and boss strategies",
    ko: "캐릭터 전용 아이템, 요리솥 레시피, 보스 공략을 둘러보세요",
  },
  trySkillSimulator: { en: "Try {x}'s Skill Tree Simulator", ko: "{x}의 스킬트리 시뮬레이터 사용해보기" },
  skillSimulatorHelper: {
    en: "Plan your skill build interactively before committing in-game",
    ko: "인게임 적용 전에 빌드를 인터랙티브하게 계획해보세요",
  },

  skillTreeOfX: { en: "Skill Tree", ko: "스킬트리" },

  charactersTitle: {
    en: "Don't Starve Together Characters",
    ko: "Don't Starve Together 캐릭터",
  },
  charactersIntro: {
    en: "Don't Starve Together features {n} playable characters, each with unique abilities, stats, and exclusive crafting recipes. Choose the right character for your playstyle.",
    ko: "Don't Starve Together에는 {n}명의 플레이 가능한 캐릭터가 있으며, 각자 고유한 능력, 스탯, 전용 제작 레시피를 가지고 있습니다. 플레이 스타일에 맞는 캐릭터를 선택하세요.",
  },
  choosingCharacter: {
    en: "Choosing Your Character in DST",
    ko: "DST에서 캐릭터 고르기",
  },
  choosingCharacterText: {
    en: "Each character in Don't Starve Together has unique strengths and weaknesses. Beginners should start with easy characters like Wilson, Wendy, or Wigfrid. More experienced players can try challenging characters like Wolfgang, Maxwell, or Wanda. Warly is perfect for cooking-focused play, while Webber and Wurt offer unique ally-management playstyles.",
    ko: "Don't Starve Together의 각 캐릭터는 고유한 장단점을 가지고 있습니다. 초보자는 윌슨, 웬디, 위그프리드 같은 쉬운 캐릭터로 시작하는 것을 추천합니다. 숙련자는 볼프강, 맥스웰, 완다 같은 도전적인 캐릭터를 시도해보세요. 왈리는 요리 중심 플레이에, 웨버와 워트는 동료 관리 플레이에 적합합니다.",
  },

  exploreCraftingCooking: {
    en: "Explore crafting recipes and cooking guides",
    ko: "제작 레시피와 요리 가이드 둘러보기",
  },
  exploreHelper: {
    en: "Find character-specific crafting recipes, crock pot recipes, and boss strategies",
    ko: "캐릭터 전용 제작 레시피, 요리솥 레시피, 보스 공략을 찾아보세요",
  },

  // Browse page
  browseTitle: {
    en: "Don't Starve Together — All Items, Recipes & Bosses",
    ko: "Don't Starve Together — 모든 아이템, 레시피, 보스",
  },
  craftingItems: { en: "Crafting Items", ko: "제작 아이템" },
  crockPotRecipes: { en: "Crock Pot Recipes", ko: "요리솥 레시피" },
  bossesLabel: { en: "Bosses", ko: "보스" },
  charactersLabel: { en: "Characters", ko: "캐릭터" },
  interactiveGuide: { en: "Interactive crafting & cooking guide", ko: "인터랙티브 제작 & 요리 가이드" },
  openGuide: { en: "Open Guide →", ko: "가이드 열기 →" },

  // Cookpot SEO page
  cookpotPageHeading: {
    en: "Don't Starve Together\nCrock Pot Simulator",
    ko: "Don't Starve Together\n요리솥 시뮬레이터",
  },
  cookpotIntro: {
    en: "Add any 4 ingredients to simulate crock pot cooking. Predict recipes, check stats, and find the best food for your situation.",
    ko: "원하는 재료 4개를 추가해 요리솥 조리를 시뮬레이션해보세요. 어떤 요리가 만들어지는지 예측하고, 스탯을 확인하고, 상황에 맞는 최고의 음식을 찾을 수 있습니다.",
  },
  cookpotIntroSub: {
    en: "DST crock pot simulator — add 4 ingredients and see what you can cook.",
    ko: "DST 요리솥 시뮬레이터 — 재료 4개를 추가하면 어떤 요리가 나오는지 확인할 수 있습니다.",
  },
  howItWorks: { en: "How It Works", ko: "사용 방법" },
  hiwStep1Title: { en: "Pick Ingredients", ko: "재료 선택" },
  hiwStep1Desc: {
    en: "Choose 4 ingredients from the ingredient picker. Tap to add, long-press for details.",
    ko: "재료 선택 화면에서 4개를 고르세요. 탭하여 추가하고, 길게 눌러 상세 정보를 확인할 수 있습니다.",
  },
  hiwStep2Title: { en: "See Results", ko: "결과 확인" },
  hiwStep2Desc: {
    en: "The simulator calculates which recipe will be cooked based on DST's actual game logic.",
    ko: "시뮬레이터가 실제 DST 인게임 로직을 기반으로 어떤 레시피가 만들어질지 계산합니다.",
  },
  hiwStep3Title: { en: "Compare Stats", ko: "스탯 비교" },
  hiwStep3Desc: {
    en: "View health, hunger, sanity values and find the optimal recipe for your needs.",
    ko: "체력, 허기, 정신력 수치를 보고 상황에 맞는 최적의 레시피를 찾으세요.",
  },
  popularRecipes: { en: "Popular Crock Pot Recipes", ko: "인기 요리솥 레시피" },
  allCockpotRecipes: { en: "All Crock Pot Recipes", ko: "전체 요리솥 레시피" },
  cookpotIngredientsLabel: { en: "Crock Pot Ingredients", ko: "요리솥 재료" },
  readyToCook: { en: "Ready to cook?", ko: "조리 준비 완료?" },
  readyToCookDesc: {
    en: "Try the interactive crock pot simulator — add ingredients and see what you'll get!",
    ko: "인터랙티브 요리솥 시뮬레이터를 사용해보세요 — 재료를 추가하면 어떤 요리가 나오는지 알 수 있습니다!",
  },
  browseAllRecipes: { en: "Browse All Recipes →", ko: "전체 레시피 보기 →" },
  trainerHeading: { en: "Crock Pot Trainer", ko: "요리솥 트레이너" },
  trainerDesc: {
    en: "A minigame to drill your recipe knowledge: get a random set of ingredients, cook or eat them raw before time runs out, then see how close you got to the optimal plan. Pick ingredient count, time limit and scoring, or try Warly mode with his repeat-dish penalty. A new round of the day gives everyone the same ingredients.",
    ko: "레시피 암기용 미니게임: 랜덤 재료를 받아 제한 시간 안에 요리하거나 생으로 먹고, 끝나면 최적 조합과 몇 %인지 비교합니다. 재료 수·제한 시간·채점 방식을 고를 수 있고, 같은 요리 반복 페널티가 있는 월리 모드도 있습니다. 하루에 하나씩 누구나 같은 재료로 도전하는 오늘의 라운드도 있습니다.",
  },
  openTrainer: { en: "Play the Trainer →", ko: "트레이너 하러 가기 →" },

  // Food types in cookpot/browse listings
  meatDishes: { en: "Meat Dishes", ko: "고기 요리" },
  veggieDishes: { en: "Veggie Dishes", ko: "채소 요리" },
  goodiesGroup: { en: "Goodies", ko: "디저트" },
  roughageGroup: { en: "Roughage", ko: "거친 음식" },
  genericGroup: { en: "Generic", ko: "일반" },

  // Ingredient categories (cookpot)
  ingMeats: { en: "Meats", ko: "고기류" },
  ingVeggies: { en: "Veggies", ko: "채소류" },
  ingFruits: { en: "Fruits", ko: "과일류" },
  ingSweeteners: { en: "Sweeteners", ko: "감미료" },
  ingEggs: { en: "Eggs", ko: "알류" },
  ingDairy: { en: "Dairy", ko: "유제품" },
  ingFishes: { en: "Fishes", ko: "생선류" },
  ingMisc: { en: "Misc", ko: "기타" },

  // Used by skill tree, food page, etc.
  sameIngredientRecipes: { en: "Recipes sharing an ingredient", ko: "같은 재료가 들어가는 요리" },
  relatedRecipes: { en: "Related", ko: "관련" },
  recipesSuffix: { en: "Recipes", ko: "레시피" },

  // Quest SEO pages
  questGuide: { en: "Quest Guide", ko: "퀘스트 가이드" },
  questsTitle: { en: "Don't Starve Together Quests", ko: "Don't Starve Together 퀘스트" },
  questsIntro: {
    en: "Endgame progression quests in Don't Starve Together — Hermit Quests, Ancient Fuelweaver, Celestial Champion, and Celestial Scion. Each checklist tracks every material, blueprint, and boss kill required, sourced from the in-game recipes.lua, prefabs, and the Challenge Board mod.",
    ko: "Don't Starve Together의 엔드게임 진행 퀘스트 — 은둔자 퀘스트, 고대의 연료직공, 천상의 대변자, 천상의 귀공자. 각 체크리스트는 인게임 recipes.lua, prefabs, Challenge Board 모드를 출처로 필요한 자재·청사진·보스 처치를 모두 추적합니다.",
  },
  stepsLabel: { en: "Steps", ko: "단계" },
  substepsLabel: { en: "Substeps", ko: "하위 단계" },
  questStepsBreakdown: { en: "Steps Breakdown", ko: "단계 상세" },
  questTips: { en: "Tips", ko: "팁" },
  questOverview: { en: "About", ko: "소개" },
  goalLabel: { en: "Required for reward", ko: "보상 필요 단계" },
  totalStepsLabel: { en: "Total steps", ko: "전체 단계" },
  otherQuests: { en: "Other Quests", ko: "다른 퀘스트" },
  seeAllQuests: { en: "See all DST quest checklists", ko: "DST 퀘스트 체크리스트 전체 보기" },
  openQuestChecklist: { en: "Open Quest Checklist →", ko: "퀘스트 체크리스트 열기 →" },
  questChecklistHelper: {
    en: "Track progress with checkboxes saved to your browser",
    ko: "브라우저에 저장되는 체크박스로 진행 상황 추적",
  },
  questsLink: { en: "Quest Checklists", ko: "퀘스트 체크리스트" },

  // Skill tree hub (/skill-trees, #126)
  skillTreesLink: { en: "Skill Trees", ko: "스킬트리" },
  skillTreesTitle: { en: "Don't Starve Together Skill Trees", ko: "Don't Starve Together 스킬트리" },
  skillTreesIntro: {
    en: "{n} characters have a skill tree. Pick a survivor to see every skill, branch and unlockable item.",
    ko: "스킬트리가 있는 캐릭터는 {n}명입니다. 캐릭터를 골라 모든 스킬과 갈래, 해금 아이템을 확인하세요.",
  },
  skillTreeCardSummary: { en: "{skills} skills · {branches} branches", ko: "스킬 {skills}개 · 갈래 {branches}개" },
  skillTreesWhichQ: {
    en: "Which characters have a skill tree in Don't Starve Together?",
    ko: "굶지마 투게더에서 스킬트리가 있는 캐릭터는 누구인가요?",
  },
  skillTreesWhichA: {
    en: "{n} characters have a skill tree: {names}.",
    ko: "스킬트리가 있는 캐릭터는 {names}로 모두 {n}명입니다.",
  },
  skillTreesCountQ: {
    en: "How many skills does each skill tree have?",
    ko: "캐릭터별 스킬트리의 스킬 수는 몇 개인가요?",
  },
  skillTreesCountA: { en: "{list}.", ko: "{list}입니다." },
  questCardSummary: {
    en: "{steps} steps · {subs} substeps",
    ko: "{steps}단계 · {subs} 하위 단계",
  },
  questCardSummaryNoSubs: { en: "{steps} steps", ko: "{steps}단계" },
  goalNote: {
    en: "Only {goal} of {steps} steps required for the main reward.",
    ko: "메인 보상에는 {steps}단계 중 {goal}단계만 필요합니다.",
  },
} as const;

// 상태별 전리품 (#187) — 게임에 없는 문구. 원숭이의 nightmare 태그 상태를 가리킨다
// insane (#197) — 토끼인간·토끼. 죽는 순간 처치자(추종자가 죽였으면 그 주인)가 광기 모드이고 정신력이 40% 이하(맥스웰 30%)일 때.
//   수치는 tuning.lua BEARDLING_SANITY·DAPPER_BEARDLING_SANITY — 바뀌면 extract-creature-loot.py 가 exit 1
// werepig (#191) — 돼지인간·돼지 경비병의 werepig 태그 상태. 이름은 인게임 "Nightmare Werepig"/"악몽화된 늑대돼지"(STRINGS.NAMES.DAYWALKER)에서
// ripe (#200) — 샐러도롱뇽. 열원 옆에서 낮잠을 자고 깨면 영근다(fruitdragon.lua Sleeper_OnWakeUp → MakeRipe).
//   이름은 인게임 살펴보기 대사 "I think it's ripe now."/"잘 영글은 것 같아."(DESCRIBE.FRUITDRAGON.RIPE)에서
export const creatureLootWhen = {
  nightmare: { en: "Nightmare state", ko: "악몽 상태" },
  werepig: { en: "Werepig", ko: "늑대돼지" },
  insane: { en: "Killer at low sanity", ko: "처치자 정신력 낮을 때" },
  ripe: { en: "Ripe", ko: "영글었을 때" },
  stage2: { en: "2nd growth stage", ko: "두 번째 성장 단계" },
  stage3: { en: "3rd growth stage", ko: "세 번째 성장 단계" },
  hornbroken: { en: "Broken horn", ko: "뿔이 부러졌을 때" },
  nitre: { en: "Nitre grown", ko: "초석이 자랐을 때" },
  heavyfish: { en: "Weight 70% or more", ko: "무게 70% 이상" },
} as const;
// stage2·stage3 (#204) — 새끼 비팔로. growable 단계 toddler·teen 에 인게임 이름이 없어 순서로 적는다.
//   '1~5일'은 tuning.lua BABYBEEFALO_GROW_TIME(3일±2일) — 바뀌면 extract-creature-loot.py 가 exit 1
const growthStageNote = {
  en: "Baby Beefalo grow one stage every 1–5 days and turn into a Beefalo after the third growth. The unmarked lines are for a newborn; lines marked with a growth stage drop instead of them once it has grown that far, not on top of them.",
  ko: "새끼 비팔로는 1~5일마다 한 단계씩 자라고, 세 번 자라면 비팔로가 돼요. 표시 없는 줄은 갓 태어난 개체의 전리품이고, 성장 단계가 표시된 줄은 그만큼 자란 개체를 처치했을 때 그 대신 떨어져요.",
};
export const creatureLootWhenNote = {
    stage2: growthStageNote,
    stage3: growthStageNote,
    nightmare: {
      en: "Lines marked “Nightmare state” apply when it is killed while turned into its nightmare form by the Ruins' nightmare cycle — they drop instead of the unmarked lines, not on top of them.",
      ko: "'악몽 상태'로 표시된 줄은 유적의 악몽 주기로 악몽 상태가 된 개체를 처치했을 때의 전리품이에요. 표시 없는 줄에 더해지는 게 아니라 그 대신 떨어져요.",
    },
    werepig: {
      en: "Lines marked “Werepig” apply when it is killed while transformed into a Werepig — on a full moon, or after eating four meat foods that cost health. They drop instead of the unmarked lines, not on top of them.",
      ko: "'늑대돼지'로 표시된 줄은 늑대돼지로 변한 개체를 처치했을 때의 전리품이에요. 보름달이 뜨거나 체력이 깎이는 고기 음식을 4번 먹으면 변해요. 표시 없는 줄에 더해지는 게 아니라 그 대신 떨어져요.",
    },
    insane: {
      en: "Lines marked “Killer at low sanity” apply when the player who kills it (or the leader of the follower that does) is at 40% sanity or lower — 30% for Maxwell. They drop instead of the unmarked lines, not on top of them.",
      ko: "'처치자 정신력 낮을 때'로 표시된 줄은 처치한 플레이어(추종자가 처치했으면 그 주인)의 정신력이 40% 이하(맥스웰은 30% 이하)일 때의 전리품이에요. 표시 없는 줄에 더해지는 게 아니라 그 대신 떨어져요.",
    },
    // hornbroken (#205) — 호각고래. '체력 130'은 tuning.lua GNARWAIL.HORN_HEALTH — 바뀌면 extract-creature-loot.py 가 exit 1
    hornbroken: {
      en: "A Gnarwail's horn breaks when the horn it has rammed through a boat (130 health) is destroyed — the Gnarwail Horn drops right there, and it does not grow back. Lines marked “Broken horn” apply when a Gnarwail that has lost its horn is killed. They drop instead of the unmarked lines, not on top of them.",
      ko: "호각고래의 뿔은 배를 뚫고 올라온 뿔(체력 130)을 부수면 부러져요. 호각고래 뿔은 그 자리에서 바로 떨어지고, 다시 자라지 않아요. '뿔이 부러졌을 때'로 표시된 줄은 뿔을 잃은 개체를 처치했을 때의 전리품이에요. 표시 없는 줄에 더해지는 게 아니라 그 대신 떨어져요.",
    },
    // nitre (#207) — 돌가재. '절반'은 tuning.lua ROCKY_ACIDRAIN_NITRE_STARTS_PERCENT(0.5) — 바뀌면 extract-creature-loot.py 가 exit 1.
    //   상태에 인게임 이름이 없다(GetStatus "ACID"). 초석 = STRINGS.NAMES.NITRE
    nitre: {
      en: "Nitre grows on a Rock Lobster once acid rain has filled its acid level halfway, and dissolves again when ordinary rain washes the acid level back down to zero. Lines marked “Nitre grown” apply when it is killed in that state — they drop instead of the unmarked lines, not on top of them. Mining it out of its shell while the Nitre is grown knocks 2 Nitre off right there and returns it to normal.",
      ko: "돌가재는 산성비를 맞아 산성도가 절반 이상 차면 몸에 초석이 자라고, 보통 비에 산성도가 0까지 씻겨 내려가면 초석이 녹아 없어져요. '초석이 자랐을 때'로 표시된 줄은 그 상태의 개체를 처치했을 때의 전리품이에요. 표시 없는 줄에 더해지는 게 아니라 그 대신 떨어져요. 초석이 자란 채 껍데기에 숨은 돌가재를 다 캐면 그 자리에서 초석 2개가 떨어지고 평소 상태로 돌아가요.",
    },
    // heavyfish (#210) — 바다 물고기. '70%'는 tuning.lua WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT(0.7) — 바뀌면 extract-creature-loot.py 가 exit 1.
    //   인게임 "무거운" 판정(0.8)과 다른 값이라 '무거운'이라 쓰지 않는다. 살해 = STRINGS.ACTIONS.MURDER
    heavyfish: {
      en: "Ocean fish have no health — these are what you get when you Murder one in your inventory. Lines marked “Weight 70% or more” apply when the fish's weight is at least 70% of the way from its species' lightest to its heaviest possible weight. They drop instead of the unmarked lines, not on top of them.",
      ko: "바다 물고기는 체력이 없어서, 소지품에서 '살해'했을 때 얻는 전리품이에요. '무게 70% 이상'으로 표시된 줄은 그 물고기의 무게가 같은 종의 가장 가벼운 무게와 가장 무거운 무게 사이에서 70% 지점 이상일 때의 전리품이에요. 표시 없는 줄에 더해지는 게 아니라 그 대신 얻어요.",
    },
    ripe: {
      en: "Lines marked “Ripe” apply when it is killed after it has ripened — it ripens when it wakes from an undisturbed nap beside a hot enough heat source, and goes back when it naps without one. They drop instead of the unmarked lines, not on top of them.",
      ko: "'영글었을 때'로 표시된 줄은 영근 개체를 처치했을 때의 전리품이에요. 충분히 뜨거운 열원 곁에서 방해받지 않고 낮잠을 자고 깨면 영글고, 열원 없이 잠들면 되돌아가요. 표시 없는 줄에 더해지는 게 아니라 그 대신 떨어져요.",
    },
} as const;

export function t(key: keyof typeof L, lang: SeoLang): string {
  return L[key][lang];
}
