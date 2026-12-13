// 자동 생성 — scripts/extract-ocean-fish.py. 수동 편집 금지 (#212)
// 출처: prefabs/oceanfishdef.lua FISH_DEFS (해맞이 이벤트 전용 잉어 2종 제외)

export interface OceanFish {
  /** 잡혔을 때 무게의 범위 [최소, 최대] — 그 사이에서 고르게 정해진다 */
  weight: [number, number];
  /** 이 무게 이상이면 묵직한 전리품(creature-loot 의 heavyfish 줄)이 나온다. 전리품이 무게와 무관한 물고기에도 값은 있다 */
  heavyLootWeight: number;
  /** 한 떼의 마릿수 [최소, 최대] */
  school: [number, number];
  /** 구웠을 때 나오는 아이템 */
  cooked: string;
  /** 소지품에서 상했을 때 바뀌는 아이템 */
  perish: string;
  /** 요리솥 재료 값 */
  tags: Record<string, number>;
  /** 떼로 나타나는 계절 (#216). 비어 있으면 떼로 나오지 않는다 — `from` 을 볼 것 */
  seasons: FishSeason[];
  /** 떼 대신 이 물고기를 내보내는 생물 */
  from?: string;
  /** 루어 종류별 관심 배수 — `lurePreferences` 의 키 */
  lures: keyof typeof lurePreferences;
}

export type FishSeason = "autumn" | "winter" | "spring" | "summer";

/** 루어 종류 → 그 종류의 아이템. hook 은 루어를 달지 않은 낚싯바늘 */
export const lureItems = {
  hook: [],
  spoon: ["oceanfishinglure_spoon_red", "oceanfishinglure_spoon_green", "oceanfishinglure_spoon_blue", "trinket_17"],
  spinnerbait: ["oceanfishinglure_spinner_red", "oceanfishinglure_spinner_green", "oceanfishinglure_spinner_blue"],
  special: ["oceanfishinglure_hermit_rain", "oceanfishinglure_hermit_snow", "oceanfishinglure_hermit_drowsy", "oceanfishinglure_hermit_heavy"],
  seed: ["seeds"],
  berry: ["berries", "berries_juicy", "fig"],
  rot: ["spoiled_food"],
} satisfies Record<string, string[]>;

export type LureStyle = keyof typeof lureItems;

/** 루어 아이템 이름 [영문, 한글] — ko.po STRINGS.NAMES */
export const lureNames: Record<string, [string, string]> = {
  berries: ["Berries", "베리"],
  berries_juicy: ["Juicy Berries", "즙 많은 베리"],
  fig: ["Fig", "무화과"],
  oceanfishinglure_hermit_drowsy: ["Stupefying Lure", "바보의 루어"],
  oceanfishinglure_hermit_heavy: ["Heavy Weighted Lure", "묵직한 루어"],
  oceanfishinglure_hermit_rain: ["Rainy Day Lure", "우천의 루어"],
  oceanfishinglure_hermit_snow: ["Snow Day Lure", "강설의 루어"],
  oceanfishinglure_spinner_blue: ["Nightflyer Spinnerbait", "밤바다 스피너베이트"],
  oceanfishinglure_spinner_green: ["Dusky Spinnerbait", "어스름한 스피너베이트"],
  oceanfishinglure_spinner_red: ["Sunrise Spinnerbait", "아침햇살 스피너베이트"],
  oceanfishinglure_spoon_blue: ["Nightflyer Spoon", "밤바다 스푼 루어"],
  oceanfishinglure_spoon_green: ["Dusky Spoon", "어스름한 스푼 루어"],
  oceanfishinglure_spoon_red: ["Sunrise Spoon", "아침햇살 스푼 루어"],
  seeds: ["Seeds", "씨앗"],
  spoiled_food: ["Rot", "부패물"],
  trinket_17: ["Bent Spork", "구부러진 포크숟가락"],
};

