import { allItems } from "@/data/items";
import { materials } from "@/data/materials";
import { characters } from "@/data/characters";
import { categories } from "@/data/categories";
import { ko } from "@/data/locales/ko";
import { stationImages } from "@/lib/crafting-data";
import { stationName } from "@/lib/i18n";
import { itemStatText } from "@/lib/item-stat-text";
import { generateItemSeoText, gatherStep, generateItemSeoTextKo, stationSentence } from "@/lib/seo-text";
import { canonicalForBoss, canonicalForItem, resolveItemSlug } from "@/lib/slug";
import { materialHref, materialIdsOf, scrapbookIdOf } from "@/lib/catalog-slug";
import { eventOfItem } from "@/lib/game-events";
import { gearPagesOf } from "@/lib/gear-compare";
import { scrapbookStats } from "@/data/scrapbook-stats";
import { ItemStatsPanel } from "@/components/crafting/ItemStatsPanel";
import { bosses } from "@/data/bosses";
import { CHARACTERS_WITH_SKILLS } from "@/data/skill-trees/registry";
import { figureSketchSources, figureSketchId, sketchIcon, sketchName, sculptResultImages, sketchSourceLabel } from "@/data/sketches";
import { isWx78PriorityItem } from "@/lib/seo-priority";
import type { CraftingStation } from "@/lib/types";
import { notFound } from "next/navigation";
import Link from "next/link";
import { L, type SeoLang } from "./labels";
import { JsonLd } from "./JsonLd";
import { Breadcrumb } from "./Breadcrumb";
import { ItemLinkCard } from "./ItemLinkCard";
import { AdSlot } from "@/components/ads/AdSlot";
import { AdBleed } from "@/components/ads/AdBleed";
import { SpawnCodeSection } from "./SpawnCodeSection";
import { spawnIdOf } from "@/lib/spawn-code";
import { DroppedBySection, dropSourcesOf } from "./DroppedBy";
import { celestialOrbItems, celestialOrbName, stationEvents, stationNames } from "@/data/station-names";
import { tradeStationOf } from "@/data/trade-stations";
import { nextOf } from "@/lib/next-of";

const SITE_URL = "https://www.dstcraft.com";

function stationLabelFor(item: { id: string; station: CraftingStation }, lang: SeoLang): string {
  if (item.station === "celestial") {
    return (celestialOrbItems.includes(item.id) ? celestialOrbName : stationNames.celestial!.name)[lang];
  }
  // 설날 사당은 사당마다 이벤트가 다르다 — 표는 사당 id 로 되어 있다
  if (item.station === "yot_event") {
    return stationEvents[item.id as CraftingStation]?.[lang] ?? stationName(item.station, lang);
  }
  return stationName(item.station, lang);
}

