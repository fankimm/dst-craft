import type { CraftingStation } from "@/lib/types";
import { wanderingTraderAvailability } from "@/data/wandering-trader";
import { hermitTradeAvailability } from "@/data/hermit-trades";

/**
 * "제작대" 칸에 실려 있지만 실제로는 NPC와의 거래인 것들 (#192 떠돌이 상인, #193 게팍한 은둔자).
 * 아이템 페이지(`ItemPageContent`)가 이 표로 제목·구조화 데이터·메타 설명을 "거래" 기준으로 쓴다.
 * 본문·FAQ 문장은 `seo-text.ts`(떠돌이 상인만 따로, 나머지는 이 표를 쓰는 공용 틀). 까악제·토끼왕은 #222.
 */
export interface TradeStation {
  /** 거래 상대 이름 — STRINGS.NAMES / ko.po */
  name: { en: string; ko: string };
  /** "from ___" / "___ 얻는 법" — 관사·조사가 붙은 이름 */
  from: { en: string; ko: string };
  /** "by trading ___" / "___ 거래해" */
  trading: { en: string; ko: string };
  /** "<상대>에게 <아이템> ___" (ko 제목·메타 설명) */
  getVerbKo: string;
  /** HowTo 두 번째 단계 */
  step: { en: string; ko: string };
  /** 메타 설명의 마지막 문장 */
  descTail: { en: string; ko: string };
  /** 그 품목이 언제 거래 가능한지 한 문장 */
  availability: (id: string, lang: "en" | "ko") => string | undefined;
}

const TRADE_STATIONS: Partial<Record<CraftingStation, TradeStation>> = {
  wanderingtradershop: {
    name: { en: "Wandering Trader", ko: "떠돌이 상인" },
    from: { en: "the Wandering Trader", ko: "떠돌이 상인에게" },
    trading: { en: "with the Wandering Trader", ko: "떠돌이 상인과" },
    getVerbKo: "사는 법",
    step: {
      en: "Trade with the Wandering Trader while he has it in stock.",
      ko: "재고가 있을 때 떠돌이 상인과 거래합니다.",
    },
    descTail: {
      en: "See when it is in stock and what it is used for.",
      ko: "재고가 들어오는 조건과 쓰임새를 확인하세요.",
    },
    availability: wanderingTraderAvailability,
  },
  hermitcrabshop: {
    name: { en: "Crabby Hermit", ko: "게팍한 은둔자" },
    from: { en: "the Crabby Hermit", ko: "게팍한 은둔자에게" },
    trading: { en: "with the Crabby Hermit", ko: "게팍한 은둔자와" },
    getVerbKo: "얻는 법",
    step: {
      en: "Trade with the Crabby Hermit once the item is unlocked in her shop.",
      ko: "거래 목록에 열린 뒤 게팍한 은둔자와 거래합니다.",
    },
    descTail: {
      en: "See the friendship level that unlocks it and what it is used for.",
      ko: "거래가 열리는 조건과 쓰임새를 확인하세요.",
    },
    availability: hermitTradeAvailability,
  },
  // prefabs/carnival_host.lua — 처음엔 까악제 묘목만 팔고(HOSTSHOP_WANDER), 묘목을 거래했거나 까악제 나무가 세워지면 나머지가 열린다
  carnival_host: {
    name: { en: "Corvus Goodfeather", ko: "코버스 차칸기털" },
    from: { en: "Corvus Goodfeather", ko: "코버스 차칸기털에게" },
    trading: { en: "with Corvus Goodfeather", ko: "코버스 차칸기털과" },
    getVerbKo: "얻는 법",
    step: {
      en: "Trade with Corvus Goodfeather during the Midsummer Cawnival event.",
      ko: "한여름 까악제 이벤트 기간에 코버스 차칸기털과 거래합니다.",
    },
    descTail: {
      en: "Only available during the Midsummer Cawnival event.",
      ko: "한여름 까악제 이벤트 기간에만 거래할 수 있습니다.",
    },
    availability: (id, lang) =>
      id === "carnival_plaza_kit"
        ? lang === "ko"
          ? "코버스 차칸기털은 한여름 까악제 이벤트 기간에만 찾아옵니다."
          : "Corvus Goodfeather only visits during the Midsummer Cawnival event."
        : lang === "ko"
          ? "코버스 차칸기털은 한여름 까악제 이벤트 기간에만 찾아오고, 먼저 까악제 묘목을 거래해야 이 품목이 열립니다."
          : "Corvus Goodfeather only visits during the Midsummer Cawnival event, and this item unlocks after you trade for the Cawnival Sapling.",
  },
  carnival_prizebooth: {
    name: { en: "Prize Booth", ko: "경품 교환소" },
    from: { en: "the Prize Booth", ko: "경품 교환소를 통해" },
    trading: { en: "at the Prize Booth", ko: "경품 교환소를 통해" },
    getVerbKo: "얻는 법",
    step: {
      en: "Trade at the Prize Booth.",
      ko: "경품 교환소에서 거래합니다.",
    },
    descTail: {
      en: "The Prize Booth comes from the Midsummer Cawnival event.",
      ko: "경품 교환소는 한여름 까악제 이벤트에서 얻습니다.",
    },
    availability: (_id, lang) =>
      lang === "ko"
        ? "경품 교환소는 한여름 까악제 이벤트 기간에 코버스 차칸기털과 거래해 세웁니다."
        : "The Prize Booth is obtained from Corvus Goodfeather during the Midsummer Cawnival event.",
  },
  // prefabs/rabbithole.lua OnItemAccepted → components/rabbitkingmanager.lua (tuning RABBITKING_CARROTS_NEEDED 12 + random(4))
  rabbitking_passive: {
    name: { en: "Benevolent Rabbit King", ko: "자애로운 토끼왕" },
    from: { en: "the Benevolent Rabbit King", ko: "자애로운 토끼왕에게" },
    trading: { en: "with the Benevolent Rabbit King", ko: "자애로운 토끼왕과" },
    getVerbKo: "얻는 법",
    step: {
      en: "Trade with the Benevolent Rabbit King.",
      ko: "자애로운 토끼왕과 거래합니다.",
    },
    descTail: {
      en: "See how to summon him and what it is used for.",
      ko: "토끼왕을 부르는 방법과 쓰임새를 확인하세요.",
    },
    availability: (_id, lang) =>
      lang === "ko"
        ? "토끼굴에 당근을 13~16개 먹이면 토끼왕이 찾아옵니다. 고기를 지니고 있으면 거래하지 않고 공격해 옵니다."
        : "He appears after Rabbit Holes are fed 13–16 Carrots. If you are carrying meat he turns hostile instead of trading.",
  },
};

export function tradeStationOf(station: string): TradeStation | undefined {
  return TRADE_STATIONS[station as CraftingStation];
}
