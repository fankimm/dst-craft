#!/usr/bin/env python3
"""
손으로 관리하는 src/data/bosses.ts 의 전리품을 게임 prefab 과 대조한다 (#241).

보스마다 게임 코드에서 읽은 표(SetSharedLootTable · local 목록 · SetLoot 리터럴)를 합친 것과
bosses.ts 의 loot 를 (아이템, 확률)별 개수로 비교한다. 표로 적혀 있지 않은 것(함수가 상황에 따라 넣는
전리품)은 EXTRAS 에 줄 단위로 적고, 그 함수 본문을 BLOCKS 의 지문(sha1)으로 고정한다.

- 표와 다르면 exit 1 → bosses.ts 를 고친다
- 지문이 다르면 exit 1 → 게임 코드가 바뀐 것이다. 그 함수를 다시 읽고 EXTRAS·bosses.ts·지문을 함께 고친다
- bosses.ts 에 새 보스가 생겼는데 SOURCES 에 없으면 exit 1

싣지 않는 것: 겨울 축제·설날 등 이벤트 전용 전리품, 거대 동굴지렁이의 마디별 무작위 전리품(worm_boss.lua GenerateLoot),
대게왕의 소용돌이 지도(mapscroll_crabking — 상황에 따라 이름이 바뀌는 물건)와 끼웠던 보석 반환.

Usage: python3 scripts/check-boss-loot.py  (bash scripts/sync-game-data.sh 가 호출)
"""

import hashlib
import os
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot")) / "scripts"
BOSSES = ROOT / "src/data/bosses.ts"

# 보스 id → 전리품이 적힌 곳. "표이름" = SetSharedLootTable, ("파일", "local 이름") = local 목록,
# ("파일", None) = 그 파일의 SetLoot({...}) 리터럴. 적지 않은 보스는 id 와 같은 이름의 공유 표
SAME = [
    "deerclops", "moose", "bearger", "antlion", "dragonfly", "beequeen", "toadstool", "toadstool_dark", "crabking",
    "daywalker", "daywalker2", "malbatross", "minotaur", "eyeofterror", "warg", "mutatedwarg", "lordfruitfly",
    "mutateddeerclops", "mutatedbearger", "alterguardian_phase1_lunarrift", "alterguardian_phase4_lunarrift",
    "worm_boss", "wagboss_robot", "charlie_boss", "bat_boss", "bat_boss_shadow", "rocky_boss_shadow", "worm_boss_shadow",
]
SOURCES: dict[str, list] = {k: [k] for k in SAME} | {
    "klaus": [("prefabs/klaus.lua", "loot")],
    "stalker": ["stalker"],
    "stalker_atrium": ["stalker"],
    "twinsofterror": ["twinofterror1", "twinofterror2", ("prefabs/eyeofterror.lua", "EXTRA_LOOT")],
    "spiderqueen": [("prefabs/spiderqueen.lua", "loot")],
    "alterguardian_phase3": ["alterguardian_phase3", "alterguardian_phase3dead"],
    "shadow_chess": ["shadow_chesspiece"],
    "sharkboi": [],
    "leif": [("prefabs/leif.lua", None)],
    "rabbitking_aggressive": [("prefabs/rabbitking.lua", "loot_aggressive")],
    "shrouden": ["shrouden", "shrouden2"],
    "rocky_boss": [("prefabs/rocky_boss.lua", "NITRELOOT")],  # LOOT + 초석 4 (산성비)
}
# 표 밖에서 함수가 넣는 것 — bosses.ts 에 그대로 있어야 하는 줄 (아이템, 확률, 개수). 근거 함수는 BLOCKS
_HATS = ["red_mushroomhat_blueprint", "green_mushroomhat_blueprint", "blue_mushroomhat_blueprint"]
_SPORES = [(s, 0.63, 1) for s in ("spore_medium", "spore_small", "spore_tall")]
EXTRAS: dict[str, list[tuple[str, float, int]]] = {
    "antlion": [(t, 0.4, 1) for t in ("trinket_1", "trinket_3", "trinket_8", "trinket_9")] + [("antliontrinket", 0.21, 1)],
    "toadstool": [(h, 0.33, 1) for h in _HATS] + _SPORES + [("mushroom_light_blueprint", 0.67, 1), ("mushroom_light2_blueprint", 0.33, 1)],
    "toadstool_dark": [(h, 0.67, 1) for h in _HATS] + _SPORES,
    "stalker": [("shadowheart", 1, 1), ("nightmarefuel", 1, 2), ("nightmarefuel", 0.5, 3)],
    "stalker_atrium": [("shadowheart", 1, 1), ("thurible", 1, 1), ("armorskeleton", 1, 1), ("skeletonhat", 1, 1),
                       ("chesspiece_stalker_sketch", 1, 1), ("nightmarefuel", 1, 4), ("nightmarefuel", 0.5, 2)],
    "crabking": [("moon_altar_crown", 1, 1)],
    "daywalker": [("support_pillar_dreadstone_scaffold_blueprint", 1, 1)],
    "daywalker2": [("wagpunkbits_kit", 1, 1)] + [
        (f"{i}_blueprint", 0.25, 1) for i in ("wagpunkhat", "armorwagpunk", "chestupgrade_stacksize", "wagpunkbits_kit")],
    "shadow_chess": [("nightmarefuel", 1, 3), ("nightmarefuel", 0.5, 1), ("shadowheart", 1, 1), ("armor_sanity", 1, 1), ("nightsword", 1, 1)],
    "sharkboi": [("bootleg", 1, 3), ("chesspiece_sharkboi_sketch", 1, 1), ("iceskaterhat", 1, 1)],
    "lordfruitfly": [("fruitflyfruit", 1, 1)],
    "mutatedwarg": [("coolant", 1, 1)],
    "mutateddeerclops": [("coolant", 1, 1)],
    "mutatedbearger": [("coolant", 1, 1)],
    "alterguardian_phase4_lunarrift": [("wagstaff_item_1", 1, 1), ("wagstaff_item_2", 1, 1)],
}

