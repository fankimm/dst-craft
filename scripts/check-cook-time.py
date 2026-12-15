#!/usr/bin/env python3
"""
src/lib/cook-time.ts 의 조리 시간 상수를 게임 tuning.lua 와 대조한다 (#225).

사이트가 조리 시간을 화면마다 다른 배수(40·60·배수 그대로)로 적고 있었다. 게임은
BASE_COOK_TIME × cooktime × cooktimemult 다. 게임이 이 값을 바꾸면 여기서 exit 1.

Usage: python3 scripts/check-cook-time.py  (bash scripts/sync-game-data.sh 가 호출)
"""

import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
TS = ROOT / "src/lib/cook-time.ts"


def lua_num(text: str, pattern: str, what: str) -> float:
    m = re.search(pattern, text, re.M)
    if not m:
        sys.exit(f"✗ check-cook-time: tuning.lua 에서 {what} 를 찾지 못했다 — 게임 코드가 바뀌었는지 다시 읽을 것")
    return float(m.group(1))


def main() -> None:
    tuning = (SNAPSHOT / "scripts/tuning.lua").read_text(encoding="utf-8", errors="replace")
    seg = lua_num(tuning, r"^\s*local seg_time = ([\d.]+)", "seg_time")
    night_segs = lua_num(tuning, r"^\s*local night_segs = ([\d.]+)", "night_segs")
    if not re.search(r"^\s*local night_time = seg_time \* night_segs\s*$", tuning, re.M):
        sys.exit("✗ check-cook-time: night_time 정의가 바뀌었다 — tuning.lua 를 다시 읽을 것")
    base_mult = lua_num(tuning, r"^\s*BASE_COOK_TIME = night_time\*([\d.]+)", "BASE_COOK_TIME")
    portable = lua_num(tuning, r"^\s*PORTABLE_COOK_POT_TIME_MULTIPLIER = ([\d.]+)", "PORTABLE_COOK_POT_TIME_MULTIPLIER")
    game_base = seg * night_segs * base_mult

    ts = TS.read_text(encoding="utf-8")
    m = re.search(r"export const BASE_COOK_SECONDS = ([\d.]+) \* ([\d.]+);", ts)
    p = re.search(r"export const PORTABLE_COOK_POT_TIME_MULTIPLIER = ([\d.]+);", ts)
    if not m or not p:
        sys.exit("✗ check-cook-time: cook-time.ts 의 상수 형식이 바뀌었다 — 이 검사의 정규식을 맞출 것")
    site_base = float(m.group(1)) * float(m.group(2))
    site_portable = float(p.group(1))

    errors = []
    if abs(site_base - game_base) > 1e-6:
        errors.append(f"BASE_COOK_SECONDS: 사이트 {site_base} ≠ 게임 {game_base}")
    if abs(site_portable - portable) > 1e-6:
        errors.append(f"PORTABLE_COOK_POT_TIME_MULTIPLIER: 사이트 {site_portable} ≠ 게임 {portable}")
    # 요리별 배수 — recipes.ts 의 cookTime 이 게임 preparedfoods*.lua 의 cooktime 과 같은지
    lua = "\n".join(
        (SNAPSHOT / "scripts" / f).read_text(encoding="utf-8", errors="replace")
        for f in ("preparedfoods.lua", "preparedfoods_warly.lua", "preparednonfoods.lua")
    )
    recipes = (ROOT / "src/data/recipes.ts").read_text(encoding="utf-8")
    checked = 0
    for r in re.finditer(r'id: "(\w+)"(.*?)station: "(\w+)"', recipes, re.S):
        rid, body, station = r.groups()
        ct = re.search(r"cookTime: ([\d.]+)", body)
        if station not in ("cookpot", "portablecookpot") or not ct:
            continue
        entry = re.search(rf"^\s*{rid}\s*=\s*\{{(.*?)^\s*\}},?\s*$", lua, re.M | re.S)
        game_ct = re.search(r"cooktime\s*=\s*([\d.]+)", entry.group(1)) if entry else None
        if not game_ct:
            errors.append(f"{rid}: 게임 preparedfoods 에서 cooktime 을 찾지 못했다")
        elif abs(float(game_ct.group(1)) - float(ct.group(1))) > 1e-6:
            errors.append(f"{rid}: cookTime 사이트 {ct.group(1)} ≠ 게임 {game_ct.group(1)}")
        checked += 1

    if errors:
        sys.exit("✗ check-cook-time:\n  " + "\n  ".join(errors))
    print(f"✓ check-cook-time: 기본 {game_base:g}초 · 휴대용 요리솥 ×{portable:g} · 요리 {checked}개 배수 일치")


if __name__ == "__main__":
    main()
