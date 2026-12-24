// ---------------------------------------------------------------------------
// SEO Text Generator — auto-generates natural-language content for SEO pages
// Uses template + data approach. No manual writing needed.
// ---------------------------------------------------------------------------

import { cookSeconds } from "./cook-time";
import { COOK_STATION, effectLabel, requirementsKo } from "./cook-text";
import { ko } from "@/data/locales/ko";
import type { CookingRecipe } from "@/data/recipes";
import type { Boss } from "@/data/bosses";
import { bossStatSentence } from "@/lib/boss-stats";
import type { CharacterSkillTree } from "@/data/skill-trees/types";
import { MAX_SKILL_POINTS, MAX_SKILL_XP, SKILL_POINT_XP, skillBranches, skillTitle, type SkillBranch } from "@/lib/skill-tree-text";
import type { Quest } from "@/data/quests";
import { itemName } from "@/lib/i18n";
import { HERMIT_TEAS, HERMIT_TRADES } from "@/data/hermit-trades";
import { WANDERING_TRADER_RESTOCK_DAYS } from "@/data/wandering-trader";
import { tradeStationOf } from "@/data/trade-stations";
import { candleBlueprintSource } from "@/data/winters-feast";
import { COMBRINER_TIER2_SCORE, combrinerTier2Items, stationEvents } from "@/data/station-names";
import type { CraftingStation } from "@/lib/types";

// ===========================
// FOOD SEO
// ===========================

const foodTypeDescriptions: Record<string, string> = {
  meat: "a meat-based dish",
  veggie: "a vegetable dish",
  goodies: "a sweet treat",
  roughage: "a roughage dish",
  generic: "a versatile dish",
  seeds: "a seed snack",
  nonfood: "a non-food item",
};

const specialEffectDescriptions: Record<string, string> = {
  health_regen: "provides health regeneration over time",
  sleep: "puts the player to sleep upon consumption",
  beefalo_food: "can be used to feed Beefalo for domestication",
  speed: "grants a temporary speed boost",
  sanity_aura: "provides a sanity aura effect",
  dust_moth_food: "is food for Dust Moths and is used in the Ancient Archive quest",
  hunger_regen: "slowly restores hunger over time while worn",
};

function describeStats(health: number, hunger: number, sanity: number): string {
  const parts: string[] = [];

  if (hunger >= 75) parts.push("a massive amount of hunger");
  else if (hunger >= 50) parts.push("a large amount of hunger");
  else if (hunger >= 30) parts.push("a moderate amount of hunger");
  else if (hunger > 0) parts.push("a small amount of hunger");

  if (health >= 40) parts.push("significant health");
  else if (health >= 20) parts.push("moderate health");
  else if (health > 0) parts.push("a small amount of health");
  else if (health < 0) parts.push(`costs ${Math.abs(health)} health`);

  if (sanity >= 30) parts.push("substantial sanity");
  else if (sanity >= 10) parts.push("some sanity");
  else if (sanity > 0) parts.push("a small sanity boost");
  else if (sanity < 0) parts.push(`reduces sanity by ${Math.abs(sanity)}`);

  if (parts.length === 0) return "minimal stat benefits";
  if (parts.length === 1) return parts[0];
  return parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
}

function describeBestUse(health: number, hunger: number, sanity: number): string {
  if (hunger >= 60 && health < 10) return "a reliable hunger food";
  if (health >= 40) return "a great healing food";
  if (sanity >= 30) return "an excellent sanity restoration food";
  if (hunger >= 40 && health >= 10) return "a well-rounded food";
  if (hunger >= 30) return "a solid hunger food";
  return "a useful food option";
}

function describeGamePhase(hunger: number, health: number, requirements: string): string {
  const reqLower = requirements.toLowerCase();
  const hasRare = reqLower.includes("mandrake") || reqLower.includes("tallbird") || reqLower.includes("butterfly wing");
  if (hasRare) return "late game when rare ingredients are available";
  if (hunger >= 60 && reqLower.includes("meat")) return "early and mid game as a staple food";
  if (health >= 40) return "boss fights and dangerous exploration";
  return "various stages of the game";
}

export interface FoodSeoContent {
  howToCook: string;
  bestIngredients: string | null;
  statsExplanation: string;
  faq: { question: string; answer: string }[];
}

export function generateFoodSeoText(
  recipe: CookingRecipe,
  ingredientNames?: { id: string; name: string }[],
): FoodSeoContent {
  const station = COOK_STATION[recipe.station].en;
  const typeDesc = foodTypeDescriptions[recipe.foodType] ?? "a dish";
  const statsDesc = describeStats(recipe.health, recipe.hunger, recipe.sanity);
  const bestUse = describeBestUse(recipe.health, recipe.hunger, recipe.sanity);
  const gamePhase = describeGamePhase(recipe.hunger, recipe.health, recipe.requirements);

  // How to cook
  let howToCook = `${recipe.name} is ${typeDesc} ${station.made} in Don't Starve Together. `;
  howToCook += `To make ${recipe.name}, the recipe requires: ${recipe.requirements}. `;
  const secs = cookSeconds(recipe);
  const cookParts: string[] = [];
  if (secs !== null) cookParts.push(`takes ${secs} seconds to cook`);
  if (recipe.priority > 1) {
    cookParts.push(`has a priority of ${recipe.priority}, which means it takes precedence over lower-priority recipes with similar ingredients`);
  }
  if (cookParts.length > 0) howToCook += `It ${cookParts.join(" and ")}. `;
  if (recipe.perishDays !== null) {
    howToCook += `${recipe.name} will spoil after ${recipe.perishDays} days, so plan your cooking accordingly.`;
  } else {
    howToCook += `${recipe.name} never spoils, making it ideal for long-term storage.`;
  }
  if (recipe.station === "portablecookpot") {
    howToCook += ` Note: This recipe is exclusive to Warly's Portable Crock Pot and cannot be made in a regular Crock Pot.`;
  }

  // Best ingredients
  let bestIngredients: string | null = null;
  if (recipe.cardIngredients && recipe.cardIngredients.length > 0 && ingredientNames) {
    const ingList = recipe.cardIngredients
      .map(([id, qty]) => {
        const ing = ingredientNames.find((x) => x.id === id);
        return `${ing?.name ?? id} ×${qty}`;
      })
      .join(", ");
    bestIngredients = `A recommended combination for ${recipe.name} is: ${ingList}. `;
    bestIngredients += `This is one of the most efficient recipes you can make, useful during ${gamePhase}.`;
  }

  // Stats
  let statsExplanation = `${recipe.name} restores ${statsDesc}. `;
  statsExplanation += `This makes it ${bestUse}`;
  if (recipe.temperature !== undefined) {
    const tempType = recipe.temperature > 0 ? "warming" : "cooling";
    statsExplanation += `. It also provides a ${tempType} effect of ${recipe.temperature > 0 ? "+" : ""}${recipe.temperature}°C for ${recipe.temperatureDuration} seconds, useful during ${recipe.temperature > 0 ? "winter" : "summer"}`;
  }
  if (recipe.specialEffect) {
    const effectDesc = specialEffectDescriptions[recipe.specialEffect];
    statsExplanation += effectDesc
      ? `. Additionally, it ${effectDesc}`
      : `. Special effect: ${effectLabel(recipe.specialEffect, "en")}`;
  }
  statsExplanation += ".";

  // FAQ
  const faq: { question: string; answer: string }[] = [
    {
      question: `What are the requirements to cook ${recipe.name}?`,
      answer: `To cook ${recipe.name}, you need: ${recipe.requirements}. ${station.action}`,
    },
    {
      question: `How much hunger does ${recipe.name} restore?`,
      answer: `${recipe.name} restores ${recipe.hunger} hunger, ${recipe.health > 0 ? "+" : ""}${recipe.health} health, and ${recipe.sanity > 0 ? "+" : ""}${recipe.sanity} sanity.`,
    },
  ];

  if (recipe.perishDays !== null) {
    faq.push({
      question: `How long does ${recipe.name} last before spoiling?`,
      answer: `${recipe.name} spoils after ${recipe.perishDays} days. Store it in an Ice Box to extend its freshness.`,
    });
  }

  if (recipe.station === "portablecookpot") {
    faq.push({
      question: `Can I cook ${recipe.name} in a regular Crock Pot?`,
      answer: `No. ${recipe.name} is exclusive to Warly's Portable Crock Pot and cannot be cooked in a regular Crock Pot.`,
    });
  }

  if (recipe.cardIngredients && ingredientNames) {
    const ingList = recipe.cardIngredients
      .map(([id, qty]) => {
        const ing = ingredientNames.find((x) => x.id === id);
        return `${ing?.name ?? id} ×${qty}`;
      })
      .join(", ");
    faq.push({
      question: `What is the best recipe for ${recipe.name}?`,
      answer: `A recommended combination is: ${ingList}. This is an efficient way to make ${recipe.name} with commonly available ingredients.`,
    });
  }

  return { howToCook, bestIngredients, statsExplanation, faq };
}

// ===========================
// BOSS SEO
// ===========================

const categorySeasons: Record<string, string> = {
  seasonal: "a seasonal boss",
  story: "a story boss",
  underground: "an underground boss",
  raid: "a raid boss",
  ocean: "an ocean boss",
  event: "an event boss",
  mini: "a mini boss",
};

