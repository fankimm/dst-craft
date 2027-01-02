import type { ScrapbookStats } from "@/data/scrapbook-stats";

/**
 * 연료식 내구도: 쓸 수 있는 시간(초) 또는 횟수(`fueleduses`). 없으면 undefined.
 * 암흑의 책은 게임이 소모량을 음수(SpellCost)로 적어 둬서 절댓값으로 나눈다 — 그대로 쓰면 "-20회"가 된다 (#251)
 */
export function fuelAmount(s: ScrapbookStats): number | undefined {
  if (s.fueledmax == null || s.fueledrate == null) return undefined;
  return s.fueledmax / (Math.abs(s.fueledrate) || 1);
}
