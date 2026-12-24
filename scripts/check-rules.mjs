#!/usr/bin/env node
// 프로젝트 규칙을 문장 대신 코드로 막는 검사 (#203).
//
// CLAUDE.md에 "~할 것 / ~하지 말 것"을 더하는 대신, 기계가 판정할 수 있는 규칙은 여기에 둔다.
// `npm run build`가 두 번 부른다 — 빌드 전(소스 검사)과 빌드 후(`--out`, 산출물 검사).
// 하나라도 어기면 exit 1 → 빌드·배포가 멈춘다 (배포 실패는 autopilot-watch가 알린다).
//
//   node scripts/check-rules.mjs          # 소스 검사
//   node scripts/check-rules.mjs --out    # 빌드 산출물(out/) 검사
//   node --test scripts/check-rules.test.mjs
//
// 규칙을 더할 땐: 판정 함수를 export 하고, 테스트에 "어긴 예가 잡힌다"를 같이 넣는다.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");

// ── 규칙 1: CLAUDE.md 상한 ────────────────────────────────────────────────
// 지시문이 길어질수록 다 지키지 못한다. 넘으면 새 문장을 더하지 말고
// 가끔만 필요한 내용은 docs/ 로, 판정 가능한 규칙은 이 파일의 검사로 옮긴다.
// (#203 직후 178줄·19KB. 상한은 여유분 포함)
export const CLAUDE_MD_LIMITS = { lines: 220, bytes: 24_000 };

export function checkClaudeMdSize(text, limits = CLAUDE_MD_LIMITS) {
  const lines = text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
  const bytes = Buffer.byteLength(text);
  const out = [];
  if (lines > limits.lines) out.push(`CLAUDE.md가 ${lines}줄 (상한 ${limits.lines}줄)`);
  if (bytes > limits.bytes) out.push(`CLAUDE.md가 ${bytes}바이트 (상한 ${limits.bytes}바이트)`);
  return out.map((m) => `${m} — 문장을 더하지 말고 docs/ 문서나 scripts/check-rules.mjs 검사로 옮길 것`);
}

// ── 규칙 2: 보스 이미지는 축소본으로 그린다 ───────────────────────────────
// 원본 PNG는 2MB가 넘는데 화면 표시는 최대 80px이다 (#88). 화면에 그릴 땐
// `bossImageSrc()` / `bossThumbPath()` (src/lib/asset-path.ts)를 거친다.
// OG·schema.org 메타데이터는 원본을 쓴다 — 그건 <img>가 아니라서 여기 안 걸린다.

