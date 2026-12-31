import Link from "next/link";
import { allItems } from "@/data/items";
import { cookingRecipes } from "@/data/recipes";
import { bosses } from "@/data/bosses";
import { characters } from "@/data/characters";
import { categories } from "@/data/categories";
import { ko } from "@/data/locales/ko";
import { quests } from "@/data/quests";
import { canonicalForBoss, canonicalForFood, canonicalForItem, canonicalForQuest } from "@/lib/slug";
import { CHARACTERS_WITH_SKILLS } from "@/data/skill-trees/registry";
import { FARM_CROPS } from "@/data/farming";
import { gameEvents } from "@/lib/game-events";

/** Pick representative items from each category for a balanced link set */
function pickRepresentativeItems(count: number) {
  const catItems: Record<string, typeof allItems> = {};
  for (const item of allItems) {
    const cat = item.category[0] ?? "other";
    if (!catItems[cat]) catItems[cat] = [];
    catItems[cat].push(item);
  }

  const picked: typeof allItems = [];
  const catIds = Object.keys(catItems).sort();
  const perCat = Math.max(1, Math.ceil(count / catIds.length));

  for (const catId of catIds) {
    const items = catItems[catId];
    picked.push(...items.slice(0, perCat));
  }

  return picked.slice(0, count);
}

/**
 * Server-rendered footer with internal links to SEO pages.
 * Helps Google discover and prioritize crawling of individual pages.
 */
