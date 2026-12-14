#!/usr/bin/env python3
"""
제작대 이름(en/ko) → src/data/station-names.ts  (#219)

- name: 제작대 자체의 이름 — ko.po 의 STRINGS.NAMES.<prefab> (msgid 영문, msgstr 한글)
- menu: 제작 메뉴에서 그 제작대에 붙는 분류 이름 — recipes.lua PROTOTYPER_DEFS 의 filter_text
- celestialOrbItems: 제단 없이 천상의 구체로도 만드는 것 — recipes.lua 의 TECH.CELESTIAL_ONE
  (나머지 천상 아이템은 CELESTIAL_THREE — tuning.lua 에서 구체는 1, 제단은 3)
- stationEvents: 이벤트 기간에만 지을 수 있는 제작대의 이벤트 이름 — 레시피의 hint_msg 문구
  ("Available during Year of the Carrat!" / "당근이쥐의 해에 사용 가능!")에서 잘라 낸다 (#222)
- combrinerTier2Items: 염합기의 2단계(꾸미기 점수 필요)에서만 만드는 것 — TECH.SHELLWEAVER_THREE
- 손으로 적는 src/data/categories.ts·ko.ts 의 제작대 분류 이름이 menu 와 다르면 exit 1

이름이나 연결을 찾지 못하면 exit 1 — 게임 코드가 바뀐 것이니 STATIONS 를 다시 확인한다.

Usage: python3 scripts/extract-station-names.py  (평소엔 bash scripts/sync-game-data.sh 가 호출)
"""

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
OUT = ROOT / "src/data/station-names.ts"

