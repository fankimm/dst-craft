#!/usr/bin/env python3
"""
/weapons·/armor 비교표에 손으로 적은 규칙 ↔ 게임 소스 대조. 다르면 exit 1 (#242).

어긋나면 게임 코드를 다시 읽고 src/lib/gear-compare.ts·src/components/seo/GearCompareContent.tsx 를 고친 뒤
여기 기대값을 맞춘다.
Usage: python3 scripts/check-gear-rules.py  (sync 파이프라인 포함)
"""

import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot")) / "scripts"
STATS = (ROOT / "src/data/scrapbook-stats.ts").read_text()
errors: list[str] = []


def read(rel: str) -> str:
    return (GAME / rel).read_text(errors="replace")


def need(rel: str, *snippets: str) -> None:
    text = re.sub(r"\s+", " ", read(rel))
    for s in snippets:
        if re.sub(r"\s+", " ", s) not in text:
            errors.append(f"{rel}: 없음 — {s}")


# 전기 배수
need("tuning.lua", "ELECTRIC_DAMAGE_MULT = 1.5,", "ELECTRIC_WET_DAMAGE_MULT = 1,",
     "SLINGSHOT_AMMO_SCRAPFEATHER_DRY_DAMAGE_MULT = 1.2,", "SLINGSHOT_AMMO_SCRAPFEATHER_WET_DAMAGE_MULT = 0.7,")
need("components/combat.lua", "mult = electric_damage_mult + electric_wet_damage_mult * targ:GetWetMultiplier()")
electric = sorted(p.name for p in (GAME / "prefabs").glob("*.lua") if ":SetElectric(" in p.read_text(errors="replace"))
if electric != ["blowdart.lua", "nightstick.lua", "slingshotammo.lua", "spear_wathgrithr.lua"]:
    errors.append(f"SetElectric 을 쓰는 프리팹이 바뀜: {electric}")

# 햄 방망이: 신선도에 따라 절반까지
need("tuning.lua", "HAMBAT_MIN_DAMAGE_MODIFIER = .5,")
need("prefabs/hambat.lua", "TUNING.HAMBAT_DAMAGE * inst.components.perishable:GetPercent()")

# 차원 피해: 흡수율이 아니라 차원 방어로만 줄고, 차원 존재는 일반 피해를 줄여 받는다
need("components/planarentity.lua", "damage = (math.sqrt(damage * 4 + 64) - 8) * 4")

# 방어구: 가장 높은 흡수율 하나만, 내구도는 막은 피해를 흡수율 비율로 나눠 깎는다. 차원 방어는 부위마다 더해진다
need("components/inventory.lua",
     "absorbed_percent = math.max(amt, absorbed_percent)",
     "armor_damage[armor] = absorbed_damage * amt / total_absorption + armor:GetBonusDamage(attacker, weapon)",
     "spdefenders[k] = v - splitdmg")

# 머리·몸 구분: 이름이 hat 으로 끝나지 않는 방어구는 전부 몸, 방패 둘은 손
for pid in re.findall(r'^  (\w+): \{type: "item", subcat: "armor".*?armor: ', STATS, re.M):
    if pid.endswith("hat"):
        continue
    src = next((t for p in sorted((GAME / "prefabs").glob("*.lua"))
                if f'Prefab("{pid}"' in (t := p.read_text(errors="replace"))), "")
    if "EQUIPSLOTS.BODY" not in src:
        errors.append(f"{pid}: 몸 방어구인지 확인 필요")

# '제작 불가' 표시: 사이트 제작 데이터에 없는데 게임에는 제작법이 있는 장비
ITEMS = (ROOT / "src/data/items.ts").read_text()
GEAR = (ROOT / "src/lib/gear-compare.ts").read_text()
recipes = set(re.findall(r'^\s*(?:Recipe2|Recipe|CharacterRecipe)\("(\w+)"', read("recipes.lua"), re.M))
assert "spear" in recipes and len(recipes) > 500, f"recipes.lua 파싱 실패 ({len(recipes)})"
known = set(re.findall(r'"(\w+)"', re.search(r"RECIPE_NOT_IN_ITEMS = new Set\(\[(.*?)\]", GEAR).group(1)))
for pid in re.findall(r'^  (\w+): \{type: "item", .*?(?:weapondamage|absorb_percent): ', STATS, re.M):
    if pid in recipes and f'id: "{pid}"' not in ITEMS and pid not in known:
        errors.append(f"{pid}: 게임에 제작법이 있는데 비교표에는 '제작 불가'로 나온다")

if errors:
    print("❌ 비교표 규칙이 게임과 다르다:")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print("✅ 무기·방어구 비교표 규칙이 게임과 같다")