export function SeoFooterLinks({ lang = "en" }: { lang?: "en" | "ko" }) {
  const isKo = lang === "ko";
  /** 한국어 홈에서는 한국어 페이지끼리 이어져야 한다 (#225) */
  const P = isKo ? "/ko" : "";
  const T = (en: string, koText: string) => (isKo ? koText : en);
  const featuredItems = pickRepresentativeItems(60);
  const featuredRecipes = cookingRecipes.slice(0, 40);
  const catNames: Record<string, string> = {};
  for (const c of categories) catNames[c.id] = c.name;

  return (
    <footer className="sr-only">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground/70">
            {T("Don't Starve Together Guide", "굶지마 투게더 가이드")}
          </h2>
          <Link
            href={`${P}/browse`}
            className="text-xs text-foreground/60 hover:text-foreground hover:underline"
          >
            {T("Browse All Items & Recipes →", "모든 아이템·요리 둘러보기 →")}
          </Link>
        </div>

        {/* Characters */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/characters`} className="hover:underline">
              {T("Characters", "캐릭터")} ({characters.length})
            </Link>
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {characters.map((c) => (
              <Link
                key={c.id}
                href={`${P}/character/${c.id}`}
                className="hover:text-foreground hover:underline"
              >
                {isKo ? c.nameKo : c.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Skill Trees */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/skill-trees`} className="hover:underline">
              {T("Skill Trees", "스킬트리")} ({CHARACTERS_WITH_SKILLS.length})
            </Link>
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {CHARACTERS_WITH_SKILLS.map((id) => (
              <Link
                key={id}
                href={`${P}/skill-tree/${id}`}
                className="hover:text-foreground hover:underline"
              >
                {(() => {
                  const c = characters.find((ch) => ch.id === id);
                  return isKo ? `${c?.nameKo ?? id} 스킬트리` : `${c?.name ?? id} Skill Tree`;
                })()}
              </Link>
            ))}
          </div>
        </section>

        {/* Item catalog */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/items`} className="hover:underline">
              {T("Item Catalog — Every Scrapbook Item", "아이템 도감 — 스크랩북의 모든 아이템")}
            </Link>
          </h3>
        </section>

        {/* Creature catalog */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/creatures`} className="hover:underline">
              {T("Creature Catalog — Mob Health & Damage", "생물 도감 — 체력과 공격력")}
            </Link>
          </h3>
        </section>

        {/* Farming */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/farming`} className="hover:underline">
              {T("Farming Guide — Crop Combos by Season", "농사 가이드 — 계절별 작물 조합")}
            </Link>
          </h3>
          <p>{FARM_CROPS.map((c) => c.name[lang]).join(", ")}</p>
        </section>

        {/* Console */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/console`} className="hover:underline">
              {T("Console Commands & Spawn Codes", "콘솔 명령어·소환 코드")}
            </Link>
          </h3>
        </section>

        {/* Gear comparison */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/damage-calculator`} className="hover:underline">
              {T("Damage Calculator", "데미지 계산기")}
            </Link>
            {" · "}
            <Link href={`${P}/weapons`} className="hover:underline">
              {T("Weapon Damage Comparison", "무기 공격력 비교")}
            </Link>
            {" · "}
            <Link href={`${P}/armor`} className="hover:underline">
              {T("Armor Comparison", "방어구 비교")}
            </Link>
          </h3>
        </section>

        {/* Game updates */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/updates`} className="hover:underline">
              {T("Game Updates: New Recipes & Items", "게임 업데이트: 새 제작법·아이템")}
            </Link>
          </h3>
        </section>

        {/* Seasonal events */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/events`} className="hover:underline">
              {T("Seasonal Events", "이벤트 모음")}
            </Link>
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {gameEvents.map((e) => (
              <Link key={e.slug} href={`${P}/event/${e.slug}`} className="hover:text-foreground hover:underline">
                {e.name[lang]}
              </Link>
            ))}
          </div>
        </section>

        {/* WX-78 circuits */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/wx78-circuits`} className="hover:underline">
              {T("WX-78 Circuits — Effects & What to Scan", "WX-78 회로 전체 — 효과와 스캔 대상")}
            </Link>
          </h3>
        </section>

        {/* Bosses */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            {T("Bosses", "보스")} ({bosses.length})
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {bosses.map((b) => (
              <Link
                key={b.id}
                href={`${P}/boss/${canonicalForBoss(b.id)}`}
                className="hover:text-foreground hover:underline"
              >
                {isKo ? b.nameKo : b.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Quests */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/quests`} className="hover:underline">
              {T("Quest Checklists", "퀘스트 체크리스트")} ({quests.length})
            </Link>
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {quests.map((q) => (
              <Link
                key={q.id}
                href={`${P}/quest/${canonicalForQuest(q.id)}`}
                className="hover:text-foreground hover:underline"
              >
                {isKo ? q.titleKo : q.titleEn}
              </Link>
            ))}
          </div>
        </section>

        {/* Cooking Recipes */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            <Link href={`${P}/cookpot`} className="hover:underline">
              {T("Crock Pot Recipes", "요리솥 레시피")}
            </Link>
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {featuredRecipes.map((r) => (
              <Link
                key={r.id}
                href={`${P}/food/${canonicalForFood(r.id)}`}
                className="hover:text-foreground hover:underline"
              >
                {isKo ? (ko.foods?.[r.id]?.name ?? r.name) : r.name}
              </Link>
            ))}
            <Link
              href={`${P}/browse`}
              className="text-foreground/50 hover:text-foreground hover:underline"
            >
              +{cookingRecipes.length - featuredRecipes.length} {T("more", "개 더")}
            </Link>
          </div>
        </section>

        {/* Crafting Items */}
        <section>
          <h3 className="font-medium text-foreground/60 mb-1">
            {T("Crafting Items", "제작 아이템")}
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {featuredItems.map((item) => (
              <Link
                key={item.id}
                href={`${P}/item/${canonicalForItem(item.id)}`}
                className="hover:text-foreground hover:underline"
              >
                {isKo ? (ko.items[item.id]?.name ?? item.name) : item.name}
                <span className="ml-0.5 opacity-60">
                  {isKo ? item.name : ko.items[item.id]?.name}
                </span>
              </Link>
            ))}
            <Link
              href={`${P}/browse`}
              className="text-foreground/50 hover:text-foreground hover:underline"
            >
              +{allItems.length - featuredItems.length} {T("more", "개 더")}
            </Link>
          </div>
        </section>

        <p className="text-center text-[10px] opacity-40 pt-2">
          {T(
            "Don't Craft Without Recipes — A complete crafting & cooking guide for Don't Starve Together",
            "Don't Craft Without Recipes — 굶지마 투게더 제작·요리 가이드",
          )}
        </p>
      </div>
    </footer>
  );
}