const categoryTips: Record<string, string> = {
  seasonal: "Seasonal bosses appear at specific times of the year and must be dealt with to survive.",
  story: "Story bosses gate major progression — defeating them unlocks new content and key items.",
  underground: "Underground bosses dwell in the caves and Ruins. Prepare light sources, sanity restoration, and strong equipment.",
  raid: "Raid bosses are powerful enemies that require preparation. Bring armor, weapons, and healing food before engaging.",
  ocean: "Ocean bosses are encountered while sailing. Make sure your boat is sturdy and bring ranged weapons.",
  event: "Event bosses appear during special in-game events. They offer unique rewards not available elsewhere.",
  mini: "Mini bosses are less powerful but still dangerous. They can appear unexpectedly during exploration.",
};

export interface BossSeoContent {
  overview: string;
  lootDescription: string;
  faq: { question: string; answer: string }[];
}

export function generateBossSeoText(
  boss: Boss,
  lootNames: { item: string; nameEn: string }[],
): BossSeoContent {
  const primaryCategory = boss.categories[0];
  const catDesc = categorySeasons[primaryCategory] ?? "a boss";
  const catTip = categoryTips[primaryCategory] ?? "";

  // Deduplicate loot items for description
  const uniqueItems = [...new Set(lootNames.map((l) => l.nameEn))];
  const guaranteedLoot = boss.loot
    .filter((l, i, arr) => l.chance >= 1 && arr.findIndex((x) => x.item === l.item) === i)
    .map((l) => {
      const name = lootNames.find((n) => n.item === l.item)?.nameEn ?? l.item;
      // 조건부 전리품(형태·상태별)은 조건을 같이 적는다 — "항상 떨어뜨린다"가 틀린 말이 되지 않게
      return l.label ? `${name} (${l.labelEn ?? l.label})` : name;
    });
  const rareLoot = boss.loot
    .filter((l, i, arr) => l.chance < 1 && arr.findIndex((x) => x.item === l.item) === i)
    .map((l) => {
      const name = lootNames.find((n) => n.item === l.item)?.nameEn ?? l.item;
      const chance = `${Math.round(l.chance * 100)}%`;
      return l.label ? `${name} (${chance} — ${l.labelEn ?? l.label})` : `${name} (${chance})`;
    });

  // Overview
  const statSentence = bossStatSentence(boss.id, boss.name, "en");
  let overview = `${boss.name} is ${catDesc} in Don't Starve Together. `;
  if (statSentence) overview += `${statSentence} `;
  overview += `Defeating ${boss.name} rewards players with valuable loot including ${uniqueItems.slice(0, 5).join(", ")}`;
  if (uniqueItems.length > 5) overview += `, and more`;
  overview += ".";

  // Loot description
  let lootDescription = "";
  if (guaranteedLoot.length > 0) {
    lootDescription += `${boss.name} always drops: ${guaranteedLoot.join(", ")}. `;
  }
  if (rareLoot.length > 0) {
    lootDescription += `Rare drops include: ${rareLoot.join(", ")}. `;
  }
  lootDescription = lootDescription.trim();

  // FAQ
  const faq: { question: string; answer: string }[] = [
    {
      question: `What does ${boss.name} drop?`,
      answer: `${boss.name} drops ${uniqueItems.join(", ")}. ${guaranteedLoot.length > 0 ? `Guaranteed drops include ${guaranteedLoot.join(", ")}.` : ""}`,
    },
    {
      question: `What type of boss is ${boss.name}?`,
      answer: `${boss.name} is ${catDesc} in Don't Starve Together. ${catTip}`,
    },
  ];
  if (statSentence) {
    faq.push({
      question: `How much health does ${boss.name} have in DST?`,
      answer: statSentence,
    });
  }

  return { overview, lootDescription, faq };
}

// ===========================
// ITEM SEO
// ===========================

export interface ItemSeoContent {
  howToCraft: string;
  usesAndTips: string;
  faq: { question: string; answer: string }[];
}

/** 제작에 무엇이 필요한지 한 문장 — 본문·FAQ·HowTo 단계가 같이 쓴다 (#219) */
export function stationSentence(station: string, label: string, lang: "en" | "ko", itemId?: string): string {
  if (station === "none") {
    const byHand = lang === "ko"
      ? "제작대 없이 손으로 만들 수 있습니다."
      : "It can be crafted by hand without any crafting station.";
    const blueprint = itemId && candleBlueprintSource(itemId, lang);
    return blueprint ? `${byHand} ${blueprint}` : byHand;
  }
  // 이벤트 기간에만 열리는 손 제작 (#169 #222) — label 은 이벤트 이름
  if (station === "hallowed_nights" || station === "winters_feast" || station === "yot_event") {
    return lang === "ko"
      ? `${label} 이벤트 기간에만 제작대 없이 손으로 만들 수 있습니다.`
      : `It can only be crafted during the ${label} event, by hand without any crafting station.`;
  }
  if (station === "yot_shrine") {
    return lang === "ko"
      ? "설날 사당 아무 곳에나 공물을 바친 뒤 그 사당에서 만듭니다. 설날 사당은 설날 이벤트 기간에만 지을 수 있습니다."
      : "Make an offering at any Lunar New Year Shrine, then craft it there. The shrines can only be built during a Lunar New Year event.";
  }
  const event = stationEvents[station as CraftingStation];
  if (event && station.endsWith("shrine")) {
    return lang === "ko"
      ? `${label}에 공물을 바친 뒤 그 사당에서 만듭니다. 사당은 ${event.ko} 이벤트 기간에만 지을 수 있습니다.`
      : `Make an offering at the ${label}, then craft it there. The shrine can only be built during the ${event.en} event.`;
  }
  // "캐릭터 고유"는 제작대 이름이 아니다
  if (station === "character") {
    return lang === "ko" ? "제작대는 필요하지 않습니다." : "No crafting station is required.";
  }
  // 그 제작대 자체가 이벤트 기간에만 지을 수 있거나(미치광이 과학 실험실·석조 오븐) 단계가 있을 때 덧붙인다
  let extra = "";
  if (event) {
    extra = lang === "ko"
      ? ` ${pp(label, "은", "는")} ${event.ko} 이벤트 기간에만 지을 수 있습니다.`
      : ` The ${label} can only be built during the ${event.en} event.`;
  } else if (itemId && combrinerTier2Items.includes(itemId)) {
    extra = lang === "ko"
      ? ` 게팍한 은둔자의 집 꾸미기 점수가 ${COMBRINER_TIER2_SCORE}점 이상이어야 열립니다.`
      : ` It unlocks once the Crabby Hermit's home decoration score reaches ${COMBRINER_TIER2_SCORE}.`;
  }
  if (lang === "ko") return `제작에는 ${pp(label, "이", "가")} 필요합니다.${extra}`;
  return `You need ${/^[AEIOU]/i.test(label) ? "an" : "a"} ${label} to craft this item.${extra}`;
}

interface CraftExtras {
  healthCost?: number;
  sanityCost?: number;
  numtogive?: number;
}

/** 재료 말고 드는 것(체력·정신력)과 한 번에 나오는 개수 — 본문·FAQ가 같이 쓴다. 앞에 빈칸이 붙는다 (#246) */
function craftNotes({ healthCost, sanityCost, numtogive }: CraftExtras, lang: "en" | "ko"): string {
  let notes = "";
  if (healthCost) {
    notes += lang === "ko"
      ? ` 제작 시 체력 ${pp(String(healthCost), "을", "를")} 소모합니다.`
      : ` Crafting costs ${healthCost} health.`;
  }
  if (sanityCost) {
    notes += lang === "ko"
      ? ` 제작 시 정신력 ${pp(String(sanityCost), "을", "를")} 소모합니다.`
      : ` Crafting costs ${sanityCost} sanity.`;
  }
  if (numtogive && numtogive > 1) {
    notes += lang === "ko" ? ` 한 번 만들면 ${numtogive}개가 나옵니다.` : ` One craft makes ${numtogive}.`;
  }
  return notes;
}

/** 거래 한 번에 여러 개를 받는 품목 — 앞에 빈칸이 붙는다 */
function tradeYieldNote(numtogive: number | undefined, lang: "en" | "ko"): string {
  if (!numtogive || numtogive <= 1) return "";
  return lang === "ko" ? ` 한 번 거래하면 ${numtogive}개를 받습니다.` : ` One trade gives ${numtogive}.`;
}

/** 재료가 없는 제작법(풍선·살아있는 통나무·온천)의 재료 문장 (#246) */
function noMaterialSentence(name: string, constructionList: string, lang: "en" | "ko"): string {
  if (constructionList) {
    return lang === "ko"
      ? `${pp(name, "을", "를")} 놓을 때는 재료가 들지 않습니다. 놓은 자리에 다음 재료를 넣으면 완성됩니다: ${constructionList}.`
      : `Placing the ${name} takes no materials. To finish it, add these to the site: ${constructionList}.`;
  }
  return lang === "ko" ? `${pp(name, "은", "는")} 재료 없이 만듭니다.` : `${name} needs no materials.`;
}

