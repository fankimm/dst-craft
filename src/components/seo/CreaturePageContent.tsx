import Link from "next/link";
import { notFound } from "next/navigation";
import { scrapbookStats } from "@/data/scrapbook-stats";
import { creatureSubcatNames } from "@/data/creature-names";
import { creatureDisplayNames, creatureSlugs, creatureVariantNote, resolveCreatureSlug } from "@/lib/creature-slug";
import { pp } from "@/lib/seo-text";
import { assetPath } from "@/lib/asset-path";
import { ItemStatsPanel } from "@/components/crafting/ItemStatsPanel";
import { AdSlot } from "@/components/ads/AdSlot";
import { AdBleed } from "@/components/ads/AdBleed";
import { L, type SeoLang, creatureLootWhen, creatureLootWhenNote } from "./labels";
import { JsonLd } from "./JsonLd";
import { DataSourceNote, fillTemplate as fill } from "./list-schema";
import { hasGameItemImage } from "./ItemsCatalogContent";
import { buildRelated, lootRows, RelatedChip } from "./CreaturesCatalogContent";
import { LootCard, chancePercent } from "./LootCard";
import { SpawnCodeSection } from "./SpawnCodeSection";
import { creatureLoot } from "@/data/creature-loot";
import { itemHref, materialHref } from "@/lib/catalog-slug";
import {
  HEAVY_LOOT_WEIGHT_PERCENT,
  type LureStyle,
  lureItems,
  lureNames,
  lurePreferences,
  oceanFish,
} from "@/data/ocean-fish";
import { FARM_SEASON_NAMES } from "@/data/farming";
import type { IngredientTag } from "@/data/cookpot-ingredients";
import { TAG_LABELS } from "./IngredientPageContent";

/**
 * 스크랩북 생물 상세 페이지 (/creature/<slug>, /ko/creature/<slug>) — #160, #145 2단계.
 * 어떤 생물이 페이지를 갖는지는 `src/lib/creature-slug.ts`가 정한다.
 * 화면의 게임 사실은 전부 스크랩북 데이터(수치·설명·관련 항목·분류)에서 온다 — 지어낸 문장 없음.
 */

const SITE_URL = "https://www.dstcraft.com";
const imageOf = (id: string) => (hasGameItemImage(id) ? `/images/game-items/${id}.png` : undefined);

function load(slug: string, lang: SeoLang) {
  const id = resolveCreatureSlug(slug);
  if (!id) return undefined;
  const idx = lang === "ko" ? 1 : 0;
  const names = creatureDisplayNames(id);
  const stats = scrapbookStats[id];
  const subcat = stats.subcat && creatureSubcatNames[stats.subcat] ? stats.subcat : undefined;
  return {
    id,
    stats,
    name: names[idx],
    altName: names[1 - idx],
    variantNote: creatureVariantNote(id, lang),
    subcat,
    subcatLabel: subcat ? creatureSubcatNames[subcat][idx] : undefined,
    image: imageOf(id),
    special: (lang === "ko" ? stats.specialinfo_ko : stats.specialinfo_en) ?? stats.specialinfo_en ?? "",
  };
}

/** 무게 표기 — 게임은 소수 둘째 자리까지 보여 준다 (weighable.lua SetWeight) */
const weightText = (w: number) => w.toFixed(2);

/**
 * 바다 물고기의 낚시 수치 행 (#212) — `ocean-fish.ts`(oceanfishdef.lua)에 있는 물고기만.
 * '묵직한 전리품 기준'은 전리품이 실제로 무게에 따라 달라지는 물고기(heavyfish 줄이 있음)에만 넣는다.
 */
function fishFacts(id: string, lang: SeoLang, routePrefix: string, hasHeavyLoot: boolean) {
  const f = oceanFish[id];
  if (!f) return undefined;
  const idx = lang === "ko" ? 1 : 0;
  const one = (item: string) => {
    const [entry] = buildRelated([item], lang, routePrefix);
    if (!entry) throw new Error(`[creature page] ocean fish product ${item} has no name`);
    return entry;
  };
  const tags = Object.entries(f.tags).map(([tag, value]) => {
    const label = TAG_LABELS[tag as IngredientTag];
    if (!label) throw new Error(`[creature page] ocean fish tag ${tag} has no label`);
    return `${label[idx]} ${value}`;
  });
  return {
    weight: `${weightText(f.weight[0])} – ${weightText(f.weight[1])}`,
    weightShort: `${weightText(f.weight[0])}–${weightText(f.weight[1])}`,
    heavy: hasHeavyLoot
      ? L.fishHeavyLootValue[lang]
          .replace("{w}", weightText(f.heavyLootWeight))
          .replace("{p}", String(Math.round((1 - HEAVY_LOOT_WEIGHT_PERCENT) * 100)))
      : undefined,
    school: `${f.school[0]}–${f.school[1]}`,
    season: fishSeasonText(id, lang),
    from: f.from ? one(f.from) : undefined,
    cooked: one(f.cooked),
    perish: one(f.perish),
    tags: tags.join(" · "),
  };
}

