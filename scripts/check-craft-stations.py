#!/usr/bin/env python3
"""
손으로 관리하는 src/data/items.ts 의 station 을 게임 recipes.lua 의 TECH 등급과 대조한다 (#222).

제작대·상점·이벤트가 있어야 만드는 아이템이 "손 제작"(none)으로 적히는 것을 막는다.
- TECH → station 은 아래 TECH_STATIONS 한 곳. 처음 보는 TECH 가 나오면 exit 1 — 어느 제작대인지
  tuning.lua PROTOTYPER_TREES 에서 확인하고 표에 더한다
- TECH.LOST 는 설계도·도면·거래 해금이라 TECH 만으로 제작대를 알 수 없다 → LOST_STATIONS 안인지만 본다

다르면 exit 1. `--fix` 로 돌리면 items.ts 를 고쳐 쓴다.

Usage: python3 scripts/check-craft-stations.py [--fix]  (bash scripts/sync-game-data.sh 가 호출)
"""

import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
ITEMS = ROOT / "src/data/items.ts"

TECH_STATIONS = {
    "SCIENCE_ONE": "science_1",
    "SCIENCE_TWO": "science_2",
    "SCIENCE_THREE": "science_2",  # 위커바텀 책 — 연금술 엔진(2) + 위커바텀의 과학 보너스(1)
    "MAGIC_TWO": "magic_1",
    "MAGIC_THREE": "magic_2",
    "ANCIENT_TWO": "ancient",
    "ANCIENT_FOUR": "ancient",
    "CELESTIAL_ONE": "celestial",
    "CELESTIAL_THREE": "celestial",
    "SEAFARING_ONE": "think_tank",
    "SEAFARING_TWO": "think_tank",
    "CARTOGRAPHY_TWO": "cartography",
    "FISHING_ONE": "tackle_station",
    "SCULPTING_ONE": "potter_wheel",
    "BOOKCRAFT_ONE": "bookstation",
    "FOODPROCESSING_ONE": "portableblender",
    "LUNARFORGING_TWO": "lunar_forge",
    "SHADOWFORGING_TWO": "shadow_forge",
    "CARPENTRY_TWO": "carpentry_station",
    "CARPENTRY_THREE": "carpentry_station",
    "TURFCRAFTING_TWO": "turfcraftingstation",
    "MASHTURFCRAFTING_TWO": "turfcraftingstation",
    "WAGPUNK_WORKSTATION_TWO": "wagpunk_workstation",
    "VAULT_REFINE_ONE": "vault_refiner",
    "ORPHANAGE_ONE": "critter_lab",
    "MADSCIENCE_ONE": "madscience_lab",
    "HERMITCRABSHOP_ONE": "hermitcrabshop",
    "HERMITCRABSHOP_THREE": "hermitcrabshop",
    "HERMITCRABSHOP_FIVE": "hermitcrabshop",
    "HERMITCRABSHOP_SEVEN": "hermitcrabshop",
    "SHELLWEAVER_ONE": "shellweaver",
    "SHELLWEAVER_THREE": "shellweaver",
    "RABBITKINGSHOP_TWO": "rabbitking_passive",
    "CARNIVAL_HOSTSHOP_ONE": "carnival_host",
    "CARNIVAL_HOSTSHOP_THREE": "carnival_host",
    "CARNIVAL_PRIZESHOP_ONE": "carnival_prizebooth",
    "WINTERSFEASTCOOKING_ONE": "wintersfeastoven",
    # 이벤트 기간에는 TECH 가 0(손 제작)이 된다 — simutil.lua ApplyEvent
    "HALLOWED_NIGHTS": "hallowed_nights",
    "WINTERS_FEAST": "winters_feast",
    **dict.fromkeys(["YOTG", "YOTV", "YOTP", "YOTC", "YOTB", "YOT_CATCOON", "YOTR", "YOTD", "YOTS", "YOTH"], "yot_event"),
    # PERDOFFERING 1단계는 모든 설날 사당이 준다 (tuning.lua). 나머지는 그해 사당만
    "PERDOFFERING_ONE": "yot_shrine",
    "PERDOFFERING_THREE": "perdshrine",
    "WARGOFFERING_THREE": "wargshrine",
    "PIGOFFERING_THREE": "pigshrine",
    "CARRATOFFERING_THREE": "yotc_carratshrine",
    "BEEFOFFERING_THREE": "yotb_beefaloshrine",
    "CATCOONOFFERING_THREE": "yot_catcoonshrine",
    "RABBITOFFERING_THREE": "yotr_rabbitshrine",
    "DRAGONOFFERING_THREE": "yotd_dragonshrine",
    "WORMOFFERING_THREE": "yots_snakeshrine",
    "KNIGHTOFFERING_THREE": "yoth_knightshrine",
}
# 캐릭터 전용이라 제작대가 필요 없는 것. character 는 characterOnly 가 있는 아이템에만 쓴다
HAND = {"NONE", "SPIDERCRAFT_ONE", "ROBOTMODULECRAFT_ONE"}
LOST_STATIONS = {"none", "character", "potter_wheel", "hermitcrabshop", "wanderingtradershop"}


