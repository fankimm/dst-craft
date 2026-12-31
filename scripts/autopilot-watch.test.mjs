// node --test scripts/autopilot-watch.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkFeedback, checkHeartbeat, checkSitemap } from "./autopilot-watch.mjs";

const now = Date.parse("2026-12-03T03:00:00Z"); // 12/03 12:00 KST
const ok = { run: "2026-12-02T23:40:00Z", revenue: "2026-12-02", sync: "2026-12-02T23:35:00Z" };
const hb = (over) => JSON.stringify({ ...ok, ...over });

test("정상 하트비트는 문제 없음", () => {
  assert.deepEqual(checkHeartbeat(hb({}), now), []);
});
test("첫 회차 전(최근 줄이 그저께)은 정상", () => {
  assert.deepEqual(checkHeartbeat(hb({ revenue: "2026-12-01" }), now), []);
});
test("수익 줄이 이틀 넘게 안 생기면 알린다", () => {
  const p = checkHeartbeat(hb({ revenue: "2026-11-30" }), now);
  assert.equal(p.length, 1);
  assert.match(p[0], /수익 기록이 2026-11-30 이후/);
});
test("회차가 36시간 넘게 안 돌면 알린다", () => {
  assert.deepEqual(checkHeartbeat(hb({ run: "2026-12-01T15:30:00Z" }), now), []);
  assert.match(checkHeartbeat(hb({ run: "2026-12-01T14:00:00Z" }), now)[0], /회차가 37시간째/);
});
test("게임 업데이트 확인이 72시간 넘게 성공 못 하면 알린다", () => {
  assert.match(checkHeartbeat(hb({ sync: "2026-11-29T00:00:00Z" }), now)[0], /게임 업데이트 확인이 4일째/);
  assert.match(checkHeartbeat(hb({ sync: null }), now)[0], /성공한 기록이 없다/);
});
test("하트비트가 없거나 깨졌으면 알린다", () => {
  for (const raw of [undefined, "", "not json", "null"]) {
    assert.match(checkHeartbeat(raw, now)[0], /하트비트 없음/);
  }
});
test("답변 없는 피드백은 48시간 뒤부터, 답변·보류 건은 제외", () => {
  const old = now - 49 * 3600e3;
  const items = [
    { reply: "", status: "new", time: old },
    { reply: null, status: "new", time: now - 3600e3 },
    { reply: "답변", status: "new", time: old },
    { reply: "", status: "hold", time: old },
  ];
  assert.match(checkFeedback(items, now)[0], /피드백 1건/);
  assert.deepEqual(checkFeedback(items.slice(1), now), []);
});
test("sitemap 보정: 실패한 배포와 연속 전부 바뀜만 알린다", () => {
  assert.deepEqual(checkSitemap({ total: 3200, changed: 7, fullStreak: 0 }), []);
  assert.deepEqual(checkSitemap({ total: 3200, changed: 3200, fullStreak: 1 }), []);
  assert.match(checkSitemap({ total: 3200, changed: 3200, fullStreak: 3 })[0], /3번 연속/);
  assert.match(checkSitemap(null)[0], /실패했다/);
});