/** 물고기가 떼로 나타나는 계절 문구 (#216). 떼로 나오지 않는 물고기면 undefined */
function fishSeasonText(id: string, lang: SeoLang): string | undefined {
  const seasons = oceanFish[id]?.seasons ?? [];
  if (seasons.length === 0) return undefined;
  if (seasons.length === 4) return L.fishSeasonAll[lang];
  return L.fishSeasonOnly[lang].replace("{s}", seasons.map((s) => FARM_SEASON_NAMES[s][lang]).join(", "));
}

/** 미끼를 관심 배수별로 묶는다, 높은 배수부터 (#216) */
function fishLureRows(id: string, lang: SeoLang, routePrefix: string) {
  const f = oceanFish[id];
  if (!f) return [];
  const idx = lang === "ko" ? 1 : 0;
  const rows = new Map<number, { id: string; name: string; href?: string; image?: string }[]>();
  for (const [style, mult] of Object.entries(lurePreferences[f.lures]) as [LureStyle, number][]) {
    const items =
      style === "hook"
        ? [{ id: "hook", name: L.fishNoLure[lang] }]
        : lureItems[style].map((item) => ({
            id: item,
            name: lureNames[item][idx],
            href: materialHref(item, routePrefix) ?? itemHref(item, routePrefix),
            image: imageOf(item),
          }));
    rows.set(mult, [...(rows.get(mult) ?? []), ...items]);
  }
  return [...rows.entries()].sort(([a], [b]) => b - a);
}

/** 같은 스크랩북 분류의 다른 생물 (상세 페이지가 있는 것만) */
function sameCategory(id: string, subcat: string | undefined, lang: SeoLang) {
  if (!subcat) return [];
  const idx = lang === "ko" ? 1 : 0;
  const collator = new Intl.Collator(lang === "ko" ? "ko" : "en");
  return [...creatureSlugs.idToSlug.entries()]
    .filter(([other]) => other !== id && scrapbookStats[other].subcat === subcat)
    .map(([other, slug]) => ({ id: other, slug, name: creatureDisplayNames(other)[idx], image: imageOf(other) }))
    .sort((a, b) => collator.compare(a.name, b.name))
    .slice(0, 12);
}

