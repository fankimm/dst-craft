/**
 * 보스 데미지 계산 (`/damage-calculator`, #236). 순수 계산과 손으로 적은 규칙만 — 브라우저로 나가므로 큰 데이터를 import 하지 말 것.
 * 규칙은 `scripts/check-damage-calc.py`가 게임 소스와 대조한다.
 *
 * 순서 (combat.lua CalcDamage → GetAttacked, planarentity.lua, planardamage.lua):
 *  1. 일반 = 무기 × 대상 보너스 × 캐릭터 × 버프 × 전기
 *  2. 대상이 피해를 줄여 받으면(폐품 갑옷) 곱한다. 차원 피해에는 안 걸린다
 *  3. 차원 존재면 일반 = (√(일반×4 + 64) − 8) × 4
 *  4. 차원 = (무기 + 보너스) × 대상 보너스. 캐릭터·버프·전기 배수는 안 걸린다
 */

export type Align = "lunar" | "shadow";
export type HelmetId = "wagpunkhat" | "lunarplanthat" | "voidclothhat";

/** tuning.lua ELECTRIC_DAMAGE_MULT + ELECTRIC_WET_DAMAGE_MULT × 젖음 */
export const ELECTRIC = { dry: 1.5, wet: 2.5 };
/** BUFF_ATTACK_MULTIPLIER */
export const CHILI_MULT = 1.2;
/** ARMOR_WAGPUNK_HAT_STAGE3 — 같은 적을 ARMORPUNK_STAGE3초 쫓았을 때 */
export const WAGPUNK_MULT = 1.2;
export const WAGPUNK_SECONDS = 20;
/** WEAPONS_{LUNARPLANT,VOIDCLOTH}_SETBONUS_* — 짝이 맞는 투구만 써도 켜진다 */
export const SET_BONUS = { mult: 1.1, planar: 5 };
/** ARMOR_VOIDCLOTH_SETBONUS_PLANARDAMAGE_MAX / _MAX_HITS — 차원 피해가 있는 그림자 무기 */
export const VOID_RAMP = { planar: 24, hits: 6 };

export interface CalcWeapon {
  damage: number;
  planar?: number;
  /** 이 진영에 주는 피해 배수 (damagetypebonus) */
  vs?: { align: Align; mult: number };
  /** 이 투구를 쓰면 SET_BONUS */
  set?: HelmetId;
  /** `shadow_item` 태그 — 완다의 나이 배수와 VOID_RAMP 대상 */
  shadowItem?: boolean;
  /** 무기 자체가 전기 공격. wetOnly는 젖은 적에게만 전기가 되는 뇌전창 */
  electric?: { dry: number; wet: number; wetOnly?: boolean };
}

export interface CalcTarget {
  /** 차례로 깎아야 하는 체력. 단계가 바뀌면 남은 피해는 넘어가지 않는다 */
  health: number[];
  align?: Align;
  /** 차원 존재 (planarentity) */
  planar?: boolean;
  electricImmune?: boolean;
  /** externaldamagetakenmultipliers */
  damageTaken?: number;
}

export interface Fighter {
  id: string;
  /** combat.damagemultiplier·externaldamagemultipliers */
  mult: number;
  /** 그림자 무기를 들었을 때 mult 대신 (완다) */
  shadowMult?: number;
  /** 전용 무기를 가르는 캐릭터 id */
  character?: string;
}

export const FIGHTERS: Fighter[] = [
  { id: "default", mult: 1 },
  { id: "wigfrid", mult: 1.25, character: "wigfrid" },
  { id: "wolfgang-mighty", mult: 2, character: "wolfgang" },
  { id: "wolfgang-wimpy", mult: 0.75, character: "wolfgang" },
  { id: "wanda-young", mult: 1, shadowMult: 1, character: "wanda" },
  { id: "wanda-middle", mult: 1, shadowMult: 1.2, character: "wanda" },
  { id: "wanda-old", mult: 0.5, shadowMult: 1.75, character: "wanda" },
  { id: "wendy", mult: 0.75, character: "wendy" },
  { id: "wes", mult: 0.75, character: "wes" },
];

export interface Boosts {
  helmet?: HelmetId;
  chili?: boolean;
  jelly?: boolean;
  wet?: boolean;
}

export interface HitResult {
  /** 한 번에 들어가는 피해. 공허의 두건은 최대로 쌓였을 때 */
  perHit: number;
  hits: number;
}

export function calcHits(w: CalcWeapon, t: CalcTarget, f: Fighter, b: Boosts): HitResult {
  const vs = w.vs && w.vs.align === t.align ? w.vs.mult : 1;
  const set = w.set !== undefined && w.set === b.helmet;

  let electric = 1;
  if (!t.electricImmune && (b.jelly || (w.electric && (!w.electric.wetOnly || b.wet)))) {
    electric = (w.electric ?? ELECTRIC)[b.wet ? "wet" : "dry"];
  }

  let regular =
    w.damage *
    (set ? SET_BONUS.mult : 1) *
    vs *
    (w.shadowItem ? (f.shadowMult ?? f.mult) : f.mult) *
    (b.chili ? CHILI_MULT : 1) *
    (b.helmet === "wagpunkhat" ? WAGPUNK_MULT : 1) *
    electric *
    (t.damageTaken ?? 1);
  if (t.planar) regular = (Math.sqrt(regular * 4 + 64) - 8) * 4;

  const planar = (w.planar ?? 0) + (set ? SET_BONUS.planar : 0);
  const ramps = b.helmet === "voidclothhat" && !!w.shadowItem && w.planar !== undefined;
  // 때리기 직전에 한 칸 쌓인다 (onattackother가 피해 계산보다 먼저)
  const hitAt = (n: number) =>
    regular + (planar + (ramps ? (Math.min(n, VOID_RAMP.hits) / VOID_RAMP.hits) * VOID_RAMP.planar : 0)) * vs;

  let hits = 0;
  for (const hp of t.health) {
    // 소수 오차로 한 대가 더 세어지지 않게 조금 뺀다 (예: 37.4 × 1.25)
    for (let left = hp - 1e-6; left > 0; ) left -= hitAt(++hits);
  }
  return { perHit: hitAt(VOID_RAMP.hits), hits };
}
