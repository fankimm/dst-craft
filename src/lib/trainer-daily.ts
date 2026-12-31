/**
 * 요리솥 트레이너 '오늘의 라운드' (#247) — 날짜가 곧 seed라 서버 없이 모두가 같은 날 같은 재료를 받는다.
 *
 * 날짜는 기기의 현지 날짜다. 기록은 이 기기에만 남고, 하루의 **첫 결과**만 센다.
 */
import type { TrainerConfig } from "./cookpot-trainer";

/** 'YYYY-MM-DD' — 문자열 비교가 곧 날짜 비교 */
export type Day = string;
/** 날짜 → 그날 첫 결과(최적 대비 %) */
export type DailyRecords = Record<Day, number>;

/** 고정값 — 기본 설정(`DEFAULT_CONFIG`)을 나중에 바꿔도 오늘의 라운드는 그대로여야 한다 */
export const DAILY_CONFIG: TrainerConfig = { ingredientCount: 12, timeLimit: 120, scoring: "balanced", warly: false };

const STORAGE_KEY = "dst:cookpot-trainer:daily";
const KEEP_DAYS = 400;

export function dayOf(d: Date): Day {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function previousDay(day: Day): Day {
  const [y, m, d] = day.split("-").map(Number);
  // 정오 기준 — 서머타임이 바뀌는 날에도 하루를 건너뛰지 않는다
  return dayOf(new Date(y, m - 1, d - 1, 12));
}

/** 2027-01-01 → 20270101. mulberry32가 섞으므로 이웃한 날짜도 전혀 다른 재료가 나온다 */
export function dailySeed(day: Day): number {
  return Number(day.replaceAll("-", ""));
}

/** 그날의 오늘의 라운드인가 — 공유 링크나 '같은 재료로 다시'로 시작했어도 알아본다 */
export function isDailyRound(round: { seed: number; config: TrainerConfig }, day: Day): boolean {
  const c = round.config;
  return round.seed === dailySeed(day)
    && c.ingredientCount === DAILY_CONFIG.ingredientCount
    && c.timeLimit === DAILY_CONFIG.timeLimit
    && c.scoring === DAILY_CONFIG.scoring
    && c.warly === DAILY_CONFIG.warly;
}

/** 연속 일수. 오늘 아직 안 했으면 어제까지의 연속을 보여 준다 (오늘 하면 이어진다) */
export function streakOf(records: DailyRecords, today: Day): number {
  let day = today in records ? today : previousDay(today);
  let n = 0;
  while (day in records) { n++; day = previousDay(day); }
  return n;
}

/** 첫 결과만 남긴다. 이미 있으면 같은 객체를 그대로 돌려준다 */
export function addRecord(records: DailyRecords, day: Day, pct: number): DailyRecords {
  if (day in records) return records;
  const next = { ...records, [day]: pct };
  return Object.fromEntries(Object.entries(next).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-KEEP_DAYS));
}

export function loadDaily(): DailyRecords {
  try {
    const obj = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as unknown;
    if (!obj || typeof obj !== "object") return {};
    return Object.fromEntries(
      Object.entries(obj).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === "number"),
    ) as DailyRecords;
  } catch {
    return {};
  }
}

export function saveDaily(records: DailyRecords) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); } catch { /* private mode 등 */ }
}