# 사람이 읽고 확인한 코드 조각의 지문: (파일, 시작 줄 정규식) → sha1 앞 12자 (buildid 27462381).
# 조각은 시작 줄부터 그 뒤 첫 "end"/"}"(들여쓰기 없음)까지. 한 줄짜리 { … } 는 그 줄만
BLOCKS: dict[tuple[str, str], str] = {
    ("prefabs/toadstool.lua", r"local function AddSpecialLoot\("): "af3b4034960f",
    ("prefabs/toadstool.lua", r"local function AddSpecialLootDark\("): "5ffa90aaea14",
    ("prefabs/stalker.lua", r"local function AtriumLootFn\("): "1d3a240e1dc6",
    ("prefabs/stalker.lua", r"local function CaveLootFn\("): "e9fd7ac8ab94",
    ("prefabs/daywalker.lua", r"local BONUS_PILLAR_LOOT\b"): "600e0d3f4543",
    ("prefabs/daywalker.lua", r"local function LootSetupFn\("): "a58627942191",
    ("prefabs/daywalker.lua", r"local function OnPillarRemoved\("): "0bd9e6cbed13",
    ("prefabs/daywalker2.lua", r"local WAGPUNK_ITEMS\b"): "20e6b1422e26",
    ("prefabs/daywalker2.lua", r"local function lootsetfn\("): "dfc5b5574942",
    ("prefabs/shadowchesspieces.lua", r"local function lootsetfn\("): "b2c904cff41e",
    ("prefabs/sharkboi.lua", r"local function AcceptTest\("): "fe9dfca27a03",
    ("prefabs/sharkboi.lua", r"local function OnGivenItem\("): "c2f30f37afd9",
    ("prefabs/sharkboi.lua", r"local function GiveSpecialReward\("): "d6cd97791cbb",
    ("prefabs/sharkboi.lua", r"local function GiveReward\("): "3e8e510ddd25",
    ("prefabs/fruitfly.lua", r"local function LordLootSetupFunction\("): "8969d4ad9592",
    ("prefabs/warg.lua", r"local function LootSetupFn_mutated\("): "a1a4aefa6247",
    ("prefabs/deerclops.lua", r"local function LootSetupFn_mutated\("): "d8b8ceb7d436",
    ("prefabs/bearger.lua", r"local function LootSetupFn_mutated\("): "3d474871ac84",
    ("prefabs/alterguardian_phase4_lunarrift.lua", r"local WAGSTAFF_LOOT\b"): "6bccc42f711c",
    ("prefabs/alterguardian_phase4_lunarrift.lua", r"local function LootSetupFn\("): "958bb7bc93b9",
    ("prefabs/alterguardian_phase3.lua", r"local function dropLootFn\("): "041ae0e4da8c",
    ("prefabs/rocky_boss.lua", r"local LOOT\b"): "7589376d4911",
    ("prefabs/minotaur.lua", r"local chest_loot\b"): "78ca421108e5",
    ("prefabs/minotaur.lua", r"local function dospawnchest\("): "bfd2dc298e80",
    ("components/klaussackloot.lua", r"local giant_loot1\b"): "b4be9b33d049",
    ("components/klaussackloot.lua", r"local giant_loot2\b"): "a464dc832b06",
    ("components/klaussackloot.lua", r"local giant_loot3\b"): "6dfdabd649cd",
    ("components/klaussackloot.lua", r"local function FillItems\("): "945eb323db86",
    ("components/klaussackloot.lua", r"function KlausSackLoot:RollKlausLoot\("): "52ed1942ad11",
}
# 보스 prefab 파일마다 lootdropper 를 부르는 줄 전체의 지문 — 새 전리품 경로가 생기면 잡는다
LOOT_LINES: dict[str, str] = {
    "prefabs/deerclops.lua": "15befe022fb3",
    "prefabs/moose.lua": "422db9f33851",
    "prefabs/bearger.lua": "4fd4eab97ccc",
    "prefabs/antlion.lua": "79e22a26f227",
    "prefabs/dragonfly.lua": "2dfab5290c8d",
    "prefabs/beequeen.lua": "5ef3ae5d5cf3",
    "prefabs/klaus.lua": "043219f2f20c",
    "prefabs/toadstool.lua": "5e11fc375e51",
    "prefabs/stalker.lua": "29a2f8918bb5",
    "prefabs/crabking.lua": "91345f0f9e92",
    "prefabs/daywalker.lua": "43a7d0ef4dc5",
    "prefabs/daywalker2.lua": "f7335f49d942",
    "prefabs/malbatross.lua": "15640065b537",
    "prefabs/minotaur.lua": "1e3ecafa3c1b",
    "prefabs/eyeofterror.lua": "531a07fdd2d1",
    "prefabs/spiderqueen.lua": "9aca62e34344",
    "prefabs/alterguardian_phase1.lua": "3a3049e3de6d",
    "prefabs/alterguardian_phase3.lua": "47666bc63fd2",
    "prefabs/alterguardian_phase3dead.lua": "c10b35c90d78",
    "prefabs/alterguardian_phase4_lunarrift.lua": "41e811855fc3",
    "prefabs/shadowchesspieces.lua": "d516a624b183",
    "prefabs/sharkboi.lua": "da39a3ee5e6b",
    "prefabs/leif.lua": "fcac515a4423",
    "prefabs/warg.lua": "c7729b79d344",
    "prefabs/fruitfly.lua": "b5a3f48c46f6",
    "prefabs/rabbitking.lua": "bad0cb43c6d0",
    "prefabs/worm_boss.lua": "337baa47c7dc",
    "prefabs/wagboss_robot.lua": "ab7e207b29f6",
    "prefabs/charlie_boss.lua": "992ee1f2ee66",
    "prefabs/shrouden.lua": "abb81e8b5837",
    "prefabs/bat_boss.lua": "d8f0498ade32",
    "prefabs/rocky_boss.lua": "72d1189dfc1e",
    "stategraphs/SGcrabking.lua": "be00c5269f70",
}