/** 소스 한 줄: 이미지 속성에 보스 원본 경로를 축소 함수 없이 넣었는가 */
export function bossImageSourceViolation(line) {
  const attr = /\b(?:src|imageSrc|iconPath)=\{([^\n]*)/.exec(line);
  if (!attr) return false;
  if (!/images\/bosses\//.test(attr[1])) return false;
  return !/\b(?:bossImageSrc|bossThumbPath)\(/.test(attr[1]);
}

/** 빌드된 HTML: <img>가 보스 원본 PNG를 직접 가리키는 src 목록 */
export function bossImageHtmlViolations(html) {
  const found = [];
  for (const m of html.matchAll(/<img\b[^>]*?\bsrc="([^"]*\/images\/bosses\/[^"/]+\.png)"/gi)) {
    found.push(m[1]);
  }
  return found;
}

// ── 규칙 3: 한국어 페이지의 <html lang>은 ko ─────────────────────────────
// 루트 레이아웃이 하나라 정적 HTML은 lang="en"으로 나온다. scripts/fix-ko-lang.mjs가
// 빌드 뒤에 고친다 (#225). 그 단계가 빠지면 여기서 잡는다.

/** 빌드된 HTML 한 장: out 기준 경로가 한국어 페이지인데 lang이 ko가 아닌가 */
export function koLangViolation(relPath, html) {
  const p = relPath.split("\\").join("/");
  if (p !== "ko.html" && !p.startsWith("ko/")) return false;
  const m = /<html\b[^>]*\blang="([^"]*)"/.exec(html);
  return !m || m[1] !== "ko";
}

// ── 규칙 4: 보스 전리품은 전부 게임 이름표에 있다 ─────────────────────────
// 전리품 이름은 src/data/boss-loot-names.ts(scripts/extract-item-names.py 생성)에서만 온다.
// bosses.ts에 전리품을 더하고 이름표를 다시 만들지 않으면 화면에 내부 id가 나간다 (#237).

/** bosses.ts에 있는데 이름표에 없는 전리품 id (도면은 본 아이템 이름, 스케치는 sketches.ts가 만든다) */
export function bossLootNameMissing(bossesSrc, namesSrc) {
  const ids = new Set(
    [...bossesSrc.matchAll(/\bitem: "([a-z0-9_]+)"/g)]
      .map((m) => m[1].replace(/_blueprint$/, ""))
      .filter((id) => !id.endsWith("_sketch")),
  );
  const named = new Set([...namesSrc.matchAll(/^  ([a-z0-9_]+): \[/gm)].map((m) => m[1]));
  return [...ids].filter((id) => !named.has(id)).sort();
}

// ── 규칙 5: 보스 전리품은 전부 그림 파일이 있다 ───────────────────────────
// lootImage()는 `<id>.png`를 그대로 가리킨다. 게임이 변형 이름(_1~_3)으로만 갖고 있는 그림은
// 추출해도 `<id>.png`가 생기지 않아 화면에 깨진 그림이 나간다 (#228, 조개 종 2종).

/** bosses.ts에 있는데 그림이 없는 전리품 id (도면은 본 아이템 그림, 스케치 아이콘은 sketches.ts가 고른다) */
export function bossLootImageMissing(bossesSrc, hasImage) {
  const ids = new Set(
    [...bossesSrc.matchAll(/\bitem: "([a-z0-9_]+)"/g)]
      .map((m) => m[1].replace(/_blueprint$/, ""))
      .filter((id) => !id.endsWith("_sketch")),
  );
  return [...ids].filter((id) => !hasImage(id)).sort();
}

// ── 규칙 6: 한국어 페이지 문장에 기계 냄새가 남지 않는다 ─────────────────
// 조사 병기("미트볼을(를)")와 번역 안 된 요리 조건("Meat, No Inedible")이 오래 나가 있었다 (#227).
// 조사는 seo-text.ts의 pp(), 요리 조건은 cook-text.ts의 requirementsKo()를 거친다.

/** 한국어 페이지의 화면 글자·JSON-LD에서 조사 병기나 영어 요리 조건을 찾는다 */
export function koTextViolation(relPath, html) {
  const p = relPath.split("\\").join("/");
  if (!p.startsWith("ko/")) return null;
  const particle = /[^\s<>"]*(?:을\(를\)|은\(는\)|이\(가\)|와\(과\))/.exec(html);
  if (particle) return `조사 병기 "${particle[0]}"`;
  if (p.startsWith("ko/food/")) {
    const raw = /\bNo (?:Meat|Veggie|Fruit|Fish|Egg|Sweetener|Monster|Inedible|Frozen|Dairy|Fat|Magic)\b|재료(?:가 필요합니다)?: [A-Z][a-z]+/.exec(html);
    if (raw) return `번역 안 된 요리 조건 "${raw[0]}"`;
  }
  return null;
}

// ── 규칙 7: 색인되는 페이지는 h1과 og:image가 있다 ──────────────────────
// 홈에 h1이 없었고, 목록 페이지는 `openGraph`에 images를 빼먹어 공유 그림이 사라져 있었다 (#232).
// 홈 h1은 seo/HomeIntro, 대표 그림이 없는 페이지는 lib/og.ts의 DEFAULT_OG_IMAGES를 쓴다.

/** 사용자용이 아닌 화면(개발·통계·오류) — 검색 대상이 아니다 */
const NOT_INDEXED = /^(?:404|_not-found|stats|debug|releases|blueprints|item-stats|bosses|skill-icons|flip-board|damage-calc|stats-card)(?:\.html|\/index\.html)$|^dev\//;

/** 빌드된 HTML 한 장에 빠진 것 ("h1" | "og:image") 목록 */
export function pageBasicsMissing(relPath, html) {
  const p = relPath.split("\\").join("/");
  if (NOT_INDEXED.test(p) || /<meta name="robots" content="[^"]*noindex/.test(html)) return [];
  const out = [];
  if (!/<h1[\s>]/.test(html)) out.push("h1");
  if (!/<meta property="og:image" content="[^"]+"/.test(html)) out.push("og:image");
  return out;
}

// ── 규칙 8: 요리솥 "가능한 요리" 표가 레시피·재료 목록과 맞는다 ───────────
// 어긋나면 엔진이 표를 버리고 전수 계산으로 돌아간다 — 틀리진 않지만 화면이 0.3초씩 멈추고
// 재료 페이지 빌드가 몇 분씩 걸린다. 운영 빌드는 조용히 통과해서 배포가 늘어진 뒤에야 알았다 (#245).
export function reachableTableStale(recipesSrc, ingredientsSrc, tableSrc) {
  const ids = (src) => [...src.matchAll(/\bid: "([^"]+)"/g)].map((m) => m[1]);
  const listed = JSON.parse(`[${/recipeIds: \[(.*?)\]/s.exec(tableSrc)?.[1] ?? ""}]`);
  const recipes = ids(recipesSrc);
  if (recipes.length !== listed.length || recipes.some((id, i) => id !== listed[i])) return "레시피 목록이 다르다";
  // 재료마다 요리솥·휴대용 요리솥 두 줄
  const missing = ids(ingredientsSrc).filter((id) => tableSrc.split(`"${id}": "`).length !== 3);
  return missing.length ? `표에 없는 재료: ${missing.slice(0, 5).join(", ")}` : null;
}

// ── 실행 ──────────────────────────────────────────────────────────────────
function walk(dir, exts, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, exts, acc);
    else if (exts.some((x) => e.name.endsWith(x))) acc.push(p);
  }
  return acc;
}

