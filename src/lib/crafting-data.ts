import type { CategoryId, CraftingStation, CraftingItem, Material, Category, Character } from "@/lib/types";
import { categories } from "@/data/categories";
import { characters } from "@/data/characters";
import { materials } from "@/data/materials";
import { allItems } from "@/data/items";
import { allLocales } from "@/data/locales";
import { stationNames } from "@/data/station-names";
import { stationName, supportedLocales, itemName, materialName, categoryName, characterName } from "@/lib/i18n";

export function getItemsByCategory(categoryId: CategoryId): CraftingItem[] {
  if (categoryId === "all") {
    return [...allItems].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return allItems
    .filter((item) => item.category.includes(categoryId))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getItemById(id: string): CraftingItem | undefined {
  return allItems.find((item) => item.id === id);
}

export function getMaterialById(id: string): Material | undefined {
  return materials.find((material) => material.id === id);
}

export function getCategoryById(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}

// Station image paths (shared between ItemDetail and search suggestions)
export const stationImages: Record<CraftingStation, string | null> = {
  none: null,
  science_1: "game-items/Science_Machine.png",
  science_2: "game-items/Alchemy_Engine.png",
  magic_1: "game-items/Prestihatitator.png",
  magic_2: "game-items/Shadow_Manipulator.png",
  ancient: "category-icons/ancient.webp",
  celestial: "category-icons/celestial.webp",
  think_tank: "game-items/Think_Tank.png",
  cartography: "game-items/Cartography_Desk.png",
  tackle_station: "game-items/Tackle_Receptacle.png",
  potter_wheel: "game-items/Potter's_Wheel.png",
  bookstation: "game-items/Bookcase.png",
  portableblender: "game-items/Portable_Grinding_Mill.png",
  lunar_forge: "category-icons/lunar_forge.webp",
  shadow_forge: "category-icons/shadow_forge.webp",
  carpentry_station: "game-items/carpentry_station.png",
  turfcraftingstation: "game-items/turfcraftingstation.png",
  wagpunk_workstation: null,
  vault_refiner: "game-items/Sanctum_Smithy.png",
  critter_lab: "category-icons/critter_lab.webp",
  hallowed_nights: "game-items/pumpkin_lantern.png",
  madscience_lab: "game-items/madscience_lab.png",
  wanderingtradershop: null,
  hermitcrabshop: "game-items/hermitcrab_npc.png",
  carnival_host: null,
  carnival_prizebooth: "game-items/carnival_prizebooth_kit.png",
  rabbitking_passive: null,
  shellweaver: "game-items/shellweaver.png",
  wintersfeastoven: "game-items/wintersfeastoven.png",
  winters_feast: "game-items/winter_treestand.png",
  yot_event: "game-items/redlantern.png",
  yot_shrine: "game-items/redlantern.png",
  perdshrine: "game-items/perdshrine.png",
  wargshrine: "game-items/wargshrine.png",
  pigshrine: "game-items/pigshrine.png",
  yotc_carratshrine: "game-items/yotc_carratshrine.png",
  yotb_beefaloshrine: "game-items/yotb_beefaloshrine.png",
  yot_catcoonshrine: "game-items/yot_catcoonshrine.png",
  yotr_rabbitshrine: "game-items/yotr_rabbitshrine.png",
  yotd_dragonshrine: "game-items/yotd_dragonshrine.png",
  yots_snakeshrine: "game-items/yots_snakeshrine.png",
  yoth_knightshrine: "game-items/yoth_knightshrine.png",
  character: null,
};

// Build material name lookup for search (lazy-initialized, all locales)
let _materialNameMap: Map<string, string[]> | null = null;
function getMaterialNameMap(): Map<string, string[]> {
  if (_materialNameMap) return _materialNameMap;
  _materialNameMap = new Map();
  for (const mat of materials) {
    const nameSet = new Set<string>();
    nameSet.add(mat.name.toLowerCase());
    for (const localeData of Object.values(allLocales)) {
      const n = localeData.materials[mat.id]?.name;
      if (n) nameSet.add(n.toLowerCase());
    }
    _materialNameMap.set(mat.id, [...nameSet]);
  }
  return _materialNameMap;
}

// Build station name lookup for search (lazy-initialized, all locales)
let _stationNameMap: Map<CraftingStation, string[]> | null = null;
function getStationNameMap(): Map<CraftingStation, string[]> {
  if (_stationNameMap) return _stationNameMap;
  _stationNameMap = new Map();
  const stationIds = [...new Set(allItems.map((i) => i.station))].filter(
    (s) => s !== "none" && s !== "character"
  ) as CraftingStation[];
  for (const id of stationIds) {
    const nameSet = new Set<string>();
    for (const locale of supportedLocales) {
      nameSet.add(stationName(id, locale).toLowerCase());
    }
    // 제작 메뉴의 분류 이름("향신료"·"목공" 등)으로도 찾을 수 있게 한다
    const menu = stationNames[id]?.menu;
    if (menu) {
      nameSet.add(menu.en.toLowerCase());
      nameSet.add(menu.ko);
    }
    _stationNameMap.set(id, [...nameSet]);
  }
  return _stationNameMap;
}

function itemNameMatches(item: CraftingItem, lowerQuery: string): boolean {
  if (item.name.toLowerCase().includes(lowerQuery)) return true;
  for (const localeData of Object.values(allLocales)) {
    if (localeData.items[item.id]?.name?.toLowerCase().includes(lowerQuery)) return true;
  }
  return false;
}

// 정식 이름에 없는 통칭 검색 별칭. Sanctum(성소) 콘텐츠는 코드명이 vault_*라
// "성소"/"sanctum"(게임 한글/영문명)과 "볼트"/"vault"(코드 통칭) 모두로 찾게 한다.
const SANCTUM_ALIASES = ["성소", "sanctum", "vault", "볼트"];
// 어망(fishingnet)은 Return of Them 베타에 있다가 삭제된 아이템이라(recipes.lua에서 주석 처리,
// 콘솔 소환만 가능) 제작탭에 없다. 재료가 같은(실크 6) 바다 어망 키트를 찾는 유입을 흡수한다.
// "어망"/"바다 어망"은 로케일명 "바다 어망 키트"에 이미 부분매칭되므로 별칭에 넣지 않는다.
const NET_ALIASES = ["그물", "fishing net", "fishingnet"];
const SEARCH_ALIASES: Record<string, string[]> = {
  vault_orb_refined: SANCTUM_ALIASES,
  vault_pillar_guard_constr_plans: SANCTUM_ALIASES,
  chesspiece_vault_pillar_guard_builder: SANCTUM_ALIASES,
  ocean_trawler_kit: NET_ALIASES,
};

function itemMatchesQuery(item: CraftingItem, lowerQuery: string, matNameMap: Map<string, string[]>): boolean {
  // Check item id (코드로 검색 — 개발/디버그 편의)
  if (item.id.toLowerCase().includes(lowerQuery)) return true;
  // Check search aliases (정식명에 없는 통칭)
  if ((SEARCH_ALIASES[item.id] ?? []).some((a) => a.includes(lowerQuery))) return true;
  // Check item name (English + all locales)
  if (itemNameMatches(item, lowerQuery)) return true;
  // Check description (English only — locale descriptions are for display, not search)
  if (item.description.toLowerCase().includes(lowerQuery)) return true;
  // Check station name (all locales already in the map)
  const stationNames = getStationNameMap().get(item.station);
  if (stationNames?.some((n) => n.includes(lowerQuery))) return true;
  // Check character name (English + all locales)
  if (item.characterOnly) {
    const char = characters.find(c => c.id === item.characterOnly);
    if (char) {
      if (char.name.toLowerCase().includes(lowerQuery)) return true;
      for (const localeData of Object.values(allLocales)) {
        if (localeData.characters[char.id]?.name?.toLowerCase().includes(lowerQuery)) return true;
      }
    }
  }
  // Check category name (English + all locales)
  for (const catId of item.category) {
    const cat = categories.find(c => c.id === catId);
    if (cat) {
      if (cat.name.toLowerCase().includes(lowerQuery)) return true;
      for (const localeData of Object.values(allLocales)) {
        if (localeData.categories[catId]?.name?.toLowerCase().includes(lowerQuery)) return true;
      }
    }
  }
  // Check materials (all locales already in the map)
  for (const m of item.materials) {
    for (const name of (matNameMap.get(m.materialId) || [])) {
      if (name.includes(lowerQuery)) return true;
    }
  }
  return false;
}

export function searchItems(query: string): CraftingItem[] {
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) return [];
  const matNameMap = getMaterialNameMap();
  return allItems.filter(item => itemMatchesQuery(item, lowerQuery, matNameMap));
}

/**
 * Match an item against a single typed search tag.
 * When type is specific (material, item, character, category, station),
 * only the corresponding field is checked with exact-name matching.
 * When type is "text", all fields are searched with substring matching.
 */
function itemMatchesTypedTag(
  item: CraftingItem,
  tag: SearchTag,
  matNameMap: Map<string, string[]>,
): boolean {
  const q = tag.text.toLowerCase().trim();
  if (!q) return false;

  switch (tag.type) {
    case "material":
      // Exact match on any locale name of each material used by this item
      for (const m of item.materials) {
        for (const name of matNameMap.get(m.materialId) || []) {
          if (name === q) return true;
        }
      }
      return false;

    case "item":
      // Exact match on any locale name of this item
      if (item.name.toLowerCase() === q) return true;
      for (const localeData of Object.values(allLocales)) {
        if (localeData.items[item.id]?.name?.toLowerCase() === q) return true;
      }
      return false;

    case "character":
      if (!item.characterOnly) return false;
      {
        const char = characters.find((c) => c.id === item.characterOnly);
        if (!char) return false;
        if (char.name.toLowerCase() === q) return true;
        for (const localeData of Object.values(allLocales)) {
          if (localeData.characters[char.id]?.name?.toLowerCase() === q) return true;
        }
      }
      return false;

    case "category":
      for (const catId of item.category) {
        const cat = categories.find((c) => c.id === catId);
        if (cat) {
          if (cat.name.toLowerCase() === q) return true;
          for (const localeData of Object.values(allLocales)) {
            if (localeData.categories[catId]?.name?.toLowerCase() === q) return true;
          }
        }
      }
      return false;

    case "station": {
      const stNames = getStationNameMap().get(item.station);
      return stNames?.some((n) => n === q) ?? false;
    }

    case "text":
    default:
      // Substring search across all fields (original behavior)
      return itemMatchesQuery(item, q, matNameMap);
  }
}

export function searchItemsByTags(tags: SearchTag[]): CraftingItem[] {
  if (tags.length === 0) return [];
  const validTags = tags.filter((t) => t.text.trim());
  if (validTags.length === 0) return [];
  const matNameMap = getMaterialNameMap();
  const matched = allItems.filter((item) =>
    validTags.every((tag) => itemMatchesTypedTag(item, tag, matNameMap)),
  );
  // Sort: items whose name matches come first
  matched.sort((a, b) => {
    const aName = validTags.some((tag) => itemNameMatches(a, tag.text.toLowerCase().trim())) ? 0 : 1;
    const bName = validTags.some((tag) => itemNameMatches(b, tag.text.toLowerCase().trim())) ? 0 : 1;
    return aName - bName;
  });
  return matched;
}

export function getCharacterItems(characterId: string): CraftingItem[] {
  return allItems
    .filter((item) => item.characterOnly === characterId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Find a craftable item whose id matches the given material id */
export function getItemByMaterialId(materialId: string): CraftingItem | undefined {
  return allItems.find((item) => item.id === materialId);
}

export function getCharacterById(characterId: string): Character | undefined {
  return characters.find((c) => c.id === characterId);
}

// --- Tag classification ---
export type TagType = "character" | "category" | "station" | "material" | "item" | "text";
export interface SearchTag {
  text: string;
  type: TagType;
  portrait?: string; // character portrait id
  /** Image path relative to /images/ */
  image?: string;
}

export function classifyTag(text: string): SearchTag {
  const lower = text.toLowerCase().trim();

  // Check characters (English + all locales) — partial match
  for (const char of characters) {
    if (char.name.toLowerCase().includes(lower)) {
      return { text, type: "character", portrait: char.portrait, image: `category-icons/characters/${char.portrait}.webp` };
    }
    for (const localeData of Object.values(allLocales)) {
      if (localeData.characters[char.id]?.name?.toLowerCase().includes(lower)) {
        return { text, type: "character", portrait: char.portrait, image: `category-icons/characters/${char.portrait}.webp` };
      }
    }
  }

  // Check categories (English + all locales) — partial match
  for (const cat of categories) {
    if (cat.name.toLowerCase().includes(lower)) {
      return { text, type: "category", image: `category-icons/${cat.id}.webp` };
    }
    for (const localeData of Object.values(allLocales)) {
      if (localeData.categories[cat.id]?.name?.toLowerCase().includes(lower)) {
        return { text, type: "category", image: `category-icons/${cat.id}.webp` };
      }
    }
  }

  // Check stations (all locales already in the map) — partial match
  for (const [stationId, names] of getStationNameMap()) {
    if (names.some((n) => n.includes(lower))) {
      return { text, type: "station", image: stationImages[stationId] ?? undefined };
    }
  }

  // Check materials (all locales already in the map) — partial match
  const matNameMap = getMaterialNameMap();
  for (const mat of materials) {
    const names = matNameMap.get(mat.id) || [];
    if (names.some((n) => n.includes(lower))) {
      return { text, type: "material", image: `game-items/${mat.image}` };
    }
  }

  return { text, type: "text" };
}

// --- Autocomplete suggestions ---
export interface Suggestion {
  text: string;
  type: TagType;
  portrait?: string;
  /** Image path relative to /images/ */
  image?: string;
  /** Craftable id — set on "item" suggestions so the UI can open that item's detail directly */
  itemId?: string;
}

function itemSuggestion(item: CraftingItem, locale: string): Suggestion {
  return { text: itemName(item, locale), type: "item", image: `game-items/${item.image}`, itemId: item.id };
}

const MAX_SUGGESTIONS = Infinity;

export function getSuggestions(query: string, locale: string = "ko"): Suggestion[] {
  const lower = query.toLowerCase().trim();
  if (!lower) return [];

  const limit = MAX_SUGGESTIONS;

  const results: Suggestion[] = [];

  // Characters
  for (const char of characters) {
    let matched = char.name.toLowerCase().includes(lower);
    if (!matched) {
      for (const localeData of Object.values(allLocales)) {
        if (localeData.characters[char.id]?.name?.toLowerCase().includes(lower)) {
          matched = true;
          break;
        }
      }
    }
    if (matched) {
      results.push({
        text: characterName(char, locale),
        type: "character",
        portrait: char.portrait,
        image: `category-icons/characters/${char.portrait}.webp`,
      });
    }
    if (results.length >= limit) return results;
  }

  // Categories
  for (const cat of categories) {
    let matched = cat.name.toLowerCase().includes(lower);
    if (!matched) {
      for (const localeData of Object.values(allLocales)) {
        if (localeData.categories[cat.id]?.name?.toLowerCase().includes(lower)) {
          matched = true;
          break;
        }
      }
    }
    if (matched) {
      results.push({
        text: categoryName(cat, locale),
        type: "category",
        image: `category-icons/${cat.id}.webp`,
      });
    }
    if (results.length >= limit) return results;
  }

  // Materials (before items — small focused set, high relevance)
  const matNameMap = getMaterialNameMap();
  // Craftables already emitted beside their material row, so the items loop
  // below doesn't list them a second time.
  const emittedItemIds = new Set<string>();
  for (const mat of materials) {
    const mNames = matNameMap.get(mat.id) || [];
    if (mNames.some((n) => n.includes(lower))) {
      // A material that is also a craftable (boards, rope, spear, ...) gets two
      // rows: the item row first (opens its detail), then the material row
      // (filters recipes that consume it). Users searching such an item expected
      // its description, not its uses (feedback 1788851925065-6uqdmo, #102).
      const craftable = getItemById(mat.id);
      if (craftable) {
        emittedItemIds.add(craftable.id);
        results.push(itemSuggestion(craftable, locale));
      }
      results.push({
        text: materialName(mat, locale),
        type: "material",
        image: `game-items/${mat.image}`,
      });
    }
    if (results.length >= limit) return results;
  }

  // Items
  for (const item of allItems) {
    let matched = item.name.toLowerCase().includes(lower);
    if (!matched) {
      for (const localeData of Object.values(allLocales)) {
        if (localeData.items[item.id]?.name?.toLowerCase().includes(lower)) {
          matched = true;
          break;
        }
      }
    }
    // Skip craftables already emitted beside their material row, and keep one
    // row per display name among items (same-name variants collapse).
    if (
      matched &&
      !emittedItemIds.has(item.id) &&
      !results.some((r) => r.type === "item" && r.text === itemName(item, locale))
    ) {
      results.push(itemSuggestion(item, locale));
    }
    if (results.length >= limit) return results;
  }

  // Stations
  for (const [stationId, stNames] of getStationNameMap()) {
    if (stNames.some((n) => n.includes(lower))) {
      const label = stationName(stationId, locale);
      if (!results.some((r) => r.text === label)) {
        results.push({
          text: label,
          type: "station",
          image: stationImages[stationId] ?? undefined,
        });
      }
    }
    if (results.length >= limit) return results;
  }

  return results;
}
