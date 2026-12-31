import { bosses } from "@/data/bosses";
import { allItems } from "@/data/items";
import { itemNames } from "@/data/item-names";
import { scrapbookStats } from "@/data/scrapbook-stats";
import { bossPrefabs } from "./boss-stats";
import type { CalcTarget, CalcWeapon } from "./damage-calc";

/**
 * 데미지 계산기의 무기·보스 목록 (#236). 수치는 스크랩북에서 오고, 스크랩북에 없는 특성만 여기 적는다.
 * 손으로 적은 것은 전부 `scripts/check-damage-calc.py`가 게임 prefab과 대조한다.
 * scrapbook-stats 가 커서 서버 컴포넌트에서만 import 할 것.
 */

type Names = { en: string; ko: string };

export interface WeaponRow extends CalcWeapon {
  key: string;
  id: string;
  name: Names;
  note?: Names;
  image: string;
  /** 한 자루로 때릴 수 있는 횟수. 1이면 1회용, 없으면 횟수로 닳지 않는다 */
  uses?: number;
  /** 이 캐릭터만 장착할 수 있다 (equippable.restrictedtag) */
  only?: string;
}

type WeaponRule = Omit<CalcWeapon, "damage" | "planar"> & Pick<WeaponRow, "only"> & { damage?: number };

/** 스크랩북은 59.5를 59로 버림해 보여 준다 — tuning.lua의 wilson_attack × 1.75 */
const WEAPONS: Record<string, WeaponRule> = {
  spear: {},
  spear_wathgrithr: {},
  hambat: {},
  tentaclespike: {},
  batbat: {},
  ruins_bat: {},
  nightsword: { shadowItem: true },
  glasscutter: {},
  nightstick: { electric: { dry: 1.5, wet: 2.5 } },
  trident: {},
  whip: {},
  cutless: {},
  shieldofterror: {},
  rabbitkingspear: { shadowItem: true },
  sword_lunarplant: { vs: { align: "shadow", mult: 1.1 }, set: "lunarplanthat" },
  voidcloth_scythe: { vs: { align: "lunar", mult: 1.1 }, set: "voidclothhat", shadowItem: true },
  shadow_battleaxe: { vs: { align: "lunar", mult: 1.1 }, set: "voidclothhat", shadowItem: true },
  spear_wathgrithr_lightning: { damage: 59.5, only: "wigfrid", electric: { dry: 1, wet: 1.5, wetOnly: true } },
  spear_wathgrithr_lightning_charged: { damage: 59.5, only: "wigfrid", electric: { dry: 1, wet: 1.5, wetOnly: true } },
  wathgrithr_shield: { only: "wigfrid" },
  pocketwatch_weapon: { only: "wanda", shadowItem: true },
  blowdart_pipe: {},
  blowdart_yellow: { electric: { dry: 1.5, wet: 2.5 } },
  boomerang: {},
};

const nameOf = (id: string): Names => ({ en: itemNames[id][0], ko: itemNames[id][1] });

export const weaponRows: WeaponRow[] = Object.entries(WEAPONS).flatMap(([id, rule]) => {
  const s = scrapbookStats[id];
  if (!s) throw new Error(`damage-data: 스크랩북에 없는 무기 ${id}`);
  const row: WeaponRow = {
    ...rule,
    key: id,
    id,
    name: nameOf(id),
    image: allItems.find((i) => i.id === id)?.image ?? `${id}.png`,
    damage: rule.damage ?? s.weapondamage ?? 0,
    planar: s.planardamage,
    uses: s.finiteuses ?? (s.stacksize ? 1 : undefined),
  };
  if (id === "trident") {
    // 때리는 사람이 바다 위에 있으면 세진다 (TRIDENT.OCEAN_DAMAGE)
    return [row, { ...row, key: "trident-sea", damage: 76.5, note: { en: "While you are at sea", ko: "바다 위에서 때릴 때" } }];
  }
  if (s.planardamage_max === undefined) return [row];
  // 그림자 분쇄도끼: 처치할수록 차원 피해가 오른다
  return [
    { ...row, note: { en: "Level 1", ko: "1단계" } },
    { ...row, key: `${id}-max`, planar: s.planardamage_max, note: { en: "Max level", ko: "최고 단계" } },
  ];
});

export interface TargetRow extends CalcTarget {
  key: string;
  bossId: string;
  name: Names;
  image: string;
  note?: Names;
}

type Trait = Omit<CalcTarget, "health">;

