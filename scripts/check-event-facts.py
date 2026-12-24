#!/usr/bin/env python3
"""
이벤트 페이지(/events, /event/<slug>)에 손으로 적은 것 ↔ 게임 소스 대조. 다르면 exit 1 (#234).

- 게임의 이벤트 제작법이 전부 어느 이벤트 묶음에 들어 있는가 (아이템의 제작대로 가른다)
- 사당 공물, 까악제 이름, 월드 설정의 이벤트 항목, 축제 식탁 효과, 명절의 기운 전리품

어긋나면 게임 코드를 다시 읽고 src/lib/game-events.ts·src/components/seo/EventContent.tsx 를 고친 뒤 여기 기대값을 맞춘다.
Usage: python3 scripts/check-event-facts.py  (sync 파이프라인 포함)
"""

import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
GAME = SNAPSHOT / "scripts"
errors: list[str] = []


def read(rel: str) -> str:
    return (GAME / rel).read_text(encoding="utf-8", errors="replace")


def need(rel: str, *snippets: str) -> None:
    text = re.sub(r"\s+", " ", read(rel))
    for s in snippets:
        if re.sub(r"\s+", " ", s) not in text:
            errors.append(f"{rel}: 없음 — {s}")


EVENTS_TS = (ROOT / "src/lib/game-events.ts").read_text(encoding="utf-8")
ITEMS_TS = (ROOT / "src/data/items.ts").read_text(encoding="utf-8")
CANDLE_TS = (ROOT / "src/data/winters-feast.ts").read_text(encoding="utf-8")

# ── 이벤트 제작법이 빠짐없이 실렸는가 ──────────────────────────────────────
stations = set(re.findall(r'\bat\("(\w+)"\)', EVENTS_TS))
offerings_ts = dict(re.findall(r'\["(\w+shrine)", \{ en: "([^"]+)"', EVENTS_TS))
stations |= set(offerings_ts)
site = {}
for block in re.split(r"\n  \{\n", ITEMS_TS)[1:]:
    item, station = re.search(r'\bid: "([^"]+)"', block), re.search(r'station: "([^"]+)"', block)
    if item and station:
        site[item[1]] = station[1]
listed = {i for i, s in site.items() if s in stations} | set(offerings_ts)
listed |= set(re.findall(r"^  (\w+): \d+,", CANDLE_TS, re.M))
# 진주 찻집의 겨울 축제 차는 은둔자 거래 쪽에, 까악제 골프 소품은 제작 탭에 없다
SKIP = re.compile(r"hermitcrabtea_wintersfeast$")
EVENT_TECH = re.compile(r"OFFERING_|^CARNIVAL_|^WINTERS|^HALLOWED|^MADSCIENCE|^YOT")
game = set()
for line in read("recipes.lua").splitlines():
    m = re.match(r'\s*Recipe2\("([^"]+)"(.*)', line)
    tech = m and re.search(r"TECH\.(\w+)", m[2])
    if not tech or tech[1] == "CARNIVAL_GOLFPROPS_ONE" or SKIP.search(m[1]):
        continue
    hint = re.search(r'hint_msg\s*=\s*"NEEDS(\w+)"', m[2])
    if EVENT_TECH.search(tech[1]) or (hint and EVENT_TECH.search(hint[1])):
        game.add(m[1])
if len(game) < 100:
    errors.append(f"recipes.lua 에서 이벤트 제작법을 {len(game)}개만 읽었다 — 파서 확인")
if game != listed:
    errors.append(f"이벤트 제작법이 다르다 — 게임에만 {sorted(game - listed)}, 사이트에만 {sorted(listed - game)}")

# ── 사당 공물 (abletoaccepttest 가 받는 것 전부) ──────────────────────────
OFFERINGS = {
    "perdshrine": {"dug_berrybush", "dug_berrybush2", "dug_berrybush_juicy"},
    "wargshrine": {"torch"},
    "pigshrine": {"meat", "meat_dried", "cookedmeat"},
    "yotc_carratshrine": {"carrot", "#edible_SEEDS"},
    "yotb_beefaloshrine": {"beefalowool"},
    "yot_catcoonshrine": {"#birdfeather"},
    "yotr_rabbitshrine": {"carrot"},
    "yotd_dragonshrine": {"charcoal"},
    "yots_snakeshrine": {"monstermeat"},
    "yoth_knightshrine": {"gears", "trinket_6", "transistor"},
}
if set(offerings_ts) != set(OFFERINGS):
    errors.append(f"game-events.ts 의 사당 목록이 다르다: {set(offerings_ts) ^ set(OFFERINGS)}")
