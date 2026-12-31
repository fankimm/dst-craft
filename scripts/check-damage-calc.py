#!/usr/bin/env python3
"""
/damage-calculator 의 공식·배율·보스 특성·무기 규칙 ↔ 게임 소스 대조. 다르면 exit 1 (#236).

1. 손으로 적은 숫자와 공식이 게임에 그대로 있는가
2. TRAITS 에 적은 보스 특성이 그 prefab 파일에 있는가, 파일에는 있는데 안 적은 특성이 없는가
3. 피해에 관계된 코드 줄의 지문 — 달라졌으면 그 코드를 다시 읽고 src/lib/damage-calc.ts·damage-data.ts 를
   확인한 뒤 `--update` 로 지문을 새로 적는다

Usage: python3 scripts/check-damage-calc.py [--update]  (sync 파이프라인 포함)
"""

import hashlib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot")) / "scripts"
PRINTS = ROOT / "scripts/damage-calc-fingerprints.json"
DATA = (ROOT / "src/lib/damage-data.ts").read_text()
CALC = (ROOT / "src/lib/damage-calc.ts").read_text()
BOSSES = (ROOT / "src/data/bosses.ts").read_text()
errors: list[str] = []


def read(rel: str) -> str:
    return (GAME / rel).read_text(errors="replace")


def need(rel: str, *snippets: str) -> None:
    text = re.sub(r"\s+", " ", read(rel))
    for s in snippets:
        if re.sub(r"\s+", " ", s) not in text:
            errors.append(f"{rel}: 없음 — {s}")


def ours(text: str, *snippets: str) -> None:
    for s in snippets:
        if s not in text:
            errors.append(f"사이트 코드: 없음 — {s} (이 검사의 기대값과 같이 고칠 것)")


# ── 1. 공식과 숫자 ────────────────────────────────────────────────
need("components/planarentity.lua", "damage = (math.sqrt(damage * 4 + 64) - 8) * 4")
need("components/combat.lua",
     "mult = electric_damage_mult + electric_wet_damage_mult * targ:GetWetMultiplier()",
     "damage = damage * damagetypemult * self.externaldamagetakenmultipliers:Get()",
     "* externaldamagemultipliers:Get() * damagetypemult * (multiplier or 1)")
need("components/planardamage.lua", "return self.basedamage * self.externalmultipliers:Get() + self.externalbonuses:Get()")
need("components/weapon.lua", "spdmg = SpDamageUtil.ApplyMult(spdmg, damagetypemult)")
need("tuning.lua",
     "local wilson_attack = 34 *",
     "ELECTRIC_DAMAGE_MULT = 1.5,", "ELECTRIC_WET_DAMAGE_MULT = 1,", "SPEAR_WATHGRITHR_LIGHTNING_WET_DAMAGE_MULT = 0.5,",
     "BUFF_ATTACK_MULTIPLIER = 1.2,", "ARMOR_WAGPUNK_HAT_STAGE3 = 1.20,", "ARMORPUNK_STAGE3 = 20,",
     "WEAPONS_LUNARPLANT_SETBONUS_DAMAGE_MULT = 1.1,", "WEAPONS_LUNARPLANT_SETBONUS_PLANAR_DAMAGE = 5,",
     "WEAPONS_VOIDCLOTH_SETBONUS_DAMAGE_MULT = 1.1,", "WEAPONS_VOIDCLOTH_SETBONUS_PLANAR_DAMAGE = 5,",
     "ARMOR_VOIDCLOTH_SETBONUS_PLANARDAMAGE_MAX = 24,", "ARMOR_VOIDCLOTH_SETBONUS_PLANARDAMAGE_MAX_HITS = 6,",
     "WEAPONS_LUNARPLANT_VS_SHADOW_BONUS = 1.1,", "WEAPONS_VOIDCLOTH_VS_LUNAR_BONUS = 1.1,", "WEAPONS_NIGHTMARE_VS_LUNAR_BONUS = 1.1,",
     "SPEAR_WATHGRITHR_LIGHTNING_DAMAGE = wilson_attack * 1.75,", "SPEAR_WATHGRITHR_LIGHTNING_CHARGED_DAMAGE = wilson_attack * 1.75,",
     "OCEAN_DAMAGE = wilson_attack * 2.25,",
     "WATHGRITHR_DAMAGE_MULT = 1.25,", "WENDY_DAMAGE_MULT = .75,", "WES_DAMAGE_MULT = .75,",
     "WANDA_REGULAR_DAMAGE_OLD = 0.5,", "WANDA_REGULAR_DAMAGE_NORMAL = 1,", "WANDA_REGULAR_DAMAGE_YOUNG = 1,",
     "WANDA_SHADOW_DAMAGE_OLD = 1.75,", "WANDA_SHADOW_DAMAGE_NORMAL = 1.2,", "WANDA_SHADOW_DAMAGE_YOUNG = 1,",
     "KLAUS_HEALTH = 10000,", "KLAUS_HEALTH_REZ = .5,",
     "ALTERGUARDIAN_PHASE1_HEALTH = 10000,", "ALTERGUARDIAN_PHASE2_STARTHEALTH = 13000,", "ALTERGUARDIAN_PHASE3_STARTHEALTH = 14000,",
     "HEALTH = {1000, 4000, 10000},", "HEALTH = {900, 2700, 8100},", "HEALTH = {800, 2500, 7500},",
     "DAYWALKER2_DAMAGE_TAKEN_MULT = 0.8,", "ROCKY_ABSORB = 0.95,",
     "TOADSTOOL_ABSORPTION_LVL = { [0] = 0, [1] = .2, [2] = .4, [3] = .8, },",
     "TOADSTOOL_DARK_ABSORPTION_LVL = { [0] = 0, [1] = .25, [2] = .5, [3] = .99, },")
