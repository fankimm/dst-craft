/**
 * 대표 그림이 따로 없는 페이지(목록·정보)의 og:image (#232).
 * Next 메타데이터는 `openGraph`를 통째로 덮어쓴다 — 페이지가 `openGraph`를 적으면서 `images`를
 * 빼면 루트 레이아웃의 그림이 상속되지 않고 사라진다. 빌드 검사(check-rules 규칙 7)가 막는다.
 */
export const DEFAULT_OG_IMAGES = [
  {
    url: "/og-image.png",
    width: 1200,
    height: 630,
    alt: "Don't Craft Without Recipes — Don't Starve Together Crafting & Cooking Guide",
  },
];