def strip_comments(s: str) -> str:
    s = re.sub(r"--\[(=*)\[.*?\]\1\]", "", s, flags=re.S)
    return re.sub(r"--[^\n]*", "", s)


def read(rel: str) -> str:
    return strip_comments((SNAPSHOT / rel).read_text(encoding="utf-8", errors="ignore"))


def sha(lines: list[str]) -> str:
    return hashlib.sha1("\n".join(re.sub(r"\s+", " ", l).strip() for l in lines if l.strip()).encode()).hexdigest()[:12]


def block_hash(rel: str, start: str) -> str:
    lines = read(rel).split("\n")
    for i, l in enumerate(lines):
        if re.match(start, l):
            for j in range(i, len(lines)):
                if j > i and re.match(r"(end|\})", lines[j]) or (j == i and re.search(r"\}\s*$", l)):
                    return sha(lines[i : j + 1])
    return "(없음)"


def line_hash(rel: str) -> str:
    return sha([l for l in read(rel).split("\n") if re.search(r"lootdropper|SetSharedLootTable", l)])


def shared_tables() -> dict[str, Counter]:
    tables: dict[str, Counter] = {}
    for f in sorted((SNAPSHOT / "prefabs").glob("*.lua")):
        s = read(f"prefabs/{f.name}")
        for m in re.finditer(r"SetSharedLootTable\(\s*['\"](\w+)['\"]\s*,\s*\{(.*?)\n\s*\}\s*\)", s, re.S):
            c: Counter = Counter()
            entries = re.findall(r"\{([^{}]*)\}", m[2])
            for e in entries:
                if not e.strip():
                    continue
                r = re.fullmatch(r"\s*['\"](\w+)['\"]\s*,\s*([\d.]+)\s*,?\s*", e)
                if r is None:
                    c[("?" + e.strip(), 0.0)] += 1
                else:
                    c[(r[1], float(r[2]))] += 1
            tables[m[1]] = c
    return tables