need("components/mightiness.lua", "externaldamagemultiplier = 0.75,", "externaldamagemultiplier = 2,")
need("prefabs/minotaur.lua", "local PHASE1 = 0.6")
ours(CALC, "ELECTRIC = { dry: 1.5, wet: 2.5 }", "CHILI_MULT = 1.2;", "WAGPUNK_MULT = 1.2;", "WAGPUNK_SECONDS = 20;",
     "SET_BONUS = { mult: 1.1, planar: 5 }", "VOID_RAMP = { planar: 24, hits: 6 }",
     'id: "wigfrid", mult: 1.25,', 'id: "wolfgang-mighty", mult: 2,', 'id: "wolfgang-wimpy", mult: 0.75,',
     'id: "wanda-middle", mult: 1, shadowMult: 1.2,', 'id: "wanda-old", mult: 0.5, shadowMult: 1.75,',
     'id: "wendy", mult: 0.75,', 'id: "wes", mult: 0.75,')
ours(DATA, "damage: 59.5, only", "damage: 76.5, note", "klaus: [10000, 5000]", "alterguardian_phase1: [10000, 13000, 14000]",
     "shadow_knight: [900, 2700, 8100]", "shadow_bishop: [800, 2500, 7500]", "shadow_rook: [1000, 4000, 10000]", "damageTaken: 0.8")

# ── 2. 보스 특성 ──────────────────────────────────────────────────
# prefab → 파일. 이름이 같으면 생략
FILES = {
    "toadstool_dark": "toadstool", "stalker_forest": "stalker", "stalker_atrium": "stalker", "lordfruitfly": "fruitfly",
    "twinofterror1": "eyeofterror", "twinofterror2": "eyeofterror", "mutatedwarg": "warg", "mutateddeerclops": "deerclops",
    "mutatedbearger": "bearger", "alterguardian_phase1_lunarrift": "alterguardian_phase1",
    "rabbitking_aggressive": "rabbitking", "bat_boss_shadow": "bat_boss", "rocky_boss_shadow": "rocky_boss",
    "worm_boss_shadow": "worm_boss", "shadow_knight": "shadowchesspieces", "shadow_bishop": "shadowchesspieces",
    "shadow_rook": "shadowchesspieces",
}
MARKS = {
    "planar: true": 'AddComponent("planarentity")',
    'align: "lunar"': "lunar_aligned",
    'align: "shadow"': 'AddTag("shadow_aligned")',
    "electricImmune: true": 'AddTag("electricdamageimmune")',
    "damageTaken": "externaldamagetakenmultipliers:SetModifier",
}
# 파일에는 있지만 계산에 넣지 않은 것 (이유)
ALLOWED = {
    ("minotaur", 'align: "shadow"'),  # 체력 60% 아래에서만 — 화면에 안내
    ("warg", "electricImmune: true"),  # 점토·진저브레드 바그만
    ("daywalker2", 'align: "lunar"'),  # 주석 처리된 줄
}
traits = dict(re.findall(r"^  (\w+): \{ ((?:planar|align|electricImmune|damageTaken).*?) \},$", DATA, re.M))
assert len(traits) > 20, "TRAITS 파싱 실패"
ids = re.findall(r'^    id: "(\w+)"', BOSSES, re.M)
assert len(ids) > 35, "bosses.ts 파싱 실패"
SPLIT = {"twinsofterror": ["twinofterror1", "twinofterror2"], "stalker": ["stalker", "stalker_forest"],
         "shadow_chess": ["shadow_knight", "shadow_bishop", "shadow_rook"], "alterguardian_phase3": ["alterguardian_phase1"]}
