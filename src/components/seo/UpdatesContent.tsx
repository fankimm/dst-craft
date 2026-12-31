import Link from "next/link";
import type { Metadata } from "next";
import { AdSlot } from "@/components/ads/AdSlot";
import type { UpdateIngredient } from "@/data/game-updates";
import { itemHref, materialHref } from "@/lib/catalog-slug";
import { creatureHref } from "@/lib/creature-slug";
import { updateViews, type ChangedCost, type UpdateView } from "@/lib/game-updates";
import { foodName, itemName, itemNameWithYield } from "@/lib/i18n";
import { canonicalForFood } from "@/lib/slug";
import { Breadcrumb } from "./Breadcrumb";
import { ENTRY_LIST, EntryRow, RecipeRow } from "./EntryRow";
import { hasGameItemImage } from "./ItemsCatalogContent";
import { JsonLd } from "./JsonLd";
import { L, type SeoLang } from "./labels";
import { DataSourceNote, itemListLd } from "./list-schema";
import { MaterialInline } from "./MaterialInline";
import { pageMetadata } from "./page-metadata";

/**
 * `/updates` (+ `/ko`) — 최근 게임 업데이트에서 바뀐 제작법·새 아이템 (#234).
 * 내용은 전부 `scripts/extract-game-updates.py`가 뽑는다. 날짜는 우리가 그 빌드를 받은 날이라 "배포일"로 쓰지 않는다.
 */

const PATH = "/updates";
const HEADING = "text-base font-semibold";
const prefixOf = (lang: SeoLang) => (lang === "ko" ? "/ko" : "");

