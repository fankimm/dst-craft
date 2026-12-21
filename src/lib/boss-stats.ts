import { scrapbookStats } from "@/data/scrapbook-stats";

/**
 * 보스 id → 인게임 스크랩북 수치. 수치는 전부 `scrapbook-stats.ts`(게임의 scrapbookdata.lua)에서 온다.
 * 보스 탭 상세(`BossCombatStats`)와 정적 보스 페이지(`seo-text.ts`의 보스 문구)가 같이 쓴다.
 */

/** 사이트의 보스 id가 스크랩북 prefab과 다른 경우 — 보스 탭 상세는 대표 하나만 보여 준다 */
const BOSS_SCRAPBOOK_MAP: Record<string, string> = {
  shadow_chess: "shadow_rook",
  alterguardian_phase3: "alterguardian_phase1",
  twinsofterror: "twinofterror1",
};

export function bossScrapbookId(bossId: string): string {
  return BOSS_SCRAPBOOK_MAP[bossId] ?? bossId;
}

/**
 * 한 페이지가 여러 개체를 묶는 보스의 구성원. 이름은 strings.lua `STRINGS.NAMES.<ID>` / 한글모드 ko.po.
 * 없으면 보스 자신(또는 BOSS_SCRAPBOOK_MAP의 대표) 하나다.
 */
const BOSS_PARTS: Record<string, { id: string; en: string; ko: string }[]> = {
  twinsofterror: [
    { id: "twinofterror1", en: "Retinazor", ko: "레티나이저" },
    { id: "twinofterror2", en: "Spazmatism", ko: "스파즈마티즘" },
  ],
  // 이름이 같은 두 형태라 되살린 곳으로 구분한다. 지상 형태는 근접 공격이 없어 스크랩북에도 공격력이 없다
  stalker: [
    { id: "stalker", en: "Reanimated Skeleton (Caves)", ko: "되살아난 해골(동굴)" },
    { id: "stalker_forest", en: "Reanimated Skeleton (surface)", ko: "되살아난 해골(지상)" },
  ],
  shadow_chess: [
    { id: "shadow_knight", en: "Shadow Knight", ko: "그림자 나이트" },
    { id: "shadow_bishop", en: "Shadow Bishop", ko: "그림자 비숍" },
    { id: "shadow_rook", en: "Shadow Rook", ko: "그림자 룩" },
  ],
};

/** 보스 페이지가 다루는 개체의 prefab id — 소환 코드용. 이름은 구성원이 여럿일 때만 있다 */
export function bossPrefabs(bossId: string): { id: string; en: string; ko: string }[] {
  return BOSS_PARTS[bossId] ?? [{ id: bossScrapbookId(bossId), en: "", ko: "" }];
}

/** 수치에 붙는 단서. 스크랩북의 천상의 대변자 체력은 tuning.lua의 세 단계(10000+13000+14000) 합이다 */
const HEALTH_NOTE: Record<string, { en: string; ko: string }> = {
  alterguardian_phase3: { en: "across all three phases", ko: "세 단계 합계" },
};

export interface BossStatLine {
  /** 구성원 이름 — 보스 자신이면 undefined */
  part?: string;
  health?: string;
  healthNote?: string;
  damage?: string;
  planar?: string;
}

/** 4000 → "4,000", 125.0025 → "125", "10000-27439" → "10,000–27,439" */
function fmt(v: number | string): string {
  if (typeof v === "number") return (Math.round(v * 100) / 100).toLocaleString("en-US");
  return v
    .split("-")
    .map((p) => (Number.isFinite(Number(p)) ? fmt(Number(p)) : p))
    .join("–");
}

export function bossStatLines(bossId: string, lang: "en" | "ko"): BossStatLine[] {
  const parts = bossPrefabs(bossId);
  const lines: BossStatLine[] = [];
  for (const p of parts) {
    const s = scrapbookStats[p.id];
    if (!s || (s.health == null && s.damage == null)) continue;
    lines.push({
      part: p[lang] || undefined,
      health: s.health != null ? fmt(s.health) : undefined,
      healthNote: s.health != null ? HEALTH_NOTE[bossId]?.[lang] : undefined,
      damage: s.damage != null ? fmt(s.damage) : undefined,
      planar: s.damage != null && s.planardamage ? fmt(s.planardamage) : undefined,
    });
  }
  return lines;
}

function phraseEn(l: BossStatLine): string {
  const bits: string[] = [];
  if (l.health) bits.push(`${l.health} health${l.healthNote ? ` ${l.healthNote}` : ""}`);
  if (l.damage) bits.push(`${l.damage} damage${l.planar ? ` plus ${l.planar} planar damage` : ""}`);
  return bits.join(" and ");
}

function phraseKo(l: BossStatLine): string {
  const bits: string[] = [];
  if (l.health) bits.push(`체력 ${l.health}${l.healthNote ? `(${l.healthNote})` : ""}`);
  if (l.damage) bits.push(`공격력 ${l.damage}${l.planar ? `(+차원 피해 ${l.planar})` : ""}`);
  return bits.join(", ");
}

/** 본문·FAQ에 넣는 한 문장. 수치가 없는 보스는 undefined — 문장을 지어내지 않는다 */
export function bossStatSentence(bossId: string, name: string, lang: "en" | "ko"): string | undefined {
  const lines = bossStatLines(bossId, lang);
  if (lines.length === 0) return undefined;
  if (lang === "ko") {
    const body = lines.map((l) => (l.part ? `${l.part} — ${phraseKo(l)}` : phraseKo(l))).join(" / ");
    return `인게임 스크랩북 기준 ${name}의 수치는 ${body}입니다.`;
  }
  const body = lines.map((l) => `${l.part ?? name} at ${phraseEn(l)}`).join("; ");
  return `The in-game Scrapbook lists ${body}.`;
}

/** 메타 설명용 짧은 표기 — "체력 4,000 · 공격력 75" */
export function bossStatShort(bossId: string, lang: "en" | "ko"): string | undefined {
  const lines = bossStatLines(bossId, lang);
  if (lines.length !== 1) return undefined;
  const l = lines[0];
  const bits =
    lang === "ko"
      ? [l.health && `체력 ${l.health}`, l.damage && `공격력 ${l.damage}`]
      : [l.health && `${l.health} health`, l.damage && `${l.damage} damage`];
  return bits.filter(Boolean).join(lang === "ko" ? " · " : ", ") || undefined;
}
