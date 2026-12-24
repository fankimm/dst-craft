#!/usr/bin/env python3
"""
손으로 관리하는 src/data/cookpot-ingredients.ts 를 게임 cooking.lua 의 재료 정의와 대조한다 (#213).

게임 쪽: cooking.lua 의 AddIngredientValues(names, tags, cancook, candry) 호출을 전부 읽어
  ingredients[name], cancook 이면 name.."_cooked"(precook=1 추가), candry 면 name.."_dried"(dried=1 추가)
로 펼친다 (같은 파일의 AddIngredientValues 본문 그대로).
사이트 쪽: baseIngredients 의 각 줄(id·tags·cookable·dryable)을 같은 규칙으로 펼친다
  (그 파일의 generateVariants 가 하는 일).

두 표가 다르면 exit 1:
  - 사이트에 있는 재료의 태그 값이 게임과 다르다            → cookpot-ingredients.ts 를 게임 값으로 고친다
  - 사이트에 있는데 게임에 없다 (SITE_ONLY 제외)            → 지우거나 SITE_ONLY 에 이유와 함께
  - 게임에 있는데 사이트에 없다 (GAME_ONLY 제외)            → 재료를 추가하거나 GAME_ONLY 에 이유와 함께
  - 허용 목록의 항목이 더는 해당하지 않는다 (낡은 예외)      → 목록에서 뺀다
cookpot-ingredients.ts 를 고친 뒤엔 cookpot-reachable.ts 재생성 (docs/key-paths.md).

바다 물고기(oceanfish_*_inv)는 cooking.lua 가 oceanfishdef 를 돌며 넣는다 — 값 대조와 누락 검사는 extract-ocean-fish.py 가 한다 (#214).

Usage: python3 scripts/check-cookpot-ingredients.py  (bash scripts/sync-game-data.sh 가 호출)
"""

import os
import re
import sys
from pathlib import Path

_default = Path("/tmp/dst-extract") if Path("/tmp/dst-extract/scripts").exists() else Path.home() / "dst-game-snapshot"
SCRIPTS = Path(os.environ.get("DST_SNAPSHOT", _default)) / "scripts"
ROOT = Path(__file__).resolve().parent.parent
INGREDIENTS = ROOT / "src/data/cookpot-ingredients.ts"

# 게임 재료 표에는 있지만 사이트에 싣지 않는 것 — 이유와 함께
GAME_ONLY: dict[str, str] = {
    # cancook=true 로 등록돼 표에 생기지만 그 이름의 prefab 이 없다 (구울 수 없는 재료)
    "honey_cooked": "prefab 없음",
    "honeycomb_cooked": "prefab 없음",
    "royal_jelly_cooked": "prefab 없음",
    "cutlichen_cooked": "prefab 없음",
    # candry=true 로 등록돼 있지만 meats.lua 에 batnose_dried prefab 이 없다
    "batnose_dried": "prefab 없음",
    # 게임 알의 prefab 은 bird_egg — "egg" 는 표에만 있는 옛 이름
    "egg": "prefab 없음 (bird_egg 가 실제 알)",
    "egg_cooked": "prefab 없음 (bird_egg_cooked 가 실제)",
}
# 사이트에만 있는 것 — 이유와 함께
SITE_ONLY: dict[str, str] = {
    "wintersfeastfuel": "요리솥 재료가 아님 — 진주 찻집 겨울 축제 차 재료 이름용 (태그 없음)",
    "messagebottleempty": "요리솥 재료가 아님 — 진주 찻집 요구 재료 아이콘용 (태그 없음)",
}


def die(msg: str) -> None:
    print(f"check-cookpot-ingredients: {msg}", file=sys.stderr)
    sys.exit(1)


def expand(table: dict, name: str, tags: dict, cancook: bool, candry: bool, where: str) -> None:
    rows = [(name, tags)]
    if cancook:
        rows.append((f"{name}_cooked", {**tags, "precook": 1.0}))
    if candry:
        rows.append((f"{name}_dried", {**tags, "dried": 1.0}))
    for rid, rtags in rows:
        # 게임은 뒤 호출이 덮어쓴다(acorn_cooked 등). 사이트는 base 가 variant 보다 먼저라 첫 등장이 남는다.
        # 값이 같으면 어느 쪽이든 같으므로, 다를 때만 문제 삼는다
        if rid in table and table[rid] != rtags:
            die(f"{where}: {rid} 가 서로 다른 값으로 두 번 정의됐다 ({table[rid]} / {rtags})")
        table[rid] = rtags


def parse_tags(body: str, sep: str) -> dict[str, float]:
    return {k: float(v) for k, v in re.findall(rf"(\w+)\s*{sep}\s*([\d.]+)", body)}