/** HowTo 첫 단계 — 재료가 없으면 비용만 말한다 */
export function gatherStep(
  name: string,
  matList: string,
  constructionList: string,
  extras: CraftExtras,
  lang: "en" | "ko",
): string {
  if (matList) return lang === "ko" ? `재료 모으기: ${matList}.` : `Gather materials: ${matList}.`;
  return noMaterialSentence(name, constructionList, lang) + craftNotes({ ...extras, numtogive: undefined }, lang);
}

export function generateItemSeoText(
  item: {
    id: string;
    name: string;
    description: string;
    station: string;
    materials: { name: string; quantity: number; slug?: string }[];
    characterOnly?: string | null;
    category: string[];
    healthCost?: number;
    sanityCost?: number;
    numtogive?: number;
    constructionMaterials?: { name: string; quantity: number }[];
  },
  stationLabel: string,
  characterName?: string | null,
  usedInNames?: string[],
  /** 거래 품목(떠돌이 상인·게팍한 은둔자)일 때 — 언제 거래할 수 있는지 한 문장 (#192 #193) */
  tradeAvailability?: string,
): ItemSeoContent {
  const matList = item.materials.map((m) => `${m.name} ×${m.quantity}`).join(", ");
  if (item.station === "wanderingtradershop") {
    const avail = tradeAvailability ? ` ${tradeAvailability}` : "";
    const howToCraft =
      `${item.name} can be bought from the Wandering Trader in Don't Starve Together — this is a trade, not a crafting recipe. ` +
      `The trader asks for ${matList} per ${item.name}.${avail} ` +
      `His stock is limited and he restocks every ${WANDERING_TRADER_RESTOCK_DAYS} days.`;
    let usesAndTips = item.description ? `${item.description} ` : "";
    if (usedInNames && usedInNames.length > 0) {
      usesAndTips += `${item.name} is used as a crafting material for: ${usedInNames.join(", ")}.`;
    }
    const faq = [
      {
        question: `How do you get ${item.name} from the Wandering Trader in DST?`,
        answer: `The Wandering Trader sells ${item.name} for ${matList} when he has it in stock. It is a trade, so no crafting station is involved.`,
      },
      {
        question: `What does the Wandering Trader want for ${item.name}?`,
        answer: `${matList} per ${item.name}.${avail} His stock is limited and he restocks every ${WANDERING_TRADER_RESTOCK_DAYS} days.`,
      },
    ];
    if (usedInNames && usedInNames.length > 0) {
      faq.push({
        question: `What is ${item.name} used for?`,
        answer: `${item.name} is used as a crafting material for: ${usedInNames.join(", ")}.`,
      });
    }
    return { howToCraft, usesAndTips, faq };
  }
  const trade = tradeStationOf(item.station);
  if (trade) {
    // 은둔자(#193)·까악제·토끼왕(#222) — 상대 이름과 거래 조건은 trade-stations.ts
    const avail = tradeAvailability ? ` ${tradeAvailability}` : "";
    const howToCraft =
      `${item.name} is obtained by trading ${trade.trading.en} in Don't Starve Together — this is a trade, not a crafting recipe. ` +
      `The price is ${matList}.${tradeYieldNote(item.numtogive, "en")}${avail}`;
    let usesAndTips = item.description ? `${item.description} ` : "";
    if (usedInNames && usedInNames.length > 0) {
      usesAndTips += `${item.name} is used as a crafting material for: ${usedInNames.join(", ")}.`;
    }
    const faq = [
      {
        question: `How do you get ${item.name} from ${trade.from.en} in DST?`,
        answer: `You get ${item.name} for ${matList} by trading ${trade.trading.en}. It is a trade, so no crafting station is involved.`,
      },
      {
        question: `When can you get ${item.name} from ${trade.from.en}?`,
        answer: `${tradeAvailability ?? trade.step.en} The price is ${matList}.${tradeYieldNote(item.numtogive, "en")}`,
      },
    ];
    if (usedInNames && usedInNames.length > 0) {
      faq.push({
        question: `What is ${item.name} used for?`,
        answer: `${item.name} is used as a crafting material for: ${usedInNames.join(", ")}.`,
      });
    }
    return { howToCraft, usesAndTips, faq };
  }
  const stationNote = stationSentence(item.station, stationLabel, "en", item.id);
  const notes = craftNotes(item, "en");
  const noMaterials = matList
    ? null
    : noMaterialSentence(item.name, (item.constructionMaterials ?? []).map((m) => `${m.name} ×${m.quantity}`).join(", "), "en");

  // How to craft
  let howToCraft = `${item.name} is a craftable item in Don't Starve Together. `;
  if (item.characterOnly && characterName) {
    howToCraft += `This item is exclusive to ${characterName} and cannot be crafted by other characters. `;
  }
  howToCraft += `${noMaterials ?? `To craft ${item.name}, you need: ${matList}.`} ${stationNote}${notes}`;

  // Uses and tips
  let usesAndTips = `${item.description} `;
  const cats = item.category.filter((c) => c !== "all" && c !== "character");
  if (cats.length > 0) {
    const catLabels = cats.map((c) => c.replace(/_/g, " "));
    usesAndTips += `${item.name} falls under the ${catLabels.join(" and ")} category. `;
  }
  if (usedInNames && usedInNames.length > 0) {
    usesAndTips += `${item.name} is also used as a crafting material for: ${usedInNames.join(", ")}.`;
  }

  // FAQ
  const faq: { question: string; answer: string }[] = [
    {
      question: `How do you craft ${item.name} in DST?`,
      answer: `${noMaterials ?? `To craft ${item.name}, you need ${matList}.`} ${stationNote}${notes}`,
    },
    {
      question: `What materials are needed for ${item.name}?`,
      answer: `${noMaterials ?? `${item.name} requires: ${matList}.`}${notes}`,
    },
  ];

  if (item.characterOnly && characterName) {
    faq.push({
      question: `Can any character craft ${item.name}?`,
      answer: `No. ${item.name} is exclusive to ${characterName} and cannot be crafted by other characters.`,
    });
  }

  if (usedInNames && usedInNames.length > 0) {
    faq.push({
      question: `What is ${item.name} used for?`,
      answer: `${item.name} is used as a crafting material for: ${usedInNames.join(", ")}.`,
    });
  }

  return { howToCraft, usesAndTips, faq };
}

// ===========================
// CHARACTER SEO
// ===========================

const difficultyDescriptions: Record<string, string> = {
  easy: "a beginner-friendly character",
  normal: "a character with moderate complexity",
  hard: "a challenging character suited for experienced players",
};

export interface CharacterSeoContent {
  overview: string;
  perksDescription: string;
  playstyle: string;
  faq: { question: string; answer: string }[];
}

/** 기본 스탯 한 줄. 완다는 체력 대신 나이를 쓴다 */
export function characterStatsText(
  char: { health: number; healthIsAge?: boolean; hunger: number; sanity: number },
  lang: "en" | "ko",
): string {
  if (lang === "ko") {
    const health = char.healthIsAge ? `나이 20~${20 + char.health}세(체력 대신)` : `체력 ${char.health}`;
    return `${health}, 허기 ${char.hunger}, 정신력 ${char.sanity}`;
  }
  const health = char.healthIsAge ? `an Age from 20 to ${20 + char.health} instead of Health` : `${char.health} Health`;
  return `${health}, ${char.hunger} Hunger, and ${char.sanity} Sanity`;
}

export function generateCharacterSeoText(
  char: {
    name: string;
    health: number;
    healthIsAge?: boolean;
    hunger: number;
    sanity: number;
    perks: string[];
    difficulty: "easy" | "normal" | "hard";
    motto?: string;
  },
  exclusiveItemCount: number,
): CharacterSeoContent {
  const diffDesc = difficultyDescriptions[char.difficulty] ?? "a playable character";

  // Overview
  let overview = `${char.name} is ${diffDesc} in Don't Starve Together. `;
  if (char.motto) {
    overview += `Their motto is: "${char.motto}" `;
  }
  overview += `${char.name} has ${characterStatsText(char, "en")}. `;
  if (exclusiveItemCount > 0) {
    overview += `${char.name} has ${exclusiveItemCount} exclusive craftable items that other characters cannot make.`;
  }

  // Perks description
  let perksDescription = `${char.name} stands out with unique abilities. `;
  perksDescription += char.perks.join(". ") + ". ";
  if (char.difficulty === "easy") {
    perksDescription += `These traits make ${char.name} an excellent choice for players new to Don't Starve Together.`;
  } else if (char.difficulty === "hard") {
    perksDescription += `These mechanics add complexity, making ${char.name} a rewarding challenge for veteran players.`;
  } else {
    perksDescription += `This balanced kit makes ${char.name} a versatile choice for most playstyles.`;
  }

  // Playstyle
  let playstyle = "";
  const hasHighHealth = !char.healthIsAge && char.health >= 200;
  const hasLowHealth = !char.healthIsAge && char.health < 100;
  const hasHighSanity = char.sanity >= 200;
  const hasHighHunger = char.hunger >= 200;

  if (hasHighHealth) {
    playstyle += `With ${char.health} health, ${char.name} is well-suited for combat-heavy playstyles. `;
  } else if (hasLowHealth) {
    playstyle += `With only ${char.health} health, ${char.name} requires careful play to avoid taking damage. `;
  }
  if (hasHighSanity) {
    playstyle += `A sanity pool of ${char.sanity} gives ${char.name} more room to explore dangerous areas. `;
  }
  if (hasHighHunger) {
    playstyle += `The large hunger capacity of ${char.hunger} means ${char.name} needs a reliable food supply. `;
  }
  playstyle += `Overall, ${char.name} is best played by those who enjoy ${char.difficulty === "easy" ? "a straightforward survival experience" : char.difficulty === "hard" ? "mastering complex mechanics for powerful rewards" : "a balanced approach to survival and exploration"}.`;

  // FAQ
  const faq: { question: string; answer: string }[] = [
    {
      question: `What are ${char.name}'s perks in DST?`,
      answer: char.perks.join(". ") + ".",
    },
    {
      question: `What are ${char.name}'s stats?`,
      answer: `${char.name} has ${characterStatsText(char, "en")}.`,
    },
    {
      question: `Is ${char.name} good for beginners?`,
      answer: char.difficulty === "easy"
        ? `Yes! ${char.name} is one of the best characters for beginners in Don't Starve Together.`
        : char.difficulty === "hard"
          ? `${char.name} is considered a challenging character and is recommended for experienced players.`
          : `${char.name} has moderate complexity and can be a good choice once you understand the basics of the game.`,
    },
  ];

  if (exclusiveItemCount > 0) {
    faq.push({
      question: `How many exclusive items does ${char.name} have?`,
      answer: `${char.name} has ${exclusiveItemCount} exclusive craftable items that only they can craft.`,
    });
  }

  return { overview, perksDescription, playstyle, faq };
}

