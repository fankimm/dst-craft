import type { ReactNode } from "react";
import Link from "next/link";
import { itemHref } from "@/lib/catalog-slug";
import { itemDesc, itemNameWithYield } from "@/lib/i18n";
import type { CraftingItem } from "@/lib/types";
import { L, type SeoLang } from "./labels";
import { MaterialInline } from "./MaterialInline";

/** 목록 한 줄 — 아이콘, 이름(링크), 원문 이름, 설명, 아래에 재료 등 (#234). `<ul className={ENTRY_LIST}>` 안에 넣는다 */
export function EntryRow({
  id,
  image,
  name,
  altName,
  href,
  desc,
  children,
}: {
  id?: string;
  image?: string;
  name: string;
  altName?: string;
  href?: string;
  desc?: string;
  children?: ReactNode;
}) {
  return (
    <li id={id} className="flex scroll-mt-4 gap-3 px-3 py-3 target:bg-muted">
      {image ? (
        <img src={`/images/game-items/${image}`} alt="" className="size-11 shrink-0 object-contain" loading="lazy" />
      ) : (
        <span className="size-11 shrink-0" aria-hidden />
      )}
      <div className="min-w-0 self-center">
        <h3 className="text-sm font-semibold leading-tight">
          {href ? <Link href={href} className="hover:underline">{name}</Link> : name}
          {altName && altName !== name && (
            <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">{altName}</span>
          )}
        </h3>
        {desc && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{desc}</p>}
        {children && (
          <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-foreground/80">{children}</p>
        )}
      </div>
    </li>
  );
}

export const ENTRY_LIST = "divide-y divide-border/50 rounded-lg border border-border bg-surface";

/** 제작 아이템 한 줄 — 설명과 재료·비용 */
export function RecipeRow({ item, lang, routePrefix }: { item: CraftingItem; lang: SeoLang; routePrefix: string }) {
  const name = itemNameWithYield(item, lang);
  const costs = [
    { amount: item.healthCost, label: L.healthCost[lang] },
    { amount: item.sanityCost, label: L.sanityCost[lang] },
  ].filter((c) => c.amount);
  return (
    <EntryRow
      id={item.id}
      image={item.image}
      name={name}
      altName={lang === "ko" && itemNameWithYield(item, "en") !== name ? item.name : undefined}
      href={itemHref(item.id, routePrefix)}
      desc={itemDesc(item, lang)}
    >
      <MaterialInline list={item.materials} lang={lang} routePrefix={routePrefix} />
      {costs.map((c) => (
        <span key={c.label} className="tabular-nums">{c.label} {c.amount}</span>
      ))}
    </EntryRow>
  );
}
