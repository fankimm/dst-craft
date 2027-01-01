// 실행: node --test scripts/install-card.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { countShown, countVisit, isCardDue, isInAppBrowser, isIosDevice, parseInstallCard } from "../src/lib/install-card.ts";

const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

test("첫날은 몇 번을 열어도 안 뜨고, 다른 날 다시 오면 뜬다", () => {
  let s = countVisit(countVisit(parseInstallCard(null), "2027-01-01"), "2027-01-01");
  assert.equal(s.visits, 1);
  assert.equal(isCardDue(s, "2027-01-01"), false);
  s = countVisit(s, "2027-01-09");
  assert.equal(isCardDue(s, "2027-01-09"), true);
});
test("사흘 보이고 나면 그만, 셋째 날 안에서는 계속 보인다", () => {
  let s = countVisit(parseInstallCard(null), "2027-01-01");
  for (const d of ["2027-01-02", "2027-01-03", "2027-01-04"]) {
    s = countVisit(s, d);
    assert.equal(isCardDue(s, d), true);
    s = countShown(countShown(s, d), d);
    assert.equal(isCardDue(s, d), true);
  }
  assert.equal(s.shown, 3);
  assert.equal(isCardDue(countVisit(s, "2027-01-05"), "2027-01-05"), false);
});
test("닫으면 끝, 깨진 저장값은 처음 온 것으로", () => {
  const s = { ...countVisit(countVisit(parseInstallCard(null), "a"), "b"), done: true };
  assert.equal(isCardDue(s, "b"), false);
  assert.deepEqual(parseInstallCard(JSON.stringify(s)), s);
  for (const raw of ["{", "1", "null", '{"visits":"x"}']) assert.equal(parseInstallCard(raw).visits, 0);
});
test("기기 판별", () => {
  assert.equal(isIosDevice(IOS, 5), true);
  assert.equal(isIosDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15", 5), true);
  assert.equal(isIosDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15", 0), false);
  assert.equal(isInAppBrowser(`${IOS} Version/18.5 Mobile/15E148 Safari/604.1`), false);
  assert.equal(isInAppBrowser(`${IOS} CriOS/140.0 Mobile/15E148 Safari/604.1`), false);
  assert.equal(isInAppBrowser(`${IOS} Mobile/15E148 KAKAOTALK 11.0.0`), true);
  assert.equal(isInAppBrowser(`${IOS} Mobile/15E148`), true);
});
