import { gameUpdates, type GameUpdate, type UpdateIngredient } from "@/data/game-updates";
import { allItems } from "@/data/items";
import { cookingRecipes, type CookingRecipe } from "@/data/recipes";
import { gameEvents, eventItems, type GameEvent } from "@/lib/game-events";
import type { CraftingItem } from "@/lib/types";

/** `/updates` (#234) — 자동 추출한 `data/game-updates.ts`를 화면에 그릴 모양으로 푼다 */

export interface ChangedCost {
  item: CraftingItem;
  before: UpdateIngredient[];
  after: UpdateIngredient[];
}

export interface UpdateView {
  update: GameUpdate;
  /** 거래 품목을 뺀 새 제작법 */
  recipes: CraftingItem[];
  /** 새 거래 품목 (떠돌이 상인) */
  trades: CraftingItem[];
  /** 요리 쪽에 실린 새 제작법 (진주 찻집 차) */
  foods: CookingRecipe[];
  /** 재료가 바뀐 제작법 */
  changed: ChangedCost[];
  /** 교환 재료가 바뀐 거래 품목 */
  changedTrades: ChangedCost[];
  /** 위에 안 나온 새 스크랩북 항목 — 이름이 같은 것은 하나로 묶는다 */
  entries: { id: string; type: string; name: [en: string, ko: string]; count: number }[];
  /** 새 제작법이 속한 이벤트 */
  events: GameEvent[];
}

const TRADER = "wanderingtradershop";
const itemById = new Map(allItems.map((i) => [i.id, i]));
const foodById = new Map(cookingRecipes.map((r) => [r.id, r]));

function viewOf(update: GameUpdate): UpdateView {
  const items = update.newRecipes.flatMap((id) => itemById.get(id) ?? []);
  const shown = new Set(update.newRecipes.map((id) => id.replace(/_builder$/, "")));
  const entries = new Map<string, UpdateView["entries"][number]>();
  for (const e of update.newEntries) {
    if (shown.has(e.id)) continue;
    const same = entries.get(e.name[0]);
    if (same) same.count += 1;
    else entries.set(e.name[0], { ...e, count: 1 });
  }
  const changed = update.changedRecipes.flatMap((c) => {
    const item = itemById.get(c.id);
    return item ? [{ item, before: c.before, after: c.after }] : [];
  });
  return {
    update,
    recipes: items.filter((i) => i.station !== TRADER),
    trades: items.filter((i) => i.station === TRADER),
    foods: update.newRecipes.flatMap((id) => foodById.get(id) ?? []),
    changed: changed.filter((c) => c.item.station !== TRADER),
    changedTrades: changed.filter((c) => c.item.station === TRADER),
    entries: [...entries.values()],
    events: gameEvents.filter((e) => eventItems(e).some((i) => items.includes(i))),
  };
}

export const updateViews: UpdateView[] = gameUpdates.map(viewOf);
