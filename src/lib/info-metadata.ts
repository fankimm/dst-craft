import type { Metadata } from "next";
import { DEFAULT_OG_IMAGES } from "@/lib/og";

const SITE_URL = "https://www.dstcraft.com";

/**
 * 정보 페이지(/about·/privacy·/terms)의 메타데이터 (#232).
 * 이 페이지들은 클라이언트 컴포넌트라 metadata를 내보낼 수 없어 각 폴더의 layout.tsx가 쓴다.
 * 한국어 주소가 따로 없으므로 hreflang은 넣지 않는다.
 */
export function infoPageMetadata(path: string, title: string, description: string): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, locale: "en_US", images: DEFAULT_OG_IMAGES },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
  };
}
