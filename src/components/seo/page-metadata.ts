import type { Metadata } from "next";
import type { SeoLang } from "./labels";

const SITE_URL = "https://www.dstcraft.com";

/** 한·영 짝이 있는 정적 페이지의 메타데이터 — canonical·hreflang·og를 한 번에. `path`는 영어 주소 (#234) */
export function pageMetadata(title: string, description: string, path: string, image: string, lang: SeoLang): Metadata {
  const enUrl = `${SITE_URL}${path}`;
  const koUrl = `${SITE_URL}/ko${path}`;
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
      images: [{ url: `${SITE_URL}/images/game-items/${image}` }],
    },
  };
}