def game_table() -> dict[str, dict[str, float]]:
    src = (SCRIPTS / "cooking.lua").read_text(encoding="utf-8")
    # 주석 줄 제거
    lines = [ln for ln in src.splitlines() if not ln.strip().startswith("--")]
    src = "\n".join(lines)
    locals_: dict[str, list[str]] = {
        m.group(1): re.findall(r'"(\w+)"', m.group(2))
        for m in re.finditer(r"^local (\w+) = \{((?:\s*\"\w+\",?)+\s*)\}", src, re.M)
    }
    call = re.compile(
        r"^AddIngredientValues\((\{[^}]*\}|\w+), \{([^}]*)\}(?:, (true|false))?(?:, (true|false))?\)\s*$", re.M
    )
    table: dict[str, dict[str, float]] = {}
    parsed = 0
    for m in call.finditer(src):
        names_expr, tag_body, cancook, candry = m.groups()
        if names_expr.startswith("{"):
            names = re.findall(r'"(\w+)"', names_expr)
        else:
            if names_expr not in locals_:
                die(f"cooking.lua: 이름 목록 변수 {names_expr} 를 못 찾았다")
            names = locals_[names_expr]
        tags = parse_tags(tag_body, "=")
        if not names or not tags:
            die(f"cooking.lua: 못 읽은 호출 — {m.group(0)}")
        for name in names:
            expand(table, name, tags, cancook == "true", candry == "true", "cooking.lua")
        parsed += 1
    # 못 읽은 형태의 호출이 생기면 멈춘다: 전체 등장 = 함수 정의 1 + 물고기 루프 1 + 읽은 호출
    total = len(re.findall(r"\bAddIngredientValues\(", src))
    if total != parsed + 2:
        die(f"cooking.lua: AddIngredientValues 등장 {total}회 중 {parsed}회만 읽었다 (정의·물고기 루프 2회 제외) — 새 형태의 호출을 볼 것")
    if not re.search(r'AddIngredientValues\(\{fish_def\.prefab\.\."_inv"\}, fish_def\.cooker_ingredient_value, false\)', src):
        die("cooking.lua: 물고기 루프 형태가 바뀌었다")
    # 펼치는 규칙 자체가 바뀌지 않았는지
    for pat in (
        r'ingredients\[name\.\."_cooked"\]\.tags\.precook = 1',
        r'ingredients\[name\.\."_dried"\]\.tags\.dried = 1',
    ):
        if not re.search(pat, src):
            die(f"cooking.lua: AddIngredientValues 본문이 바뀌었다 — {pat}")
    return table


def site_table() -> dict[str, dict[str, float]]:
    src = INGREDIENTS.read_text(encoding="utf-8")
    m = re.search(r"const baseIngredients: CookpotIngredient\[\] = \[\n(.*?)\n\];", src, re.S)
    if not m:
        die("cookpot-ingredients.ts: baseIngredients 배열을 못 찾았다")
    table: dict[str, dict[str, float]] = {}
    rows = 0
    for ln in m.group(1).splitlines():
        s = ln.strip()
        if not s or s.startswith("//"):
            continue
        r = re.match(r'\{ id: "(\w+)",.*?tags: \{([^}]*)\},(.*)\},?$', s)
        if not r:
            die(f"cookpot-ingredients.ts: 못 읽은 줄 — {s[:80]}")
        iid, tag_body, rest = r.groups()
        expand(table, iid, parse_tags(tag_body, ":"), "cookable: true" in rest, "dryable: true" in rest, "cookpot-ingredients.ts")
        rows += 1
    if rows < 60:
        die(f"cookpot-ingredients.ts: 재료가 {rows}줄뿐이다")
    return table


def main() -> None:
    game = game_table()
    site = site_table()
    is_fish = lambda i: i.startswith("oceanfish_")  # noqa: E731 — extract-ocean-fish.py 담당
    errors: list[str] = []

    for iid, tags in site.items():
        if is_fish(iid):
            continue
        if iid in SITE_ONLY:
            if iid in game:
                errors.append(f"SITE_ONLY 의 {iid} 가 이제 게임 재료다 — 목록에서 빼고 값을 맞출 것")
            continue
        if iid not in game:
            errors.append(f"{iid}: 사이트에 있는데 게임 재료 표에 없다")
        elif tags != game[iid]:
            errors.append(f"{iid}: 사이트 태그 {tags} ≠ 게임 {game[iid]}")
    for iid in game:
        if iid in GAME_ONLY:
            if iid in site:
                errors.append(f"GAME_ONLY 의 {iid} 가 사이트에 실려 있다 — 목록에서 뺄 것")
            continue
        if iid not in site:
            errors.append(f"{iid}: 게임 재료인데 사이트에 없다 {game[iid]}")
    for iid in GAME_ONLY:
        if iid not in game:
            errors.append(f"GAME_ONLY 의 {iid} 가 더는 게임 재료 표에 없다 — 목록에서 뺄 것")
    for iid in SITE_ONLY:
        if iid not in site:
            errors.append(f"SITE_ONLY 의 {iid} 가 더는 사이트에 없다 — 목록에서 뺄 것")

    if errors:
        die("게임과 다르다:\n  " + "\n  ".join(errors))
    n = sum(1 for i in site if not is_fish(i) and i not in SITE_ONLY)
    print(f"check-cookpot-ingredients: OK — 재료 {n}종이 cooking.lua 와 일치 (게임 전용 {len(GAME_ONLY)}, 사이트 전용 {len(SITE_ONLY)})")


if __name__ == "__main__":
    main()
