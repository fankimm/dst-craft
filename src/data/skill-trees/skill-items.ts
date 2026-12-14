import { allItems } from "@/data/items";

/**
 * 같은 이름·같은 재료의 작은 판을 따로 여는 스킬. items.ts에는 큰 판 하나만 있다 —
 * `recipes.lua` wx78_drone_delivery_small_item (builder_skill=wx78_deliverydrone_1, no_builder_skill=wx78_deliverydrone_2)
 */
const SMALLER_VERSION_SKILLS: Record<string, string[]> = {
  wx78_deliverydrone_1: ["wx78_drone_delivery_item"],
};

/** Lazy-built reverse lookup: builderSkill ID → CraftingItem IDs */
let _cache: Map<string, string[]> | null = null;

export function getItemsBySkill(skillId: string): string[] {
  if (!_cache) {
    _cache = new Map(Object.entries(SMALLER_VERSION_SKILLS).map(([skill, ids]) => [skill, [...ids]]));
    for (const item of allItems) {
      if (item.builderSkill) {
        const existing = _cache.get(item.builderSkill) ?? [];
        existing.push(item.id);
        _cache.set(item.builderSkill, existing);
      }
    }
  }
  return _cache.get(skillId) ?? [];
}
