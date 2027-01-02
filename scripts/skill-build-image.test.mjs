// 실행: node --import ./scripts/ts-import-hooks.mjs --test scripts/skill-build-image.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildImageHeight, buildImageModel, wrapTwoLines } from "../src/lib/skill-build-image.ts";
import { skillTrees } from "../src/data/skill-trees/registry.ts";

const base = { circuitCounts: {}, unlimited: false, locale: "ko" };
const skillIds = (tree) => tree.nodes.filter((n) => n.icon).map((n) => n.id);

test("모든 캐릭터·스킬: 빠지는 스킬이 없고 그림 파일이 실제로 있다", () => {
  for (const tree of Object.values(skillTrees)) {
    const ids = skillIds(tree);
    for (const locale of ["ko", "en"]) {
      const m = buildImageModel({ ...base, locale, tree, activatedSkills: new Set(ids) });
      const entries = m.sections.flatMap((s) => s.entries);
      assert.equal(entries.length, ids.length, tree.characterId);
      for (const src of [m.portrait, ...entries.map((e) => e.icon)]) assert.ok(fs.existsSync(`public${src}`), src);
      assert.equal(new Set(m.sections.map((s) => s.name)).size, m.sections.length, `${tree.characterId}: 같은 이름의 갈래`);
      assert.ok(!m.subtitle.includes("{"));
    }
  }
});

test("WX-78은 장착한 회로와 개수도 들어간다. 다른 캐릭터에는 안 들어간다", () => {
  const counts = { wx78module_light: 2, wx78module_heat: 0 };
  const wx = skillTrees["wx-78"];
  const m = buildImageModel({ ...base, tree: wx, activatedSkills: new Set(skillIds(wx)), circuitCounts: counts });
  assert.equal(new Set(m.sections.map((s) => s.name)).size, m.sections.length, "회로 스킬 갈래와 제목이 같다");
  const circuits = m.sections.at(-1).entries;
  assert.equal(circuits.length, 1);
  assert.match(circuits[0].label, /×2$/);
  assert.ok(fs.existsSync(`public${circuits[0].icon}`));
  const wilson = skillTrees.wilson;
  const w = buildImageModel({ ...base, tree: wilson, activatedSkills: new Set([skillIds(wilson)[0]]), circuitCounts: counts });
  assert.equal(w.sections.length, 1);
});

test("스킬이 늘면 높이도 늘어난다", () => {
  const tree = skillTrees.wilson;
  const h = (n) => buildImageHeight(buildImageModel({ ...base, tree, activatedSkills: new Set(skillIds(tree).slice(0, n)) }));
  assert.ok(h(1) < h(5) && h(5) < h(15));
});

test("긴 이름은 두 줄까지, 넘치면 말줄임", () => {
  const fits = (s) => s.length <= 10;
  assert.deepEqual(wrapTwoLines("short", fits), ["short"]);
  assert.deepEqual(wrapTwoLines("aaaa bbbb cccc", fits), ["aaaa bbbb", "cccc"]);
  const [a, b] = wrapTwoLines("aaaa bbbb cccc dddd eeee", fits);
  assert.equal(a, "aaaa bbbb");
  assert.ok(b.endsWith("…") && fits(b));
});
