/**
 * 떠돌이 상인(wanderingtrader) 거래 품목이 어느 재고 묶음에 속하는지 (#192).
 * 출처: 게임 `prefabs/wanderingtrader.lua`의 `WARES` 표와 `RerollWares`, `tuning.lua`의
 * `WANDERINGTRADER_SHOP_*` — 손으로 옮긴 값이다. `scripts/check-recipes.py`가 묶음을 게임과 대조한다.
 *
 * - always: 재고를 새로 들일 때마다 들어온다
 * - uncommon: 재입고 때 50% 확률로 이 묶음 중 하나 (RANDOM_UNCOMMON_ODDS 0.5)
 * - rare: 재입고 때 25% 확률로 이 묶음 중 하나 (RANDOM_RARE_ODDS 0.25)
 * - seasonal: 그 계절의 표에 있을 때만
 * - lunarhail: 달우박이 내리는 동안
 * 재입고 주기는 2일(SHOP_REFRESH_INTERVAL = total_day_time * 2).
 */
export type WanderingTraderBucket = "always" | "uncommon" | "rare" | "seasonal" | "lunarhail";

export const WANDERING_TRADER_RESTOCK_DAYS = 2;

export const wanderingTraderWares: Record<string, { bucket: WanderingTraderBucket; seasons?: ("autumn" | "winter" | "spring" | "summer")[] }> = {
  wanderingtradershop_flint: { bucket: "always" },
  wanderingtradershop_gears: { bucket: "uncommon" },
  wanderingtradershop_goldnugget: { bucket: "uncommon" },
  wanderingtradershop_pigskin: { bucket: "uncommon" },
  wanderingtradershop_livinglog: { bucket: "uncommon" },
  wanderingtradershop_tallbirdegg: { bucket: "uncommon" },
  wanderingtradershop_redgem: { bucket: "rare" },
  wanderingtradershop_bluegem: { bucket: "rare" },
  wanderingtradershop_mandrake: { bucket: "rare" },
  wanderingtradershop_cutgrass: { bucket: "seasonal", seasons: ["autumn", "winter", "spring", "summer"] },
  wanderingtradershop_twigs: { bucket: "seasonal", seasons: ["autumn", "winter", "spring", "summer"] },
  wanderingtradershop_cutreeds: { bucket: "seasonal", seasons: ["autumn", "spring"] },
  wanderingtradershop_moonglass: { bucket: "lunarhail" },
};

const SEASON_LABEL = {
  autumn: ["autumn", "가을"],
  winter: ["winter", "겨울"],
  spring: ["spring", "봄"],
  summer: ["summer", "여름"],
} as const;

/** 그 품목이 언제 재고에 들어오는지 한 문장. 표에 없는 id면 undefined */
export function wanderingTraderAvailability(id: string, lang: "en" | "ko"): string | undefined {
  const ware = wanderingTraderWares[id];
  if (!ware) return undefined;
  const ko = lang === "ko";
  switch (ware.bucket) {
    case "always":
      return ko ? "재고를 새로 들일 때마다 들어오는 기본 품목입니다." : "It is part of the stock every time the trader restocks.";
    case "uncommon":
      return ko
        ? "재입고 때 50% 확률로 톱니바퀴·금·돼지 가죽·생목·키다리새 알 중 하나가 들어옵니다."
        : "On each restock there is a 50% chance that one of Gears, Gold Nugget, Pig Skin, Living Log or Tallbird Egg is added.";
    case "rare":
      return ko
        ? "재입고 때 25% 확률로 붉은 보석·푸른 보석·맨드레이크 중 하나가 들어옵니다."
        : "On each restock there is a 25% chance that one of Red Gem, Blue Gem or Mandrake is added.";
    case "seasonal": {
      const seasons = ware.seasons ?? [];
      if (seasons.length === 4) {
        return ko ? "계절마다 들어오는 양이 다르고, 봄에 가장 많이 들어옵니다." : "The amount stocked depends on the season, with the most in spring.";
      }
      const names = seasons.map((s) => SEASON_LABEL[s][ko ? 1 : 0]);
      return ko ? `${names.join("·")}에만 들어옵니다.` : `It is only stocked in ${names.join(" and ")}.`;
    }
    case "lunarhail":
      return ko ? "달우박이 내리기 시작하면 재고에 추가됩니다." : "It is added to the stock when lunar hail starts.";
  }
}