function checkSource() {
  // CLAUDE.md가 없는 빌드 환경(.vercelignore 등)에서는 이 규칙만 건너뛴다
  const claudeMd = join(ROOT, "CLAUDE.md");
  const problems = existsSync(claudeMd) ? [...checkClaudeMdSize(readFileSync(claudeMd, "utf8"))] : [];
  const files = walk(join(ROOT, "src"), [".tsx"]);
  for (const f of files) {
    readFileSync(f, "utf8").split("\n").forEach((line, i) => {
      if (bossImageSourceViolation(line)) {
        problems.push(
          `${relative(ROOT, f)}:${i + 1} 보스 이미지를 원본 경로로 그린다 — bossImageSrc()/bossThumbPath()를 쓸 것`,
        );
      }
    });
  }
  const bossesSrc = readFileSync(join(ROOT, "src/data/bosses.ts"), "utf8");
  const lootIds = new Set([...bossesSrc.matchAll(/\bitem: "([a-z0-9_]+)"/g)].map((m) => m[1]));
  // 검사가 헛돌지 않는지: 전리품이 실제로 읽혀야 한다
  if (lootIds.size < 50) problems.push(`bosses.ts에서 전리품을 ${lootIds.size}개만 읽었다 — 데이터 형식이 바뀌었는지 확인할 것`);
  const missing = bossLootNameMissing(bossesSrc, readFileSync(join(ROOT, "src/data/boss-loot-names.ts"), "utf8"));
  if (missing.length) {
    problems.push(`보스 전리품 ${missing.length}개가 이름표에 없다 (${missing.slice(0, 5).join(", ")}) — python3 scripts/extract-item-names.py 를 다시 돌릴 것`);
  }
  const noImage = bossLootImageMissing(bossesSrc, (id) => existsSync(join(ROOT, `public/images/game-items/${id}.png`)));
  if (noImage.length) problems.push(`보스 전리품 ${noImage.length}개의 그림이 없다 (${noImage.slice(0, 5).join(", ")}) — public/images/game-items/<id>.png 를 게임에서 추출해 넣을 것`);
  const src = (f) => readFileSync(join(ROOT, "src/data", f), "utf8");
  const stale = reachableTableStale(src("recipes.ts"), src("cookpot-ingredients.ts"), src("cookpot-reachable.ts"));
  if (stale) problems.push(`src/data/cookpot-reachable.ts — ${stale}. NODE_ENV=production node --import ./scripts/ts-import-hooks.mjs ./scripts/generate-cookpot-reachable.mts 로 다시 만들 것 (1~4분)`);
  return { problems, scanned: `CLAUDE.md + src/**/*.tsx ${files.length}개 + 보스 전리품 ${lootIds.size}종` };
}