def local_list(rel: str, name: str | None) -> Counter:
    s = read(rel)
    pat = r"SetLoot\(\{(.*?)\}\)" if name is None else r"^local %s\s*=\s*\{(.*?)\}" % name
    found = re.findall(pat, s, re.S | re.M)
    assert len(found) == 1, f"{rel}: {name or 'SetLoot 리터럴'} {len(found)}개 — 1개여야 한다"
    return Counter((i, 1.0) for i in re.findall(r"['\"](\w+)['\"]", found[0]))


def site_loot() -> dict[str, Counter]:
    s = BOSSES.read_text(encoding="utf-8")
    s = s[s.index("export const bosses: Boss[] = [") : s.index("/** Resolve image path for a loot item */")]
    out: dict[str, Counter] = {}
    parts = re.split(r'^    id: "(\w+)",$', s, flags=re.M)
    for bid, body in zip(parts[1::2], parts[2::2]):
        loot = body[body.index("    loot: [") :].split("\n    ],", 1)[0]
        rows = [l for l in loot.split("\n")[1:] if l.strip() and not l.strip().startswith("//")]
        c: Counter = Counter()
        for l in rows:
            m = re.match(r'\s*\{ item: "(\w+)", chance: ([\d.]+)(?:, count: (\d+))?', l)
            assert m, f"bosses.ts {bid}: 읽지 못한 줄 {l.strip()}"
            c[(m[1], float(m[2]))] += int(m[3] or 1)
        out[bid] = c
    assert len(out) > 30, f"bosses.ts 파싱 실패 ({len(out)})"
    return out


def main() -> None:
    errors: list[str] = []
    for (rel, start), want in BLOCKS.items():
        got = block_hash(rel, start)
        if got != want:
            errors.append(f"{rel}: '{start}' 코드가 바뀌었다 ({want} → {got}) — 다시 읽고 bosses.ts·EXTRAS·지문을 고칠 것")
    for rel, want in LOOT_LINES.items():
        got = line_hash(rel)
        if got != want:
            errors.append(f"{rel}: lootdropper 줄이 바뀌었다 ({want} → {got}) — 새 전리품 경로인지 읽고 지문을 고칠 것")

    tables, site = shared_tables(), site_loot()
    for bid, have in site.items():
        if bid not in SOURCES:
            errors.append(f"{bid}: SOURCES 에 없다 — 전리품을 정하는 게임 코드를 읽고 더할 것")
            continue
        want: Counter = Counter()
        for src in SOURCES[bid]:
            if isinstance(src, str) and src not in tables:
                errors.append(f"{bid}: 공유 표 '{src}' 가 게임에 없다")
                continue
            want += tables[src] if isinstance(src, str) else local_list(*src)
        for item, chance, n in EXTRAS.get(bid, []):
            want[(item, float(chance))] += n
        for (item, chance), n in sorted((want - have).items()):
            errors.append(f"{bid}: 게임에는 있는데 빠짐 — {item} {chance:g} ×{n}")
        for (item, chance), n in sorted((have - want).items()):
            errors.append(f"{bid}: 게임에 없는 줄 — {item} {chance:g} ×{n}")
    for bid in sorted(set(SOURCES) - set(site)):
        errors.append(f"{bid}: SOURCES 에는 있는데 bosses.ts 에 없다")

    if errors:
        print(f"ERROR: 보스 전리품이 게임과 다르다 ({len(errors)}건)", file=sys.stderr)
        for e in errors:
            print("  " + e, file=sys.stderr)
        sys.exit(1)
    print(f"check-boss-loot: 보스 {len(site)}종 전리품이 게임과 같다 (코드 조각 {len(BLOCKS)}개·파일 {len(LOOT_LINES)}개 지문 확인)")


if __name__ == "__main__":
    main()