/** 루어가 물고기를 끄는 힘에 곱하는 종류별 배수. 0 이면 관심을 보이지 않는다 */
export const lurePreferences = {
  BERRY: { hook: 0.25, spoon: 0.5, spinnerbait: 0, special: 1, seed: 0.5, berry: 2, rot: 0.5 },
  MEAT: { hook: 0.25, spoon: 1, spinnerbait: 1, special: 1, seed: 0, berry: 0, rot: 0.5 },
  OMNI: { hook: 0.25, spoon: 1, spinnerbait: 1, special: 1, seed: 0.25, berry: 1, rot: 0.5 },
  SMALL_MEAT: { hook: 0.25, spoon: 1, spinnerbait: 0, special: 1, seed: 0, berry: 0, rot: 1 },
  SMALL_OMNI: { hook: 0.25, spoon: 1, spinnerbait: 0, special: 1, seed: 1, berry: 1, rot: 1 },
  SMALL_VEGGIE: { hook: 0.25, spoon: 0, spinnerbait: 0, special: 1, seed: 1.5, berry: 1.5, rot: 1 },
  VEGGIE: { hook: 0.25, spoon: 0.5, spinnerbait: 0, special: 1, seed: 1.5, berry: 1.5, rot: 0.5 },
} satisfies Record<string, Record<LureStyle, number>>;

export const HEAVY_LOOT_WEIGHT_PERCENT = 0.7;

export const oceanFish: Record<string, OceanFish> = {
  oceanfish_small_1_inv: { weight: [48.34, 60.3], heavyLootWeight: 56.72, school: [6, 10], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "SMALL_OMNI" },
  oceanfish_small_2_inv: { weight: [37.54, 57.62], heavyLootWeight: 51.6, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "SMALL_OMNI" },
  oceanfish_small_3_inv: { weight: [39.66, 63.58], heavyLootWeight: 56.41, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "SMALL_MEAT" },
  oceanfish_small_4_inv: { weight: [39.7, 56.26], heavyLootWeight: 51.3, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "SMALL_OMNI" },
  oceanfish_small_5_inv: { weight: [33.08, 47.74], heavyLootWeight: 43.35, school: [4, 6], cooked: "corn_cooked", perish: "corn_cooked", tags: { veggie: 1 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "SMALL_VEGGIE" },
  oceanfish_small_6_inv: { weight: [28.87, 44.44], heavyLootWeight: 39.77, school: [4, 6], cooked: "plantmeat_cooked", perish: "spoiled_food", tags: { meat: 0.5, fish: 0.5 }, seasons: ["autumn"], lures: "SMALL_VEGGIE" },
  oceanfish_small_7_inv: { weight: [53.64, 63.36], heavyLootWeight: 60.45, school: [4, 6], cooked: "plantmeat_cooked", perish: "spoiled_food", tags: { meat: 0.5, fish: 0.5 }, seasons: ["spring"], lures: "SMALL_VEGGIE" },
  oceanfish_small_8_inv: { weight: [41.14, 56.78], heavyLootWeight: 52.09, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 }, seasons: ["summer"], lures: "SMALL_MEAT" },
  oceanfish_small_9_inv: { weight: [31.15, 49.2], heavyLootWeight: 43.79, school: [1, 3], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 }, seasons: [], from: "waterplant", lures: "SMALL_VEGGIE" },
  oceanfish_medium_1_inv: { weight: [154.32, 214.97], heavyLootWeight: 196.78, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "OMNI" },
  oceanfish_medium_2_inv: { weight: [172.41, 228.88], heavyLootWeight: 211.94, school: [2, 5], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "MEAT" },
  oceanfish_medium_3_inv: { weight: [246.77, 302.32], heavyLootWeight: 285.66, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "MEAT" },
  oceanfish_medium_4_inv: { weight: [193.27, 278.5], heavyLootWeight: 252.94, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "OMNI" },
  oceanfish_medium_5_inv: { weight: [161.48, 241.8], heavyLootWeight: 217.71, school: [4, 6], cooked: "corn_cooked", perish: "corn", tags: { veggie: 1 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "VEGGIE" },
  oceanfish_medium_8_inv: { weight: [190.9, 270.7], heavyLootWeight: 246.76, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1, frozen: 1 }, seasons: ["winter"], lures: "OMNI" },
  oceanfish_medium_9_inv: { weight: [210.5, 315.14], heavyLootWeight: 283.75, school: [2, 5], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 }, seasons: ["autumn", "winter", "spring", "summer"], lures: "BERRY" },
};
