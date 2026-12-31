import { allItems } from "@/data/items";
import { bosses } from "@/data/bosses";
import { characters } from "@/data/characters";
import { cookingRecipes } from "@/data/recipes";
import { quests } from "@/data/quests";
import { FARM_CROPS } from "@/data/farming";
import { CHARACTERS_WITH_SKILLS } from "@/data/skill-trees/registry";
import { DST_GAME_VERSION } from "@/data/game-version";
import { gameEvents } from "@/lib/game-events";
import { canonicalForBoss, canonicalForFood, canonicalForQuest } from "@/lib/slug";

// /llms.txt — AI 검색·에이전트용 사이트 안내 (llmstxt.org 형식, #126)
//
// 빌드 때 데이터에서 생성하므로 페이지가 늘면 자동 반영된다. 아이템은 수백 개라 허브(/browse)와
// sitemap으로 넘기고, 개수가 적은 목록(보스·캐릭터·스킬트리·퀘스트·요리)만 직접 나열한다.
export const dynamic = "force-static";

const SITE_URL = "https://www.dstcraft.com";

export function GET() {
  const charName = (id: string) => characters.find((c) => c.id === id)?.name ?? id;
  const lines: string[] = [
    "# Don't Craft Without Recipes (dstcraft.com)",
    "",
    "> Free, unofficial guide for Don't Starve Together: every crafting recipe, crock pot recipe, boss, character, skill tree, quest checklist and farming crop combination. Korean versions live under /ko.",
    "",
    `Game data version: release ${DST_GAME_VERSION.release} (updated ${DST_GAME_VERSION.dataUpdatedAt}). Farming numbers and item stat panels are generated directly from the game's scripts; skill trees are checked against them by script. Korean names follow the community Korean translation mod.`,
    "",
    "## Guides",
    `- [Browse everything](${SITE_URL}/browse): all ${allItems.length} crafting items, ${cookingRecipes.length} crock pot recipes and ${bosses.length} bosses`,
    `- [Item catalog](${SITE_URL}/items): every item from the in-game Scrapbook by category, with stats for non-craftable items (gems, trinkets, ornaments, turfs, boss drops)`,
    `- [Creature catalog](${SITE_URL}/creatures): every creature from the in-game Scrapbook by category, with health, damage and sanity aura; each creature also has its own page at ${SITE_URL}/creature/<name-slug>`,
    `- Crock Pot ingredients: each ingredient has a page at ${SITE_URL}/ingredient/<name-slug> with its Crock Pot tag values, stats when eaten raw/cooked/dried, and every dish that can be cooked with it`,
    `- [Crock Pot simulator & recipes](${SITE_URL}/cookpot): ingredient rules and stats for every crock pot dish, plus a trainer minigame (random ingredients, time limit, score vs optimal plan)`,
    `- [Farming guide](${SITE_URL}/farming): no-fertilizer crop combinations for each season, nutrients and water for ${FARM_CROPS.length} crops`,
    `- [Console commands & spawn codes](${SITE_URL}/console): console commands checked against the game's scripts, plus the prefab ID (spawn code) of every item, food, creature and boss`,
    `- [Damage calculator](${SITE_URL}/damage-calculator): hits to kill and weapons needed for every boss, by weapon, character, helmet and buffs, using the game's damage formula`,
    `- [Weapon damage comparison](${SITE_URL}/weapons): damage, planar damage and durability of every weapon, slingshot ammo and damaging tool, highest first`,
    `- [Armor comparison](${SITE_URL}/armor): absorption, durability and planar defense of every body armor, helmet and shield`,
    `- [Seasonal events](${SITE_URL}/events): what can be crafted in each event — ${gameEvents.map((e) => `[${e.name.en}](${SITE_URL}/event/${e.slug})`).join(", ")}`,
    `- [Game updates](${SITE_URL}/updates): new recipes, recipe changes and new items in recent game updates, from comparing game files`,
    `- [WX-78 circuits](${SITE_URL}/wx78-circuits): every WX-78 circuit by board with slots, effects, skill boosts, scan targets and recipe`,
    `- [Characters](${SITE_URL}/characters): stats, perks and exclusive items for every survivor`,
    `- [Skill trees](${SITE_URL}/skill-trees): skills and branches for ${CHARACTERS_WITH_SKILLS.length} characters`,
    `- [Quest checklists](${SITE_URL}/quests): step-by-step checklists for multi-stage content`,
    "",
    "## Skill trees",
    ...CHARACTERS_WITH_SKILLS.map((id) => `- [${charName(id)} skill tree](${SITE_URL}/skill-tree/${id})`),
    "",
    "## Bosses",
    ...bosses.map((b) => `- [${b.name}](${SITE_URL}/boss/${canonicalForBoss(b.id)})`),
    "",
    "## Quests",
    ...quests.map((q) => `- [${q.titleEn}](${SITE_URL}/quest/${canonicalForQuest(q.id)})`),
    "",
    "## Characters",
    ...characters.map((c) => `- [${c.name}](${SITE_URL}/character/${c.id})`),
    "",
    "## Optional",
    ...cookingRecipes.map((r) => `- [${r.name}](${SITE_URL}/food/${canonicalForFood(r.id)})`),
    `- [Sitemap with every item page](${SITE_URL}/sitemap.xml)`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
