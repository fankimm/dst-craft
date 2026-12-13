#!/usr/bin/env python3
"""
Extract ocean fish facts from DST scripts → src/data/ocean-fish.ts  (#212, #145 28단계)

물고기마다 prefabs/oceanfishdef.lua FISH_DEFS 에서 읽는다:
  - weight_min / weight_max  — oceanfish.lua 가 weighable:Initialize(min, max) 후
                               SetWeight(Lerp(min, max, CalcNewSize())) — CalcNewSize 는 math.random() (고른 분포)
                               weighable.lua SetWeight 는 소수 둘째 자리에서 버림
  - heavyLoot                — 무게 비율(weighable.lua Remap(weight, min, max, 0, 1))이
                               TUNING.WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT 이상이면 heavy_loot.
                               그 비율에 닿는 가장 가벼운 무게(소수 둘째 자리 올림)를 적는다
  - schoolmin / schoolmax    — components/schoolspawner.lua 가 math.random(schoolmin, schoolmax) 마리로 떼를 만든다
  - cooking_product          — oceanfish.lua inv_common: cookable.product
  - perish_product           — oceanfish.lua inv_common: perishable.onperishreplacement
  - cooker_ingredient_value  — cooking.lua 가 물고기마다 AddIngredientValues({prefab.."_inv"}, 값, false)
  - seasons (#216)           — oceanfishdef.lua SCHOOL_WEIGHTS 의 계절별 표(가을 표를 복사한 뒤 계절 전용 줄을 더한다).
                               schoolspawner.lua PickSchool 이 그 계절·바다 타일의 표에서만 떼를 고른다.
                               바다 타일(해안·너울 등)은 게임에 이름 문자열이 없어 싣지 않는다.
                               어느 표에도 없는 물고기는 NO_SCHOOL 에 나오는 곳을 확인해 적는다
  - lures (#216)             — TUNING.OCEANFISH_LURE_PREFERENCE. oceanfishinghook.lua _ClacCharm 이 루어의 힘에
                               물고기별 루어 종류 배수를 곱하고, 0 이면 물고기가 관심을 잃는다(oceanfishbrain.lua).
                               루어 종류(style)별 아이템은 TUNING.OCEANFISHING_LURE 를 쓰는 prefab 전부

해맞이 이벤트 전용 잉어 2종(oceanfish_medium_6·7)은 싣지 않는다 (extract-creature-loot.py 와 같은 이유).
키는 스크랩북·전리품 데이터와 같은 소지품 prefab(`<id>_inv`).

assert 가 패치 감지기다. 실패하면 데이터를 고치지 말고 위 경로가 바뀌었는지 소스부터 볼 것.
손으로 관리하는 src/data/cookpot-ingredients.ts 에 물고기가 빠졌거나(#214) 실린 물고기의 태그 값이 게임과 다르면 exit 1 —
그 파일을 게임 값으로 고친다 (#212: 옥수수 물고기 2종이 fish·meat 로 잘못 적혀 있었다. 게임은 veggie=1).

Usage: python3 scripts/extract-ocean-fish.py  (평소엔 bash scripts/sync-game-data.sh 가 호출)
Output: src/data/ocean-fish.ts
"""

import importlib.util
import json
import math
import os
import re
from pathlib import Path

_default = Path("/tmp/dst-extract") if Path("/tmp/dst-extract/scripts").exists() else Path.home() / "dst-game-snapshot"
SCRIPTS = Path(os.environ.get("DST_SNAPSHOT", _default)) / "scripts"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/data/ocean-fish.ts"
INGREDIENTS = ROOT / "src/data/cookpot-ingredients.ts"

_spec = importlib.util.spec_from_file_location("item_names", ROOT / "scripts/extract-item-names.py")
item_names = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(item_names)

EVENT_ONLY = {"oceanfish_medium_6", "oceanfish_medium_7"}

SEASONS = ["autumn", "winter", "spring", "summer"]

