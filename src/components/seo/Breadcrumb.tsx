import Link from "next/link";
import type { SeoLang } from "./labels";
import { JsonLd } from "./JsonLd";

const SITE_URL = "https://www.dstcraft.com";

export interface Crumb {
  name: string;
  /** 사이트 내 경로 (`/ko/...` 포함). 현재 페이지(마지막)는 비운다 */
  path?: string;
}

/**
 * 상세 페이지 경로 표시 + BreadcrumbList JSON-LD (#228). `<header>` 안, 윗줄 아래에 둔다.
 * 첫 칸(홈)은 여기서 붙인다. `#`이 든 칸은 같은 문서의 앵커라 화면에만 보이고 JSON-LD에서는 뺀다.
 */
export function Breadcrumb({ trail, lang }: { trail: Crumb[]; lang: SeoLang }) {
  const crumbs: Crumb[] = [{ name: "dstcraft.com", path: lang === "ko" ? "/ko/" : "/" }, ...trail];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs
      .filter((c) => !c.path?.includes("#"))
      .map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        ...(c.path ? { item: `${SITE_URL}${c.path}` } : {}),
      })),
  };
  return (
    <nav aria-label={lang === "ko" ? "현재 위치" : "Breadcrumb"} className="max-w-2xl mx-auto mt-2">
      <JsonLd data={ld} />
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
        {crumbs.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5 min-w-0">
            {i > 0 && <span aria-hidden="true">›</span>}
            {c.path ? (
              <Link href={c.path} className="hover:text-foreground transition-colors">
                {c.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground truncate">
                {c.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
