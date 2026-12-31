#!/usr/bin/env python3
"""
게임 스냅샷 레포의 이웃한 빌드를 비교해 "이번 업데이트에 바뀐 것"을 뽑는다 → src/data/game-updates.ts (#234, /updates)

- 새 제작법 / 재료가 바뀐 제작법 / 사라진 제작법 (recipes.lua)
- 스크랩북에 새로 생긴 아이템·생물 (scrapbookdata.lua). 이름은 ko.po → strings.lua 순
- 바뀐 것이 없는 빌드(스킨·번역만 바뀐 패치)는 싣지 않는다
- 스냅샷에 없는 빌드는 기존 파일의 내용을 그대로 둔다 — 스냅샷을 새로 만든 기기에서 돌려도 지난 기록이 안 사라진다

**능력치 변화는 싣지 않고 출력만 한다.** 스크랩북 수치에는 그 파일을 뽑던 때 켜져 있던 이벤트가 섞인다
(27462381: 호박 신선도 20일 → 10일은 패치가 아니라 veggies.lua 의 신비의 밤 분기가 꺼진 것).

Usage: python3 scripts/extract-game-updates.py  (bash scripts/sync-game-data.sh 가 호출)
"""

import importlib.util
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/data/game-updates.ts"
SCRAPBOOK = "scripts/screens/redux/scrapbookdata.lua"
STATS = ("health", "damage", "planardamage", "weapondamage", "finiteuses", "armor", "absorb_percent",
         "perishable", "hungervalue", "healthvalue", "sanityvalue", "insulator", "waterproofer", "dapperness")
CHARACTER = "CHARACTER_INGREDIENT."


def load(name: str):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), ROOT / f"scripts/{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


recipes_mod = load("check-recipes")
names_mod = load("extract-item-names")
SNAPSHOT = names_mod.SNAPSHOT


def git(*args: str) -> str:
    return subprocess.run(["git", "-C", str(SNAPSHOT), *args], check=True, capture_output=True, text=True).stdout


def builds() -> list[tuple[str, str, str]]:
    """[(커밋, 빌드 id, 날짜)] — 오래된 것부터. 같은 빌드를 다시 커밋했으면 마지막 것"""
    out: dict[str, tuple[str, str, str]] = {}
    for line in git("log", "--reverse", "--format=%h %s").splitlines():
        m = re.fullmatch(r"(\w+) buildid (\d+) @ (\d{4}-\d\d-\d\d) .*", line)
        if m:
            out[m[2]] = (m[1], m[2], m[3])
    return list(out.values())


def scrapbook(commit: str) -> dict[str, dict[str, str]]:
    out = {}
    for line in git("show", f"{commit}:{SCRAPBOOK}").splitlines():
        m = re.match(r"\s{4}(\w+) = \{(.*)\},?\s*$", line)
        if m:
            out[m[1]] = {k: a or b for k, a, b in re.findall(r'\b(\w+)=(?:"([^"]*)"|(-?[\d.]+))', m[2])}
    assert len(out) > 1500, f"{commit}: scrapbookdata.lua 파싱 결과가 너무 적다 ({len(out)})"
    return out


def ingredients(recipe: dict) -> list[list]:
    """[[재료 id, 개수]]. 체력·정신력 비용은 "health"·"sanity" """
    out = []
    for ing, qty in recipe["ingredients"]:
        n = recipes_mod.tuning(qty)
        if ing == recipes_mod.SCULPTING:
            ing, n = "sculpting_material", 1.0
        if ing.startswith(CHARACTER):
            ing = ing.removeprefix(CHARACTER).lower()
        out.append([ing, int(n) if n is not None and n == int(n) else n if n is not None else qty])
    return out


def resolver():
    names = names_mod.with_en_fallback(names_mod.parse_po(names_mod.KO_PO.read_text(encoding="utf-8")))
    aliases = {**names_mod.ornament_aliases(), **names_mod.NAME_ALIASES}

    def name(id_: str) -> list[str]:
        en, ko = names.get(aliases.get(id_, id_).upper(), ("", ""))
        assert en, f"{id_}: STRINGS.NAMES 에 이름이 없다 — extract-item-names.py NAME_ALIASES 참고"
        return [en, ko or en]

    return name