# 떼로 나오지 않는 물고기 → 그 물고기를 내보내는 생물 (아래 CHECKS 의 waterplant.lua 가 근거)
NO_SCHOOL = {"oceanfish_small_9": "waterplant"}

# 루어로 쓰는 아이템 → TUNING.OCEANFISHING_LURE 키. oceanfishinglure.lua 의 LURES 는 코드에서 읽고(쓰이지 않는 *_WIP 제외)
# 그 밖의 파일은 여기 적은 줄이 전부인지 LURE_USES 로 확인한다
LURE_ITEMS = {
    "seeds": "SEED",
    "berries": "BERRY",
    "berries_juicy": "BERRY",
    "fig": "BERRY",
    "spoiled_food": "SPOILED_FOOD",
    "trinket_17": "SPOON_SPORK",
}
# oceanfishinglure.lua 밖에서 TUNING.OCEANFISHING_LURE.* 를 쓰는 곳 전부 (veggies.lua 의 SEED 는 농작물 씨앗 공통)
LURE_USES = {
    ("oceanfishingrod.lua", "HOOK"): 1,
    ("seeds.lua", "SEED"): 1,
    ("spoiledfood.lua", "SPOILED_FOOD"): 1,
    ("trinkets.lua", "SPOON_SPORK"): 1,
    ("veggies.lua", "BERRY"): 3,
    ("veggies.lua", "SEED"): 1,
}

# 코드 경로 고정 — 파일별로 반드시 있어야 하는 줄
CHECKS: dict[str, list[str]] = {
    "prefabs/oceanfish.lua": [
        r"local function CalcNewSize\(\)\s+return math\.random\(\)\s+end",
        r"weighable:Initialize\(fish_def\.weight_min, fish_def\.weight_max\)\s+weighable:SetWeight\(Lerp\(fish_def\.weight_min, fish_def\.weight_max, CalcNewSize\(\)\)\)",
        r"inst\.components\.weighable:GetWeightPercent\(\) >= TUNING\.WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT",
        r"cookable\.product = fish_def\.cooking_product",
        r"perishable\.onperishreplacement = fish_def\.perish_product",
    ],
    "components/weighable.lua": [
        r"self\.weight_percent = \(self\.min_weight ~= nil and self\.max_weight ~= nil\) and math\.clamp\(Remap\(self\.weight or 0, self\.min_weight, self\.max_weight, 0, 1\), 0, 1\) or \.5",
        r"function Weighable:SetWeight\(weight\)\s+self\.weight = math\.floor\(weight \* 100\) / 100\s+end",
    ],
    "components/schoolspawner.lua": [
        r"math\.random\(schooldata\.schoolmin, schooldata\.schoolmax\)",
        r"local school_choices = FISH_DATA\.school\[TheWorld\.state\.season\]\[TheWorld\.Map:GetTileAtPoint\(spawnpoint\.x,spawnpoint\.y,spawnpoint\.z\)\]\s+local schooltype = school_choices and weighted_random_choice\(school_choices\) or nil",
    ],
    "components/oceanfishinghook.lua": [
        r"local fish_lure_prefs = fish ~= nil and fish\.fish_def\.lures or nil",
        r"\* \(fish_lure_prefs == nil and 1 or self\.lure_data\.style ~= nil and fish_lure_prefs\[self\.lure_data\.style\] or 0\)",
        r"return \(self\.lure_data\.charm \+ self\.lure_data\.reel_charm\*self\.reel_mod\) \* mod",
    ],
    "brains/oceanfishbrain.lua": [
        r"local interest = food\.components\.oceanfishinghook:UpdateInterestForFishable\(inst\)\s+if interest == 0 then\s+inst\.food_target = nil",
    ],
    "prefabs/waterplant.lua": [
        r'local FISH_SUMMON_TYPE = "oceanfish_small_9"',
        r"inst\.components\.childspawner\.childname = FISH_SUMMON_TYPE",
    ],
    "prefabs/veggies.lua": [
        r"berries = MakeVegStats\((?:(?!MakeVegStats).)*?OCEANFISHING_LURE\.BERRY",
        r"berries_juicy = MakeVegStats\((?:(?!MakeVegStats).)*?OCEANFISHING_LURE\.BERRY",
        r"fig = MakeVegStats\((?:(?!MakeVegStats).)*?OCEANFISHING_LURE\.BERRY",
    ],
    "prefabs/trinkets.lua": [
        r"local OCEANFISHING_LURE =\s*\{\s*\[17\] = \{[^}\n]*OCEANFISHING_LURE\.SPOON_SPORK",
    ],
    "cooking.lua": [
        r'local oceanfishdefs = require\("prefabs/oceanfishdef"\)\s+for _, fish_def in pairs\(oceanfishdefs\.fish\) do\s+if fish_def\.cooker_ingredient_value ~= nil then\s+AddIngredientValues\(\{fish_def\.prefab\.\."_inv"\}, fish_def\.cooker_ingredient_value, false\)',
    ],
}


