/**
 * 새 소식 점(#249)을 언제 보여 줄지의 규칙. 브라우저 API를 안 건드리는 순수 함수 —
 * 테스트는 `scripts/news.test.mjs`.
 *
 * "새 소식"은 기능이 추가된 버전(x.Y.0의 Y가 오른 것)이다. 버그픽스(patch)에는 점을 띄우지
 * 않는다. 버전 번호에서 바로 나오므로 릴리즈 때 따로 맞출 값이 없다.
 */

export interface NewsSeen {
  /** 설정 탭을 마지막으로 열었을 때의 소식 번호 */
  tab: string;
  /** 릴리즈 노트를 마지막으로 열었을 때의 소식 번호 */
  page: string;
}

/** "0.70.3" → "0.70" */
export const newsOf = (version: string) => version.split(".").slice(0, 2).join(".");

/** 저장된 문자열 → 본 기록. 없거나 깨졌으면 처음 온 사람으로 보고 지금 소식을 본 것으로 친다. */
export function parseNewsSeen(raw: string | null, current: string): NewsSeen {
  try {
    const o = JSON.parse(raw ?? "null") as Partial<NewsSeen> | null;
    if (o && typeof o.tab === "string" && typeof o.page === "string") return { tab: o.tab, page: o.page };
  } catch { /* 아래로 */ }
  return { tab: current, page: current };
}

/** 릴리즈 노트를 열었으면 설정 탭의 점도 같이 끈다. */
export function markSeen(s: NewsSeen, where: "tab" | "page", current: string): NewsSeen {
  return where === "page" ? { tab: current, page: current } : { ...s, tab: current };
}