// ===========================
// SKILL TREE SEO
// ===========================

export interface SkillTreeSeoContent {
  overview: string;
  pointsDescription: string;
  faq: { question: string; answer: string }[];
}

/** 두 진영 친화 스킬이 모두 있고 서로를 막는 트리인가 (웜우드는 달 쪽만, 위노나는 보스 조건이 없다) */
function hasRivalAffinities(tree: CharacterSkillTree): boolean {
  const locks = tree.nodes.flatMap((n) => (n.lockType ? [n.lockType] : []));
  const bosses = new Set(locks.flatMap((l) => (l.type === "boss_kill" ? [l.boss] : [])));
  const factions = new Set(locks.flatMap((l) => (l.type === "no_opposing_faction" ? [l.faction] : [])));
  return bosses.size === 2 && factions.size === 2;
}

function unlockedItemsList(branches: SkillBranch[], locale: "en" | "ko"): { count: number; list: string } {
  // 모양만 다른 같은 이름(베리 덤불 둘)은 하나로 센다
  const entries = branches
    .flatMap((b) => b.skills)
    .filter((s) => s.items.length > 0)
    .map((s) => ({ skill: s.node.id, names: [...new Set(s.items.map((i) => itemName(i, locale)))] }));
  return {
    count: new Set(entries.flatMap((e) => e.names)).size,
    list: entries
      .map((e) => `${e.names.join(", ")} (${skillTitle(e.skill, locale)})`)
      .join(locale === "ko" ? " · " : "; "),
  };
}

// 경험치·포인트 상한은 SKILL_POINT_XP 주석의 게임 파일, 초기화 버튼은 widgets/redux/loadoutselect.lua
// (스킬트리 버튼을 `not ThePlayer`일 때만 보인다)와 skilltreebuilder.lua(`fromfrontend`에서만 초기화 버튼)에서 왔다.
export function generateSkillTreeSeoText(name: string, tree: CharacterSkillTree): SkillTreeSeoContent {
  const branches = skillBranches(tree, "en");
  const skillCount = branches.reduce((n, b) => n + b.skills.length, 0);
  const branchList = branches.map((b) => `${b.name} (${b.skills.length})`).join(", ");
  const items = unlockedItemsList(branches, "en");

  let overview = `${name}'s skill tree has ${skillCount} skills in ${branches.length} branches: ${branchList}. `;
  overview += `You can hold at most ${MAX_SKILL_POINTS} skill points, so a build can't include all of them.`;
  if (items.count > 0) {
    overview += ` ${items.count} craftable item${items.count === 1 ? " is" : "s are"} unlocked by learning skills.`;
  }

  const pointsDescription =
    `You earn 1 experience for every in-game day you spend as ${name}. The first skill point (called Insight in-game) takes ${SKILL_POINT_XP[0]} experience, ` +
    `and all ${MAX_SKILL_POINTS} take ${MAX_SKILL_XP}. Each skill costs one point.`;

  const faq = [
    {
      question: `How many skill points can ${name} get in DST?`,
      answer: `${MAX_SKILL_POINTS}. Experience comes at 1 per in-game day, and reaching the maximum takes ${MAX_SKILL_XP} days in total. The tree has ${skillCount} skills, so you have to choose.`,
    },
    {
      question: `Can you reset ${name}'s skills?`,
      answer: `Yes. Open the skill tree on the character select screen before you enter the world and press "Reset Insight". The skill tree you open while playing doesn't have that button.`,
    },
  ];
  if (items.count > 0) {
    faq.push({
      question: `What items does ${name}'s skill tree unlock?`,
      answer: `${items.list}.`,
    });
  }
  if (hasRivalAffinities(tree)) {
    faq.push({
      question: `Can ${name} have both Lunar and Shadow affinity?`,
      answer: `No. Shadow affinity skills require defeating the Ancient Fuelweaver and having no lunar affinity. Lunar affinity skills require defeating the Celestial Champion and having no shadow affinity.`,
    });
  }
  return { overview, pointsDescription, faq };
}

// ===========================================================================
// KOREAN SEO TEXT GENERATORS
// ===========================================================================
// Korean particle helper — picks form based on final consonant (받침) of last syllable
function hasJongseong(s: string): boolean {
  s = s.replace(/\s*\([^)]*\)$/, ""); // "나무 (청사진)은" — 괄호 앞 낱말로 고른다
  if (!s) return false;
  const last = s.charCodeAt(s.length - 1);
  if (last >= 0xac00 && last <= 0xd7a3) {
    return ((last - 0xac00) % 28) !== 0;
  }
  // 숫자는 한자어 읽기로 — WX-78(팔)은
  const digit = s[s.length - 1];
  if (/[0-9]/.test(digit)) return /[013678]/.test(digit);
  // Non-Hangul fallback: rough heuristic on last letter
  const c = s[s.length - 1].toLowerCase();
  if (/[aeiouy]/.test(c)) return false;
  if (/[a-z]/.test(c)) return true;
  return false;
}
/** 이름 뒤에 받침에 맞는 조사를 붙인다 — `pp("거미샘", "은", "는")` → "거미샘은" */
export function pp(s: string, withFinal: string, withoutFinal: string): string {
  return s + (hasJongseong(s) ? withFinal : withoutFinal);
}

// ===========================
// FOOD SEO (KO)
// ===========================

const foodTypeDescriptionsKo: Record<string, string> = {
  meat: "고기 요리",
  veggie: "채소 요리",
  goodies: "달콤한 디저트",
  roughage: "거친 음식",
  generic: "일반 요리",
  seeds: "씨앗 간식",
  nonfood: "비식품 아이템",
};

const specialEffectDescriptionsKo: Record<string, string> = {
  health_regen: "시간이 지나면서 체력을 서서히 회복시킵니다",
  sleep: "섭취 시 플레이어를 잠들게 합니다",
  beefalo_food: "비팔로 길들이기에 사용할 수 있습니다",
  speed: "일시적인 이동속도 증가 효과를 부여합니다",
  sanity_aura: "주변에 정신력 회복 오라를 제공합니다",
  dust_moth_food: "먼지 나방의 먹이로, 고대 기록 보관소 퀘스트에 사용됩니다",
  hunger_regen: "착용 중 시간이 지나면서 허기를 천천히 회복시킵니다",
};

function describeStatsKo(health: number, hunger: number, sanity: number): string {
  const gains: string[] = [];
  if (hunger >= 75) gains.push("허기를 매우 크게");
  else if (hunger >= 50) gains.push("허기를 크게");
  else if (hunger >= 30) gains.push("허기를 적당히");
  else if (hunger > 0) gains.push("허기를 약간");

  if (health >= 40) gains.push("체력을 크게");
  else if (health >= 20) gains.push("체력을 적당히");
  else if (health > 0) gains.push("체력을 약간");

  if (sanity >= 30) gains.push("정신력을 크게");
  else if (sanity >= 10) gains.push("정신력을 적당히");
  else if (sanity > 0) gains.push("정신력을 약간");

  const losses = ([["허기", hunger], ["체력", health], ["정신력", sanity]] as const)
    .filter(([, v]) => v < 0)
    .map(([stat, v]) => `${pp(stat, "을", "를")} ${Math.abs(v)}`)
    .join(", ");

  if (gains.length === 0) return losses ? `${losses} 깎습니다` : "스탯 회복량이 미미합니다";
  return losses ? `${gains.join(", ")} 회복하지만 ${losses} 깎습니다` : `${gains.join(", ")} 회복합니다`;
}

function describeBestUseKo(health: number, hunger: number, sanity: number): string {
  if (hunger >= 60 && health < 10) return "안정적인 허기 보충용 음식";
  if (health >= 40) return "훌륭한 회복용 음식";
  if (sanity >= 30) return "정신력 회복에 탁월한 음식";
  if (hunger >= 40 && health >= 10) return "균형 잡힌 만능 음식";
  if (hunger >= 30) return "괜찮은 허기 보충용 음식";
  return "유용한 음식 옵션";
}

