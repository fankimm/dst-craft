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
}

export const HEAVY_LOOT_WEIGHT_PERCENT = 0.7;

export const oceanFish: Record<string, OceanFish> = {
  oceanfish_small_1_inv: { weight: [48.34, 60.3], heavyLootWeight: 56.72, school: [6, 10], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_small_2_inv: { weight: [37.54, 57.62], heavyLootWeight: 51.6, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_small_3_inv: { weight: [39.66, 63.58], heavyLootWeight: 56.41, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_small_4_inv: { weight: [39.7, 56.26], heavyLootWeight: 51.3, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_small_5_inv: { weight: [33.08, 47.74], heavyLootWeight: 43.35, school: [4, 6], cooked: "corn_cooked", perish: "corn_cooked", tags: { veggie: 1 } },
  oceanfish_small_6_inv: { weight: [28.87, 44.44], heavyLootWeight: 39.77, school: [4, 6], cooked: "plantmeat_cooked", perish: "spoiled_food", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_small_7_inv: { weight: [53.64, 63.36], heavyLootWeight: 60.45, school: [4, 6], cooked: "plantmeat_cooked", perish: "spoiled_food", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_small_8_inv: { weight: [41.14, 56.78], heavyLootWeight: 52.09, school: [4, 6], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_small_9_inv: { weight: [31.15, 49.2], heavyLootWeight: 43.79, school: [1, 3], cooked: "fishmeat_small_cooked", perish: "fishmeat_small", tags: { meat: 0.5, fish: 0.5 } },
  oceanfish_medium_1_inv: { weight: [154.32, 214.97], heavyLootWeight: 196.78, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 } },
  oceanfish_medium_2_inv: { weight: [172.41, 228.88], heavyLootWeight: 211.94, school: [2, 5], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 } },
  oceanfish_medium_3_inv: { weight: [246.77, 302.32], heavyLootWeight: 285.66, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 } },
  oceanfish_medium_4_inv: { weight: [193.27, 278.5], heavyLootWeight: 252.94, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 } },
  oceanfish_medium_5_inv: { weight: [161.48, 241.8], heavyLootWeight: 217.71, school: [4, 6], cooked: "corn_cooked", perish: "corn", tags: { veggie: 1 } },
  oceanfish_medium_8_inv: { weight: [190.9, 270.7], heavyLootWeight: 246.76, school: [4, 6], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1, frozen: 1 } },
  oceanfish_medium_9_inv: { weight: [210.5, 315.14], heavyLootWeight: 283.75, school: [2, 5], cooked: "fishmeat_cooked", perish: "fishmeat", tags: { meat: 1, fish: 1 } },
};
