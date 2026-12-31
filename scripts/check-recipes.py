#!/usr/bin/env python3
"""
손으로 관리하는 src/data/items.ts 의 제작법을 게임 recipes.lua 와 전부 대조한다 (#245).

- 게임에 있는데 사이트에 없는 제작법 / 게임에서 사라진 제작법
- 재료 종류와 개수, 체력·정신력 비용, 한 번에 나오는 개수(numtogive)
- 재료 없이 터부터 놓는 제작법의 완성 재료(CONSTRUCTION_PLANS)
- 떠돌이 상인 재고 묶음(src/data/wandering-trader.ts ↔ prefabs/wanderingtrader.lua WARES)
- 겨울 축제 양초 설계도 순서(src/data/winters-feast.ts ↔ prefabs/wintersfeastcandle.lua)
- 한글모드(ko.po)에 이름이 생겼는데 locales/ko.ts 에 없는 제작법

다르면 exit 1. 새 제작법은 recipes.lua·recipes_filter.lua 를 읽고 items.ts 에 넣는다.
아이콘은 scripts/extract-item-icons.py 로 뽑는다. 일부러 안 싣는 것만 NOT_ON_SITE 에 이유와 함께 적는다.

Usage: python3 scripts/check-recipes.py  (bash scripts/sync-game-data.sh 가 호출)
"""

import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
GAME = SNAPSHOT / "scripts"
DATA = ROOT / "src/data"

# 게임에는 있지만 제작 탭에 싣지 않는 것: 이름 패턴 → 이유
NOT_ON_SITE = {
    r"carnivalgame_golf(prop|_shape)_\w+": "까악제 미니골프 코스 조립 부품 — 재료가 없고 부품 상점 안에서만 고른다",
    r"hermitcrabtea_\w+": "진주 찻집 차 — recipes.ts·hermit-trades.ts 에 있다",
    r"winona_(spotlight|battery_low|battery_high|catapult)_item": "위노나 스킬로 접은 형태 — 원래 구조물과 재료가 같다",
    r"wx78_drone_delivery_small_item": "WX-78 드론의 접은 형태",
    r"critter_(eets|bulbin)_builder": "스킨을 가진 계정에만 열리는 반려동물 (unlocks_from_skin)",
}
# 재료 표기가 다른 것
SCULPTING = "TECH_INGREDIENT.SCULPTING"  # 돌림판에 올리는 조각 재료 — 사이트는 sculpting_material 1개로 적는다
NO_SCULPTING_SLOT = {"chesspiece_hornucopia_builder", "chesspiece_pipe_builder"}

errors: list[str] = []


def tuning(expr: str) -> float | None:
    try:
        return float(expr)
    except ValueError:
        return None  # TUNING.* 식 — 값은 비교하지 않는다


