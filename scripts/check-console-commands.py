#!/usr/bin/env python3
"""
src/data/console-commands.ts 의 명령을 게임 코드와 대조한다 (#229).

없는 함수(c_revive·c_settime)가 "명령어 복사"로 나가고 있었고, 설명도 실제 동작과 달랐다.
- c_* 함수가 consolecommands.lua 에 있는가
- ms_* 이벤트를 듣는 컴포넌트가 있는가, 선택지 값이 그 컴포넌트의 이름표에 있는가
- 함수 본문이 그대로인가 (sha1 지문). 달라졌으면 코드를 다시 읽고 console-commands.ts·
  ConsoleContent.tsx 의 설명을 확인한 뒤 `--update` 로 지문을 새로 적는다

Usage: python3 scripts/check-console-commands.py [--update]  (bash scripts/sync-game-data.sh 가 호출)
"""

import hashlib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot")) / "scripts"
TS = ROOT / "src/data/console-commands.ts"
PRINTS = ROOT / "scripts/console-command-fingerprints.json"
# 명령에 바로 쓰이지 않지만 페이지·탭이 쓰는 함수
EXTRA = {"c_give", "c_spawn"}
# 선택지 → (컴포넌트, 이름표)
OPTIONS = {
    "seasonOptions": ("seasons", "SEASON_NAMES"),
    "phaseOptions": ("clock", "PHASE_NAMES"),
    "moonPhaseOptions": ("clock", "MOON_PHASE_NAMES"),
}


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def main() -> None:
    ts = read(TS)
    lua = read(SNAPSHOT / "consolecommands.lua")
    commands = [m.group(2) for m in re.finditer(r"""^\s*command: (['"])(.*)\1,$""", ts, re.M)]
    if len(commands) != len(re.findall(r"^\s*command: (?!string;)", ts, re.M)) or len(commands) < 20:
        sys.exit("✗ check-console-commands: command 줄을 다 읽지 못했다 — 이 검사의 정규식을 맞출 것")

    errors = []
    used = set(EXTRA)
    for c in commands:
        used |= set(re.findall(r"\bc_\w+", c))
    prints = {}
    for fn in sorted(used):
        m = re.search(rf"^function {fn}\(.*?^end", lua, re.M | re.S)
        if not m:
            errors.append(f"{fn}: 게임 consolecommands.lua 에 없는 함수")
            continue
        prints[fn] = hashlib.sha1(re.sub(r"\s+", " ", m.group(0)).encode()).hexdigest()[:12]

    components = "\n".join(read(p) for p in sorted((SNAPSHOT / "components").glob("*.lua")))
    events = {e for c in commands for e in re.findall(r'"(ms_\w+)"', c)}
    for e in sorted(events):
        if f'ListenForEvent("{e}"' not in components:
            errors.append(f"{e}: 듣는 컴포넌트가 없는 이벤트")
    if any("respawnfromghost" in c for c in commands) and 'ListenForEvent("respawnfromghost"' not in read(
        SNAPSHOT / "prefabs/player_common.lua"
    ):
        errors.append("respawnfromghost: player_common.lua 가 듣지 않는 이벤트")

    for const, (comp, table) in OPTIONS.items():
        block = re.search(rf"const {const}\b.*?\];", ts, re.S)
        names = re.search(rf"^local {table} =.*?\n\}}", read(SNAPSHOT / f"components/{comp}.lua"), re.M | re.S)
        if not block or not names:
            errors.append(f"{const}: 선택지나 게임 이름표({table})를 찾지 못했다")
            continue
        valid = set(re.findall(r'"(\w+)"', names.group(0)))
        for v in re.findall(r'value: "([^"]+)"', block.group(0)):
            if v not in valid:
                errors.append(f"{const}: {v} 는 게임 {table} 에 없다")

    if "--update" in sys.argv and not errors:
        PRINTS.write_text(json.dumps(prints, indent=2) + "\n", encoding="utf-8")
    saved = json.loads(read(PRINTS)) if PRINTS.exists() else {}
    for fn, h in prints.items():
        if saved.get(fn) != h:
            errors.append(f"{fn}: 함수 본문이 바뀌었다(또는 새 명령) — 다시 읽고 설명을 확인한 뒤 --update")

    if errors:
        sys.exit("✗ check-console-commands:\n  " + "\n  ".join(errors))
    print(f"✓ check-console-commands: 명령 {len(commands)}개 · 함수 {len(prints)}개 · 이벤트 {len(events)}개 일치")


if __name__ == "__main__":
    main()