export function generateFoodSeoTextKo(
  recipe: CookingRecipe,
  nameKo: string,
  ingredientKoNames?: { id: string; nameKo: string }[],
): FoodSeoContent {
  const station = COOK_STATION[recipe.station].ko;
  const req = requirementsKo(recipe.requirements);
  const excludedKo = req.excluded ? ` ${pp(req.excluded, "은", "는")} 넣으면 안 됩니다.` : "";
  const typeKo = foodTypeDescriptionsKo[recipe.foodType] ?? "요리";
  const statsKo = describeStatsKo(recipe.health, recipe.hunger, recipe.sanity);
  const bestUseKo = describeBestUseKo(recipe.health, recipe.hunger, recipe.sanity);

  // How to cook
  let howToCook = `${pp(nameKo, "은", "는")} Don't Starve Together에서 ${station.made} ${typeKo}입니다. `;
  howToCook += `${pp(nameKo, "을", "를")} 만들려면 다음 재료가 필요합니다: ${req.needed}.${excludedKo} `;
  const secs = cookSeconds(recipe);
  const cookPartsKo: string[] = [];
  if (secs !== null) cookPartsKo.push(`조리 시간은 ${secs}초입니다.`);
  if (recipe.priority > 1) {
    cookPartsKo.push(`우선순위는 ${pp(String(recipe.priority), "이라", "라")} 비슷한 재료의 다른 레시피보다 우선해서 만들어집니다.`);
  }
  if (cookPartsKo.length > 0) howToCook += `${cookPartsKo.join(" ")} `;
  if (recipe.perishDays !== null) {
    howToCook += `${pp(nameKo, "은", "는")} ${recipe.perishDays}일이 지나면 상하므로 보관에 주의하세요.`;
  } else {
    howToCook += `${pp(nameKo, "은", "는")} 절대 상하지 않아 장기 보관에 적합합니다.`;
  }
  if (recipe.station === "portablecookpot") {
    howToCook += ` 참고: 이 레시피는 월리의 휴대용 요리솥 전용으로, 일반 요리솥에서는 만들 수 없습니다.`;
  }

  // Best ingredients
  let bestIngredients: string | null = null;
  if (recipe.cardIngredients && recipe.cardIngredients.length > 0 && ingredientKoNames) {
    const ingList = recipe.cardIngredients
      .map(([id, qty]) => {
        const ing = ingredientKoNames.find((x) => x.id === id);
        return `${ing?.nameKo ?? id} ×${qty}`;
      })
      .join(", ");
    bestIngredients = `${pp(nameKo, "을", "를")} 만드는 추천 조합은 다음과 같습니다: ${ingList}. `;
    bestIngredients += `흔히 구할 수 있는 재료로 만들 수 있어 효율적인 레시피 중 하나입니다.`;
  }

  // Stats
  let statsExplanation = `${pp(nameKo, "은", "는")} ${statsKo}. `;
  statsExplanation += `이 때문에 ${bestUseKo}으로 분류됩니다`;
  if (recipe.temperature !== undefined) {
    const tempType = recipe.temperature > 0 ? "온열" : "냉각";
    statsExplanation += `. 또한 ${recipe.temperature > 0 ? "+" : ""}${recipe.temperature}°C의 ${tempType} 효과를 ${recipe.temperatureDuration}초 동안 제공하여 ${recipe.temperature > 0 ? "겨울" : "여름"}에 유용합니다`;
  }
  if (recipe.specialEffect) {
    const effectKo = specialEffectDescriptionsKo[recipe.specialEffect];
    statsExplanation += effectKo
      ? `. 추가로 ${effectKo}`
      : `. 특수 효과: ${effectLabel(recipe.specialEffect, "ko")}`;
  }
  statsExplanation += ".";

  // FAQ
  const faq: { question: string; answer: string }[] = [
    {
      question: `${pp(nameKo, "을", "를")} 만들려면 무엇이 필요한가요?`,
      answer: `${pp(nameKo, "을", "를")} 만들려면 다음이 필요합니다: ${req.needed}.${excludedKo} ${station.action}`,
    },
    {
      question: `${pp(nameKo, "은", "는")} 허기를 얼마나 회복시키나요?`,
      answer: `${pp(nameKo, "을", "를")} 먹으면 허기 ${recipe.hunger > 0 ? "+" : ""}${recipe.hunger}, 체력 ${recipe.health > 0 ? "+" : ""}${recipe.health}, 정신력 ${recipe.sanity > 0 ? "+" : ""}${recipe.sanity}입니다.`,
    },
  ];

  if (recipe.perishDays !== null) {
    faq.push({
      question: `${pp(nameKo, "은", "는")} 며칠이면 상하나요?`,
      answer: `${pp(nameKo, "은", "는")} ${recipe.perishDays}일 후 상합니다. 아이스박스에 보관하면 신선도를 더 오래 유지할 수 있습니다.`,
    });
  }

  if (recipe.station === "portablecookpot") {
    faq.push({
      question: `${pp(nameKo, "을", "를")} 일반 요리솥에서도 만들 수 있나요?`,
      answer: `아니요. ${pp(nameKo, "은", "는")} 월리의 휴대용 요리솥 전용 레시피라 일반 요리솥에서는 만들 수 없습니다.`,
    });
  }

  if (recipe.cardIngredients && ingredientKoNames) {
    const ingList = recipe.cardIngredients
      .map(([id, qty]) => {
        const ing = ingredientKoNames.find((x) => x.id === id);
        return `${ing?.nameKo ?? id} ×${qty}`;
      })
      .join(", ");
    faq.push({
      question: `${pp(nameKo, "을", "를")} 만드는 가장 좋은 레시피는?`,
      answer: `추천 조합: ${ingList}. 흔히 구할 수 있는 재료로 ${pp(nameKo, "을", "를")} 효율적으로 만들 수 있는 방법입니다.`,
    });
  }

  return { howToCook, bestIngredients, statsExplanation, faq };
}

// ===========================
// BOSS SEO (KO)
// ===========================

const categorySeasonsKo: Record<string, string> = {
  seasonal: "계절 보스",
  story: "스토리 보스",
  underground: "지하 보스",
  raid: "레이드 보스",
  ocean: "바다 보스",
  event: "이벤트 보스",
  mini: "미니 보스",
};

const categoryTipsKo: Record<string, string> = {
  seasonal: "계절 보스는 특정 시기에 등장하므로 생존을 위해 반드시 처치해야 합니다.",
  story: "스토리 보스는 주요 진행을 좌우합니다 — 처치하면 새로운 콘텐츠와 핵심 아이템이 해금됩니다.",
  underground: "지하 보스는 동굴과 폐허에 서식합니다. 광원, 정신력 회복 수단, 강한 장비를 준비하세요.",
  raid: "레이드 보스는 강력한 적으로, 충분한 준비가 필요합니다. 교전 전에 갑옷, 무기, 회복 음식을 챙기세요.",
  ocean: "바다 보스는 항해 중 마주칩니다. 배의 내구도를 점검하고 원거리 무기를 준비하세요.",
  event: "이벤트 보스는 특별한 게임 이벤트 동안 등장하며, 다른 곳에서 얻을 수 없는 보상을 줍니다.",
  mini: "미니 보스는 위력이 덜하지만 여전히 위험합니다. 탐험 중 갑작스럽게 등장할 수 있습니다.",
};

export function generateBossSeoTextKo(
  boss: Boss,
  lootKoNames: { item: string; nameKo: string }[],
): BossSeoContent {
  const nameKo = boss.nameKo;
  const primaryCategory = boss.categories[0];
  const catKo = categorySeasonsKo[primaryCategory] ?? "보스";
  const catTipKo = categoryTipsKo[primaryCategory] ?? "";

  const uniqueItems = [...new Set(lootKoNames.map((l) => l.nameKo))];
  const guaranteedLoot = boss.loot
    .filter((l, i, arr) => l.chance >= 1 && arr.findIndex((x) => x.item === l.item) === i)
    .map((l) => {
      const name = lootKoNames.find((n) => n.item === l.item)?.nameKo ?? l.item;
      // 조건부 전리품(형태·상태별)은 조건을 같이 적는다 — "항상 떨어뜨린다"가 틀린 말이 되지 않게
      return l.label ? `${name} (${l.label})` : name;
    });
  const rareLoot = boss.loot
    .filter((l, i, arr) => l.chance < 1 && arr.findIndex((x) => x.item === l.item) === i)
    .map((l) => {
      const name = lootKoNames.find((n) => n.item === l.item)?.nameKo ?? l.item;
      const chance = `${Math.round(l.chance * 100)}%`;
      return l.label ? `${name} (${chance} — ${l.label})` : `${name} (${chance})`;
    });

  // Overview
  const statSentence = bossStatSentence(boss.id, nameKo, "ko");
  let overview = `${pp(nameKo, "은", "는")} Don't Starve Together의 ${catKo}입니다. `;
  if (statSentence) overview += `${statSentence} `;
  overview += `${pp(nameKo, "을", "를")} 처치하면 ${uniqueItems.slice(0, 5).join(", ")}`;
  if (uniqueItems.length > 5) overview += ` 등`;
  overview += ` 같은 전리품을 얻을 수 있습니다.`;

  // Loot
  let lootDescription = "";
  if (guaranteedLoot.length > 0) {
    lootDescription += `${pp(nameKo, "은", "는")} 항상 다음을 떨어뜨립니다: ${guaranteedLoot.join(", ")}. `;
  }
  if (rareLoot.length > 0) {
    lootDescription += `희귀 드롭: ${rareLoot.join(", ")}. `;
  }
  lootDescription = lootDescription.trim();

  const faq: { question: string; answer: string }[] = [
    {
      question: `${pp(nameKo, "은", "는")} 무엇을 떨어뜨리나요?`,
      answer: `${pp(nameKo, "이", "가")} 떨어뜨리는 전리품: ${uniqueItems.join(", ")}. ${guaranteedLoot.length > 0 ? `확정 드롭: ${guaranteedLoot.join(", ")}.` : ""}`.trim(),
    },
    {
      question: `${pp(nameKo, "은", "는")} 어떤 종류의 보스인가요?`,
      answer: `${pp(nameKo, "은", "는")} Don't Starve Together의 ${catKo}입니다. ${catTipKo}`,
    },
  ];
  if (statSentence) {
    faq.push({
      question: `${nameKo}의 체력과 공격력은 얼마인가요?`,
      answer: statSentence,
    });
  }

  return { overview, lootDescription, faq };
}

