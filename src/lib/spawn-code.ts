import { scrapbookStats } from "@/data/scrapbook-stats";
import { itemNames } from "@/data/item-names";
import { spawnablePrefabs } from "@/data/spawnable-prefabs";
import { bosses } from "@/data/bosses";
import { scrapbookIdOf } from "@/lib/catalog-slug";
import { creatureDisplayNames, creatureSlugs } from "@/lib/creature-slug";
import { creatureNames } from "@/data/creature-names";
import { bossPrefabs } from "@/lib/boss-stats";

/**
 * 콘솔 소환 코드 (#229). 코드가 실제 prefab이라고 확인된 것만 준다 —
 * 스크랩북 항목의 키는 게임 `scrapbookdata.lua`의 `prefab` 값과 같다. 제작 레시피 id
 * (`transmute_log`, `chesspiece_rook_builder` 등)는 prefab이 아닐 수 있어 그대로 쓰지 않는다.
 *
 * scrapbook-stats 가 커서 서버 컴포넌트에서만 import 할 것 (catalog-slug.ts 와 같은 이유).
 */

/** 인벤토리에 들어가는 종류만 c_give, 나머지(구조물·생물·보스)는 커서 위치에 c_spawn */
export function spawnCommand(id: string): string {
  const type = scrapbookStats[id]?.type;
  return `${type === "item" || type === "food" ? "c_give" : "c_spawn"}("${id}")`;
}

/** 제작 아이템 id → 소환할 prefab id. 확인할 수 없으면 undefined (소환 코드를 보이지 않는다) */
export function spawnIdOf(craftedId: string): string | undefined {
  return scrapbookStats[craftedId] ? craftedId : scrapbookIdOf(craftedId);
}

export type SpawnGroupId = "giant" | "creature" | "food" | "item" | "thing";

export interface SpawnEntry {
  id: string;
  en: string;
  ko: string;
}

/** 소환 코드 목록 — 스크랩북 종류별. 이름이 없는 항목은 뺀다 */
export function spawnGroups(): { id: SpawnGroupId; entries: SpawnEntry[] }[] {
  const prefabNames = new Map(spawnablePrefabs.map((p) => [p.id, p]));
  const bossNames = new Map(
    bosses.flatMap((b) => bossPrefabs(b.id).map((p) => [p.id, { en: p.en || b.name, ko: p.ko || b.nameKo }] as const)),
  );
  const nameOf = (id: string): { en: string; ko: string } | undefined => {
    if (creatureNames[id]) {
      const [en, ko] = creatureSlugs.idToSlug.has(id) ? creatureDisplayNames(id) : creatureNames[id];
      return { en, ko };
    }
    if (itemNames[id]) return { en: itemNames[id][0], ko: itemNames[id][1] };
    return prefabNames.get(id) ?? bossNames.get(id);
  };
  const order: SpawnGroupId[] = ["giant", "creature", "item", "food", "thing"];
  return order.map((group) => ({
    id: group,
    entries: Object.entries(scrapbookStats).flatMap(([id, s]) => {
      const name = s.type === group ? nameOf(id) : undefined;
      return name ? [{ id, en: name.en, ko: name.ko }] : [];
    }),
  }));
}
