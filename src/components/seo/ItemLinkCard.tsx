import Link from "next/link";
import type { allItems } from "@/data/items";
import { ko } from "@/data/locales/ko";
import { canonicalForItem } from "@/lib/slug";
import type { SeoLang } from "./labels";

/** 제작 아이템 페이지로 가는 카드 — 아이콘 + 이름(한국어 페이지는 영문 이름도). 2~3열 그리드에 넣는다 (#228) */
export function ItemLinkCard({ item, lang }: { item: (typeof allItems)[number]; lang: SeoLang }) {
  const primary = lang === "ko" ? (ko.items[item.id]?.name ?? item.name) : item.name;
  const secondary = lang === "ko" ? item.name : null;
  return (
    <Link
      href={`${lang === "ko" ? "/ko" : ""}/item/${canonicalForItem(item.id)}`}
      className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 hover:border-ring transition-colors"
    >
      <img src={`/images/game-items/${item.image}`} alt={primary} className="size-10 object-contain shrink-0" loading="lazy" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-foreground leading-tight truncate">{primary}</p>
        {secondary && secondary !== primary && (
          <p className="text-[10px] text-muted-foreground truncate">{secondary}</p>
        )}
      </div>
    </Link>
  );
}
