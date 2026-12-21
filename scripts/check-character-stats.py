#!/usr/bin/env python3
"""
src/data/characters.ts 의 체력·허기·정신력 ↔ tuning.lua <캐릭터>_HEALTH/_HUNGER/_SANITY 대조 (#230)

WX-78(150→100)·위커바텀·웨스·우끼끼가 게임 패치를 못 따라가고 있었다. 다르면 exit 1.
Usage: python3 scripts/check-character-stats.py  (sync 파이프라인 포함)
"""

import math
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TUNING = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot")) / "scripts/tuning.lua"
# 사이트 id → tuning.lua 접두어 (prefab 이름이 다른 둘)
PREFIX = {"maxwell": "WAXWELL", "wigfrid": "WATHGRITHR"}
# 완다는 체력 대신 나이(oldager)를 쓴다 — WANDA_HEALTH 가 없다
NO_HEALTH = {"wanda"}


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

    chars = re.findall(r'^    id: "([\w-]+)",.*?^    health: (\d+),\s*hunger: (\d+),\s*sanity: (\d+),',
                       (ROOT / "src/data/characters.ts").read_text(encoding="utf-8"), re.M | re.S)
    assert len(chars) >= 18, f"characters.ts 파싱 {len(chars)}명"
    bad = []
    for cid, *nums in chars:
        prefix = PREFIX.get(cid, cid.replace("-", "").upper())
        for stat, ours in zip(("HEALTH", "HUNGER", "SANITY"), map(int, nums)):
            if stat == "HEALTH" and cid in NO_HEALTH:
                continue
            suffix = "HEALTH_NORMAL" if (cid, stat) == ("wolfgang", "HEALTH") else stat
            game = value(f"{prefix}_{suffix}")
            if game != ours:
                bad.append(f"{cid} {stat.lower()}: 사이트 {ours} / 게임 {game:g}")
    if bad:
        print("ERROR: 캐릭터 스탯이 게임과 다르다\n  " + "\n  ".join(bad), file=sys.stderr)
        sys.exit(1)
    print(f"✓ 캐릭터 스탯 {len(chars)}명 일치")


if __name__ == "__main__":
    main()