# 사이트의 제작대 id → 게임 prefab. 제작대가 아닌 것(none·character·hallowed_nights)과
# NPC 거래(wanderingtradershop·hermitcrabshop)는 i18n.ts 에서 문구로 관리한다
STATIONS = {
    "science_1": "researchlab",
    "science_2": "researchlab2",
    "magic_1": "researchlab4",
    "magic_2": "researchlab3",
    "ancient": "ancient_altar",
    "celestial": "moon_altar",
    "think_tank": "seafaring_prototyper",
    "cartography": "cartographydesk",
    "tackle_station": "tacklestation",
    "potter_wheel": "sculptingtable",
    "bookstation": "bookstation",
    "portableblender": "portableblender",
    "lunar_forge": "lunar_forge",
    "shadow_forge": "shadow_forge",
    "carpentry_station": "carpentry_station",
    "turfcraftingstation": "turfcraftingstation",
    "wagpunk_workstation": "wagpunk_workstation",
    "vault_refiner": "vault_refiner_pedestal",
    "critter_lab": "critterlab",
    "madscience_lab": "madscience_lab",
    "shellweaver": "shellweaver",
    "wintersfeastoven": "wintersfeastoven",
    # 설날 사당 — 해마다 하나씩 (#222). EVENT_HINTS 의 문구에서 이벤트 이름을 얻는다
    "perdshrine": "perdshrine",
    "wargshrine": "wargshrine",
    "pigshrine": "pigshrine",
    "yotc_carratshrine": "yotc_carratshrine",
    "yotb_beefaloshrine": "yotb_beefaloshrine",
    "yot_catcoonshrine": "yot_catcoonshrine",
    "yotr_rabbitshrine": "yotr_rabbitshrine",
    "yotd_dragonshrine": "yotd_dragonshrine",
    "yots_snakeshrine": "yots_snakeshrine",
    "yoth_knightshrine": "yoth_knightshrine",
}
NOT_STATIONS = {
    "none", "character", "hallowed_nights", "winters_feast", "yot_event", "yot_shrine",
    "wanderingtradershop", "hermitcrabshop", "carnival_host", "carnival_prizebooth", "rabbitking_passive",
}
# 제작대와 같은 id 를 쓰는 분류 (categories.ts)
STATION_CATEGORIES = ["ancient", "celestial", "lunar_forge", "shadow_forge", "critter_lab"]


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def main() -> None:
    po = read(SNAPSHOT / "ko.po")
    recipes = read(SNAPSHOT / "scripts/recipes.lua")
    tuning = read(SNAPSHOT / "scripts/tuning.lua")

    def string(key: str) -> dict[str, str]:
        m = re.search(rf'^msgctxt "STRINGS\.{re.escape(key)}"\nmsgid "(.+)"\nmsgstr "(.+)"$', po, re.M)
        assert m, f"ko.po 에 STRINGS.{key} 가 없다"
        return {"en": m[1], "ko": m[2]}

    # 사이트가 아는 제작대와 STATIONS 가 같은 집합이어야 한다
    union = re.search(r"export type CraftingStation =(.*?);", read(ROOT / "src/lib/types.ts"), re.S)
    assert union, "types.ts 에서 CraftingStation 을 찾지 못했다"
    site = set(re.findall(r'"([a-z0-9_]+)"', union[1]))
    assert site == set(STATIONS) | NOT_STATIONS, f"제작대 목록이 다르다: {site ^ (set(STATIONS) | NOT_STATIONS)}"

    out: dict[str, dict] = {}
    for station, prefab in STATIONS.items():
        # 설날 사당은 첫 사당(perdshrine)의 정의를 같이 쓴다: PROTOTYPER_DEFS.x = PROTOTYPER_DEFS.perdshrine
        alias = re.search(rf"^PROTOTYPER_DEFS\.{prefab} = PROTOTYPER_DEFS\.(\w+)$", recipes, re.M)
        line = re.search(rf"^\t{alias[1] if alias else prefab}\s*=\s*\{{icon_atlas.*$", recipes, re.M)
        assert line, f"PROTOTYPER_DEFS 에 {prefab} 이 없다"
        menu = re.search(r"filter_text = STRINGS\.([A-Z_.]+)", line[0])
        out[station] = {"name": string(f"NAMES.{prefab.upper()}")}
        if menu:
            out[station]["menu"] = string(menu[1])

    assert re.search(r"MOONORB\w* = TechTree\.Create\(\{\s*CELESTIAL = 1,", tuning), "천상의 구체의 기술 단계가 바뀌었다"
    assert re.search(r"MOON_ALTAR_FULL = TechTree\.Create\(\{\s*CELESTIAL = 3,", tuning), "제단의 기술 단계가 바뀌었다"
    orb_items = re.findall(r'^Recipe2\("([a-z0-9_]+)".*TECH\.CELESTIAL_ONE\b', recipes, re.M)
    assert orb_items, "TECH.CELESTIAL_ONE 레시피가 없다"

    events: dict[str, dict[str, str]] = {}
    for station, prefab in STATIONS.items():
        hint = re.search(rf'^Recipe2\("{prefab}".*TECH\.(?:YOT\w+|WINTERS_FEAST|HALLOWED_NIGHTS)\b.*hint_msg = "(\w+)"', recipes, re.M)
        if not hint:
            continue
        text = string(f"UI.CRAFTING.{hint[1]}")
        en = re.fullmatch(r"Available during (.+)!", text["en"])
        ko = re.fullmatch(r"(.+?)(?: 때)?에 (?:사용 가능|제작할 수 있습니다)!", text["ko"])
        assert en and ko, f"이벤트 안내 문구 모양이 바뀌었다: {text}"
        events[station] = {"en": en[1], "ko": ko[1]}
    missing = {s for s in STATIONS if s.endswith("shrine")} - set(events)
    assert not missing, f"이벤트 이름을 찾지 못한 사당: {missing}"

    tier2 = re.findall(r'^Recipe2\("([a-z0-9_]+)".*TECH\.SHELLWEAVER_THREE\b', recipes, re.M)
    tier2_score = re.search(r"UNLOCKABLE_SECOND_TIER = \{ minscore = \d+, maxscore = (\d+) \}", read(SNAPSHOT / "scripts/prefabs/shellweaver.lua"))
    assert tier2 and tier2_score, "염합기 2단계 조건을 찾지 못했다"

    cats_en, cats_ko = read(ROOT / "src/data/categories.ts"), read(ROOT / "src/data/locales/ko.ts")
    cats_ko = cats_ko[cats_ko.index("  categories: {") : cats_ko.index("  characters: {")]
    wrong = []
    for cat in STATION_CATEGORIES:
        menu = out[cat]["menu"]
        for lang, text, pattern in (
            ("en", cats_en, rf'id: "{cat}", name: "([^"]+)"'),
            ("ko", cats_ko, rf'"{cat}": \{{ name: "([^"]+)"'),
        ):
            m = re.search(pattern, text)
            if not m or m[1] != menu[lang]:
                wrong.append(f"  {cat} ({lang}): {m[1] if m else None!r} → 게임 {menu[lang]!r}")
    if wrong:
        print("✗ 제작대 분류 이름이 게임과 다르다 (categories.ts / ko.ts 를 고친다)\n" + "\n".join(wrong))
        sys.exit(1)

    entries = "\n".join(f"  {k}: {json.dumps(v, ensure_ascii=False)}," for k, v in out.items())
    OUT.write_text(
        "// 자동 생성 — scripts/extract-station-names.py. 손으로 고치지 말 것 (#219)\n"
        'import type { CraftingStation } from "@/lib/types";\n\n'
        "interface StationNames {\n"
        "  /** 제작대 자체의 이름 (STRINGS.NAMES) */\n"
        "  name: { en: string; ko: string };\n"
        "  /** 제작 메뉴의 분류 이름 (PROTOTYPER_DEFS filter_text) */\n"
        "  menu?: { en: string; ko: string };\n"
        "}\n\n"
        f"export const stationNames: Partial<Record<CraftingStation, StationNames>> = {{\n{entries}\n}};\n\n"
        "/** 제단 없이 천상의 구체로도 만들 수 있는 아이템 (TECH.CELESTIAL_ONE) */\n"
        f"export const celestialOrbItems: string[] = {json.dumps(orb_items)};\n\n"
        f"export const celestialOrbName = {json.dumps(string('NAMES.MOONROCKSEED'), ensure_ascii=False)};\n\n"
        "/** 그 이벤트 기간에만 지을 수 있는 제작대 → 이벤트 이름 */\n"
        "export const stationEvents: Partial<Record<CraftingStation, { en: string; ko: string }>> = {\n"
        + "".join(f"  {k}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in events.items())
        + "};\n\n"
        "/** 염합기 2단계에서만 만드는 아이템 (TECH.SHELLWEAVER_THREE)과 2단계가 열리는 은둔자 집 꾸미기 점수 */\n"
        f"export const combrinerTier2Items: string[] = {json.dumps(tier2)};\n"
        f"export const COMBRINER_TIER2_SCORE = {tier2_score[1]};\n",
        encoding="utf-8",
    )
    print(f"✓ station-names.ts: 제작대 {len(out)}개, 분류 이름 {len(STATION_CATEGORIES)}개 일치")


if __name__ == "__main__":
    main()