// ===========================
// ITEM SEO (KO)
// ===========================

export function generateItemSeoTextKo(
  item: {
    id: string;
    nameKo: string;
    descriptionKo: string;
    station: string;
    materials: { nameKo: string; quantity: number }[];
    characterOnly?: string | null;
    category: string[];
    healthCost?: number;
    sanityCost?: number;
    numtogive?: number;
    constructionMaterials?: { nameKo: string; quantity: number }[];
  },
  stationLabelKo: string,
  characterNameKo?: string | null,
  usedInKoNames?: string[],
  /** 거래 품목(떠돌이 상인·게팍한 은둔자)일 때 — 언제 거래할 수 있는지 한 문장 (#192 #193) */
  tradeAvailability?: string,
): ItemSeoContent {
  const matList = item.materials.map((m) => `${m.nameKo} ×${m.quantity}`).join(", ");
  if (item.station === "wanderingtradershop") {
    const avail = tradeAvailability ? ` ${tradeAvailability}` : "";
    const howToCraft =
      `${pp(item.nameKo, "은", "는")} Don't Starve Together에서 떠돌이 상인에게 살 수 있습니다. 제작법이 아니라 거래입니다. ` +
      `${item.nameKo} 1개의 값은 ${matList}입니다.${avail} ` +
      `재고는 한정돼 있고 ${WANDERING_TRADER_RESTOCK_DAYS}일마다 새로 들어옵니다.`;
    let usesAndTips = item.descriptionKo ? `${item.descriptionKo} ` : "";
    if (usedInKoNames && usedInKoNames.length > 0) {
      usesAndTips += `${pp(item.nameKo, "은", "는")} 다음 아이템의 제작 재료로 사용됩니다: ${usedInKoNames.join(", ")}.`;
    }
    const faq = [
      {
        question: `DST에서 떠돌이 상인에게 ${pp(item.nameKo, "을", "를")} 어떻게 얻나요?`,
        answer: `떠돌이 상인이 재고가 있을 때 ${pp(item.nameKo, "을", "를")} ${matList}에 팝니다. 거래라서 제작대는 필요 없습니다.`,
      },
      {
        question: `떠돌이 상인은 ${item.nameKo} 값으로 무엇을 받나요?`,
        answer: `${item.nameKo} 1개에 ${matList}입니다.${avail} 재고는 한정돼 있고 ${WANDERING_TRADER_RESTOCK_DAYS}일마다 새로 들어옵니다.`,
      },
    ];
    if (usedInKoNames && usedInKoNames.length > 0) {
      faq.push({
        question: `${pp(item.nameKo, "은", "는")} 어디에 사용되나요?`,
        answer: `${pp(item.nameKo, "은", "는")} 다음 아이템의 제작 재료로 사용됩니다: ${usedInKoNames.join(", ")}.`,
      });
    }
    return { howToCraft, usesAndTips, faq };
  }
  const trade = tradeStationOf(item.station);
  if (trade) {
    const avail = tradeAvailability ? ` ${tradeAvailability}` : "";
    const howToCraft =
      `${pp(item.nameKo, "은", "는")} Don't Starve Together에서 ${trade.trading.ko} 거래해 얻습니다. 제작법이 아니라 거래입니다. ` +
      `값은 ${matList}입니다.${tradeYieldNote(item.numtogive, "ko")}${avail}`;
    let usesAndTips = item.descriptionKo ? `${item.descriptionKo} ` : "";
    if (usedInKoNames && usedInKoNames.length > 0) {
      usesAndTips += `${pp(item.nameKo, "은", "는")} 다음 아이템의 제작 재료로 사용됩니다: ${usedInKoNames.join(", ")}.`;
    }
    const faq = [
      {
        question: `DST에서 ${trade.from.ko} ${pp(item.nameKo, "을", "를")} 어떻게 얻나요?`,
        answer: `${trade.trading.ko} 거래해 ${pp(item.nameKo, "을", "를")} ${matList}에 얻습니다. 거래라서 제작대는 필요 없습니다.`,
      },
      {
        question: `${pp(item.nameKo, "은", "는")} 언제 거래할 수 있나요?`,
        answer: `${tradeAvailability ?? trade.step.ko} 값은 ${matList}입니다.${tradeYieldNote(item.numtogive, "ko")}`,
      },
    ];
    if (usedInKoNames && usedInKoNames.length > 0) {
      faq.push({
        question: `${pp(item.nameKo, "은", "는")} 어디에 사용되나요?`,
        answer: `${pp(item.nameKo, "은", "는")} 다음 아이템의 제작 재료로 사용됩니다: ${usedInKoNames.join(", ")}.`,
      });
    }
    return { howToCraft, usesAndTips, faq };
  }
  const stationNote = stationSentence(item.station, stationLabelKo, "ko", item.id);
  const notes = craftNotes(item, "ko");
  const noMaterials = matList
    ? null
    : noMaterialSentence(item.nameKo, (item.constructionMaterials ?? []).map((m) => `${m.nameKo} ×${m.quantity}`).join(", "), "ko");

  // How to craft
  let howToCraft = `${pp(item.nameKo, "은", "는")} Don't Starve Together에서 제작 가능한 아이템입니다. `;
  if (item.characterOnly && characterNameKo) {
    howToCraft += `이 아이템은 ${characterNameKo} 전용이며, 다른 캐릭터는 제작할 수 없습니다. `;
  }
  howToCraft += `${noMaterials ?? `${pp(item.nameKo, "을", "를")} 제작하려면 다음 재료가 필요합니다: ${matList}.`} ${stationNote}${notes}`;

  // Uses and tips
  let usesAndTips = `${item.descriptionKo} `;
  const cats = item.category.filter((c) => c !== "all" && c !== "character");
  if (cats.length > 0) {
    const catLabels = cats.map((c) => ko.categories[c]?.name ?? c.replace(/_/g, " "));
    usesAndTips += `${pp(item.nameKo, "은", "는")} ${catLabels.join(", ")} 카테고리에 속합니다. `;
  }
  if (usedInKoNames && usedInKoNames.length > 0) {
    usesAndTips += `${pp(item.nameKo, "은", "는")} 다음 아이템의 제작 재료로도 사용됩니다: ${usedInKoNames.join(", ")}.`;
  }

  // FAQ
  const faq: { question: string; answer: string }[] = [
    {
      question: `DST에서 ${pp(item.nameKo, "은", "는")} 어떻게 만드나요?`,
      answer: `${noMaterials ?? `${pp(item.nameKo, "을", "를")} 만들려면 ${pp(matList, "이", "가")} 필요합니다.`} ${stationNote}${notes}`,
    },
    {
      question: `${item.nameKo} 제작에는 어떤 재료가 필요한가요?`,
      answer: `${noMaterials ?? `${item.nameKo}에는 다음 재료가 필요합니다: ${matList}.`}${notes}`,
    },
  ];

  if (item.characterOnly && characterNameKo) {
    faq.push({
      question: `모든 캐릭터가 ${pp(item.nameKo, "을", "를")} 만들 수 있나요?`,
      answer: `아니요. ${pp(item.nameKo, "은", "는")} ${characterNameKo} 전용이며, 다른 캐릭터는 제작할 수 없습니다.`,
    });
  }

  if (usedInKoNames && usedInKoNames.length > 0) {
    faq.push({
      question: `${pp(item.nameKo, "은", "는")} 어디에 사용되나요?`,
      answer: `${pp(item.nameKo, "은", "는")} 다음 아이템의 제작 재료로 사용됩니다: ${usedInKoNames.join(", ")}.`,
    });
  }

  return { howToCraft, usesAndTips, faq };
}

// ===========================
// CHARACTER SEO (KO)
// ===========================

const difficultyDescriptionsKo: Record<string, string> = {
  easy: "초보자에게 적합한 캐릭터",
  normal: "보통 난이도의 캐릭터",
  hard: "숙련된 플레이어에게 적합한 도전적인 캐릭터",
};

