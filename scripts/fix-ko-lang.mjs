#!/usr/bin/env node
// 빌드된 한국어 페이지(out/ko.html, out/ko/**)의 <html lang>을 ko로 바꾼다 (#225).
//
// 루트 레이아웃이 하나라 정적 HTML은 전부 lang="en"으로 나온다. 브라우저에서는 인라인
// 스크립트가 고치지만 자바스크립트를 안 돌리는 크롤러는 한국어 본문을 영어 페이지로 본다.
// `npm run build`가 next build 뒤에 돌리고, check-rules --out 이 결과를 검사한다.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out");

function walk(dir, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const files = [];
if (existsSync(join(OUT, "ko.html"))) files.push(join(OUT, "ko.html"));
if (existsSync(join(OUT, "ko"))) walk(join(OUT, "ko"), files);
if (files.length === 0) {
  console.error("✗ fix-ko-lang: out/ko 가 없다 — next build 뒤에 돌릴 것");
  process.exit(1);
}
let changed = 0;
for (const f of files) {
  const html = readFileSync(f, "utf8");
  const next = html.replace(/<html lang="en"/, '<html lang="ko"');
  if (next !== html) {
    writeFileSync(f, next);
    changed++;
  }
}
console.log(`✓ fix-ko-lang: ${changed}/${files.length}개 페이지를 lang="ko"로`);
