import { supportedLocales } from "@/lib/i18n";
import { JsonLd } from "./JsonLd";
import type { SeoLang } from "./labels";

const SITE_URL = "https://www.dstcraft.com";

const TEXT = {
  en: {
    heading: "Don't Starve Together Crafting & Cooking Guide",
    intro: `Look up every Don't Starve Together (DST) crafting recipe and its materials, test ingredient combinations in the Crock Pot simulator, plan character skill trees, and check boss loot, farming combos, quest checklists and console commands. Free and available in ${supportedLocales.length} languages.`,
  },
  ko: {
    heading: "굶지마 투게더 제작·요리 가이드",
    intro: `굶지마 투게더(Don't Starve Together)의 모든 제작법과 재료를 찾고, 요리솥 시뮬레이터로 재료 조합을 확인하고, 캐릭터 스킬트리를 짜 볼 수 있어요. 보스 전리품, 농사 조합, 퀘스트 체크리스트, 콘솔 명령어도 있어요. 무료이고 ${supportedLocales.length}개 언어를 지원해요.`,
  },
} as const;

/**
 * 홈(`/`·`/ko`)의 h1과 소개 문단, WebApplication JSON-LD (#232).
 * 홈은 앱 화면이라 보이는 제목이 없다 — 스크린 리더와 자바스크립트를 안 돌리는 크롤러가 읽는다.
 * `AppShell` 앞에 둔다. 언어 수는 `supportedLocales`에서만 센다.
 */
export function HomeIntro({ lang }: { lang: SeoLang }) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Don't Craft Without Recipes",
          alternateName: "DST Crafting & Cooking Guide",
          url: lang === "ko" ? `${SITE_URL}/ko` : SITE_URL,
          description: TEXT[lang].intro,
          applicationCategory: "GameApplication",
          operatingSystem: "All",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          inLanguage: supportedLocales.map((l) => l.replace("_", "-")),
        }}
      />
      <header className="sr-only">
        <h1>{TEXT[lang].heading}</h1>
        <p>{TEXT[lang].intro}</p>
      </header>
    </>
  );
}