def game_recipes(text: str | None = None) -> dict[str, dict]:
    """text 를 주면 그 recipes.lua 를 읽는다 — extract-game-updates.py 가 옛 빌드와 비교할 때 (#234)"""
    if text is None:
        text = (GAME / "recipes.lua").read_text(encoding="utf-8")
    text = re.sub(r"--\[\[.*?\]\]", "", text, flags=re.S)
    out: dict[str, dict] = {}
    for line in text.splitlines():
        head = re.match(r'\s*Recipe2?\("([a-z0-9_]+)"\s*([,.])', line)
        if not head or head[2] == ".":  # `"hermitcrabtea_x_"..level` 은 반복문이 만드는 이름
            continue
        m = re.match(r'\s*Recipe2?\("[a-z0-9_]+"\s*,\s*\{(.*?)\}\s*,.*?\bTECH\.', line)
        if not m:
            errors.append(f"{head[1]}: recipes.lua 줄을 읽지 못했다")
            continue
        ingredients = re.findall(r'Ingredient\(\s*"?([\w.]+)"?\s*,\s*([\w.]+)', m[1])
        if len(ingredients) != m[1].count("Ingredient("):
            errors.append(f"{head[1]}: 재료를 일부 읽지 못했다")
        count = re.search(r"\bnumtogive\s*=\s*([\w.]+)", line)
        if count and not count[1].isdigit():
            errors.append(f"{head[1]}: numtogive 가 숫자가 아니다 ({count[1]})")
        out[head[1]] = {"ingredients": ingredients, "yield": float(count[1]) if count and count[1].isdigit() else 1.0}
    plans = re.search(r"^CONSTRUCTION_PLANS =\n\{(.*?)^\}", text, re.M | re.S)
    assert plans, "recipes.lua CONSTRUCTION_PLANS 를 못 찾음"
    for name, body in re.findall(r'^\s*\["(\w+)"\]\s*=\s*\{(.*?)\},?\s*$', plans[1], re.M):
        if name in out and not out[name]["ingredients"]:
            out[name]["construction"] = [(a, float(n)) for a, n in re.findall(r'Ingredient\("(\w+)", (\d+)\)', body)]
    assert sum(r["yield"] > 1 for r in out.values()) > 50, "numtogive 를 거의 못 읽었다"
    assert len(out) > 900, f"recipes.lua 파싱 결과가 너무 적다 ({len(out)})"
    return out


def site_items() -> dict[str, dict]:
    text = (DATA / "items.ts").read_text(encoding="utf-8")
    out: dict[str, dict] = {}
    for block in re.split(r"(?m)^(?=  \{\n    id: )", text):
        m = re.match(r'  \{\n    id: "([a-z0-9_]+)"', block)
        if not m:
            continue
        num = lambda key: float((re.search(rf"^    {key}: ([\d.]+)", block, re.M) or [0, 0])[1])
        mats = lambda key: sorted(
            (a, float(n))
            for part in re.findall(rf"^    {key}: \[(.*?)\]", block, re.M | re.S)
            for a, n in re.findall(r'materialId: "(\w+)", quantity: ([\d.]+)', part)
        )
        out[m[1]] = {
            "mats": mats("materials"),
            "construction": mats("constructionMaterials"),
            "yield": num("numtogive") or 1.0,
            "health": num("healthCost"),
            "sanity": num("sanityCost"),
        }
    ids = len(re.findall(r'\bid: "', text))
    assert len(out) == ids and ids > 900, f"items.ts 파싱이 어긋났다 (아이템 {len(out)}개, id {ids}개)"
    return out


def check_recipes(game: dict[str, dict], site: dict[str, dict]) -> None:
    for name in game.keys() - site.keys():
        if not any(re.fullmatch(p, name) for p in NOT_ON_SITE):
            errors.append(f"{name}: 게임에 있는 제작법이 items.ts 에 없다")
    for name in site.keys() - game.keys():
        errors.append(f"{name}: items.ts 에만 있다 (게임에서 사라졌거나 이름이 바뀜)")
    for name in site.keys() & game.keys():
        want, cost = [], {"HEALTH": 0.0, "SANITY": 0.0}
        for ing, qty in game[name]["ingredients"]:
            n = tuning(qty)
            if ing == SCULPTING:
                if name not in NO_SCULPTING_SLOT:
                    want.append(("sculpting_material", 1.0))
            elif ing.startswith("CHARACTER_INGREDIENT."):
                cost[ing.split(".")[1]] = n
            elif n != 0:  # 0개는 "가지고 있어야 하는 도구"
                want.append((ing, n))
        got = site[name]
        if sorted(want, key=str) != sorted(got["mats"], key=str):
            errors.append(f"{name}: 재료 {got['mats']} → 게임 {want}")
        if got["yield"] != game[name]["yield"]:
            errors.append(f"{name}: 한 번에 {got['yield']:g}개 → 게임 {game[name]['yield']:g}개")
        if got["construction"] != sorted(game[name].get("construction", [])):
            errors.append(f"{name}: 완성 재료 {got['construction']} → 게임 {game[name].get('construction', [])}")
        if not want and not any(cost.values()) and not got["construction"]:
            errors.append(f"{name}: 재료도 비용도 없는 제작법 — 게임에서 어떻게 만드는지 읽고 constructionMaterials 등으로 적는다")
        for key, field in (("HEALTH", "health"), ("SANITY", "sanity")):
            if cost.get(key) is not None and cost[key] != got[field]:
                errors.append(f"{name}: {field} 비용 {got[field]} → 게임 {cost[key]}")