def diff(prev: str, build: tuple[str, str, str], name) -> dict | None:
    commit, build_id, date = build
    old, new = (recipes_mod.game_recipes(git("show", f"{c}:scripts/recipes.lua")) for c in (prev, commit))
    before, after = scrapbook(prev), scrapbook(commit)
    entry = {
        "buildId": build_id,
        "date": date,
        "newRecipes": [r for r in new if r not in old],
        "changedRecipes": [
            {"id": r, "before": ingredients(old[r]), "after": ingredients(new[r])}
            for r in new
            if r in old and sorted(map(str, ingredients(old[r]))) != sorted(map(str, ingredients(new[r])))
        ],
        "removedRecipes": [r for r in old if r not in new],
        "newEntries": [
            {"id": e, "type": after[e]["type"], "name": name(e)} for e in after if e not in before
        ],
    }
    for e in after.keys() & before.keys():
        moved = {k: (before[e].get(k), after[e].get(k)) for k in STATS if before[e].get(k) != after[e].get(k)}
        if moved:
            print(f"[{build_id}] 능력치 차이(페이지에 안 실림, 이벤트 탓인지 게임 코드로 확인): {e} {moved}")
    return entry if any(entry[k] for k in ("newRecipes", "changedRecipes", "removedRecipes", "newEntries")) else None


def main() -> None:
    known = builds()
    assert known, "스냅샷 레포에 'buildid <id> @ <날짜>' 커밋이 없다"
    name = resolver()
    saved: dict[str, dict] = {}
    if OUT.exists():
        m = re.search(r"^export const gameUpdates: GameUpdate\[\] = (\[.*\]);$", OUT.read_text(encoding="utf-8"), re.M | re.S)
        assert m, "game-updates.ts 의 기존 내용을 못 읽었다"
        saved = {u["buildId"]: u for u in json.loads(m[1])}
    for (prev, *_), build in zip(known, known[1:]):
        saved.pop(build[1], None)
        entry = diff(prev, build, name)
        if entry:
            saved[build[1]] = entry
    assert not recipes_mod.errors, "\n".join(recipes_mod.errors)

    updates = sorted(saved.values(), key=lambda u: int(u["buildId"]), reverse=True)
    OUT.write_text(
        "// Auto-generated by scripts/extract-game-updates.py — DO NOT EDIT MANUALLY\n"
        "// Source: ~/dst-game-snapshot 의 이웃한 빌드 비교 (recipes.lua, scrapbookdata.lua)\n\n"
        "/** [재료 id, 개수]. 체력·정신력 비용은 id가 \"health\"·\"sanity\" */\n"
        "export type UpdateIngredient = [id: string, quantity: number];\n\n"
        "export interface GameUpdate {\n"
        "  /** Steam buildid */\n  buildId: string;\n"
        "  /** 이 빌드를 받은 날 — 공식 배포일이 아니다 */\n  date: string;\n"
        "  newRecipes: string[];\n"
        "  changedRecipes: { id: string; before: UpdateIngredient[]; after: UpdateIngredient[] }[];\n"
        "  removedRecipes: string[];\n"
        "  /** 스크랩북 새 항목. name = [en, ko] */\n"
        "  newEntries: { id: string; type: string; name: [en: string, ko: string] }[];\n"
        "}\n\n"
        "/** 최신이 위 */\n"
        f"export const gameUpdates: GameUpdate[] = {json.dumps(updates, ensure_ascii=False, indent=1)};\n",
        encoding="utf-8",
    )
    for u in updates:
        print(f"{u['buildId']}: 새 제작법 {len(u['newRecipes'])}, 재료 변경 {len(u['changedRecipes'])}, "
              f"삭제 {len(u['removedRecipes'])}, 새 항목 {len(u['newEntries'])}")


if __name__ == "__main__":
    main()
