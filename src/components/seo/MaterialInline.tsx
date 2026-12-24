import Link from "next/link";
import { materials } from "@/data/materials";
import { materialHref } from "@/lib/catalog-slug";
import { materialName } from "@/lib/i18n";
import type { SeoLang } from "./labels";

/** 표·목록 안에 한 줄로 넣는 재료 — 작은 아이콘 + 이름 링크 + 개수 (#230 #234) */
export function MaterialInline({
  list,
  lang,
  routePrefix,
}: {
  list: { materialId: string; quantity: number }[];
  lang: SeoLang;
  routePrefix: string;
}) {
  return list.map((m) => {
    const mat = materials.find((x) => x.id === m.materialId)!;
    const label = materialName(mat, lang);
    const to = materialHref(m.materialId, routePrefix);
    return (
      <span key={m.materialId} className="inline-flex items-center gap-1">
        <img src={`/images/game-items/${mat.image}`} alt="" className="size-5 object-contain" loading="lazy" />
        {to ? (
          <Link href={to} className="underline decoration-dotted hover:text-foreground">{label}</Link>
        ) : (
          label
        )}
        <span className="tabular-nums">×{m.quantity}</span>
      </span>
    );
  });
}