def check_trader() -> None:
    lua = (GAME / "prefabs/wanderingtrader.lua").read_text(encoding="utf-8")
    block = re.search(r"^local WARES = \{\n(.*?)^\}", lua, re.M | re.S)
    assert block, "wanderingtrader.lua WARES 를 못 찾음"
    sections = dict(re.findall(r"^    (\w+) = \{(.*?)^    \}", block[1], re.M | re.S))
    buckets = {"ALWAYS": "always", "RANDOM_UNCOMMONS": "uncommon", "RANDOM_RARES": "rare", "SEASONAL": "seasonal", "SPECIAL": "lunarhail"}
    if sections.keys() != buckets.keys() | {"STARTER"}:
        errors.append(f"떠돌이 상인: WARES 묶음이 바뀜 {sorted(sections)}")
        return
    want = {(r, b) for s, b in buckets.items() for r in re.findall(r'recipe = "(\w+)"', sections[s])}
    ts = (DATA / "wandering-trader.ts").read_text(encoding="utf-8")
    got = set(re.findall(r'^  (wanderingtradershop_\w+): \{ bucket: "(\w+)"', ts, re.M))
    if want != got:
        errors.append(f"떠돌이 상인 재고 묶음이 다르다 (문구도 같이 고칠 것): 게임만 {sorted(want - got)}, 사이트만 {sorted(got - want)}")


def check_candle() -> None:
    lua = (GAME / "prefabs/wintersfeastcandle.lua").read_text(encoding="utf-8")
    gift_of = dict(re.findall(r'gifttype == GIFTS\.(\w+) then\s*table\.insert\(items, SpawnPrefab\("(\w+)_blueprint"\)\)', lua))
    want = {gift_of.get(g, g): int(n) for n, g in re.findall(r"^    \[(\d)\] = GIFTS\.(\w+),", lua, re.M)}
    ts = (DATA / "winters-feast.ts").read_text(encoding="utf-8")
    got = {k: int(v) for k, v in re.findall(r"^  (\w+): (\d),", ts, re.M)}
    if not want or want != got:
        errors.append(f"겨울 축제 양초 설계도 순서: 사이트 {got} → 게임 {want}")


def check_korean(site: dict[str, dict]) -> None:
    po = (SNAPSHOT / "ko.po").read_text(encoding="utf-8")
    named = {m.lower() for m in re.findall(r'msgctxt "STRINGS\.NAMES\.([A-Z0-9_]+)"\s*\nmsgid "[^"]+"\s*\nmsgstr "[^"]+"', po)}
    assert len(named) > 2000, f"ko.po 파싱 결과가 너무 적다 ({len(named)})"
    ko = (DATA / "locales/ko.ts").read_text(encoding="utf-8")
    items_block = ko[: ko.index("\n  materials: {")]
    have = set(re.findall(r'^    "?(\w+)"?: \{ name:', items_block, re.M))
    late = sorted(i for i in site if i in named and i not in have)
    if late:
        errors.append(f"한글모드에 이름이 있는데 ko.ts 에 없는 제작법: {', '.join(late)}")


def main() -> None:
    game, site = game_recipes(), site_items()
    check_recipes(game, site)
    check_trader()
    check_candle()
    check_korean(site)
    if errors:
        print("\n".join(f"  {e}" for e in sorted(errors)))
        print(f"✗ 제작법이 게임과 다른 것 {len(errors)}건")
        sys.exit(1)
    print(f"✓ items.ts: 제작법 {len(site)}개가 게임과 일치")


if __name__ == "__main__":
    main()
