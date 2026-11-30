import type { CraftingStation } from "@/lib/types";
import { wanderingTraderAvailability } from "@/data/wandering-trader";
import { hermitTradeAvailability } from "@/data/hermit-trades";

/**
 * "제작대" 칸에 실려 있지만 실제로는 NPC와의 거래인 것들 (#192 떠돌이 상인, #193 게팍한 은둔자).
 * 아이템 페이지(`ItemPageContent`)가 이 표로 제목·구조화 데이터·메타 설명을 "거래" 기준으로 쓴다.
 * 본문·FAQ 문장은 `seo-text.ts`. 새 거래 NPC를 더할 땐 여기와 seo-text 두 곳.
 */
export interface TradeStation {
  /** 거래 상대 이름 — STRINGS.NAMES / ko.po */
  name: { en: string; ko: string };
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
};

export function tradeStationOf(station: string): TradeStation | undefined {
  return TRADE_STATIONS[station as CraftingStation];
}
