#!/usr/bin/env python3
"""
손으로 관리하는 src/data/items.ts(제작 아이템)·materials.ts(재료)의 영문 이름을 게임 이름과 대조한다 (#218).

게임 제작 메뉴(craftingmenu_details.lua)가 이름을 고르는 순서 그대로:
  STRINGS.NAMES[recipe.nameoverride or recipe.name] or STRINGS.NAMES[recipe.product]
- 레시피: recipes.lua 의 Recipe2("<이름>", …) 한 줄에서 product= / nameoverride= 를 읽는다
  재료는 제작 메뉴(craftingmenu_ingredients.lua)와 같이 STRINGS.NAMES[재료 id] 하나다
- 영문 이름: ko.po 의 msgctxt "STRINGS.NAMES.*" msgid (원문 영어), 없으면 strings.lua

다르면 exit 1. `--fix` 로 돌리면 두 파일의 이름을 게임 이름으로 바꿔 쓴다.
이름이 바뀌면 /item/<slug> 주소도 바뀐다 — 바꾼 뒤 옛 주소가 살아 있는지 확인하고,
id 로 만들 수 없는 옛 주소는 src/lib/slug.ts 의 RENAMED_ITEM_SLUGS 에 넣는다.

Usage: python3 scripts/check-craft-item-names.py [--fix]  (bash scripts/sync-game-data.sh 가 호출)
"""

import importlib.util
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
# 파일 → (항목 패턴, 파싱이 깨졌는지 보는 최소 개수)
FILES = {
    "items.ts": (r'(\bid: "([^"]+)",\s*\n\s*name: ")((?:[^"\\]|\\.)*)(")', 900),
    "materials.ts": (r'(\{ id: "([^"]+)", name: ")((?:[^"\\]|\\.)*)(")', 180),
}


def po_names() -> dict[str, str]:
    text = (SNAPSHOT / "ko.po").read_text(encoding="utf-8")
    out: dict[str, str] = {}
    for m in re.finditer(r'msgctxt "STRINGS\.NAMES\.([A-Z0-9_]+)"\s*\nmsgid ((?:"(?:[^"\\]|\\.)*"\s*\n)+)', text):
        out[m[1]] = "".join(re.findall(r'"((?:[^"\\]|\\.)*)"', m[2])).replace('\\"', '"')
    assert len(out) > 2000, f"ko.po 파싱 결과가 너무 적다 ({len(out)})"
    # 한글모드는 패치보다 늦게 갱신된다 — 아직 없는 이름은 strings.lua 원문으로 (#245)
    spec = importlib.util.spec_from_file_location("item_names", Path(__file__).with_name("extract-item-names.py"))
    item_names = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(item_names)
    return {**{k: v.replace('\\"', '"') for k, v in item_names.parse_strings_names().items()}, **out}


def recipes() -> dict[str, tuple[str | None, str | None]]:
    """레시피 이름 → (nameoverride, product). 한 레시피는 recipes.lua 에서 한 줄이다."""
    out: dict[str, tuple[str | None, str | None]] = {}
    for line in (SNAPSHOT / "scripts/recipes.lua").read_text(encoding="utf-8").splitlines():
        m = re.match(r'\s*Recipe2\("([a-z0-9_]+)"', line)
        if not m:
            continue
        opt = lambda key: (re.search(rf'\b{key}\s*=\s*"([a-z0-9_]+)"', line) or [None, None])[1]
        out[m[1]] = (opt("nameoverride"), opt("product"))
    assert len(out) > 700, f"recipes.lua 파싱 결과가 너무 적다 ({len(out)})"
    return out


def check(filename: str, names: dict[str, str], recs: dict[str, tuple[str | None, str | None]], fix: bool) -> bool:
    path = ROOT / "src/data" / filename
    pattern, minimum = FILES[filename]
    wrong: list[tuple[str, str, str]] = []
    unknown: list[str] = []
    count = 0

    def visit(m: re.Match[str]) -> str:
        nonlocal count
        count += 1
        item_id, current = m[2], m[3].replace('\\"', '"')
        override, product = recs.get(item_id, (None, None))
        game = names.get((override or item_id).upper()) or names.get((product or "").upper())
        if game is None:
            unknown.append(item_id)
        elif game != current:
            wrong.append((item_id, current, game))
            return m[1] + game.replace('"', '\\"') + m[4]
        return m[0]

    text = path.read_text(encoding="utf-8")
    fixed = re.sub(pattern, visit, text)
    # 한 줄 서식이 바뀌어 일부만 잡히는 것도 막는다 — id 개수와 같아야 한다
    ids = len(re.findall(r'\bid: "', text))
    assert count == ids and count > minimum, f"{filename} 파싱이 어긋났다 (이름 {count}개, id {ids}개)"

    for item_id, current, game in wrong:
        print(f"  {item_id}: {current!r} → 게임 {game!r}")
    if unknown:
        print(f"✗ {filename}: 게임 이름을 찾지 못한 것 {len(unknown)}개: {', '.join(unknown)}")
    if fix and wrong:
        path.write_text(fixed, encoding="utf-8")
        print(f"✓ {filename}: 이름 {len(wrong)}개를 게임 이름으로 바꿨다")
        wrong = []
    if wrong:
        print(f"✗ {filename}: 영문 이름이 게임과 다른 것 {len(wrong)}개 — --fix 로 고치고 옛 주소를 확인한다 (파일 머리말)")
    if wrong or unknown:
        return False
    print(f"✓ {filename}: 영문 이름 {count}개가 게임과 일치")
    return True


def main() -> None:
    names, recs = po_names(), recipes()
    results = [check(f, names, recs if f == "items.ts" else {}, "--fix" in sys.argv) for f in FILES]
    if not all(results):
        sys.exit(1)


if __name__ == "__main__":
    main()