def read(rel: str) -> str:
    return (SCRIPTS / rel).read_text(encoding="utf-8")


def die(msg: str) -> None:
    raise SystemExit(f"ERROR: {msg}")


def fmt(n: float) -> str:
    return str(int(n)) if float(n).is_integer() else repr(round(n, 4))


def lua_table(src: str, name: str, local: bool = True) -> str:
    m = re.search(rf"^{'local ' if local else ''}{name} =\s*\{{(.*?)^\}}", src, re.M | re.S)
    if not m:
        die(f"oceanfishdef.lua 의 {name} 표를 못 읽었다")
    return m.group(1)


def read_seasons(fdef: str) -> dict[str, list[str]]:
    """물고기 id → 떼로 나타나는 계절. 이벤트 줄(SpecialEventSetup)은 잉어만 더하므로 보지 않는다"""
    m = re.search(r"^local SCHOOL_WEIGHTS = \{(.*?)^\}(.*?)^local function SpecialEventSetup", fdef, re.M | re.S)
    if not m or re.findall(r"SEASONS\.(\w+)", m.group(1)) != ["AUTUMN"]:
        die("oceanfishdef.lua 의 SCHOOL_WEIGHTS 를 못 읽었다 (가을 표 하나여야 한다)")
    base = set(re.findall(r"(oceanfish_\w+) = SCHOOL_(?:VERY_COMMON|COMMON|UNCOMMON|RARE)\b", m.group(1)))
    if base != set(re.findall(r"oceanfish_\w+", m.group(1))):
        die("SCHOOL_WEIGHTS 에 모르는 모양의 줄이 있다")
    tables = {s: set(base) for s in SEASONS}
    copied: set[str] = set()
    seen_extra = False
    for ln in filter(None, (x.strip() for x in m.group(2).splitlines())):
        if c := re.fullmatch(r"SCHOOL_WEIGHTS\[SEASONS\.(\w+)\] = deepcopy\(SCHOOL_WEIGHTS\[SEASONS\.AUTUMN\]\)", ln):
            if seen_extra:
                die("SCHOOL_WEIGHTS 의 계절 복사가 계절 전용 줄 뒤에 온다 — 순서가 바뀌었다")
            copied.add(c.group(1).lower())
        elif c := re.fullmatch(r"SCHOOL_WEIGHTS\[SEASONS\.(\w+)\]\[\w+\.OCEAN_\w+\]\.(oceanfish_\w+) = SCHOOL_(?:VERY_COMMON|COMMON|UNCOMMON|RARE)", ln):
            seen_extra = True
            tables[c.group(1).lower()].add(c.group(2))
        else:
            die(f"SCHOOL_WEIGHTS 뒤에 모르는 줄: {ln}")
    if copied != set(SEASONS) - {"autumn"}:
        die("SCHOOL_WEIGHTS 의 계절 복사가 세 계절이 아니다")
    event = re.search(r"^local function SpecialEventSetup.*", fdef, re.M | re.S).group(0)
    if not set(re.findall(r"oceanfish_[a-z]+_\d+", event)) <= EVENT_ONLY:
        die("SpecialEventSetup 이 잉어 말고 다른 물고기도 바꾼다")
    ids = set().union(*tables.values())
    return {i: [s for s in SEASONS if i in tables[s]] for i in ids}


