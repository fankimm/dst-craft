import { DEFAULT_OG_IMAGES } from "@/lib/og";
import { allItems } from "@/data/items";
import { cookingRecipes } from "@/data/recipes";
import { bosses } from "@/data/bosses";
import { characters } from "@/data/characters";
import { categories } from "@/data/categories";
import { ko } from "@/data/locales/ko";
import { quests } from "@/data/quests";
import { CHARACTERS_WITH_SKILLS } from "@/data/skill-trees/registry";
import { canonicalForBoss, canonicalForFood, canonicalForItem, canonicalForQuest } from "@/lib/slug";
import Link from "next/link";
import { L, type SeoLang } from "./labels";
import { JsonLd } from "./JsonLd";
import { itemListLd } from "./list-schema";
import { AdSlot } from "@/components/ads/AdSlot";

const SITE_URL = "https://www.dstcraft.com";

function groupByCategory(items: typeof allItems) {
  const groups: Record<string, typeof allItems> = {};
  for (const item of items) {
    const cat = item.category[0] ?? "other";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(item);
  }
  return groups;
}

export function BrowseContent({ lang }: { lang: SeoLang }) {
  const grouped = groupByCategory(allItems);
  const catNames: Record<string, string> = {};
  for (const c of categories) {
    catNames[c.id] = lang === "ko" ? (ko.categories[c.id]?.name ?? c.name) : c.name;
  }
  const routePrefix = lang === "ko" ? "/ko" : "";
  // 전체 아이템은 수백 개라 허브 페이지만 목록으로 (상세는 각 허브의 ItemList가 담당)
  const listLd = itemListLd(
    L.browseTitle[lang],
    `${routePrefix}/browse`,
    [
      { name: L.itemCatalog[lang], path: `${routePrefix}/items` },
      { name: L.creatureCatalog[lang], path: `${routePrefix}/creatures` },
      { name: L.cookpotSimulator[lang], path: `${routePrefix}/cookpot` },
      { name: L.farmingGuide[lang], path: `${routePrefix}/farming` },
      { name: L.consoleGuide[lang], path: `${routePrefix}/console` },
      { name: L.damageCalc[lang], path: `${routePrefix}/damage-calculator` },
      { name: L.weaponsCompare[lang], path: `${routePrefix}/weapons` },
      { name: L.armorCompare[lang], path: `${routePrefix}/armor` },
      { name: L.events[lang], path: `${routePrefix}/events` },
      { name: L.updates[lang], path: `${routePrefix}/updates` },
      { name: L.wx78Circuits[lang], path: `${routePrefix}/wx78-circuits` },
      { name: L.charactersTitle[lang], path: `${routePrefix}/characters` },
      { name: L.skillTreesTitle[lang], path: `${routePrefix}/skill-trees` },
      { name: L.questsTitle[lang], path: `${routePrefix}/quests` },
    ],
    lang,
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={listLd} />
      <header className="border-b border-border px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href={`${routePrefix}/`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← dstcraft.com
          </Link>
          <span className="text-xs text-muted-foreground">{L.browseAll[lang]}</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-10">
        <h1 className="text-2xl font-bold">{L.browseTitle[lang]}</h1>

        <AdSlot variant="top" />

        <section>
          <h2 className="text-lg font-semibold mb-4">
            {L.craftingItems[lang]} ({allItems.length})
          </h2>
          {Object.entries(grouped)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([catId, items]) => (
              <div key={catId} id={`cat-${catId}`} className="mb-6 scroll-mt-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">{catNames[catId] ?? catId}</h3>
                <ul className="columns-2 sm:columns-3 md:columns-4 gap-x-4 text-sm">
                  {items.map((item) => {
                    const nameKo = ko.items[item.id]?.name;
                    const primary = lang === "ko" ? (nameKo ?? item.name) : item.name;
                    const secondary = lang === "ko" ? item.name : null;
                    return (
                      <li key={item.id} className="mb-1 break-inside-avoid">
                        <Link
                          href={`${routePrefix}/item/${canonicalForItem(item.id)}`}
                          className="text-foreground/80 hover:text-foreground hover:underline transition-colors"
                        >
                          {primary}
                          {secondary && secondary !== primary && (
                            <span className="text-muted-foreground text-xs ml-1">{secondary}</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
        </section>

        <section id="recipes" className="scroll-mt-4">
          <h2 className="text-lg font-semibold mb-4">
            {L.crockPotRecipes[lang]} ({cookingRecipes.length})
          </h2>
          <ul className="columns-2 sm:columns-3 md:columns-4 gap-x-4 text-sm">
            {cookingRecipes.map((r) => {
              const nameKo = ko.foods?.[r.id]?.name;
              const primary = lang === "ko" ? (nameKo ?? r.name) : r.name;
              const secondary = lang === "ko" ? r.name : null;
              return (
                <li key={r.id} className="mb-1 break-inside-avoid">
                  <Link
                    href={`${routePrefix}/food/${canonicalForFood(r.id)}`}
                    className="text-foreground/80 hover:text-foreground hover:underline transition-colors"
                  >
                    {primary}
                    {secondary && secondary !== primary && (
                      <span className="text-muted-foreground text-xs ml-1">{secondary}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="bosses" className="scroll-mt-4">
          <h2 className="text-lg font-semibold mb-4">
            {L.bossesLabel[lang]} ({bosses.length})
          </h2>
          <ul className="columns-2 sm:columns-3 md:columns-4 gap-x-4 text-sm">
            {bosses.map((b) => {
              const primary = lang === "ko" ? b.nameKo : b.name;
              const secondary = lang === "ko" ? b.name : null;
              return (
                <li key={b.id} className="mb-1 break-inside-avoid">
                  <Link
                    href={`${routePrefix}/boss/${canonicalForBoss(b.id)}`}
                    className="text-foreground/80 hover:text-foreground hover:underline transition-colors"
                  >
                    {primary}
                    {secondary && secondary !== primary && (
                      <span className="text-muted-foreground text-xs ml-1">{secondary}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">
            {L.charactersLabel[lang]} ({characters.length})
          </h2>
          <ul className="columns-2 sm:columns-3 md:columns-4 gap-x-4 text-sm">
            {characters.map((c) => {
              const primary = lang === "ko" ? (c.nameKo ?? c.name) : c.name;
              const secondary = lang === "ko" ? c.name : null;
              return (
                <li key={c.id} className="mb-1 break-inside-avoid">
                  <Link
                    href={`${routePrefix}/character/${c.id}`}
                    className="text-foreground/80 hover:text-foreground hover:underline transition-colors"
                  >
                    {primary}
                    {secondary && secondary !== primary && (
                      <span className="text-muted-foreground text-xs ml-1">{secondary}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">
            <Link href={`${routePrefix}/quests`} className="hover:underline">
              {L.questsLink[lang]} ({quests.length})
            </Link>
          </h2>
          <ul className="columns-2 sm:columns-3 md:columns-4 gap-x-4 text-sm">
            {quests.map((q) => {
              const primary = lang === "ko" ? q.titleKo : q.titleEn;
              const secondary = lang === "ko" ? q.titleEn : null;
              return (
                <li key={q.id} className="mb-1 break-inside-avoid">
                  <Link
                    href={`${routePrefix}/quest/${canonicalForQuest(q.id)}`}
                    className="text-foreground/80 hover:text-foreground hover:underline transition-colors"
                  >
                    {primary}
                    {secondary && secondary !== primary && (
                      <span className="text-muted-foreground text-xs ml-1">{secondary}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">
            <Link href={`${routePrefix}/skill-trees`} className="hover:underline">
              {L.skillTreesLink[lang]} ({CHARACTERS_WITH_SKILLS.length})
            </Link>
          </h2>
          <ul className="columns-2 sm:columns-3 md:columns-4 gap-x-4 text-sm">
            {CHARACTERS_WITH_SKILLS.map((id) => {
              const c = characters.find((ch) => ch.id === id);
              if (!c) return null;
              const primary = lang === "ko" ? (c.nameKo ?? c.name) : c.name;
              return (
                <li key={id} className="mb-1 break-inside-avoid">
                  <Link
                    href={`${routePrefix}/skill-tree/${id}`}
                    className="text-foreground/80 hover:text-foreground hover:underline transition-colors"
                  >
                    {primary}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/items`} className="hover:underline">
              {L.itemCatalog[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.itemCatalogShort[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/creatures`} className="hover:underline">
              {L.creatureCatalog[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.creatureCatalogShort[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/farming`} className="hover:underline">
              {L.farmingGuide[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.farmingIntro[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/console`} className="hover:underline">
              {L.consoleGuide[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.consoleIntro[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/damage-calculator`} className="hover:underline">
              {L.damageCalc[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.damageCalcIntro[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/weapons`} className="hover:underline">
              {L.weaponsCompare[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.weaponsCompareIntro[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/armor`} className="hover:underline">
              {L.armorCompare[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.armorCompareIntro[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/events`} className="hover:underline">
              {L.events[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.eventsIntro[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/updates`} className="hover:underline">
              {L.updates[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.updatesIntro[lang]}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            <Link href={`${routePrefix}/wx78-circuits`} className="hover:underline">
              {L.wx78Circuits[lang]}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{L.wx78CircuitsIntro[lang]}</p>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 text-center space-y-2">
          <p className="text-sm font-medium text-foreground">{L.interactiveGuide[lang]}</p>
          <Link
            href={`${routePrefix}/`}
            className="inline-block mt-1 rounded-lg bg-foreground text-background text-sm font-semibold px-5 py-2 hover:opacity-80 transition-opacity"
          >
            {L.openGuide[lang]}
          </Link>
        </section>

      </main>
    </div>
  );
}

export function buildBrowseMetadata(lang: SeoLang) {
  const title = lang === "ko"
    ? "모든 아이템, 레시피, 보스 둘러보기 — Don't Starve Together 가이드"
    : "Browse All Items, Recipes & Bosses — Don't Starve Together Guide";
  const description = lang === "ko"
    ? "Don't Starve Together의 모든 제작 아이템, 요리솥 레시피, 보스 전리품을 한 곳에서. 모든 레시피, 재료, 보스 드롭을 찾아보세요."
    : "Complete directory of all Don't Starve Together crafting items, crock pot recipes, and boss loot. Find every recipe, ingredient, and boss drop.";

  const enUrl = `${SITE_URL}/browse`;
  const koUrl = `${SITE_URL}/ko/browse`;
  const canonical = lang === "ko" ? koUrl : enUrl;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: enUrl, "x-default": enUrl, ko: koUrl },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: DEFAULT_OG_IMAGES,
    },
  };
}