function checkOut() {
  const outDir = join(ROOT, "out");
  if (!existsSync(outDir)) return { problems: ["out/ 이 없다 — 빌드 뒤에 돌릴 것"], scanned: "out/ 없음" };
  const files = walk(outDir, [".html"]);
  // 검사가 헛돌지 않는지: 보스 페이지가 실제로 스캔 대상에 있어야 한다
  const bossPages = files.filter((f) => /[\\/]boss[\\/]/.test(f)).length;
  const problems = [];
  const koPages = files.filter((f) => /^ko([\\/]|\.html$)/.test(relative(outDir, f))).length;
  if (koPages === 0) problems.push("out/ 에 한국어 페이지(ko/)가 하나도 없다 — 검사 대상 경로가 바뀌었는지 확인할 것");
  if (bossPages === 0) problems.push("out/ 에 보스 페이지(boss/)가 하나도 없다 — 검사 대상 경로가 바뀌었는지 확인할 것");
  for (const f of files) {
    const html = readFileSync(f, "utf8");
    if (koLangViolation(relative(outDir, f), html)) {
      problems.push(`${relative(ROOT, f)} 한국어 페이지인데 <html lang>이 ko가 아니다 — scripts/fix-ko-lang.mjs가 빌드에서 돌았는지 확인할 것`);
    }
    const koText = koTextViolation(relative(outDir, f), html);
    if (koText) problems.push(`${relative(ROOT, f)} ${koText} — seo-text.ts의 pp() / cook-text.ts의 requirementsKo()를 쓸 것`);
    const basics = pageBasicsMissing(relative(outDir, f), html);
    if (basics.length) problems.push(`${relative(ROOT, f)} ${basics.join("·")} 없음 — 규칙 7 주석 참조`);
    const hits = bossImageHtmlViolations(html);
    if (hits.length) {
      problems.push(`${relative(ROOT, f)} <img>가 보스 원본을 직접 가리킨다: ${[...new Set(hits)].slice(0, 3).join(", ")}`);
    }
  }
  return { problems, scanned: `out/**/*.html ${files.length}개 (보스 페이지 ${bossPages}개, 한국어 페이지 ${koPages}개)` };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { problems, scanned } = process.argv.includes("--out") ? checkOut() : checkSource();
  if (problems.length) {
    console.error(`✗ check-rules: ${problems.length}건 (${scanned})`);
    for (const p of problems.slice(0, 40)) console.error(`  - ${p}`);
    if (problems.length > 40) console.error(`  … 외 ${problems.length - 40}건`);
    process.exit(1);
  }
  console.log(`✓ check-rules: 이상 없음 (${scanned})`);
}