export function CreaturePageContent({ slug, lang }: { slug: string; lang: SeoLang }) {
  const c = load(slug, lang);
  if (!c) notFound();
  const routePrefix = lang === "ko" ? "/ko" : "";
  const catalogPath = `${routePrefix}/creatures`;

  // 한국어 문장은 이름에 주제 조사를 붙여 넣는다 (템플릿의 {name} 뒤에 조사 없음)
  // 변종 라벨이 붙은 이름("코알라판트 (겨울)")은 닫는 괄호 앞 글자의 받침으로 조사를 고른다
  const bare = c.name.replace(/\)$/, "");
  const introName = lang === "ko" ? c.name + pp(bare, "은", "는").slice(bare.length) : c.name;
  const related = buildRelated(c.stats.deps, lang, routePrefix);
  const siblings = sameCategory(c.id, c.subcat, lang);
  const loot = lootRows(c.id, lang);
  // 무작위 뽑기 묶음(#176) — AddRandomLoot 줄들 가운데 pick 개만 나온다
  const lootPick = loot.find((r) => r.pick != null)?.pick;
  // 상태별 전리품(#187) — 그 상태에서는 표시 없는 줄 대신 이 줄들이 떨어진다
  const lootWhen = loot.find((r) => r.when != null)?.when;
  const fish = fishFacts(c.id, lang, routePrefix, loot.some((r) => r.when === "heavyfish"));
  const lures = fishLureRows(c.id, lang, routePrefix);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "dstcraft.com", item: `${SITE_URL}${routePrefix}/` },
      { "@type": "ListItem", position: 2, name: L.creatureCatalog[lang], item: `${SITE_URL}${catalogPath}` },
      { "@type": "ListItem", position: 3, name: c.name },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={breadcrumbLd} />

      <header className="border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href={`${routePrefix}/`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            {L.backHome[lang]}
          </Link>
          <Link href={catalogPath} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            {L.creatureCatalog[lang]}
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="flex gap-6 items-start">
          {c.image && (
            <div className="shrink-0 size-24 rounded-xl border border-border bg-surface flex items-center justify-center">
              <img src={assetPath(c.image)} alt={c.name} className="size-20 object-contain" />
            </div>
          )}
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="text-2xl font-bold text-foreground leading-tight">
              {c.name} | {L.creatureTitleSuffix[lang]}
            </h1>
            {c.altName !== c.name && <p className="text-base text-muted-foreground mt-0.5">{c.altName}</p>}
            {c.variantNote && <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{c.variantNote}</p>}
            <p className="text-sm text-foreground/80 mt-2 leading-relaxed">
              {c.subcatLabel
                ? fill(L.creatureIntro[lang], { name: introName, cat: c.subcatLabel })
                : fill(L.creatureIntroNoCat[lang], { name: introName })}
            </p>
            {c.subcat && (
              <Link
                href={`${catalogPath}#cat-${c.subcat}`}
                className="inline-block mt-2 text-xs rounded-full border border-border bg-surface px-2.5 py-1 text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
              >
                {c.subcatLabel}
              </Link>
            )}
          </div>
        </section>

        <AdBleed>
          <AdSlot variant="top" />
        </AdBleed>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-3">
            {c.name} {L.creatureScrapbook[lang]}
          </h2>
          <div className="rounded-lg border border-border bg-surface p-4">
            <ItemStatsPanel itemId={c.id} stats={c.stats} locale={lang} />
          </div>
        </section>

        {fish && (
          <section>
            <h2 className="text-base font-semibold text-foreground mb-1">
              {c.name} {L.fishFacts[lang]}
            </h2>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{L.fishFactsNote[lang]}</p>
            <dl className="rounded-lg border border-border bg-surface divide-y divide-border text-sm">
              {(
                [
                  [L.fishWeight[lang], fish.weight],
                  ...(fish.heavy ? [[L.fishHeavyLoot[lang], fish.heavy]] : []),
                  ...(fish.season
                    ? [
                        [L.fishSeason[lang], fish.season],
                        [L.fishSchool[lang], fish.school],
                      ]
                    : []),
                  [L.fishCrockPot[lang], fish.tags],
                ] as [string, string][]
              ).map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-muted-foreground shrink-0">{label}</dt>
                  <dd className="font-medium text-foreground text-right">{value}</dd>
                </div>
              ))}
              {(
                [
                  ...(fish.from ? [[L.fishFrom[lang], fish.from] as const] : []),
                  [L.fishCooked[lang], fish.cooked],
                  [L.fishPerish[lang], fish.perish],
                ] as const
              ).map(([label, entry]) => (
                <div key={label} className="flex items-center justify-between gap-4 px-4 py-2">
                  <dt className="text-muted-foreground shrink-0">{label}</dt>
                  <dd>
                    <RelatedChip entry={entry} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {lures.length > 0 && (
          <section>
            <h2 className="text-base font-semibold text-foreground mb-1">
              {c.name} {L.fishLures[lang]}
            </h2>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{L.fishLuresNote[lang]}</p>
            <dl className="rounded-lg border border-border bg-surface divide-y divide-border text-sm">
              {lures.map(([mult, items]) => (
                <div key={mult} className="flex items-start gap-4 px-4 py-2.5">
                  <dt className="w-12 shrink-0 font-medium text-foreground tabular-nums">×{mult}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {items.map((item) => (
                      <RelatedChip key={item.id} entry={item} />
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {loot.length > 0 && (
          <section>
            <h2 className="text-base font-semibold text-foreground mb-1">
              {c.name} {L.creatureLoot[lang]}
            </h2>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              {L.creatureLootNote[lang]}
              {lootPick != null && <> {L.creatureLootPickNote[lang].replaceAll("{n}", String(lootPick))}</>}
              {lootWhen != null && <> {creatureLootWhenNote[lootWhen][lang]}</>}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {loot.map((row) => (
                <LootCard
                  key={`${row.item}-${row.chance}-${row.when ?? ""}`}
                  name={row.name}
                  sub={row.sub}
                  image={imageOf(row.item)}
                  href={materialHref(row.item, routePrefix)}
                  count={row.count}
                  chanceLabel={
                    row.pick != null
                      ? `${chancePercent(row.chance)} · ${L.creatureLootPick[lang].replace("{n}", String(row.pick))}`
                      : chancePercent(row.chance)
                  }
                  note={row.when != null ? creatureLootWhen[row.when][lang] : undefined}
                />
              ))}
            </div>
          </section>
        )}

        <SpawnCodeSection ids={[c.id]} lang={lang} />

        {related.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {L.creatureCatalogRelated[lang]}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {related.map((r) => (
                <RelatedChip key={r.id} entry={r} />
              ))}
            </div>
          </section>
        )}

        {siblings.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {fill(L.creatureSameCategory[lang], { cat: c.subcatLabel ?? "" })}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {siblings.map((s) => (
                <Link
                  key={s.id}
                  href={`${routePrefix}/creature/${s.slug}`}
                  className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 hover:border-ring transition-colors"
                >
                  {s.image && (
                    <img src={assetPath(s.image)} alt="" className="size-10 object-contain shrink-0" loading="lazy" />
                  )}
                  <p className="text-xs font-medium text-foreground leading-tight truncate">{s.name}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-xl border border-border bg-surface p-5 text-center space-y-2">
          <p className="text-sm font-medium text-foreground">{L.creatureCatalogHeading[lang]}</p>
          <p className="text-xs text-muted-foreground">{L.creatureCatalogShort[lang]}</p>
          <Link
            href={catalogPath}
            className="inline-block mt-1 rounded-lg bg-foreground text-background text-sm font-semibold px-5 py-2 hover:opacity-80 transition-opacity"
          >
            {L.creatureOpenCatalog[lang]}
          </Link>
        </section>

        <DataSourceNote kind="extracted" lang={lang} />
      </main>
    </div>
  );
}

export function buildCreatureMetadata(slug: string, lang: SeoLang) {
  const c = load(slug, lang);
  if (!c) return {};
  // 제목의 "체력·공격력"은 그 수치가 실제로 있는 생물에만 붙인다
  const facets = [
    c.stats.health != null ? (lang === "ko" ? "체력" : "Health") : undefined,
    c.stats.damage != null ? (lang === "ko" ? "공격력" : "Damage") : undefined,
    oceanFish[c.id] ? (lang === "ko" ? "무게" : "Weight") : undefined,
    creatureLoot[c.id] ? (lang === "ko" ? "전리품" : "Drops") : undefined,
  ].filter(Boolean);
  const facetJoined =
    lang === "ko" || facets.length < 2 ? facets.join("·") : `${facets.slice(0, -1).join(", ")} & ${facets.at(-1)}`;
  const facetText = facets.length > 0 ? ` (${facetJoined})` : "";
  const title =
    lang === "ko"
      ? `${c.name} — 굶지마 투게더 생물 정보${facetText}`
      : `${c.name} — Don't Starve Together Creature Stats${facetText}`;
  const firstLine = c.special.split("\n").find(Boolean) ?? "";
  // 전리품이 있는 생물은 확정 전리품 이름을 설명에 넣는다 (검색 "○○ 드롭" 의도)
  const lootNames = [...new Set(lootRows(c.id, lang).map((r) => r.name))].slice(0, 4);
  const lootText =
    lootNames.length > 0
      ? lang === "ko"
        ? ` 전리품: ${lootNames.join(", ")}.`
        : ` Drops: ${lootNames.join(", ")}.`
      : "";
  const lead =
    lang === "ko"
      ? `굶지마 투게더 ${c.name}${c.subcatLabel ? ` (${c.subcatLabel})` : ""}의 인게임 스크랩북 수치와 설명.`
      : `In-game Scrapbook stats and notes for ${c.name}${c.subcatLabel ? ` (${c.subcatLabel})` : ""} in Don't Starve Together.`;
  const fish = fishFacts(c.id, lang, "", false);
  const fishText = fish
    ? lang === "ko"
      ? ` 무게 ${fish.weightShort}${fish.season ? `, 한 떼 ${fish.school}마리, 나타나는 계절: ${fish.season}` : ""}. 미끼 선호도.`
      : ` Weight ${fish.weightShort}${fish.season ? `, schools of ${fish.school}, season: ${fish.season.toLowerCase()}` : ""}. Best bait and lures.`
    : "";
  const description = `${lead}${fishText}${lootText} ${firstLine}`.trim().slice(0, 300);

  const enUrl = `${SITE_URL}/creature/${slug}`;
  const koUrl = `${SITE_URL}/ko/creature/${slug}`;
  const canonical = lang === "ko" ? koUrl : enUrl;
  return {
    title,
    description,
    alternates: { canonical, languages: { en: enUrl, "x-default": enUrl, ko: koUrl } },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      ...(c.image ? { images: [{ url: `${SITE_URL}${c.image}` }] } : {}),
    },
  };
}