export function ItemPageContent({ slug, lang }: { slug: string; lang: SeoLang }) {
  const id = resolveItemSlug(slug);
  const item = id ? allItems.find((i) => i.id === id) : undefined;
  if (!item) notFound();

  const nameKo = ko.items[item.id]?.name;
  const descKo = ko.items[item.id]?.desc;
  const displayName = lang === "ko" ? (nameKo ?? item.name) : item.name;
  // 한글모드에 아직 이름이 없는 새 아이템은 한·영이 같다 — 같은 글을 두 번 쓰지 않는다 (#245)
  const subtitle = lang === "ko" && nameKo ? item.name : null;
  const description = lang === "ko" ? (descKo ?? item.description) : item.description;
  const altDescription = lang === "ko" && descKo ? item.description : undefined;

  const character = item.characterOnly
    ? characters.find((c) => c.id === item.characterOnly)
    : null;
  const characterName = character
    ? (lang === "ko" ? (character.nameKo ?? character.name) : character.name)
    : null;
  const stationImg = stationImages[item.station];
  const stationLabel = stationLabelFor(item, lang);
  // NPC 거래 품목(떠돌이 상인·게팍한 은둔자)은 제작법이 아니다 — 문구·구조화 데이터를 "거래"로 쓴다 (#192 #193)
  const trade = tradeStationOf(item.station);
  const isTrade = !!trade;
  const scrapbookId = scrapbookIdOf(item.id);
  const statText = itemStatText(scrapbookId, displayName, lang);
  const tradeAvailability = trade?.availability(item.id, lang);
  const itemCategories = categories.filter((c) =>
    item.category.includes(c.id as never),
  );

  // 변환·상점 레시피 페이지(금덩이 등)는 원래 재료 id로 쓰인 곳까지 모은다 (#162)
  const selfMaterialIds = new Set(materialIdsOf(item.id));
  const usedIn = allItems
    .filter((other) => other.id !== item.id && other.materials.some((m) => selfMaterialIds.has(m.materialId)))
    .slice(0, selfMaterialIds.size > 1 ? undefined : 8);

  // 재료 없이 터부터 놓는 건물(온천)은 나중에 채워 넣는 재료를 보여 준다 (#246)
  const materialItems = [...item.materials, ...(item.constructionMaterials ?? [])];
  const costs = [
    { icon: "health", amount: item.healthCost, label: L.healthCost[lang] },
    { icon: "sanity", amount: item.sanityCost, label: L.sanityCost[lang] },
  ].filter((c) => c.amount);

  const seoMaterialOf = (m: { materialId: string; quantity: number }) => {
    const mat = materials.find((x) => x.id === m.materialId);
    return {
      name: mat?.name ?? m.materialId,
      quantity: m.quantity,
      slug: allItems.find((x) => x.id === m.materialId) ? canonicalForItem(m.materialId) : undefined,
    };
  };
  const seoMaterialKoOf = (m: { materialId: string; quantity: number }) => {
    const mat = materials.find((x) => x.id === m.materialId);
    const matNameKo = ko.materials[m.materialId]?.name ?? ko.items[m.materialId]?.name ?? mat?.name ?? m.materialId;
    return { nameKo: matNameKo, quantity: m.quantity };
  };
  const seoMaterials = item.materials.map(seoMaterialOf);
  const seoMaterialsKo = item.materials.map(seoMaterialKoOf);
  const constructionEn = item.constructionMaterials?.map(seoMaterialOf);
  const constructionKo = item.constructionMaterials?.map(seoMaterialKoOf);
  const yieldCount = item.numtogive ?? 1;
  const usedInNamesEn = usedIn.slice(0, 8).map((u) => u.name);
  const usedInNamesKo = usedIn.slice(0, 8).map((u) => ko.items[u.id]?.name ?? u.name);

  const seo = lang === "ko"
    ? generateItemSeoTextKo(
        {
          id: item.id,
          nameKo: nameKo ?? item.name,
          descriptionKo: descKo ?? item.description,
          station: item.station,
          materials: seoMaterialsKo,
          constructionMaterials: constructionKo,
          numtogive: item.numtogive,
          characterOnly: item.characterOnly,
          category: item.category,
          healthCost: item.healthCost,
          sanityCost: item.sanityCost,
        },
        stationLabel,
        characterName,
        usedInNamesKo,
        tradeAvailability,
      )
    : generateItemSeoText(
        {
          id: item.id,
          name: item.name,
          description: item.description,
          station: item.station,
          materials: seoMaterials,
          constructionMaterials: constructionEn,
          numtogive: item.numtogive,
          characterOnly: item.characterOnly,
          category: item.category,
          healthCost: item.healthCost,
          sanityCost: item.sanityCost,
        },
        stationLabel,
        characterName,
        usedInNamesEn,
        tradeAvailability,
      );

  // 수치 질문은 첫 질문(만드는 법·얻는 법) 바로 뒤에 둔다 (#251)
  const faq = [...seo.faq.slice(0, 1), ...(statText?.faq ?? []), ...seo.faq.slice(1)];

  const routePrefix = lang === "ko" ? "/ko" : "";
  const gearPages = gearPagesOf(item.id);
  const gameEvent = eventOfItem(item.id);

  // /browse 가 아이템을 묶는 기준(첫 분류)과 같다 — 앵커가 그 묶음을 가리킨다 (#228)
  const mainCategory = categories.find((c) => c.id === item.category[0]);
  const mainCategoryName = mainCategory
    ? (lang === "ko" ? (ko.categories[mainCategory.id]?.name ?? mainCategory.name) : mainCategory.name)
    : undefined;
  const sameCategory = nextOf(allItems.filter((other) => other.category[0] === item.category[0]), item, 6);

  // 도예가의 돌림판 조각상: 조각 재료별 결과물 + 필요 도면 입수처 (ItemDetail과 같은 데이터)
  const sketchSources = figureSketchSources[item.id];
  const sketchId = figureSketchId(item.id);
  const sculptResults = item.materials.some((m) => m.materialId === "sculpting_material")
    ? sculptResultImages(item.id)
    : [];
  const materialLabel = (materialId: string) => {
    const mat = materials.find((x) => x.id === materialId);
    return lang === "ko" ? (ko.materials[materialId]?.name ?? mat?.name ?? materialId) : (mat?.name ?? materialId);
  };

  const appLinkCategory = item.category[0] || "tools";
  const appLinkParams = item.characterOnly
    ? `cat=${appLinkCategory}&char=${item.characterOnly}&item=${item.id}`
    : `cat=${appLinkCategory}&item=${item.id}`;
  const appLink = `${routePrefix}/?${appLinkParams}`;

  const listKo = (ms: { nameKo: string; quantity: number }[] = []) => ms.map((m) => `${m.nameKo} ×${m.quantity}`).join(", ");
  const listEn = (ms: { name: string; quantity: number }[] = []) => ms.map((m) => `${m.name} ×${m.quantity}`).join(", ");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: lang === "ko"
      ? trade
        ? `Don't Starve Together에서 ${trade.from.ko} ${displayName} ${trade.getVerbKo}`
        : `Don't Starve Together에서 ${displayName} 만드는 법`
      : trade
        ? `How to get ${displayName} from ${trade.from.en} in Don't Starve Together`
        : `How to craft ${displayName} in Don't Starve Together`,
    description,
    image: `${SITE_URL}/images/game-items/${item.image}`,
    inLanguage: lang === "ko" ? "ko-KR" : "en-US",
    about: {
      "@type": "VideoGame",
      name: "Don't Starve Together",
      url: "https://www.klei.com/games/dont-starve-together",
    },
    supply: materialItems.map((m) => {
      const mat = materials.find((x) => x.id === m.materialId);
      const matName = lang === "ko"
        ? (ko.materials[m.materialId]?.name ?? ko.items[m.materialId]?.name ?? mat?.name ?? m.materialId)
        : (mat?.name ?? m.materialId);
      return {
        "@type": "HowToSupply",
        name: matName,
        requiredQuantity: m.quantity,
      };
    }),
    ...(yieldCount > 1 ? { yield: String(yieldCount) } : {}),
    // 손 제작·캐릭터 전용·이벤트 아이템은 제작대가 없다
    ...(trade || stationNames[item.station] ? { tool: [{ "@type": "HowToTool", name: stationLabel }] } : {}),
    step: lang === "ko"
      ? [
          {
            "@type": "HowToStep",
            text: gatherStep(displayName, listKo(seoMaterialsKo), listKo(constructionKo), item, "ko"),
          },
          {
            "@type": "HowToStep",
            text:
              trade
                ? trade.step.ko
                : stationSentence(item.station, stationLabel, "ko", item.id),
          },
        ]
      : [
          {
            "@type": "HowToStep",
            text: gatherStep(displayName, listEn(seoMaterials), listEn(constructionEn), item, "en"),
          },
          {
            "@type": "HowToStep",
            text:
              trade
                ? trade.step.en
                : stationSentence(item.station, stationLabel, "en", item.id),
          },
        ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang === "ko" ? "ko-KR" : "en-US",
    mainEntity: faq.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={jsonLd} />
      <JsonLd data={faqLd} />

      <header className="border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link
            href={`${routePrefix}/`}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {L.backHome[lang]}
          </Link>
          <span className="text-xs text-muted-foreground">{L.craftingGuide[lang]}</span>
        </div>
        <Breadcrumb lang={lang} trail={[
            { name: L.browseAll[lang], path: `${routePrefix}/browse` },
            ...(mainCategory && mainCategoryName
              ? [{ name: mainCategoryName, path: `${routePrefix}/browse#cat-${mainCategory.id}` }]
              : []),
            { name: displayName },
          ]} />
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="flex gap-6 items-start">
          <div className="shrink-0 size-24 rounded-xl border border-border bg-surface flex items-center justify-center">
            <img
              src={`/images/game-items/${item.image}`}
              alt={displayName}
              className="size-20 object-contain"
            />
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="text-2xl font-bold text-foreground leading-tight">
              {lang === "ko"
                ? `${displayName} | Don't Starve Together ${trade ? `${trade.name.ko} 거래` : "제작 가이드"}`
                : `${displayName} | Don't Starve Together ${trade ? `${trade.name.en} Trade` : "Crafting Guide"}`}
            </h1>
            {subtitle && (
              <p className="text-base text-muted-foreground mt-0.5">{subtitle}</p>
            )}
            <p className="text-sm text-foreground/80 mt-2 leading-relaxed">{description}</p>
            {altDescription && (
              <p className="text-xs text-muted-foreground mt-1 italic">{altDescription}</p>
            )}
          </div>
        </section>

        <AdBleed>
          <AdSlot variant="top" />
        </AdBleed>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            {isTrade ? L.howToGet[lang] : L.howToCraft[lang]} {displayName}
          </h2>
          <p className="text-sm text-foreground/80 leading-relaxed">{seo.howToCraft}</p>
        </section>

        {character && (
          <section className="rounded-xl border border-amber-500/40 bg-amber-500/5 px-4 py-3 flex items-center gap-3">
            <img
              src={`/images/category-icons/characters/${character.portrait}.webp`}
              alt={characterName ?? character.name}
              className="size-8 object-contain"
              loading="lazy"
            />
            <div>
              <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wide">
                {L.characterExclusive[lang]}
              </p>
              <p className="text-sm text-foreground">
                {L.onlyXCanCraft[lang].replace("{x}", characterName ?? character.name)}
              </p>
              <p className="mt-1 flex flex-wrap gap-x-3 text-xs">
                <Link href={`${routePrefix}/character/${character.id}`} className="underline underline-offset-2 hover:text-foreground">
                  {L.characterGuide[lang]}
                </Link>
                {CHARACTERS_WITH_SKILLS.includes(character.id) && (
                  <Link href={`${routePrefix}/skill-tree/${character.id}`} className="underline underline-offset-2 hover:text-foreground">
                    {L.skillTreeGuide[lang]}
                  </Link>
                )}
              </p>
            </div>
          </section>
        )}

        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {isTrade ? L.whereToGet[lang] : L.craftingStation[lang]}
          </h2>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
            {stationImg ? (
              <img src={`/images/${stationImg}`} alt={stationLabel} className="size-8 object-contain" loading="lazy" />
            ) : (
              <span className="size-8 flex items-center justify-center text-lg">{isTrade ? "🤝" : "🤲"}</span>
            )}
            <span className="text-sm font-medium">{stationLabel}</span>
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {L.materialsRequired[lang]}
            {yieldCount > 1 && (
              <span className="ml-2 normal-case tracking-normal font-medium text-foreground">
                {(isTrade ? L.tradeYield : L.craftYield)[lang].replace("{n}", String(yieldCount))}
              </span>
            )}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {materialItems.map((m) => {
              const mat = materials.find((x) => x.id === m.materialId);
              const matName = mat?.name ?? m.materialId;
              const matNameKo = ko.materials[m.materialId]?.name ?? ko.items[m.materialId]?.name;
              const primary = lang === "ko" ? (matNameKo ?? matName) : matName;
              const secondary = lang === "ko" ? matName : null;
              const inner = (
                <>
                  <div className="relative shrink-0">
                    <img
                      src={`/images/game-items/${mat?.image ?? m.materialId + ".png"}`}
                      alt={primary}
                      className="size-10 object-contain"
                      loading="lazy"
                    />
                    <span className="absolute -bottom-1 -right-1 bg-foreground text-background text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center leading-none">
                      {m.quantity}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground leading-tight truncate">{primary}</p>
                    {secondary && secondary !== primary && (
                      <p className="text-[10px] text-muted-foreground truncate">{secondary}</p>
                    )}
                  </div>
                </>
              );
              const cls = "flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2";
              const href = materialHref(m.materialId, routePrefix);
              return href ? (
                <Link
                  key={m.materialId}
                  href={href}
                  className={`${cls} hover:border-ring transition-colors`}
                >
                  {inner}
                </Link>
              ) : (
                <div key={m.materialId} className={cls}>{inner}</div>
              );
            })}
            {costs.map((c) => (
              <div key={c.icon} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2">
                <div className="relative shrink-0">
                  <img src={`/images/ui/${c.icon}.webp`} alt="" className="size-10 object-contain" loading="lazy" />
                  <span className="absolute -bottom-1 -right-1 bg-foreground text-background text-[10px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center leading-none">
                    -{c.amount}
                  </span>
                </div>
                <p className="text-xs font-medium text-foreground leading-tight truncate">{c.label}</p>
              </div>
            ))}
          </div>
        </section>

        {sculptResults.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {L.sculptResults[lang]}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {sculptResults.map(({ materialId, image }) => (
                <div key={materialId} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2">
                  <img src={`/images/game-items/${image}`} alt={materialLabel(materialId)} className="size-10 object-contain shrink-0" loading="lazy" />
                  <p className="text-xs font-medium text-foreground leading-tight truncate">{materialLabel(materialId)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {sketchSources && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {L.sketchSource[lang]}
            </h2>
            <div className="inline-flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 mb-3">
              <img src={`/images/game-items/${sketchIcon(sketchId)}`} alt="" className="size-10 object-contain shrink-0" loading="lazy" />
              <p className="text-xs font-medium text-foreground">{sketchName(sketchId, lang)}</p>
            </div>
            <ul className="space-y-1.5 text-sm text-foreground/90 list-disc pl-5">
              {sketchSources.map((src, i) => {
                if (src.kind === "boss") {
                  const boss = bosses.find((b) => b.id === src.bossId);
                  if (!boss) return null;
                  const bossName = lang === "ko" ? boss.nameKo : boss.name;
                  const link = <Link href={`${routePrefix}/boss/${canonicalForBoss(boss.id)}`} className="underline underline-offset-2 hover:text-foreground">{bossName}</Link>;
                  return <li key={i}>{lang === "ko" ? <>{link} 처치 시 드롭</> : <>Dropped by {link}</>}</li>;
                }
                if (src.kind === "craft") {
                  const sketchItem = allItems.find((x) => x.id === src.itemId);
                  const label = sketchName(sketchId, lang);
                  const link = sketchItem
                    ? <Link href={`${routePrefix}/item/${canonicalForItem(src.itemId)}`} className="underline underline-offset-2 hover:text-foreground">{label}</Link>
                    : label;
                  return <li key={i}>{lang === "ko" ? <>{link} 제작</> : <>Craft {link}</>}</li>;
                }
                return <li key={i}>{sketchSourceLabel(src, lang)}</li>;
              })}
            </ul>
          </section>
        )}

        {scrapbookId && (
          <section>
            <h2 className="text-base font-semibold text-foreground mb-3">
              {displayName} {L.catalogItemScrapbook[lang]}
            </h2>
            {statText && <p className="text-sm text-foreground/80 leading-relaxed mb-3">{statText.sentence}</p>}
            <div className="rounded-lg border border-border bg-surface p-4">
              <ItemStatsPanel itemId={scrapbookId} stats={scrapbookStats[scrapbookId]} locale={lang} />
            </div>
          </section>
        )}

        {gearPages.length > 0 && (
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {gearPages.map((kind) => (
              <Link
                key={kind}
                href={`${routePrefix}/${kind}#${item.id}`}
                className="underline underline-offset-2 hover:text-foreground"
              >
                {L[`${kind}CompareAll`][lang]}
              </Link>
            ))}
          </p>
        )}

        {gameEvent && (
          <p className="text-sm">
            <Link href={`${routePrefix}/event/${gameEvent.slug}#${item.id}`} className="underline underline-offset-2 hover:text-foreground">
              {L.eventItemsAll[lang].replace("{x}", gameEvent.name[lang])}
            </Link>
          </p>
        )}

        {item.id.startsWith("wx78module_") && (
          <p className="text-sm">
            <Link href={`${routePrefix}/wx78-circuits`} className="underline underline-offset-2 hover:text-foreground">
              {L.wx78CircuitsAll[lang]}
            </Link>
          </p>
        )}

        <SpawnCodeSection ids={[spawnIdOf(item.id)]} lang={lang} />

        <DroppedBySection sources={dropSourcesOf(materialIdsOf(item.id), lang, routePrefix)} lang={lang} />

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            {displayName} {L.usesAndTips[lang]}
          </h2>
          <p className="text-sm text-foreground/80 leading-relaxed">{seo.usesAndTips}</p>
        </section>

        {itemCategories.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {L.categories[lang]}
            </h2>
            <div className="flex flex-wrap gap-2">
              {itemCategories.map((cat) => {
                const catName = lang === "ko" ? (ko.categories[cat.id]?.name ?? cat.name) : cat.name;
                return (
                  <span
                    key={cat.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs text-foreground"
                  >
                    <img src={`/images/category-icons/${cat.id}.webp`} alt="" className="size-3.5 object-contain" loading="lazy" />
                    {catName}
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {usedIn.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {L.usedIn[lang]}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {usedIn.map((other) => (
                <ItemLinkCard key={other.id} item={other} lang={lang} />
              ))}
            </div>
          </section>
        )}

        {mainCategoryName && sameCategory.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {L.itemSameCategory[lang].replace("{cat}", mainCategoryName)}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {sameCategory.map((other) => (
                <ItemLinkCard key={other.id} item={other} lang={lang} />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-base font-semibold text-foreground mb-3">{L.faq[lang]}</h2>
          <div className="space-y-3">
            {faq.map((q, i) => (
              <details key={i} className="rounded-lg border border-border bg-surface group">
                <summary className="px-4 py-3 text-sm font-medium text-foreground cursor-pointer select-none">
                  {q.question}
                </summary>
                <p className="px-4 pb-3 text-sm text-foreground/80 leading-relaxed">{q.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 text-center space-y-2">
          <p className="text-sm font-medium text-foreground">{L.findMoreCrafting[lang]}</p>
          <p className="text-xs text-muted-foreground">{L.ctaSearchAll[lang]}</p>
          <Link
            href={appLink}
            className="inline-block mt-1 rounded-lg bg-foreground text-background text-sm font-semibold px-5 py-2 hover:opacity-80 transition-opacity"
          >
            {L.openCraftingGuide[lang]}
          </Link>
        </section>
      </main>
    </div>
  );
}

export function buildItemMetadata(slug: string, lang: SeoLang) {
  const id = resolveItemSlug(slug);
  const item = id ? allItems.find((i) => i.id === id) : undefined;
  if (!item) return {};
  const canonicalSlug = canonicalForItem(item.id) ?? slug;
  const nameKo = ko.items[item.id]?.name;
  const descKo = ko.items[item.id]?.desc;
  const displayName = lang === "ko" ? (nameKo ?? item.name) : item.name;
  const description = lang === "ko" ? (descKo ?? item.description) : item.description;
  // 검색 결과에는 캐릭터 대사보다 수치가 쓸모 있다 (#251)
  const blurb = itemStatText(scrapbookIdOf(item.id), displayName, lang)?.short ?? description;

  const matList = item.materials
    .map((m) => {
      const mat = materials.find((x) => x.id === m.materialId);
      const matName = lang === "ko"
        ? (ko.materials[m.materialId]?.name ?? ko.items[m.materialId]?.name ?? mat?.name ?? m.materialId)
        : (mat?.name ?? m.materialId);
      return `${matName} ×${m.quantity}`;
    })
    .join(", ");

  const wx78Priority = isWx78PriorityItem(item.id);
  const trade = tradeStationOf(item.station);
  const title = lang === "ko"
    ? trade
      ? `${displayName} — Don't Starve Together ${trade.name.ko} 거래`
      : wx78Priority
      ? `${displayName} (WX-78 회로) — Don't Starve Together 제작 가이드`
      : `${displayName} — Don't Starve Together 제작 레시피`
    : trade
      ? `${displayName} — Don't Starve Together ${trade.name.en} Trade`
      : wx78Priority
      ? `${displayName} (WX-78 Circuit) — Don't Starve Together Guide`
      : `${displayName} — Don't Starve Together Crafting Recipe`;
  const desc = lang === "ko"
    ? trade
      ? `Don't Starve Together에서 ${trade.from.ko} ${displayName} ${trade.getVerbKo}. 값: ${matList}. ${trade.descTail.ko}`
      : wx78Priority
      ? `Don't Starve Together WX-78 회로 ${displayName}. ${description} 재료: ${matList}. WX-78 스킬트리 해금 조건, 효과, 추천 빌드를 확인하세요.`
      : `Don't Starve Together에서 ${displayName} 만드는 법. ${blurb} 재료: ${matList}. 제작대, 용도, 팁을 확인하세요.`
    : trade
      ? `How to get ${displayName} from ${trade.from.en} in Don't Starve Together. Price: ${matList}. ${trade.descTail.en}`
      : wx78Priority
      ? `WX-78 circuit ${displayName} in Don't Starve Together. ${description} Materials: ${matList}. See unlock requirements in the WX-78 skill tree, effects, and build tips.`
      : `How to craft ${displayName} in Don't Starve Together. ${blurb} Materials: ${matList}. See crafting station, uses, and tips.`;

  const enUrl = `${SITE_URL}/item/${canonicalSlug}`;
  const koUrl = `${SITE_URL}/ko/item/${canonicalSlug}`;
  const canonical = lang === "ko" ? koUrl : enUrl;

  return {
    title,
    description: desc,
    alternates: {
      canonical,
      languages: { en: enUrl, "x-default": enUrl, ko: koUrl },
    },
    openGraph: {
      title,
      description: desc,
      url: canonical,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: [{ url: `${SITE_URL}/images/game-items/${item.image}` }],
    },
  };
}
