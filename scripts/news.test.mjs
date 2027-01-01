// 실행: node --test scripts/news.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { markSeen, newsOf, parseNewsSeen } from "../src/lib/news.ts";

test("처음 온 사람(기록 없음·깨짐)은 지금 소식을 본 것으로 친다", () => {
  for (const raw of [null, "{", "1", '{"tab":1}']) {
    assert.deepEqual(parseNewsSeen(raw, "0.70"), { tab: "0.70", page: "0.70" });
  }
});
test("기능 버전이 오르면 안 본 것이 되고, 버그픽스 버전은 그대로다", () => {
  const s = parseNewsSeen('{"tab":"0.69","page":"0.69"}', newsOf("0.70.0"));
  assert.notEqual(s.tab, newsOf("0.70.0"));
  assert.equal(newsOf("0.70.0"), newsOf("0.70.12"));
});
test("설정을 열면 탭만, 릴리즈 노트를 열면 둘 다 본 것이 된다", () => {
  const s = { tab: "0.69", page: "0.69" };
  assert.deepEqual(markSeen(s, "tab", "0.70"), { tab: "0.70", page: "0.69" });
  assert.deepEqual(markSeen(s, "page", "0.70"), { tab: "0.70", page: "0.70" });
});