function monthOf(date: string, lang: SeoLang): string {
  const [y, m] = date.split("-").map(Number);
  if (lang === "ko") return `${y}년 ${m}월`;
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

const entryHref = (id: string, p: string) => materialHref(id, p) ?? itemHref(id, p) ?? creatureHref(id, p);
const imageOf = (id: string) => (hasGameItemImage(id) ? `${id}.png` : undefined);

function Ingredients({ list, lang, routePrefix }: { list: UpdateIngredient[]; lang: SeoLang; routePrefix: string }) {
  const costs: Record<string, string> = { health: L.healthCost[lang], sanity: L.sanityCost[lang] };
  return (
    <>
      <MaterialInline
        list={list.filter(([id]) => !costs[id]).map(([materialId, quantity]) => ({ materialId, quantity }))}
        lang={lang}
        routePrefix={routePrefix}
      />
      {list.filter(([id]) => costs[id]).map(([id, n]) => (
        <span key={id} className="tabular-nums">{costs[id]} {n}</span>
      ))}
    </>
  );
}

function ChangedCosts({ title, list, lang }: { title: string; list: ChangedCost[]; lang: SeoLang }) {
  const p = prefixOf(lang);
  if (list.length === 0) return null;
  return (
    <div className="space-y-3">
      <h3 className={HEADING}>{title}</h3>
      <ul className={ENTRY_LIST}>
        {list.map(({ item, before, after }) => (
          <EntryRow
            key={item.id}
            image={item.image}
            name={itemNameWithYield(item, lang)}
            altName={lang === "ko" ? item.name : undefined}
            href={itemHref(item.id, p)}
          >
            <Ingredients list={before} lang={lang} routePrefix={p} />
            <span>→</span>
            <Ingredients list={after} lang={lang} routePrefix={p} />
          </EntryRow>
        ))}
      </ul>
    </div>
  );
}

function UpdateSection({ view, lang }: { view: UpdateView; lang: SeoLang }) {
  const p = prefixOf(lang);
  const ko = lang === "ko";
  const { update, recipes, trades, foods, changed, changedTrades, entries, events } = view;
  return (
    <section id={`build-${update.buildId}`} className="scroll-mt-4 space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">
          {ko ? `${monthOf(update.date, lang)} 업데이트` : `${monthOf(update.date, lang)} Update`}
        </h2>
        <p className="text-xs text-muted-foreground">
          {ko
            ? `${update.date}에 받은 게임 파일 기준 (Steam 빌드 ${update.buildId}). 한글모드에 아직 없는 이름은 영어로 적었습니다.`
            : `Based on game files downloaded ${update.date} (Steam build ${update.buildId})`}
        </p>
      </div>

      {recipes.length + foods.length > 0 && (
        <div className="space-y-3">
          <h3 className={HEADING}>{ko ? "새 제작법" : "New Recipes"}</h3>
          <ul className={ENTRY_LIST}>
            {recipes.map((i) => <RecipeRow key={i.id} item={i} lang={lang} routePrefix={p} />)}
            {foods.map((f) => (
              <EntryRow
                key={f.id}
                image={imageOf(f.id)}
                name={foodName(f, lang)}
                altName={ko ? f.name : undefined}
                href={`${p}/food/${canonicalForFood(f.id)}`}
              />
            ))}
          </ul>
          {events.map((e) => (
            <p key={e.slug} className="text-sm">
              <Link href={`${p}/event/${e.slug}`} className="underline underline-offset-2">
                {L.eventItemsAll[lang].replace("{x}", e.name[lang])}
              </Link>
            </p>
          ))}
        </div>
      )}

      {trades.length > 0 && (
        <div className="space-y-3">
          <h3 className={HEADING}>{ko ? "떠돌이 상인의 새 품목" : "New Wandering Trader Stock"}</h3>
          <ul className={ENTRY_LIST}>
            {trades.map((i) => <RecipeRow key={i.id} item={i} lang={lang} routePrefix={p} />)}
          </ul>
        </div>
      )}

      <ChangedCosts title={ko ? "재료가 바뀐 제작법" : "Changed Recipes"} list={changed} lang={lang} />
      <ChangedCosts
        title={ko ? "떠돌이 상인의 바뀐 교환 재료" : "Changed Wandering Trader Prices"}
        list={changedTrades}
        lang={lang}
      />

      {entries.length > 0 && (
        <div className="space-y-3">
          <h3 className={HEADING}>{ko ? "그 밖에 새로 생긴 것" : "Other New Items & Creatures"}</h3>
          <ul className={ENTRY_LIST}>
            {entries.map((e) => {
              const name = ko ? e.name[1] : e.name[0];
              return (
                <EntryRow
                  key={e.id}
                  image={imageOf(e.id)}
                  name={e.count > 1 ? (ko ? `${name} ${e.count}종` : `${name} (${e.count} kinds)`) : name}
                  altName={ko && e.name[0] !== name ? e.name[0] : undefined}
                  href={entryHref(e.id, p)}
                />
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

export function UpdatesContent({ lang }: { lang: SeoLang }) {
  const p = prefixOf(lang);
  const listLd = itemListLd(
    L.updates[lang],
    `${p}${PATH}`,
    updateViews.flatMap((v) => [...v.recipes, ...v.trades]).map((i) => ({
      name: itemName(i, lang),
      path: itemHref(i.id, p) ?? `${p}${PATH}`,
      image: `/images/game-items/${i.image}`,
    })),
    lang,
  );
  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={listLd} />
      <header className="border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href={`${p}/`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            {L.backHome[lang]}
          </Link>
          <span className="text-xs text-muted-foreground">{L.updates[lang]}</span>
        </div>
        <Breadcrumb lang={lang} trail={[{ name: L.browseAll[lang], path: `${p}/browse` }, { name: L.updates[lang] }]} />
      </header>
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="space-y-3">
          <h1 className="text-2xl font-bold">
            {lang === "ko" ? "굶지마 투게더 업데이트: 새 제작법과 아이템" : "DST Updates: New Recipes & Items"}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{L.updatesIntro[lang]}</p>
        </section>
        <AdSlot variant="top" />
        {updateViews.map((v) => <UpdateSection key={v.update.buildId} view={v} lang={lang} />)}
        <DataSourceNote kind="extracted" lang={lang} />
      </main>
    </div>
  );
}

export function buildUpdatesMetadata(lang: SeoLang): Metadata {
  const latest = updateViews[0];
  const month = monthOf(latest.update.date, lang);
  const names = [...latest.recipes, ...latest.trades].slice(0, 4).map((i) => itemName(i, lang)).join(", ");
  const n = latest.recipes.length + latest.trades.length + latest.foods.length;
  return lang === "ko"
    ? pageMetadata(
        `굶지마 투게더 업데이트 — 새 제작법·아이템 (${month})`,
        `굶지마 투게더 ${month} 업데이트의 새 제작법 ${n}개와 재료가 바뀐 거래, 새 아이템 목록입니다. ${names} 등.`,
        PATH,
        latest.recipes[0]?.image ?? "wintersfeastoven.png",
        lang,
      )
    : pageMetadata(
        `DST Update ${month} — New Recipes & Items`,
        `What the ${month} Don't Starve Together update added: ${n} new recipes, changed costs and new items, including ${names}.`,
        PATH,
        latest.recipes[0]?.image ?? "wintersfeastoven.png",
        lang,
      );
}
