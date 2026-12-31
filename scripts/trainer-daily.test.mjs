// 실행: node --test scripts/trainer-daily.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { DAILY_CONFIG, addRecord, dailySeed, dayOf, isDailyRound, previousDay, streakOf } from "../src/lib/trainer-daily.ts";

test("날짜와 seed", () => {
  assert.equal(dayOf(new Date(2027, 0, 1, 0, 0)), "2027-01-01");
  assert.equal(dayOf(new Date(2027, 0, 1, 23, 59)), "2027-01-01");
  assert.equal(dailySeed("2027-01-01"), 20270101);
  assert.equal(previousDay("2027-01-01"), "2026-12-31");
  assert.equal(previousDay("2028-03-01"), "2028-02-29");
});
test("연속 일수: 오늘 안 했으면 어제까지, 하루 비면 끊긴다", () => {
  const r = { "2026-12-29": 10, "2026-12-31": 50, "2027-01-01": 80 };
  assert.equal(streakOf(r, "2027-01-01"), 2);
  assert.equal(streakOf(r, "2027-01-02"), 2);
  assert.equal(streakOf(r, "2027-01-03"), 0);
  assert.equal(streakOf({}, "2027-01-01"), 0);
});
test("하루의 첫 결과만 남는다", () => {
  const r = addRecord({}, "2027-01-01", 40);
  assert.equal(addRecord(r, "2027-01-01", 100), r);
  assert.deepEqual(r, { "2027-01-01": 40 });
});
test("오래된 기록부터 지운다", () => {
  let r = {}, day = "2027-01-01";
  for (let i = 0; i < 410; i++) { r = addRecord(r, day, 1); day = previousDay(day); }
  assert.equal(Object.keys(r).length, 400);
  assert.ok("2027-01-01" in r);
});
test("설정이 다르거나 다른 날이면 오늘의 라운드가 아니다", () => {
  const round = { seed: 20270101, config: { ...DAILY_CONFIG } };
  assert.ok(isDailyRound(round, "2027-01-01"));
  assert.ok(!isDailyRound(round, "2027-01-02"));
  assert.ok(!isDailyRound({ ...round, config: { ...DAILY_CONFIG, timeLimit: 0 } }, "2027-01-01"));
});
