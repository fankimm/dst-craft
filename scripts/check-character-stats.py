#!/usr/bin/env python3
"""
src/data/characters.ts ↔ 게임 대조. 다르면 exit 1.

- 체력·허기·정신력 ↔ tuning.lua <캐릭터>_HEALTH/_HUNGER/_SANITY (#230)
- 별명·좌우명 ↔ strings.lua / ko.po 의 CHARACTER_TITLES·CHARACTER_QUOTES (#243)
- 특성 문장에 적은 수치·시작 아이템 ↔ tuning.lua (#243). 문장 자체는 손으로 쓴 것이라
  FACTS 가 어긋나면 characters.ts 의 perks·perksKo 를 게임 코드를 다시 읽고 고친 뒤 FACTS 를 맞춘다
Usage: python3 scripts/check-character-stats.py  (sync 파이프라인 포함)
"""

import json
import math
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
TUNING = SNAPSHOT / "scripts/tuning.lua"
# 사이트 id → tuning.lua 접두어 (prefab 이름이 다른 둘)
PREFIX = {"maxwell": "WAXWELL", "wigfrid": "WATHGRITHR"}
# 게임의 스탯 이름이 <캐릭터>_<스탯> 이 아닌 것. 완다는 체력 대신 나이(20~80세의 60년)를 쓴다
STAT_KEY = {("wolfgang", "HEALTH"): "WOLFGANG_HEALTH_NORMAL", ("wanda", "HEALTH"): "WANDA_OLDAGER"}
# 특성 문장이 기대는 수치 (tuning.lua 의 식 그대로)
FACTS = {
    "WILLOW_FIRE_DAMAGE": "0", "WILLOW_FREEZING_KILL_TIME": "60", "FREEZING_KILL_TIME": "120",
    "WOLFGANG_SANITY_DRAIN": "1.1", "WENDY_DAMAGE_MULT": ".75", "WENDY_SANITY_MULT": ".75",
    "WICKERBOTTOM_STALE_FOOD_HEALTH": "0", "WICKERBOTTOM_STALE_FOOD_HUNGER": "0.333",
    "WEREMOOSE_ABSORPTION": ".9", "WES_DAMAGE_MULT": ".75", "WES_WORKEFFECTIVENESS_MODIFIER": "0.75",
    "WES_HOUND_TARGET_MULT": "2.0", "WES_LIGHTNING_TARGET_CHANCE": "0.6",
    "WATHGRITHR_DAMAGE_MULT": "1.25", "WATHGRITHR_ABSORPTION": "0.25",
    "WARLY_HUNGER_RATE_MODIFIER": "1.2", "WARLY_SAME_OLD_COOLDOWN": "total_day_time * 2",
    "WORTOX_FOOD_MULT": ".5", "WANDA_MIN_YEARS_OLD": "20", "WANDA_MAX_YEARS_OLD": "80",
    "WANDA_REGULAR_DAMAGE_OLD": "0.5", "WANDA_SHADOW_DAMAGE_OLD": "1.75",
    "WONKEY_TIME_TO_RUN": "3", "WONKEY_WALK_SPEED_PENALTY": "-0.5", "LEVEL_4": "10",
}
START_ITEMS = {
    "WILLOW": ["lighter", "bernie_inactive"], "WOODIE": ["lucy"],
    "WAXWELL": ["waxwelljournal"] + ["nightmarefuel"] * 6,
    "WATHGRITHR": ["spear_wathgrithr", "wathgrithrhat"] + ["meat"] * 4,
    "WINONA": ["sewing_tape"] * 3,
}
# 다른 파일에 있는 수치·규칙: (파일, 정규식)
CODE_FACTS = [
    ("components/mightiness.lua", r"externaldamagemultiplier = 0\.75"),
    ("components/mightiness.lua", r"externaldamagemultiplier = 2,"),
    ("prefabs/wurt.lua", r"AddFoodtypeAffinity\(FOODTYPE\.VEGGIE,\s+1\.33\)"),
    ("prefabs/wickerbottom.lua", r"builder\.science_bonus = 1\b"),
    ("prefabs/wormwood.lua", r"SetAbsorptionModifiers\(0, 1, 1\)"),
    ("prefabs/winona.lua", r"grue:SetResistance\(1\)"),
]


