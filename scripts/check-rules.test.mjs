// node --test scripts/check-rules.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkClaudeMdSize,
  bossImageSourceViolation,
  bossImageHtmlViolations,
  koLangViolation,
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