for shrine in sorted({m for m in re.findall(r'^Recipe2\("(\w+shrine)"', read("recipes.lua"), re.M)}):
    if shrine not in OFFERINGS:
        errors.append(f"새 사당: {shrine}")
        continue
    accept = set()
    for body in re.findall(r"return (item[.:].*?)\nend", read(f"prefabs/{shrine}.lua"), re.S):
        body = re.sub(r"--.*", "", body)
        accept |= set(re.findall(r'item\.prefab == "(\w+)"', body))
        accept |= {f"#{t}" for t in re.findall(r'item:HasTag\("(\w+)"\)', body)}
    if accept != OFFERINGS[shrine]:
        errors.append(f"{shrine} 공물이 다르다: 게임 {sorted(accept)}")

# ── 이름·월드 설정 문구 ───────────────────────────────────────────────────
po = (SNAPSHOT / "ko.po").read_text(encoding="utf-8")
for key, en, ko in (
    ("UI.SPECIAL_EVENT_NAMES.CROW_CARNIVAL", "Midsummer Cawnival", "한여름 까악제"),
    ("UI.CUSTOMIZATIONSCREEN.TAB_TITLE_WORLDSETTINGS", "World Settings", "월드 설정"),
    ("UI.SANDBOXMENU.CHOICEEVENTS", "Events", "이벤트"),
    ("UI.SANDBOXMENU.DETECT_ALWAYS", "Always", "항상"),
    ("NAMES.TABLE_WINTERS_FEAST", "Winter's Feast Table", "겨울 축제 탁자"),
    ("NAMES.CARNIVAL_PRIZETICKET", "Prize Tickets", "경품 티켓"),
):
    if f'msgctxt "STRINGS.{key}"\nmsgid "{en}"\nmsgstr "{ko}"' not in po:
        errors.append(f"ko.po: STRINGS.{key} 가 {en!r} / {ko!r} 가 아니다")

customize = read("map/customize.lua")
group = re.search(r'\["events"\] = \{.*?\n\t\},', customize, re.S)
toggles = set(re.findall(r'\["(\w+)"\] = \{value = "default"', group[0])) if group else set()
events = set(re.findall(r'= "(\w+)"', re.search(r"^SPECIAL_EVENTS =\s*\{(.*?)\}", read("constants.lua"), re.M | re.S)[1])) - {"none"}
if toggles != events:
    errors.append(f"월드 설정에서 켤 수 있는 이벤트가 다르다: {toggles ^ events}")
need("map/customize.lua", 'STRINGS.UI.SANDBOXMENU.DETECT_ALWAYS, data = "enabled"')
need("simutil.lua", "WORLD_EXTRA_EVENTS[event] = true")

# ── 까악제 상인: 떠돌 때 1단계, 나무 곁에서 3단계 ─────────────────────────
need("prefabs/carnival_host.lua", "PROTOTYPER_TREES.CARNIVAL_HOSTSHOP_PLAZA", "PROTOTYPER_TREES.CARNIVAL_HOSTSHOP_WANDER")
wander = re.findall(r'^Recipe2\("(\w+)".*TECH\.CARNIVAL_HOSTSHOP_ONE\b', read("recipes.lua"), re.M)
if wander != ["carnival_plaza_kit"]:
    errors.append(f"떠도는 코버스가 파는 것이 바뀜: {wander}")

# ── 축제 식탁 효과·명절의 기운 ────────────────────────────────────────────
need("tuning.lua", "TICKRATE = 2, HEALTH_GAIN = 1, HUNGER_GAIN = (calories_per_day/total_day_time)*2, SANITY_GAIN = 100/(night_time*10),")
need("prefabs/wintersfeastbuff.lua", "burnratemodifiers:SetModifier(inst, 0)", "(num_feasters^0.3)*0.3* (num_foodtypes)")


def cheer(rel: str, table: str) -> list[float]:
    body = re.search(rf"SetSharedLootTable\(\s*'{table}',\s*\{{(.*?)\n\}}\)", read(rel), re.S)
    return [float(c) for c in re.findall(r"'wintersfeastfuel',\s*([\d.]+)", body[1])] if body else []


if cheer("prefabs/warg.lua", "gingerbreadwarg").count(1.0) != 5:
    errors.append("생강과자 바르그의 명절의 기운 확정 전리품이 5개가 아니다")
if 'gingerbreadpig: [{ item: "wintersfeastfuel", chance: 1, count: 1 }' not in (ROOT / "src/data/creature-loot.ts").read_text():
    errors.append("생강과자 돼지의 명절의 기운 전리품이 바뀌었다")

if errors:
    print("✗ 이벤트 페이지가 게임과 다르다\n  " + "\n  ".join(errors))
    sys.exit(1)
print(f"✓ 이벤트 페이지: 제작법 {len(listed)}개, 사당 공물 {len(OFFERINGS)}곳, 설정·효과 문구 일치")