export function generateCharacterSeoTextKo(
  char: {
    nameKo: string;
    titleKo?: string;
    mottoKo?: string;
    health: number;
    healthIsAge?: boolean;
    hunger: number;
    sanity: number;
    perksKo: string[];
    difficulty: "easy" | "normal" | "hard";
  },
  exclusiveItemCount: number,
): CharacterSeoContent {
  const diffKo = difficultyDescriptionsKo[char.difficulty] ?? "플레이 가능한 캐릭터";

  let overview = `${pp(char.nameKo, "은", "는")} Don't Starve Together의 ${diffKo}입니다. `;
  if (char.mottoKo) {
    overview += `이 캐릭터의 좌우명: "${char.mottoKo}" `;
  }
  overview += `${char.nameKo}의 기본 스탯은 ${characterStatsText(char, "ko")}입니다. `;
  if (exclusiveItemCount > 0) {
    overview += `${pp(char.nameKo, "은", "는")} 다른 캐릭터가 만들 수 없는 ${exclusiveItemCount}개의 전용 제작 아이템을 보유하고 있습니다.`;
  }

  let perksDescription = `${pp(char.nameKo, "은", "는")} 고유한 능력을 가지고 있습니다. `;
  perksDescription += char.perksKo.join(". ") + ". ";
  if (char.difficulty === "easy") {
    perksDescription += `이런 특성 덕분에 ${pp(char.nameKo, "은", "는")} Don't Starve Together를 처음 시작하는 플레이어에게 좋은 선택입니다.`;
  } else if (char.difficulty === "hard") {
    perksDescription += `이런 메커니즘은 복잡도를 더해, ${pp(char.nameKo, "을", "를")} 베테랑 플레이어에게 보람 있는 도전 캐릭터로 만듭니다.`;
  } else {
    perksDescription += `균형 잡힌 능력 덕분에 ${pp(char.nameKo, "은", "는")} 다양한 플레이 스타일에 대응할 수 있는 다재다능한 캐릭터입니다.`;
  }

  let playstyle = "";
  const hasHighHealth = !char.healthIsAge && char.health >= 200;
  const hasLowHealth = !char.healthIsAge && char.health < 100;
  const hasHighSanity = char.sanity >= 200;
  const hasHighHunger = char.hunger >= 200;

  if (hasHighHealth) {
    playstyle += `체력 ${char.health}으로, ${pp(char.nameKo, "은", "는")} 전투 중심 플레이에 잘 맞습니다. `;
  } else if (hasLowHealth) {
    playstyle += `체력이 ${char.health}밖에 안 되므로 ${pp(char.nameKo, "은", "는")} 피해를 피하기 위해 신중한 플레이가 필요합니다. `;
  }
  if (hasHighSanity) {
    playstyle += `정신력이 ${char.sanity}이라 ${pp(char.nameKo, "은", "는")} 위험한 지역을 탐험할 여유가 있습니다. `;
  }
  if (hasHighHunger) {
    playstyle += `허기 용량이 ${char.hunger}로 커서 ${pp(char.nameKo, "은", "는")} 안정적인 식량 공급이 필요합니다. `;
  }
  playstyle += `종합하자면 ${pp(char.nameKo, "은", "는")} ${char.difficulty === "easy" ? "직관적인 생존을 즐기는 플레이어" : char.difficulty === "hard" ? "복잡한 메커니즘을 익혀 강력한 보상을 얻고자 하는 플레이어" : "생존과 탐험의 균형을 즐기는 플레이어"}에게 가장 잘 맞습니다.`;

  const faq: { question: string; answer: string }[] = [
    {
      question: `${char.nameKo}의 특성은 무엇인가요?`,
      answer: char.perksKo.join(". ") + ".",
    },
    {
      question: `${char.nameKo}의 스탯은 어떻게 되나요?`,
      answer: `${char.nameKo}의 기본 스탯은 ${characterStatsText(char, "ko")}입니다.`,
    },
    {
      question: `${pp(char.nameKo, "은", "는")} 초보자에게 좋은가요?`,
      answer: char.difficulty === "easy"
        ? `네! ${pp(char.nameKo, "은", "는")} Don't Starve Together 초보자에게 추천하는 캐릭터 중 하나입니다.`
        : char.difficulty === "hard"
          ? `${pp(char.nameKo, "은", "는")} 도전적인 캐릭터로, 숙련된 플레이어에게 추천합니다.`
          : `${pp(char.nameKo, "은", "는")} 보통 난이도라 게임의 기본기를 익힌 후에 도전하면 좋습니다.`,
    },
  ];

  if (exclusiveItemCount > 0) {
    faq.push({
      question: `${pp(char.nameKo, "은", "는")} 전용 아이템을 몇 개 가지고 있나요?`,
      answer: `${pp(char.nameKo, "은", "는")} 본인만 제작할 수 있는 전용 아이템 ${exclusiveItemCount}개를 보유하고 있습니다.`,
    });
  }

  return { overview, perksDescription, playstyle, faq };
}

// ===========================
// SKILL TREE SEO (KO)
// ===========================

export function generateSkillTreeSeoTextKo(name: string, tree: CharacterSkillTree): SkillTreeSeoContent {
  const branches = skillBranches(tree, "ko");
  const skillCount = branches.reduce((n, b) => n + b.skills.length, 0);
  const branchList = branches.map((b) => `${b.name} ${b.skills.length}개`).join(", ");
  const items = unlockedItemsList(branches, "ko");

  let overview = `${name}의 스킬트리에는 ${branches.length}개 갈래에 스킬 ${skillCount}개가 있습니다: ${branchList}. `;
  overview += `스킬 포인트는 최대 ${MAX_SKILL_POINTS}점이라 모든 스킬을 한 번에 배울 수는 없습니다.`;
  if (items.count > 0) {
    overview += ` 스킬을 배우면 제작할 수 있게 되는 아이템은 ${items.count}개입니다.`;
  }

  const pointsDescription =
    `${name}의 스킬 경험치는 그 캐릭터로 게임 속 하루를 보낼 때마다 1씩 쌓입니다. 첫 스킬 포인트(인게임 이름은 통찰력)에는 경험치 ${SKILL_POINT_XP[0]}, ` +
    `${MAX_SKILL_POINTS}점을 모두 모으려면 ${MAX_SKILL_XP}이 필요합니다. 스킬 하나를 배우는 데 1점이 듭니다.`;

  const faq = [
    {
      question: `${pp(name, "은", "는")} 스킬 포인트를 몇 점까지 얻을 수 있나요?`,
      answer: `${MAX_SKILL_POINTS}점입니다. 경험치는 게임 속 하루에 1씩 쌓이고, 최대치까지는 모두 ${MAX_SKILL_XP}일이 걸립니다. 스킬은 ${skillCount}개라 골라서 배워야 합니다.`,
    },
    {
      question: `${name}의 스킬을 초기화할 수 있나요?`,
      answer: `네. 월드에 들어가기 전 캐릭터 선택 화면에서 스킬트리를 열고 "통찰력 초기화"를 누르면 됩니다. 플레이 중에 여는 스킬트리에는 이 버튼이 없습니다.`,
    },
  ];
  if (items.count > 0) {
    faq.push({
      question: `${name}의 스킬트리로 해금되는 아이템은 무엇인가요?`,
      answer: `${items.list}. 괄호 안은 필요한 스킬입니다.`,
    });
  }
  if (hasRivalAffinities(tree)) {
    faq.push({
      question: `${pp(name, "은", "는")} 달과 그림자 친화 스킬을 둘 다 배울 수 있나요?`,
      answer: `아니요. 그림자 친화 스킬은 고대의 연료직공을 쓰러뜨리고 달 진영 스킬을 배우지 않아야, 달 친화 스킬은 천상의 대변자를 쓰러뜨리고 그림자 진영 스킬을 배우지 않아야 열립니다.`,
    });
  }
  return { overview, pointsDescription, faq };
}

// ===========================
// QUEST SEO
// ===========================

export interface QuestSeoContent {
  overview: string;
  stepsSummary: string;
  tips: string;
  faq: { question: string; answer: string }[];
}

function countSubsteps(quest: Quest): number {
  let n = 0;
  for (const s of quest.steps) n += s.substeps?.length ?? 0;
  return n;
}

function topStepTitles(quest: Quest, lang: "en" | "ko", limit = 5): string[] {
  return quest.steps
    .slice(0, limit)
    .map((s) => (lang === "ko" ? s.titleKo : s.titleEn));
}

