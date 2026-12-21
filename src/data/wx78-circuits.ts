// WX-78 회로 모듈 — 회로판·소켓·이름·스캔 대상·수치는 생성 파일(wx78-circuit-defs.ts)에서 온다 (#230).
// 효과 문구는 인게임 스크랩북 원문을 쓴다 (lib/wx78-circuit-text.ts). 여기엔 화면에서 합산하는 수치와 표시 순서만 둔다.
import { circuitDefs, circuitTuning as T } from "./wx78-circuit-defs";

export type CircuitType = "alpha" | "beta" | "gamma";

/** 현황 패널에서 합산하는 수치 */
export type StatKind = "maxHealth" | "maxSanity" | "maxHunger" | "moveSpeed";

export type StatEffect = {
  kind: StatKind;
  /** moveSpeed는 누적 개수(1) — 실제 배율은 MOVESPEED_CHIPBOOSTS에서 찾는다 */
  value: number;
};

export type CircuitModule = {
  id: string; // "wx78module_<name>"
  type: CircuitType;
  slots: number;
  nameI18n: { ko: string; en: string };
  desc: { ko: string; en: string };
  /** 스캔하면 제작법을 알려 주는 대상 prefab */
  scanFrom: string[];
  stats?: StatEffect[];
  /** 알파 회로 제조 II를 배웠을 때 회로 하나가 줄이는 피해 비율 */
  armorPct?: number;
};

export const WX78_TUNING = T;

// 화면 표시 순서(회로판별) + 합산 수치
const ENTRIES: [name: string, extra?: Pick<CircuitModule, "stats" | "armorPct">][] = [
  ["maxhealth", { stats: [{ kind: "maxHealth", value: T.MAXHEALTH_BOOST }], armorPct: T.MAXHEALTH_ARMOR_ALPHABUFF_2 }],
  [
    "maxhealth2",
    {
      stats: [{ kind: "maxHealth", value: T.MAXHEALTH_BOOST * T.MAXHEALTH2_MULT }],
      armorPct: T.MAXHEALTH_ARMOR_ALPHABUFF_2 * T.MAXHEALTH2_ARMOR_MULT,
    },
  ],
  ["maxsanity1", { stats: [{ kind: "maxSanity", value: T.MAXSANITY1_BOOST }] }],
  ["maxsanity", { stats: [{ kind: "maxSanity", value: T.MAXSANITY_BOOST }] }],
  ["maxhunger1", { stats: [{ kind: "maxHunger", value: T.MAXHUNGER1_BOOST }] }],
  ["maxhunger", { stats: [{ kind: "maxHunger", value: T.MAXHUNGER_BOOST }] }],
  // bee_activate가 maxsanity_activate를 그대로 부른다
  ["bee", { stats: [{ kind: "maxSanity", value: T.MAXSANITY_BOOST }] }],
  ["movespeed", { stats: [{ kind: "moveSpeed", value: 1 }] }],
  ["movespeed2", { stats: [{ kind: "moveSpeed", value: 1 }] }],
  ["heat"],
  ["cold"],
  ["nightvision"],
  ["taser"],
  ["light"],
  ["light2"],
  ["radar"],
  ["music"],
  ["stacksize"],
  ["screech"],
  ["digestion"],
  ["spin"],
  ["shielding"],
  ["chess"],
];

export const WX78_CIRCUITS: CircuitModule[] = ENTRIES.map(([name, extra]) => {
  const id = `wx78module_${name}`;
  const def = circuitDefs[id];
  if (!def) throw new Error(`[wx78-circuits] ${id} is not in the game definitions`);
  return {
    id,
    type: def.type,
    slots: def.slots,
    nameI18n: { en: def.name[0], ko: def.name[1] },
    desc: { en: def.desc[0], ko: def.desc[1] },
    scanFrom: def.scan.map(([prefab]) => prefab),
    ...extra,
  };
});

export const WX78_CIRCUITS_BY_ID: Record<string, CircuitModule> =
  Object.fromEntries(WX78_CIRCUITS.map((c) => [c.id, c]));

// 게임에 회로가 추가되면 여기서 멈춘다 — 표시 순서와 합산 수치를 정해 ENTRIES에 넣을 것
{
  const missing = Object.keys(circuitDefs).filter((id) => !WX78_CIRCUITS_BY_ID[id]);
  if (missing.length) throw new Error(`[wx78-circuits] missing from ENTRIES: ${missing.join(", ")}`);
}

// 회로 타입 색상 (인게임 회로판 바 색상과 매칭)
export const TYPE_COLORS: Record<CircuitType, string> = {
  alpha: "#ef4444",
  beta: "#3b82f6",
  gamma: "#eab308",
};

// 회로 타입 라벨 — 표시 시 항상 이 함수 사용
export const TYPE_LABEL: Record<CircuitType, { ko: string; en: string }> = {
  alpha: { ko: "알파", en: "Alpha" },
  beta: { ko: "베타", en: "Beta" },
  gamma: { ko: "감마", en: "Gamma" },
};

export function typeLabel(type: CircuitType, locale: string): string {
  return locale === "ko" ? TYPE_LABEL[type].ko : TYPE_LABEL[type].en;
}

// ── 헬퍼 ──────────────────────────────────────────────────────
// 인게임은 알파/베타/감마 각각 별도의 슬롯 바를 가지며, 각 바마다 6칸(스킬 학습 시 7칸)
export function getMaxSlots(activatedSkills: Set<string>): number {
  return activatedSkills.has("wx78_circuitry_slot_1") ? T.MAXCHARGELEVEL_SKILL : T.INITIAL_MAXCHARGELEVEL;
}

export function getUsedSlotsByType(
  equippedCounts: Record<string, number>,
  type: CircuitType,
): number {
  let total = 0;
  for (const [id, count] of Object.entries(equippedCounts)) {
    const m = WX78_CIRCUITS_BY_ID[id];
    if (m && m.type === type) total += m.slots * count;
  }
  return total;
}

export function circuitsByType(type: CircuitType): CircuitModule[] {
  return WX78_CIRCUITS.filter((c) => c.type === type);
}
