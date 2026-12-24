export type CraftingStation =
  | "none"
  | "science_1"
  | "science_2"
  | "magic_1"
  | "magic_2"
  | "ancient"
  | "celestial"
  | "think_tank"
  | "cartography"
  | "tackle_station"
  | "potter_wheel"
  | "bookstation"
  | "portableblender"
  | "lunar_forge"
  | "shadow_forge"
  | "carpentry_station"
  | "turfcraftingstation"
  | "wagpunk_workstation"
  | "vault_refiner"
  | "critter_lab"
  | "hallowed_nights"
  | "madscience_lab"
  | "wanderingtradershop"
  | "hermitcrabshop"
  | "carnival_host"
  | "carnival_prizebooth"
  | "rabbitking_passive"
  | "shellweaver"
  | "wintersfeastoven"
  | "winters_feast"
  | "yot_event"
  | "yot_shrine"
  | "perdshrine"
  | "wargshrine"
  | "pigshrine"
  | "yotc_carratshrine"
  | "yotb_beefaloshrine"
  | "yot_catcoonshrine"
  | "yotr_rabbitshrine"
  | "yotd_dragonshrine"
  | "yots_snakeshrine"
  | "yoth_knightshrine"
  | "character";

export type CategoryId =
  | "all"
  | "character"
  | "tools"
  | "light"
  | "prototypers"
  | "refined"
  | "weapons"
  | "armor"
  | "clothing"
  | "healing"
  | "magic"
  | "decorations"
  | "structures"
  | "storage"
  | "cooking"
  | "food_gardening"
  | "fishing"
  | "seafaring"
  | "beefalo"
  | "ancient"
  | "celestial"
  | "lunar_forge"
  | "shadow_forge"
  | "critter_lab"
  | "winter"
  | "summer"
  | "rain";

export interface CraftingItem {
  id: string;
  name: string;
  description: string;
  image: string;
  category: CategoryId[];
  station: CraftingStation;
  materials: { materialId: string; quantity: number }[];
  /** 재료 없이 터부터 놓고 나중에 채워 넣는 재료 (recipes.lua CONSTRUCTION_PLANS). materials 가 빈 것에만 적는다 */
  constructionMaterials?: { materialId: string; quantity: number }[];
  characterOnly?: string;
  healthCost?: number;
  /** Sanity spent per craft (CHARACTER_INGREDIENT.SANITY). */
  sanityCost?: number;
  nounlock?: boolean;
  blueprint?: boolean;
  builderSkill?: string;
  /** Number of items produced per craft (default 1). */
  numtogive?: number;
  sortOrder: number;
}

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  order: number;
}

export interface Material {
  id: string;
  name: string;
  image: string;
}

export interface Character {
  id: string;
  name: string;
  portrait: string;
  nameKo?: string;
  /** Epithet / subtitle shown on the in-game character select screen. */
  title?: string;
  titleKo?: string;
  motto?: string;
  mottoKo?: string;
  health: number;
  /** health가 체력이 아니라 나이(20세부터 버틸 수 있는 햇수)인 캐릭터 — 완다 */
  healthIsAge?: boolean;
  hunger: number;
  sanity: number;
  perks: string[];
  perksKo: string[];
  difficulty: "easy" | "normal" | "hard";
}
