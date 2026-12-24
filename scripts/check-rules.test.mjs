// node --test scripts/check-rules.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkClaudeMdSize,
  bossImageSourceViolation,
  bossImageHtmlViolations,
  koLangViolation,
  koTextViolation,
  pageBasicsMissing,
  bossLootImageMissing,
  bossLootNameMissing,
  reachableTableStale,
} from "./check-rules.mjs";

test("CLAUDE.md 상한 — 넘으면 잡고, 안 넘으면 통과", () => {
  const limits = { lines: 3, bytes: 100 };
  assert.deepEqual(checkClaudeMdSize("a\nb\nc\n", limits), []);
  assert.equal(checkClaudeMdSize("a\nb\nc\nd\n", limits).length, 1);
  assert.equal(checkClaudeMdSize("x".repeat(101), limits).length, 1);
});

test("보스 이미지 소스 — 원본 경로를 그대로 넣으면 잡는다", () => {
  assert.equal(bossImageSourceViolation("<img src={`/images/bosses/${img}`} />"), true);
  assert.equal(bossImageSourceViolation("<img src={assetPath(`/images/bosses/${img}`)} />"), true);
  assert.equal(bossImageSourceViolation('imageSrc={"/images/bosses/deerclops.png"}'), true);
});

test("보스 이미지 소스 — 축소 함수를 거치거나 이미지 속성이 아니면 통과", () => {
  assert.equal(bossImageSourceViolation("<img src={bossImageSrc(`/images/bosses/${img}`)} />"), false);
  assert.equal(bossImageSourceViolation("icon={img ? bossThumbPath(`/images/bosses/${img}`) : undefined}"), false);
  // OG·schema 메타데이터는 원본을 쓴다
  assert.equal(bossImageSourceViolation("image: `${SITE_URL}/images/bosses/${images[0]}`,"), false);
  assert.equal(bossImageSourceViolation("<img src={assetPath(`/images/game-items/${icon}`)} />"), false);
});

test("빌드 HTML — <img>의 보스 원본만 잡는다", () => {
  assert.deepEqual(
    bossImageHtmlViolations('<img alt="x" src="/images/bosses/deerclops.png" class="a"/>'),
    ["/images/bosses/deerclops.png"],
  );
  assert.deepEqual(bossImageHtmlViolations('<img src="/images/bosses/thumb/deerclops.webp"/>'), []);
  assert.deepEqual(
    bossImageHtmlViolations('<meta property="og:image" content="https://www.dstcraft.com/images/bosses/deerclops.png"/>'),
    [],
  );
});

test("한국어 페이지 lang — ko가 아니면 잡고, 영어 페이지는 보지 않는다", () => {
  assert.equal(koLangViolation("ko/item/axe.html", '<!DOCTYPE html><html lang="en" class="x">'), true);
  assert.equal(koLangViolation("ko.html", '<html lang="en">'), true);
  assert.equal(koLangViolation("ko/item/axe.html", "<html>"), true);
  assert.equal(koLangViolation("ko/item/axe.html", '<html lang="ko" class="x">'), false);
  assert.equal(koLangViolation("item/axe.html", '<html lang="en">'), false);
  assert.equal(koLangViolation("kofi.html", '<html lang="en">'), false);
});

test("보스 전리품 이름표 — 이름표에 없는 id만 잡는다 (도면은 본 아이템, 스케치는 제외)", () => {
  const bosses = `{ item: "meat", chance: 1 }, { item: "townportal_blueprint", chance: 1 }, { item: "chesspiece_x_sketch", chance: 1 }, { item: "newthing", chance: 1 }`;
  const names = `export const bossLootNames = {\n  meat: ["Meat", "고기"],\n  townportal: ["The Lazy Deserter", "게으른 도망자"],\n};\n`;
  assert.deepEqual(bossLootNameMissing(bosses, names), ["newthing"]);
  assert.deepEqual(bossLootNameMissing(bosses, names + `  newthing: ["New", "새것"],\n`), []);
});

test("보스 전리품 그림 — 파일이 없는 id만 잡는다 (도면은 본 아이템, 스케치는 제외)", () => {
  const bosses = `{ item: "meat", chance: 1 }, { item: "townportal_blueprint", chance: 1 }, { item: "chesspiece_x_sketch", chance: 1 }, { item: "shell", chance: 1 }`;
  const files = new Set(["meat", "townportal"]);
  assert.deepEqual(bossLootImageMissing(bosses, (id) => files.has(id)), ["shell"]);
  assert.deepEqual(bossLootImageMissing(bosses, () => true), []);
});

test("한국어 문장 — 조사 병기와 영어 요리 조건을 잡는다", () => {
  assert.match(koTextViolation("ko/item/axe.html", "<p>도끼은(는) 도구</p>"), /조사 병기/);
  assert.match(koTextViolation("ko/food/meatballs.html", "<p>고기, No Inedible</p>"), /요리 조건/);
  assert.match(koTextViolation("ko/food/jerky.html", "다음 재료가 필요합니다: Meat ×1."), /요리 조건/);
  assert.equal(koTextViolation("ko/food/meatballs.html", "<p>고기 (제외: 못먹는것)</p>"), null);
  assert.equal(koTextViolation("food/meatballs.html", "<p>Meat, No Inedible</p>"), null);
});

test("h1·og:image — 빠진 것만 잡고 색인 안 하는 화면은 보지 않는다", () => {
  const og = '<meta property="og:image" content="https://www.dstcraft.com/og-image.png"/>';
  assert.deepEqual(pageBasicsMissing("index.html", og), ["h1"]);
  assert.deepEqual(pageBasicsMissing("creatures.html", "<h1>x</h1>"), ["og:image"]);
  assert.deepEqual(pageBasicsMissing("creatures.html", `${og}<h1 class="a">x</h1>`), []);
  assert.deepEqual(pageBasicsMissing("stats.html", ""), []);
  assert.deepEqual(pageBasicsMissing("x.html", '<meta name="robots" content="noindex, nofollow"/>'), []);
});

test("규칙 8 — 가능한 요리 표가 레시피·재료와 어긋나면 잡는다", () => {
  const table = 'recipeIds: ["a","b"],\n cookpot: { "twigs": "00", },\n portablecookpot: { "twigs": "00", }';
  const ing = '{ id: "twigs" }';
  assert.equal(reachableTableStale('id: "a" id: "b"', ing, table), null);
  assert.match(reachableTableStale('id: "a" id: "b" id: "c"', ing, table), /레시피/);
  assert.match(reachableTableStale('id: "b" id: "a"', ing, table), /레시피/);
  assert.match(reachableTableStale('id: "a" id: "b"', ing + '{ id: "honey" }', table), /honey/);
});