export function generateQuestSeoText(quest: Quest): QuestSeoContent {
  const totalSteps = quest.steps.length;
  const subCount = countSubsteps(quest);
  const goal = quest.goal;
  const topSteps = topStepTitles(quest, "en", 5);
  const remaining = totalSteps - topSteps.length;
  const stepsList = remaining > 0 ? `${topSteps.join(", ")}, and ${remaining} more` : topSteps.join(", ");

  let overview = `${quest.titleEn} is an in-game progression quest in Don't Starve Together. `;
  overview += `It consists of ${totalSteps} main step${totalSteps === 1 ? "" : "s"}`;
  if (subCount > 0) overview += ` with ${subCount} substeps`;
  overview += ". ";
  if (goal && goal < totalSteps) {
    overview += `You only need to complete ${goal} of the ${totalSteps} steps to reach the main reward. `;
  }
  overview += `This quest checklist on dstcraft.com tracks every required material, blueprint, and boss kill — sourced directly from the game's recipes.lua, prefabs, and the Challenge Board mod.`;

  let stepsSummary = `The ${quest.titleEn} progression includes: ${stepsList}. `;
  stepsSummary += `Each step lists exact in-game material counts, blueprints required, and any prerequisite bosses to defeat. `;
  stepsSummary += `Substeps for crafted materials link directly into the crafting recipe pages, and boss kill requirements link into the boss guide pages for drop tables and strategy.`;

  let tips = `Use the interactive checklist on dstcraft.com to track ${quest.titleEn} progress across sessions — checks are saved locally to your browser. `;
  tips += `Locked steps automatically open when prerequisites are completed, mirroring how the in-game flow gates progression. `;
  if (goal && goal < totalSteps) {
    tips += `Since only ${goal} of ${totalSteps} steps are required for the main reward, prioritize the easiest steps first if you're rushing.`;
  } else {
    tips += `All steps must be completed for full quest progression.`;
  }

  const faq: { question: string; answer: string }[] = [
    {
      question: `How many steps does ${quest.titleEn} have in DST?`,
      answer: `${quest.titleEn} has ${totalSteps} main step${totalSteps === 1 ? "" : "s"}${subCount > 0 ? ` and ${subCount} substeps` : ""}${goal && goal < totalSteps ? `, with only ${goal} required for the main reward` : ""}.`,
    },
    {
      question: `Where does the ${quest.titleEn} data come from?`,
      answer: `Step lists and material counts are sourced from the in-game recipes.lua, prefab files, and the Challenge Board mod (workshop 3565356900). Korean text follows the official DST Korean translation (workshop 2391246365).`,
    },
    {
      question: `Can I track ${quest.titleEn} progress on this site?`,
      answer: `Yes. Open the Quest tab on dstcraft.com — checkboxes for each step and substep are saved to your browser's local storage, so you can close the tab and resume later.`,
    },
  ];

  if (goal && goal < totalSteps) {
    faq.push({
      question: `Do I need to complete all ${totalSteps} ${quest.titleEn} steps?`,
      answer: `No. Only ${goal} of the ${totalSteps} steps are needed to reach the main reward. The remaining steps are optional but provide additional content.`,
    });
  }

  if (quest.id === "hermit") {
    faq.push(
      {
        question: "What can I trade with Pearl for Empty Bottles in DST?",
        answer: `Pearl's Bottle Exchange has ${HERMIT_TRADES.length} items: Shell Bell Bundle, Pinchin' Winch and Shell Turf blueprints at friendship Lv1, quill floats and the Tackle Box at Lv3, four lures at Lv6, more floats plus Fish Food at Lv8, the Spectackler Box at Lv9 and a Sentimental Adornment at Lv10. Each costs 1–8 Empty Bottles; the full price list is on this page.`,
      },
      {
        question: "How does Pearl's home decoration score work?",
        answer: `Everything on Pearl's island is scored every 10 seconds, from 0 to 100. Turf, flowers, bee boxes, light posts, chairs, tables, potted plants, trophy fish and Pearl's own facilities add points (each with a cap), while mob spawners, items left on the ground and blocked fishing spots subtract. At 90+ Pearl is happy. With friendship Lv10 the score unlocks the Light Post (10), Tea Shop (25), Hot Spring (60) and Large Drying Rack (90); the Tea Shop's ${HERMIT_TEAS.filter((t) => t.cost !== "fixed").length} teas get cheaper at 50 and 75.`,
      },
    );
  }

  return { overview, stepsSummary, tips, faq };
}

export function generateQuestSeoTextKo(quest: Quest): QuestSeoContent {
  const totalSteps = quest.steps.length;
  const subCount = countSubsteps(quest);
  const goal = quest.goal;
  const topSteps = topStepTitles(quest, "ko", 5);
  const remaining = totalSteps - topSteps.length;
  const stepsList = remaining > 0 ? `${topSteps.join(", ")} 외 ${remaining}개` : topSteps.join(", ");
  const nameKo = quest.titleKo;

  let overview = `${pp(nameKo, "은", "는")} Don't Starve Together의 인게임 진행 퀘스트입니다. `;
  overview += `총 ${totalSteps}개의 메인 단계`;
  if (subCount > 0) overview += `와 ${subCount}개의 하위 단계`;
  overview += `로 구성되어 있습니다. `;
  if (goal && goal < totalSteps) {
    overview += `메인 보상까지는 ${totalSteps}개 중 ${goal}개만 완료하면 됩니다. `;
  }
  overview += `dstcraft.com의 이 퀘스트 체크리스트는 게임 내 recipes.lua, prefabs, Challenge Board 모드를 출처로 모든 필요 자재·청사진·보스 처치를 정확한 수량과 함께 추적합니다.`;

  let stepsSummary = `${nameKo} 진행 단계는 다음과 같습니다: ${stepsList}. `;
  stepsSummary += `각 단계마다 게임 내 정확한 자재 수량, 필요 청사진, 선행 보스 처치 여부가 함께 표시됩니다. `;
  stepsSummary += `제작 가능 자재는 제작 레시피 페이지로, 보스 처치 요구는 보스 가이드 페이지로 바로 연결되어 드롭표·공략을 함께 확인할 수 있습니다.`;

  let tips = `dstcraft.com의 인터랙티브 체크리스트로 ${nameKo} 진행 상황을 추적하세요. 체크 상태는 브라우저에 저장되어 세션을 이어갈 수 있습니다. `;
  tips += `선행 단계가 잠긴 상태로 표시되어 인게임 진행 흐름과 동일한 게이팅을 따라갑니다. `;
  if (goal && goal < totalSteps) {
    tips += `메인 보상에 필요한 단계가 ${totalSteps}개 중 ${goal}개뿐이므로, 빠르게 클리어할 경우 가장 쉬운 단계부터 우선 처리하세요.`;
  } else {
    tips += `완전한 퀘스트 진행을 위해서는 모든 단계를 완료해야 합니다.`;
  }

  const faq: { question: string; answer: string }[] = [
    {
      question: `DST에서 ${pp(nameKo, "은", "는")} 몇 단계로 구성되어 있나요?`,
      answer: `${pp(nameKo, "은", "는")} 메인 ${totalSteps}단계${subCount > 0 ? `와 하위 ${subCount}단계` : ""}로 구성됩니다${goal && goal < totalSteps ? `. 단, 메인 보상에는 ${goal}단계만 필요합니다` : ""}.`,
    },
    {
      question: `${nameKo} 데이터의 출처는 어디인가요?`,
      answer: `단계 목록과 자재 수량은 인게임 recipes.lua, prefab 파일, Challenge Board 모드(workshop 3565356900)에서 가져왔습니다. 한국어 표기는 공식 DST 한글 모드(workshop 2391246365)를 따릅니다.`,
    },
    {
      question: `이 사이트에서 ${nameKo} 진행 상황을 추적할 수 있나요?`,
      answer: `네. dstcraft.com의 퀘스트 탭을 열면 각 단계·하위 단계의 체크박스가 브라우저 로컬에 저장되어 다음 방문 때도 그대로 이어집니다.`,
    },
  ];

  if (goal && goal < totalSteps) {
    faq.push({
      question: `${nameKo}의 ${totalSteps}단계를 모두 완료해야 하나요?`,
      answer: `아니요. 메인 보상에는 ${totalSteps}단계 중 ${goal}단계만 필요합니다. 나머지는 선택 사항이지만 추가 콘텐츠를 제공합니다.`,
    });
  }

  if (quest.id === "hermit") {
    faq.push(
      {
        question: "진주(게팍한 은둔자)와 빈 병으로 무엇을 교환할 수 있나요?",
        answer: `병 교환 품목은 ${HERMIT_TRADES.length}가지입니다. 친구 Lv1에 소리고둥 묶음·집게 도르래 청사진·조개 껍질 바닥 청사진, Lv3에 깃털 찌 4종과 낚시 도구함, Lv6에 루어 4종, Lv8에 찌 2종과 물고기 밥, Lv9에 멋에 찌든 도구함, Lv10에 감성적인 장식품이 열립니다. 가격은 빈 병 1~8개이고 전체 표는 이 페이지에 있습니다.`,
      },
      {
        question: "진주의 집 꾸미기 점수는 어떻게 계산되나요?",
        answer: `진주의 섬 안에 있는 것들을 10초마다 다시 세어 0~100점으로 매깁니다. 바닥·꽃·벌통·가로등·의자·탁자·화분·전시한 물고기·진주의 시설은 항목별 상한까지 점수를 더하고, 몬스터 둥지·바닥에 떨어진 아이템·막힌 낚시터는 점수를 깎습니다. 90점 이상이면 진주가 만족합니다. 친구 Lv10이면 점수에 따라 가로등(10)·찻집(25)·온천(60)·대형 건조대(90)가 열리고, 찻집의 차 ${HERMIT_TEAS.filter((t) => t.cost !== "fixed").length}종은 50점·75점에서 재료가 줄어듭니다.`,
      },
    );
  }

  return { overview, stepsSummary, tips, faq };
}
