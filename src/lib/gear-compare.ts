import { allItems } from "@/data/items";
import { itemNames } from "@/data/item-names";
import { scrapbookStats, type ScrapbookStats } from "@/data/scrapbook-stats";

/**
 * `/weapons`, `/armor` 비교표의 대상과 정렬 (#242). 수치는 전부 scrapbook-stats(게임 스크랩북)에서 온다.
 * 스크랩북에 없는 규칙(전기 배수, 부위 구분)만 여기 적고 `scripts/check-gear-rules.py`가 게임 소스와 대조한다.
 *
 * scrapbook-stats 가 커서 서버 컴포넌트에서만 import 할 것 (catalog-slug.ts 와 같은 이유).
 */

/** 전기 무기: 표시 공격력 × dry, 젖은 적에게는 × wet. weapon.lua SetElectric + tuning.lua ELECTRIC_*_MULT */
export const ELECTRIC_MULT: Record<string, { dry: number; wet: number }> = {
  nightstick: { dry: 1.5, wet: 2.5 },
  blowdart_yellow: { dry: 1.5, wet: 2.5 },
  slingshotammo_scrapfeather: { dry: 1.2, wet: 1.9 },
};

/** 손에 드는 방패. 스크랩북 분류는 무기다 */
const SHIELD_IDS = new Set(["wathgrithr_shield", "shieldofterror"]);
/** 스크랩북 분류가 무기지만 싸우는 데 쓰지 않는 것 (물고기 밥) */
const NOT_WEAPONS = new Set(["chum"]);
/** 제작법은 있지만 사이트 제작 데이터에 없는 것 — '제작 불가'로 적지 않는다 (겨울 축제 청사진) */
const RECIPE_NOT_IN_ITEMS = new Set(["armor_wintersfeastbug"]);
/** 이 피해 이하의 도구는 표에서 뺀다 — 대부분의 도구가 여기 몰려 있다 */
export const TOOL_DAMAGE_FLOOR = 17;

const crafted = new Map(allItems.map((i) => [i.id, i]));
/** 스크랩북의 제작 캐릭터는 프리팹 이름이라 사이트의 캐릭터 id로 바꾼다 */
const CHARACTER_ID: Record<string, string> = { wathgrithr: "wigfrid", waxwell: "maxwell" };

export interface Gear {
  id: string;
  stats: ScrapbookStats;
  image: string;
  /** 만들 수 있는 캐릭터가 정해져 있으면 그 id */
  crafter?: string;
  craftable: boolean;
}

const gear: Gear[] = Object.entries(scrapbookStats)
  .filter(([id, s]) => s.type === "item" && itemNames[id])
  .map(([id, stats]) => {
    const item = crafted.get(id);
    const maker = item?.characterOnly ?? stats.craftingprefab;
    return {
      id,
      stats,
      image: item?.image ?? `${id}.png`,
      crafter: maker && (CHARACTER_ID[maker] ?? maker),
      craftable: !!item || RECIPE_NOT_IN_ITEMS.has(id),
    };
  });

/** 정렬 기준: 마른 적에게 조건 없이 들어가는 피해 (공격력 × 전기 배수 + 차원 공격력) */
export const baseHit = ({ id, stats }: Gear) =>
  (stats.weapondamage ?? 0) * (ELECTRIC_MULT[id]?.dry ?? 1) + (stats.planardamage ?? 0);

const byHit = (a: Gear, b: Gear) => baseHit(b) - baseHit(a) || itemNames[a.id][0].localeCompare(itemNames[b.id][0]);
const byAbsorb = (a: Gear, b: Gear) =>
  b.stats.absorb_percent! - a.stats.absorb_percent! ||
  b.stats.armor! - a.stats.armor! ||
  itemNames[a.id][0].localeCompare(itemNames[b.id][0]);

const hitters = gear.filter((g) => baseHit(g) > 0 && !NOT_WEAPONS.has(g.id));
const isWeapon = ({ id, stats }: Gear) =>
  stats.subcat === "weapon" || stats.subcat === "pocketwatch" || !!crafted.get(id)?.category.includes("weapons");
const isRanged = ({ stats }: Gear) => (stats.weaponrange ?? 0) > 2;
/** 대포알은 배의 대포로 쏘는 것이라 사람이 드는 무기와 비교하지 않는다 */
const weapons = hitters.filter((g) => isWeapon(g) && g.stats.subcat !== "seafaring").sort(byHit);

export const meleeWeapons = weapons.filter((g) => !isRanged(g));
export const rangedWeapons = weapons.filter(isRanged);
export const slingshotAmmo = hitters.filter((g) => g.stats.subcat === "slingshotammo").sort(byHit);
export const tools = hitters
  .filter((g) => g.stats.subcat === "tool" && !isWeapon(g) && baseHit(g) > TOOL_DAMAGE_FLOOR)
  .sort(byHit);

const armors = gear
  .filter((g) => g.stats.armor && g.stats.absorb_percent && (g.stats.subcat === "armor" || SHIELD_IDS.has(g.id)))
  .sort(byAbsorb);

export const shields = armors.filter((g) => SHIELD_IDS.has(g.id));
/** 머리에 쓰는 것은 프리팹 이름이 전부 hat 으로 끝난다 (hats.lua) */
export const headArmor = armors.filter((g) => g.id.endsWith("hat"));
export const bodyArmor = armors.filter((g) => !SHIELD_IDS.has(g.id) && !g.id.endsWith("hat"));

export type GearKind = "weapons" | "armor";

const listed: Record<GearKind, Set<string>> = {
  weapons: new Set([...meleeWeapons, ...rangedWeapons, ...slingshotAmmo, ...tools].map((g) => g.id)),
  armor: new Set(armors.map((g) => g.id)),
};

/** 이 아이템이 실린 비교 페이지 (방패는 둘 다) */
export const gearPagesOf = (id: string): GearKind[] =>
  (["weapons", "armor"] as const).filter((kind) => listed[kind].has(id));
