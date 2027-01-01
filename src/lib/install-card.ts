/**
 * 앱 설치 카드(#248)를 언제 보여 줄지의 규칙. 브라우저 API를 안 건드리는 순수 함수 —
 * 테스트는 `scripts/install-card.test.mjs`.
 *
 * 첫 방문자에게는 권하지 않는다. 다른 날 다시 온 사람에게만 보이고, 닫거나 설치하면 끝이다.
 */

/** 서로 다른 날 몇 번째 방문부터 보일지 */
export const MIN_VISIT_DAYS = 2;
/** 닫지도 설치하지도 않을 때 최대 며칠까지 보일지 */
export const MAX_SHOWN_DAYS = 3;

export interface InstallCardState {
  /** 마지막으로 센 날 (현지 날짜, YYYY-MM-DD) */
  day: string;
  /** 앱 화면을 연 서로 다른 날 수 */
  visits: number;
  /** 카드를 보인 날 수 */
  shown: number;
  /** 마지막으로 카드를 보인 날 */
  shownDay: string;
  /** 닫았거나 설치했다 — 다시 안 보인다 */
  done: boolean;
}

const EMPTY: InstallCardState = { day: "", visits: 0, shown: 0, shownDay: "", done: false };

/** 저장된 문자열 → 상태. 깨진 값은 처음 온 것으로 본다. */
export function parseInstallCard(raw: string | null): InstallCardState {
  try {
    const o = JSON.parse(raw ?? "null") as Partial<InstallCardState> | null;
    if (!o || typeof o !== "object") return EMPTY;
    return {
      day: typeof o.day === "string" ? o.day : "",
      visits: Number.isFinite(o.visits) ? Number(o.visits) : 0,
      shown: Number.isFinite(o.shown) ? Number(o.shown) : 0,
      shownDay: typeof o.shownDay === "string" ? o.shownDay : "",
      done: o.done === true,
    };
  } catch {
    return EMPTY;
  }
}

/** 오늘 방문을 센다. 같은 날은 몇 번 열어도 한 번이다. */
export function countVisit(s: InstallCardState, today: string): InstallCardState {
  return s.day === today ? s : { ...s, day: today, visits: s.visits + 1 };
}

/** 카드를 보인 날을 센다. */
export function countShown(s: InstallCardState, today: string): InstallCardState {
  return s.shownDay === today ? s : { ...s, shownDay: today, shown: s.shown + 1 };
}

/** 오늘 카드를 보여도 되는가 (`countVisit`을 거친 상태로 묻는다). */
export function isCardDue(s: InstallCardState, today: string): boolean {
  if (s.done || s.visits < MIN_VISIT_DAYS) return false;
  return s.shownDay === today || s.shown < MAX_SHOWN_DAYS;
}

/** iPhone·iPad. iPadOS는 UA가 Mac이라 터치 지점 수로 가린다. */
export function isIosDevice(ua: string, maxTouchPoints: number): boolean {
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
}

/** 홈 화면에 추가할 수 없는 앱 속 브라우저인가 (카카오톡·네이버·인스타그램·구글 앱 등). */
export function isInAppBrowser(ua: string): boolean {
  return /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|FB_IAB|\bLine\/|GSA\/|DaumApps|Discord|Twitter|TikTok|musical_ly/i.test(ua)
    || (/iPad|iPhone|iPod/.test(ua) && !/Safari\//.test(ua));
}