def read_lures() -> tuple[dict[str, dict[str, float]], dict[str, list[str]]]:
    """(물고기 선호 이름 → 루어 종류별 배수, 루어 종류 → 아이템 id). hook 은 루어를 안 단 낚싯바늘이라 아이템이 없다"""
    tuning = read("tuning.lua")

    def block(name: str) -> str:
        m = re.search(rf"^(\t+){name} =\s*\{{(.*?)^\1\}},", tuning, re.M | re.S)
        if not m:
            die(f"TUNING.{name} 를 못 읽었다")
        return re.sub(r"--[^\n]*", "", m.group(2))

    style_of = dict(re.findall(r"^\s*(\w+)\s*=\s*\{[^\n]*style = \"(\w+)\"", block("OCEANFISHING_LURE"), re.M))
    prefs = {
        k: {a: float(b) for a, b in re.findall(r"(\w+) = ([\d.]+)", body)}
        for k, body in re.findall(r"^\s*(\w+)\s*=\s*\{([^}]*)\}", block("OCEANFISH_LURE_PREFERENCE"), re.M)
    }
    uses: dict[tuple[str, str], int] = {}
    for f in sorted((SCRIPTS / "prefabs").glob("*.lua")):
        if f.name == "oceanfishinglure.lua":
            continue
        for key in re.findall(r"TUNING\.OCEANFISHING_LURE\.(\w+)", f.read_text(encoding="utf-8", errors="replace")):
            uses[(f.name, key)] = uses.get((f.name, key), 0) + 1
    if uses != LURE_USES:
        die(f"루어로 쓰는 아이템이 달라졌다 — LURE_ITEMS·LURE_USES 를 게임 코드로 다시 확인할 것: {uses}")
    made = re.findall(r'^\s*\["(oceanfishinglure_\w+)"\]\s*=\s*\{[^\n]*TUNING\.OCEANFISHING_LURE\.(\w+)', read("prefabs/oceanfishinglure.lua"), re.M)
    items = {**{i: k for i, k in made if not k.endswith("_WIP")}, **LURE_ITEMS}
    if len(items) != 16:
        die(f"루어 아이템 수가 달라졌다 ({len(items)}개)")
    by_style: dict[str, list[str]] = {"hook": []}
    for i, k in items.items():
        if k not in style_of:
            die(f"TUNING.OCEANFISHING_LURE.{k} 의 style 을 못 읽었다")
        by_style.setdefault(style_of[k], []).append(i)
    if style_of.get("HOOK") != "hook" or by_style["hook"]:
        die("빈 낚싯바늘의 style 이 달라졌다")
    for k, v in prefs.items():
        # insect 는 배수만 있고 그 종류의 루어가 게임에 없다
        if set(v) != set(by_style) | {"insect"}:
            die(f"OCEANFISH_LURE_PREFERENCE.{k} 의 루어 종류가 달라졌다: {sorted(v)}")
    return prefs, by_style


