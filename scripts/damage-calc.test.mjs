import { test } from "node:test";
import assert from "node:assert/strict";
import { calcHits, FIGHTERS } from "../src/lib/damage-calc.ts";

const who = (id) => FIGHTERS.find((f) => f.id === id);
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);
const plain = who("default");

test("기본: 창으로 체력 4000", () => {
  assert.deepEqual(calcHits({ damage: 34 }, { health: [4000] }, plain, {}), { perHit: 34, hits: 118 });
});
test("소수 오차로 한 대 더 세지 않는다", () => {
  assert.equal(calcHits({ damage: 42.5 }, { health: [850] }, who("wendy"), { chili: true }).hits, Math.ceil(850 / 38.25));
  assert.equal(calcHits({ damage: 59.5 }, { health: [5950] }, plain, { chili: true, helmet: "wagpunkhat" }).hits, 70);
});
test("차원 존재는 일반 피해만 줄인다", () => {
  near(calcHits({ damage: 68 }, { health: [6000], planar: true }, plain, {}).perHit, (Math.sqrt(68 * 4 + 64) - 8) * 4);
  near(calcHits({ damage: 38, planar: 30 }, { health: [6000], planar: true }, who("wolfgang-mighty"), {}).perHit, (Math.sqrt(76 * 4 + 64) - 8) * 4 + 30);
});
test("뇌전창은 젖은 적에게만 1.5배, 전기 버프를 먹어도 마른 적에겐 1배", () => {
  const w = { damage: 59.5, electric: { dry: 1, wet: 1.5, wetOnly: true } };
  near(calcHits(w, { health: [1] }, plain, { jelly: true }).perHit, 59.5);
  near(calcHits(w, { health: [1] }, plain, { wet: true }).perHit, 89.25);
  near(calcHits(w, { health: [1], electricImmune: true }, plain, { wet: true }).perHit, 59.5);
});
test("공허의 두건: 첫 대부터 한 칸씩 쌓인다", () => {
  const w = { damage: 38, planar: 18, set: "voidclothhat", shadowItem: true, vs: { align: "lunar", mult: 1.1 } };
  // 41.8 + 23 + 4n → 68.8, 72.8, 76.8, 80.8, 84.8, 88.8
  const r = calcHits(w, { health: [68.8 + 72.8] }, plain, { helmet: "voidclothhat" });
  assert.equal(r.hits, 2);
  near(r.perHit, 88.8);
  near(calcHits(w, { health: [1], align: "lunar" }, plain, { helmet: "voidclothhat" }).perHit, 88.8 * 1.1);
});
test("체력 단계 사이로 남은 피해가 넘어가지 않는다", () => {
  assert.equal(calcHits({ damage: 60 }, { health: [100, 100] }, plain, {}).hits, 4);
});
test("늙은 완다는 그림자 무기만 세진다", () => {
  near(calcHits({ damage: 68, shadowItem: true }, { health: [1] }, who("wanda-old"), {}).perHit, 119);
  near(calcHits({ damage: 34 }, { health: [1] }, who("wanda-old"), {}).perHit, 17);
});