def main() -> None:
    techs: dict[str, str] = {}
    for line in (SNAPSHOT / "scripts/recipes.lua").read_text(encoding="utf-8").splitlines():
        m = re.match(r'\s*Recipe2?\("([a-z0-9_]+)".*?\bTECH\.(\w+)', line)
        if m:
            techs[m[1]] = m[2]
    assert len(techs) > 700, f"recipes.lua 파싱 결과가 너무 적다 ({len(techs)})"

    text = ITEMS.read_text(encoding="utf-8")
    blocks = re.split(r"(?m)^(?=  \{\n    id: )", text)
    fix = "--fix" in sys.argv
    wrong, unknown, count = [], [], 0
    for i, block in enumerate(blocks):
        item = re.match(r'  \{\n    id: "([a-z0-9_]+)"', block)
        if not item:
            continue
        count += 1
        station = re.search(r'^    station: "([a-z0-9_]+)"', block, re.M)
        assert station, f"{item[1]}: station 이 없다"
        tech, current = techs.get(item[1]), station[1]
        owned = "characterOnly:" in block
        if tech is None:
            unknown.append(f"{item[1]} (레시피 없음)")
        elif tech == "LOST":
            if current not in LOST_STATIONS:
                wrong.append(f"  {item[1]}: TECH.LOST 인데 {current}")
        elif tech in HAND:
            want = "character" if owned else "none"
            if current != want:
                wrong.append(f"  {item[1]}: {current} → {want} (TECH.{tech})")
                blocks[i] = block.replace(station[0], f'    station: "{want}"', 1)
        elif tech not in TECH_STATIONS:
            unknown.append(f"{item[1]} (TECH.{tech})")
        elif current != TECH_STATIONS[tech]:
            wrong.append(f"  {item[1]}: {current} → {TECH_STATIONS[tech]} (TECH.{tech})")
            blocks[i] = block.replace(station[0], f'    station: "{TECH_STATIONS[tech]}"', 1)
    ids = len(re.findall(r'\bid: "', text))
    assert count == ids and count > 900, f"items.ts 파싱이 어긋났다 (아이템 {count}개, id {ids}개)"

    if unknown:
        print(f"✗ 게임에서 제작대를 찾지 못한 것 {len(unknown)}개: {', '.join(unknown)}")
    if wrong:
        print("\n".join(wrong))
        if fix:
            ITEMS.write_text("".join(blocks), encoding="utf-8")
            print(f"items.ts: station {len(wrong)}개를 고쳐 썼다 — 인자 없이 다시 돌려 확인한다")
            return
        print(f"✗ 제작대가 게임과 다른 것 {len(wrong)}개 — --fix 로 고친다")
    if wrong or unknown:
        sys.exit(1)
    print(f"✓ items.ts: 제작대 {count}개가 게임과 일치")


if __name__ == "__main__":
    main()