def game_text(cid: str) -> dict[str, str]:
    """캐릭터 선택 화면의 별명·좌우명 (영문 strings.lua, 한글 ko.po)"""
    key = {"wx-78": "wx78", "maxwell": "waxwell", "wigfrid": "wathgrithr"}.get(cid, cid)
    lua = (SNAPSHOT / "scripts/strings.lua").read_text(encoding="utf-8")
    po = (SNAPSHOT / "ko.po").read_text(encoding="utf-8")
    out = {}
    for table, field in (("CHARACTER_TITLES", "title"), ("CHARACTER_QUOTES", "motto")):
        body = re.search(rf"^    {table} *=\s*\{{(.*?)^    \}},", lua, re.M | re.S)
        en = body and re.search(rf'^\s*{key} *= *"((?:\\.|[^"\\])*)"', body.group(1), re.M)
        ko = re.search(rf'^msgctxt "STRINGS\.{table}\.{key}"\nmsgid .*\nmsgstr "(.*)"$', po, re.M)
        assert en and ko, f"{table}.{key} 를 게임 문구에서 못 찾음"
        for name, m in ((field, en), (f"{field}Ko", ko)):
            out[name] = m.group(1).replace('\\"', '"').strip('"')
    return out


def main() -> None:
    src = TUNING.read_text(encoding="utf-8")
    base = {k: float(v) for k, v in re.findall(r"^\s*local (wilson_\w+) = ([\d.]+)\s*$", src, re.M)}

    def value(key: str) -> float:
        m = re.search(rf"^\s*{key} = ([^,\n]+),", src, re.M)
        assert m, f"tuning.lua 에 {key} 없음"
        expr = m.group(1).strip()
        ceil = re.fullmatch(r"math\.ceil\((.+)\)", expr)
        parts = [p.strip() for p in (ceil.group(1) if ceil else expr).split("*")]
        n = math.prod(base[p] if p in base else float(p) for p in parts)
        return math.ceil(n) if ceil else n

    site = (ROOT / "src/data/characters.ts").read_text(encoding="utf-8")
    chars = re.findall(r'^    id: "([\w-]+)",.*?^    health: (\d+),\s*hunger: (\d+),\s*sanity: (\d+),',
                       re.sub(r"^    healthIsAge: true,\n", "", site, flags=re.M), re.M | re.S)
    assert len(chars) >= 18, f"characters.ts 파싱 {len(chars)}명"
    bad = []
    for cid, *nums in chars:
        prefix = PREFIX.get(cid, cid.replace("-", "").upper())
        for stat, ours in zip(("HEALTH", "HUNGER", "SANITY"), map(int, nums)):
            game = value(STAT_KEY.get((cid, stat), f"{prefix}_{stat}"))
            if game != ours:
                bad.append(f"{cid} {stat.lower()}: 사이트 {ours} / 게임 {game:g}")
        block = site[site.index(f'    id: "{cid}",'):]
        for field, game in game_text(cid).items():
            ours = json.loads(re.search(rf'^    {field}: (".*"),$', block, re.M).group(1))
            if ours != game:
                bad.append(f"{cid} {field}: 사이트 {ours!r} / 게임 {game!r}")
    for key, want in FACTS.items():
        got = re.search(rf"^\s*{key} = ([^,\n]+),", src, re.M)
        if not got or got.group(1).strip() != want:
            bad.append(f"특성 근거 {key}: 기대 {want} / 게임 {got and got.group(1)}")
    default_inv = src[src.index("GAMEMODE_STARTING_ITEMS"):]
    for key, want in START_ITEMS.items():
        got = re.findall(r'"(\w+)"', re.search(rf"^\s*{key} = \{{(.*?)\}},", default_inv, re.M).group(1))
        if got != want:
            bad.append(f"시작 아이템 {key}: 기대 {want} / 게임 {got}")
    for path, pattern in CODE_FACTS:
        if not re.search(pattern, (SNAPSHOT / "scripts" / path).read_text(encoding="utf-8")):
            bad.append(f"특성 근거 {path}: /{pattern}/ 없음")
    if bad:
        print("ERROR: 캐릭터 데이터가 게임과 다르다\n  " + "\n  ".join(bad), file=sys.stderr)
        sys.exit(1)
    print(f"✓ 캐릭터 {len(chars)}명 스탯·별명·좌우명, 특성 근거 {len(FACTS) + len(START_ITEMS) + len(CODE_FACTS)}건 일치")


if __name__ == "__main__":
    main()