def main() -> None:
    for rel, pats in CHECKS.items():
        src = read(rel)
        for pat in pats:
            if not re.search(pat, src, re.S):
                die(f"{rel} 에서 코드 경로가 달라졌다: {pat}")

    m = re.search(r"^\s*WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT\s*=\s*([\d.]+)\s*,", read("tuning.lua"), re.M)
    if not m:
        die("TUNING.WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT 를 못 읽었다")
    heavy_pct = float(m.group(1))

    fdef = re.sub(r"--[^\n]*", "", re.sub(r"--\[\[.*?\]\]", "", read("prefabs/oceanfishdef.lua"), flags=re.S))

    # 참조 표들
    school: dict[str, tuple[int, int]] = {}
    for key, lo, hi in re.findall(r"(\w+)\s*=\s*\{min=(\d+),max=(\d+)\}", lua_table(fdef, "SCHOOL_SIZE")):
        school[key] = (int(lo), int(hi))
    products: dict[str, dict[str, str]] = {}
    for name in ("COOKING_PRODUCT", "PERISH"):
        body = lua_table(fdef, name)
        products[name] = dict(re.findall(r'(\w+)\s*=\s*"(\w+)"', body))
        if len(products[name]) != len([ln for ln in body.splitlines() if ln.strip()]):
            die(f"oceanfishdef.lua {name} 의 줄을 다 읽지 못했다")
    ingredient_consts: dict[str, dict[str, float]] = {}
    for name, body in re.findall(r"^(COOKER_INGREDIENT_\w+) = \{([^}]*)\}", fdef, re.M):
        ingredient_consts[name] = {k: float(v) for k, v in re.findall(r"(\w+)\s*=\s*([\d.]+)", body)}
    if not school or not ingredient_consts:
        die("oceanfishdef.lua 의 SCHOOL_SIZE / COOKER_INGREDIENT_* 를 못 읽었다")

    defs = re.findall(r'^\t(oceanfish_\w+) = \{[^\n]*\n\t\tprefab = "(\w+)",\n(.*?)^\t\},', fdef, re.M | re.S)
    if len(defs) < 16 or any(a != b for a, b, _ in defs) or len({a for a, _, _ in defs}) != len(defs):
        die(f"oceanfishdef.lua FISH_DEFS 를 못 읽었다 ({len(defs)}개)")
    if not EVENT_ONLY <= {a for a, _, _ in defs}:
        die("이벤트 전용 잉어 정의가 사라졌다 — EVENT_ONLY 를 다시 확인할 것")
    # 정의 밖에서 이 필드들을 바꾸는 곳이 있으면 멈춘다
    FIELDS = "weight_min|weight_max|schoolmin|schoolmax|cooking_product|perish_product|cooker_ingredient_value"
    if re.search(rf"FISH_DEFS\.\w+\.(?:{FIELDS})\s*=", fdef):
        die("oceanfishdef.lua 가 정의 밖에서 물고기 수치를 바꾼다 — 게임 코드를 다시 확인할 것")

    def one(block: str, fid: str, pat: str) -> re.Match:
        found = list(re.finditer(pat, block, re.M))
        if len(found) != 1:
            die(f"oceanfishdef.lua {fid}: /{pat}/ 가 {len(found)}번 나온다")
        return found[0]

    seasons = read_seasons(fdef)
    lure_prefs, lure_items = read_lures()

    fish: dict[str, dict] = {}
    for fid, _, block in defs:
        if fid in EVENT_ONLY:
            continue
        wmin = float(one(block, fid, r"^\s*weight_min = ([\d.]+),").group(1))
        wmax = float(one(block, fid, r"^\s*weight_max = ([\d.]+),").group(1))
        if not 0 < wmin < wmax:
            die(f"{fid}: 무게 범위가 이상하다 ({wmin}, {wmax})")
        smin_key = one(block, fid, r"^\s*schoolmin = SCHOOL_SIZE\.(\w+)\.min,").group(1)
        smax_key = one(block, fid, r"^\s*schoolmax = SCHOOL_SIZE\.(\w+)\.max,").group(1)
        if smin_key != smax_key or smin_key not in school:
            die(f"{fid}: 떼 크기 키를 못 읽었다 ({smin_key}, {smax_key})")
        cook_key = one(block, fid, r"^\s*cooking_product = COOKING_PRODUCT\.(\w+),").group(1)
        perish_key = one(block, fid, r"^\s*perish_product = PERISH\.(\w+),").group(1)
        if cook_key not in products["COOKING_PRODUCT"] or perish_key not in products["PERISH"]:
            die(f"{fid}: 굽기·부패 결과 키를 못 읽었다 ({cook_key}, {perish_key})")
        ing = one(block, fid, r"^\s*cooker_ingredient_value = (\w+|\{[^}]*\}),").group(1)
        if ing.startswith("{"):
            tags = {k: float(v) for k, v in re.findall(r"(\w+)\s*=\s*([\d.]+)", ing)}
        else:
            tags = ingredient_consts.get(ing) or {}
        if not tags:
            die(f"{fid}: 요리솥 값을 못 읽었다 ({ing})")
        lure_key = one(block, fid, r"^\s*lures = TUNING\.OCEANFISH_LURE_PREFERENCE\.(\w+),").group(1)
        if lure_key not in lure_prefs:
            die(f"{fid}: 루어 선호를 못 읽었다 ({lure_key})")
        if (fid in seasons) == (fid in NO_SCHOOL):
            die(f"{fid}: 떼로 나오는지가 NO_SCHOOL 과 어긋난다 — 어디서 나오는지 게임 코드를 다시 확인할 것")
        # 무게 비율이 heavy_pct 이상이 되는 가장 가벼운 무게 (무게는 소수 둘째 자리까지)
        heavy = math.ceil(round((wmin + heavy_pct * (wmax - wmin)) * 100, 6)) / 100
        fish[f"{fid}_inv"] = {
            "weight": (wmin, wmax),
            "heavy": heavy,
            "school": school[smin_key],
            "cooked": products["COOKING_PRODUCT"][cook_key],
            "perish": products["PERISH"][perish_key],
            "tags": tags,
            "lures": lure_key,
            "seasons": seasons.get(fid, []),
            "from": NO_SCHOOL.get(fid),
        }
    if len(fish) != len(defs) - len(EVENT_ONLY):
        die("물고기 수가 맞지 않는다")

    # 손으로 관리하는 요리솥 재료 데이터와 대조
    ing_src = INGREDIENTS.read_text(encoding="utf-8")
    site_fish = re.findall(r'\{ id: "(oceanfish_\w+)",[^\n]*?tags: \{([^}]*)\}', ing_src)
    # 게임은 물고기 전부를 요리솥 재료로 등록한다(위 cooking.lua CHECKS) — 사이트에 빠진 물고기가 있으면 멈춘다 (#214)
    missing = sorted(set(fish) - {iid for iid, _ in site_fish})
    if missing:
        die(f"cookpot-ingredients.ts 에 물고기 재료가 빠졌다: {', '.join(missing)} — baseIngredients 에 게임 값으로 추가할 것")
    for iid, tag_body in site_fish:
        if iid not in fish:
            die(f"cookpot-ingredients.ts 의 {iid} 가 게임 물고기 정의에 없다")
        site = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", tag_body)}
        if site != fish[iid]["tags"]:
            die(f"cookpot-ingredients.ts 의 {iid} 태그 {site} 가 게임 값 {fish[iid]['tags']} 과 다르다 — 그 파일을 게임 값으로 고칠 것")

    names = item_names.with_en_fallback(item_names.parse_po(item_names.KO_PO.read_text(encoding="utf-8")))
    used = sorted({f["lures"] for f in fish.values()})
    lure_names = []
    for i in sorted(i for ids in lure_items.values() for i in ids):
        pair = names.get(i.upper())
        if not pair or not pair[0] or not pair[1]:
            die(f"루어 {i} 의 이름이 없다")
        lure_names.append(f"  {i}: {json.dumps(list(pair), ensure_ascii=False)},")

    lines = []
    for iid in sorted(fish, key=lambda s: (s.split("_")[1] != "small", int(s.split("_")[2]))):
        f = fish[iid]
        tags = ", ".join(f"{k}: {fmt(v)}" for k, v in f["tags"].items())
        lines.append(
            f'  {iid}: {{ weight: [{fmt(f["weight"][0])}, {fmt(f["weight"][1])}], heavyLootWeight: {fmt(f["heavy"])}, '
            f'school: [{f["school"][0]}, {f["school"][1]}], cooked: "{f["cooked"]}", perish: "{f["perish"]}", tags: {{ {tags} }}, '
            f'seasons: {json.dumps(f["seasons"])}, {"from: " + json.dumps(f["from"]) + ", " if f["from"] else ""}lures: "{f["lures"]}" }},'
        )

    OUT.write_text(
        "// 자동 생성 — scripts/extract-ocean-fish.py. 수동 편집 금지 (#212)\n"
        "// 출처: prefabs/oceanfishdef.lua FISH_DEFS (해맞이 이벤트 전용 잉어 2종 제외)\n"
        "\n"
        "export interface OceanFish {\n"
        "  /** 잡혔을 때 무게의 범위 [최소, 최대] — 그 사이에서 고르게 정해진다 */\n"
        "  weight: [number, number];\n"
        "  /** 이 무게 이상이면 묵직한 전리품(creature-loot 의 heavyfish 줄)이 나온다. 전리품이 무게와 무관한 물고기에도 값은 있다 */\n"
        "  heavyLootWeight: number;\n"
        "  /** 한 떼의 마릿수 [최소, 최대] */\n"
        "  school: [number, number];\n"
        "  /** 구웠을 때 나오는 아이템 */\n"
        "  cooked: string;\n"
        "  /** 소지품에서 상했을 때 바뀌는 아이템 */\n"
        "  perish: string;\n"
        "  /** 요리솥 재료 값 */\n"
        "  tags: Record<string, number>;\n"
        "  /** 떼로 나타나는 계절 (#216). 비어 있으면 떼로 나오지 않는다 — `from` 을 볼 것 */\n"
        "  seasons: FishSeason[];\n"
        "  /** 떼 대신 이 물고기를 내보내는 생물 */\n"
        "  from?: string;\n"
        "  /** 루어 종류별 관심 배수 — `lurePreferences` 의 키 */\n"
        "  lures: keyof typeof lurePreferences;\n"
        "}\n"
        "\n"
        'export type FishSeason = "autumn" | "winter" | "spring" | "summer";\n'
        "\n"
        "/** 루어 종류 → 그 종류의 아이템. hook 은 루어를 달지 않은 낚싯바늘 */\n"
        "export const lureItems = {\n"
        + "".join(f"  {k}: {json.dumps(v)},\n" for k, v in lure_items.items())
        + "} satisfies Record<string, string[]>;\n"
        "\n"
        "export type LureStyle = keyof typeof lureItems;\n"
        "\n"
        "/** 루어 아이템 이름 [영문, 한글] — ko.po STRINGS.NAMES */\n"
        "export const lureNames: Record<string, [string, string]> = {\n" + "\n".join(lure_names) + "\n};\n"
        "\n"
        "/** 루어가 물고기를 끄는 힘에 곱하는 종류별 배수. 0 이면 관심을 보이지 않는다 */\n"
        "export const lurePreferences = {\n"
        + "".join(
            f"  {k}: {{ " + ", ".join(f"{s}: {fmt(lure_prefs[k][s])}" for s in lure_items) + " },\n" for k in used
        )
        + "} satisfies Record<string, Record<LureStyle, number>>;\n"
        "\n"
        f"export const HEAVY_LOOT_WEIGHT_PERCENT = {fmt(heavy_pct)};\n"
        "\n"
        "export const oceanFish: Record<string, OceanFish> = {\n" + "\n".join(lines) + "\n};\n",
        encoding="utf-8",
    )
    print(f"  {len(lines)} ocean fish → {OUT}")


if __name__ == "__main__":
    main()