/** prefab → 피해 계산에 영향을 주는 특성. 없는 보스는 일반 피해를 그대로 받는다 */
const TRAITS: Record<string, Trait> = {
  mutateddeerclops: { planar: true, align: "lunar" },
  mutatedbearger: { planar: true, align: "lunar" },
  mutatedwarg: { planar: true, align: "lunar" },
  crabking: { align: "lunar" },
  alterguardian_phase1: { align: "lunar" },
  alterguardian_phase1_lunarrift: { planar: true, align: "lunar" },
  alterguardian_phase4_lunarrift: { planar: true, align: "lunar" },
  wagboss_robot: { planar: true, align: "lunar", electricImmune: true },
  stalker: { align: "shadow" },
  stalker_forest: { align: "shadow" },
  stalker_atrium: { align: "shadow" },
  daywalker: { align: "shadow" },
  daywalker2: { damageTaken: 0.8 },
  shadow_knight: { align: "shadow" },
  shadow_bishop: { align: "shadow" },
  shadow_rook: { align: "shadow" },
  twinofterror1: { align: "shadow", electricImmune: true },
  twinofterror2: { align: "shadow", electricImmune: true },
  charlie_boss: { planar: true, align: "shadow" },
  shrouden: { planar: true, align: "shadow" },
  bat_boss_shadow: { planar: true, align: "shadow" },
  rocky_boss: { electricImmune: true },
  rocky_boss_shadow: { planar: true, align: "shadow", electricImmune: true },
  worm_boss_shadow: { planar: true, align: "shadow" },
};

/** 스크랩북의 체력 한 칸으로 안 되는 보스 */
const HEALTH: Record<string, number[]> = {
  klaus: [10000, 5000],
  alterguardian_phase1: [10000, 13000, 14000],
};
/** 단계(레벨)마다 체력이 다른 보스 — 단계별로 한 줄씩 */
const LEVELS: Record<string, number[]> = {
  shadow_knight: [900, 2700, 8100],
  shadow_bishop: [800, 2500, 7500],
  shadow_rook: [1000, 4000, 10000],
};

const NOTES: Record<string, Names> = {
  klaus: {
    en: "Counts both lives: 10,000 health, then 5,000 after he revives. An enraged Klaus is tougher and is not covered.",
    ko: "처음 체력 10,000과 부활 뒤 5,000을 모두 센 값입니다. 분노한 클라우스는 더 단단하고, 여기에는 넣지 않았습니다.",
  },
  alterguardian_phase1: {
    en: "Counts all three phases: 10,000, 13,000 and 14,000 health. Damage taken while phase one is shielding is not covered.",
    ko: "세 단계의 체력 10,000·13,000·14,000을 모두 센 값입니다. 1단계의 방어 자세 중에 줄어드는 피해는 넣지 않았습니다.",
  },
  toadstool: {
    en: "Assumes no Sporecaps are standing. Each stage of them cuts the damage it takes by 20%, 40%, then 80%.",
    ko: "포자버섯을 모두 벤 상태로 계산합니다. 포자버섯이 남아 있으면 받는 피해가 20%, 40%, 80%까지 줄어듭니다.",
  },
  toadstool_dark: {
    en: "Assumes no Misery Sporecaps are standing. Each stage of them cuts the damage it takes by 25%, 50%, then 99%.",
    ko: "포자버섯을 모두 벤 상태로 계산합니다. 포자버섯이 남아 있으면 받는 피해가 25%, 50%, 99%까지 줄어듭니다.",
  },
  minotaur: {
    en: "Below 60% health it also counts as shadow-aligned, so bonuses against shadow enemies start to apply. That is not included.",
    ko: "체력이 60% 아래로 내려가면 그림자 진영이 되어 그림자 진영 상대 보너스가 붙습니다. 이 보너스는 넣지 않았습니다.",
  },
  rocky_boss: {
    en: "It takes 95% less damage while hiding in its shell. That is not included.",
    ko: "껍데기에 숨은 동안에는 피해를 95% 줄여 받습니다. 이 구간은 넣지 않았습니다.",
  },
};
NOTES.rocky_boss_shadow = NOTES.rocky_boss;

export const targetRows: TargetRow[] = bosses.flatMap((boss) => {
  const images = [boss.image].flat();
  return bossPrefabs(boss.id).flatMap((part, i): TargetRow[] => {
    const hp = scrapbookStats[part.id]?.health;
    const base = {
      ...TRAITS[part.id],
      bossId: boss.id,
      name: { en: part.en || boss.name, ko: part.ko || boss.nameKo },
      image: images.find((img) => img.startsWith(`${part.id}.`)) ?? images[i] ?? images[0],
      note: NOTES[part.id],
    };
    const levels = LEVELS[part.id];
    if (levels) {
      return levels.map((h, n) => ({
        ...base,
        key: `${part.id}-${n + 1}`,
        name: { en: `${base.name.en} (level ${n + 1})`, ko: `${base.name.ko}(${n + 1}단계)` },
        health: [h],
      }));
    }
    const health = HEALTH[part.id] ?? (typeof hp === "number" ? [hp] : undefined);
    if (!health) throw new Error(`damage-data: ${part.id}의 체력을 정할 수 없다 (스크랩북: ${hp})`);
    return [{ ...base, key: part.id, health }];
  });
});

/** 보스 상세에서 계산기로 가는 주소의 `boss` 값 */
export const targetKeyOf = (bossId: string): string | undefined => targetRows.find((t) => t.bossId === bossId)?.key;