prefabs = [p for i in ids for p in SPLIT.get(i, [i])]
by_file: dict[str, list[str]] = {}
for p in prefabs:
    by_file.setdefault(FILES.get(p, p), []).append(p)
for p in traits:
    if p not in prefabs:
        errors.append(f"TRAITS.{p}: 사이트의 보스가 아니다")
for f, members in by_file.items():
    if not (GAME / f"prefabs/{f}.lua").exists():
        errors.append(f"{members}: prefabs/{f}.lua 가 없다 — FILES 를 고칠 것")
        continue
    src = read(f"prefabs/{f}.lua")
    for ts, lua in MARKS.items():
        have = lua in src
        written = [p for p in members if ts in traits.get(p, "")]
        if written and not have:
            errors.append(f"{written}: 게임에 {lua} 가 없는데 TRAITS 에 {ts}")
        if have and not written and (f, ts) not in ALLOWED:
            errors.append(f"{members}: 게임에 {lua} 가 있는데 TRAITS 에 {ts} 가 없다")

# ── 3. 지문 ──────────────────────────────────────────────────────
BOSS_LINE = re.compile(r'_aligned"|planarentity|planardefense|electricdamageimmune|externaldamagetaken|SetAbsorptionAmount|'
                       r"SetMaxHealth|SetMaxDamageTaken|deltamodifierfn|shouldrecoilfn|damagetyperesist")
WEAPON_LINE = re.compile(r"SetDamage|SetBaseDamage|damagetypebonus|shadow_item|SetElectric|stimuli|restrictedtag|attackwear|planardamage")
FIGHTER_LINE = re.compile(r"damagemultiplier\s*=|externaldamagemultipliers:SetModifier|customs?p?damagemultfn\s*=")
WEAPON_FILES = {"spear_wathgrithr_lightning": "spear_wathgrithr", "spear_wathgrithr_lightning_charged": "spear_wathgrithr",
                "blowdart_pipe": "blowdart", "blowdart_yellow": "blowdart"}
block = DATA.split("const WEAPONS", 1)[1].split("\n};", 1)[0]
weapons = re.findall(r"^  (\w+): \{", block, re.M)
assert len(weapons) > 20, "WEAPONS 파싱 실패"


def digest(rel: str, pat: re.Pattern) -> str:
    lines = [re.sub(r"\s+", " ", ln).strip() for ln in read(rel).splitlines() if pat.search(ln)]
    return hashlib.sha1("\n".join(lines).encode()).hexdigest()[:12]


now = {f"boss:{f}": digest(f"prefabs/{f}.lua", BOSS_LINE) for f in by_file if (GAME / f"prefabs/{f}.lua").exists()}
for w in weapons:
    f = WEAPON_FILES.get(w, w)
    if (GAME / f"prefabs/{f}.lua").exists():
        now[f"weapon:{f}"] = digest(f"prefabs/{f}.lua", WEAPON_LINE)
    else:
        errors.append(f"{w}: prefabs/{f}.lua 가 없다 — WEAPON_FILES 를 고칠 것")
# 캐릭터 배율은 어느 파일에 새로 생겨도 잡히게 전체를 훑는다
for path in sorted((GAME / "prefabs").glob("*.lua")) + sorted((GAME / "components").glob("*.lua")):
    if FIGHTER_LINE.search(path.read_text(errors="replace")):
        now[f"mult:{path.stem}"] = digest(str(path.relative_to(GAME)), FIGHTER_LINE)

if "--update" in sys.argv:
    PRINTS.write_text(json.dumps(now, indent=1, sort_keys=True) + "\n")
    print(f"지문 {len(now)}개를 새로 적었다")
elif not PRINTS.exists():
    errors.append("지문 파일이 없다 — --update")
else:
    old = json.loads(PRINTS.read_text())
    for k in sorted(set(old) | set(now)):
        if old.get(k) != now.get(k):
            errors.append(f"피해 관련 코드가 바뀜: {k}")

if errors:
    print("❌ 데미지 계산기가 게임과 다르다:")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print(f"✅ 데미지 계산기 규칙이 게임과 같다 (보스 {len(prefabs)}, 무기 {len(weapons)})")
