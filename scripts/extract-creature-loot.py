#!/usr/bin/env python3
"""
스크랩북 생물의 처치 전리품 → src/data/creature-loot.ts  (#175, #145 3단계)

생물 전리품은 prefab 의 `lootdropper` 가 정하는데 경로가 여럿이다 (SetChanceLootTable·SetLoot·
AddRandomLoot·AddChanceLoot·SetLootSetupFn). 이 스크립트는 그중 **공유 전리품 표**만 싣는다:

  1. 어느 prefab 파일에서든 `SetSharedLootTable('<표>', { {'item', 확률}, ... })` 정의를 모은다
  2. 스크랩북 생물 id 마다 표 이름 = id (또는 TABLE_ALIASES) 인 표가 있고,
     그 생물의 `Prefab("<id>", ...)` 를 정의한 파일이 `SetChanceLootTable('<표>')` 를 부르면 싣는다
  3. 그 파일에 다른 전리품 경로(RISKY)가 있으면 **빼고 목록만 알린다** — 게임 코드를 직접 읽어
     그 경로가 이 생물의 처치 전리품을 바꾸지 않는다고 확인한 것만 VERIFIED 에 넣는다

확률은 숫자 리터럴만 읽는다. 식(TUNING 등)이 나오면 exit 1 — 조용히 틀린 확률을 싣지 않는다.
아이템 이름은 ko.po STRINGS.NAMES (없으면 strings.lua 영문). 이름 없는 아이템이 나오면 exit 1.

Usage: python3 scripts/extract-creature-loot.py  (평소엔 bash scripts/sync-game-data.sh 가 호출)
"""

import hashlib
import importlib.util
import re
import sys
from collections import OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("item_names", ROOT / "scripts/extract-item-names.py")
item_names = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(item_names)  # type: ignore[union-attr]

SNAPSHOT = item_names.SNAPSHOT
PREFABS = SNAPSHOT / "scripts/prefabs"
STATS = ROOT / "src/data/scrapbook-stats.ts"
OUT = ROOT / "src/data/creature-loot.ts"

# 표 이름이 생물 id 와 다른 경우 — hound.lua 의 fnfire/fncold 가 각 표를 부르는 것을 확인 (buildid 26797476)
TABLE_ALIASES: dict[str, str] = {
    "firehound": "hound_fire",
    "icehound": "hound_cold",
    # #190 (buildid 26797476)
    # walrus.lua: create_little 이 create_common(→ 'walrus') 뒤에 SetChanceLootTable('walrus_wee_loot') 로 덮어쓴다
    "little_walrus": "walrus_wee_loot",
    # deer.lua: redfn·bluefn 이 common_fn(gem) 을 부르고 common_fn 이 SetChanceLootTable('deer')
    "deer_red": "deer",
    "deer_blue": "deer",
    # powdermonkey.lua · primemate.lua: fn() 이 SetChanceLootTable
    "powder_monkey": "powdermonkey",
    "prime_mate": "primemate",
    # #200 (buildid 26797476) fruitdragon.lua: fn() 이 SetChanceLootTable('fruit_dragon') — 영글었을 때의 표는 STATE_TABLE
    "fruitdragon": "fruit_dragon",
    # #208 (buildid 27075228) birds_mutant_rift.lua: crowfn() 이 SetChanceLootTable('bird_mutant_rift') — 파일에 다른 전리품 경로 없음,
    #   죽음은 SGbird 의 inst:DropDeathLoot() 하나 (OnDeath 는 빛 효과만 끈다)
    "mutatedbird": "bird_mutant_rift",
}

# lootdropper 표 밖에서 죽을 때 항상 더 떨어지는 것 (#190): id → (아이템, [(스냅샷 scripts/ 기준 파일, 있어야 하는 코드 정규식)])
# 공유 표 줄 뒤에 확률 1 로 붙인다. 정규식이 하나라도 안 맞으면 exit 1 — 게임 코드를 다시 읽을 것
# SGdeer.lua deathtimeline: inst.gem ~= nil 이면 SpawnLootPrefab(inst.gem.."gem") — deer.lua common_fn 이 inst.gem = gem
_DEER_GEM = [
    ("stategraphs/SGdeer.lua", r'if inst\.gem ~= nil then\s+local pt = inst:GetPosition\(\)\s+pt\.y = 1\s+inst\.AnimState:Hide\("swap_antler"\)\s+inst\.components\.lootdropper:SpawnLootPrefab\(inst\.gem\.\."gem", pt\)'),
    ("prefabs/deer.lua", r"\n    inst\.gem = gem\n"),
]
# powdermonkey.lua · primemate.lua: death 이벤트의 OnDeath 가 저주받은 장신구를 만들어 떨어뜨린다
_MONKEY_TOKEN = r'local function OnDeath\(inst,data\)\s+local item = SpawnPrefab\("cursed_monkey_token"\)\s+inst\.components\.inventory:DropItem\(item, nil, true\)\s+end[\s\S]*inst:ListenForEvent\("death", OnDeath\)'
DEATH_EXTRA: dict[str, tuple[str, list[tuple[str, str]]]] = {
    "deer_red": ("redgem", _DEER_GEM + [("prefabs/deer.lua", r'local function redfn\(\)\s+return common_fn\("red"\)\s+end')]),
    "deer_blue": ("bluegem", _DEER_GEM + [("prefabs/deer.lua", r'local function bluefn\(\)\s+return common_fn\("blue"\)\s+end')]),
    "powder_monkey": ("cursed_monkey_token", [("prefabs/powdermonkey.lua", _MONKEY_TOKEN)]),
    "prime_mate": ("cursed_monkey_token", [("prefabs/primemate.lua", _MONKEY_TOKEN)]),
}

# 같은 파일에 있으면 처치 전리품이 표와 달라질 수 있는 호출
RISKY = ["SetLootSetupFn", "AddChanceLoot", "AddRandomLoot", "SetLoot(", "SetChanceLootTable(nil"]

# RISKY 호출이 이 생물의 처치 전리품과 무관함을 코드로 확인한 것 (확인한 위치를 같이 적는다)
VERIFIED: dict[str, str] = {
    "hound": "hound.lua: SetChanceLootTable(nil) 은 fnhedge(덤불 사냥개) 안",
    "firehound": "hound.lua: SetChanceLootTable(nil) 은 fnhedge 안",
    "icehound": "hound.lua: SetChanceLootTable(nil) 은 fnhedge 안",
    "mutatedhound": "hound.lua: SetChanceLootTable(nil) 은 fnhedge 안",
    "gelblob": "gelblob.lua: SetChanceLootTable(nil) 은 DoDespawn(사라질 때) 안",
    # 보스(shrouden)가 소환한 개체만 전리품이 없다 — 스스로 나타난 개체는 공유 표 그대로 (#178)
    "shadowthrall_hands": "shadowthrall_hands.lua: SetLoot(nil) 은 OnShroudenSummon 안",
    "shadowthrall_horns": "shadowthrall_horns.lua: SetLoot(nil) 은 OnShroudenSummon 안",
    "shadowthrall_wings": "shadowthrall_wings.lua: SetLoot(nil) 은 OnShroudenSummon 안",
    # 이벤트 전용 경로만 섞인 것 (#186, buildid 26797476)
    "knight": "knight.lua: SetLootSetupFn·AddChanceLoot 는 YOTH_master_postinit/YOTH_LootSetupFn(이벤트 prefab knight_yoth) 안",
    "knight_nightmare": "knight.lua: SetLootSetupFn·AddChanceLoot 는 YOTH_master_postinit/YOTH_LootSetupFn(knight_yoth) 안",
    # 평소엔 공유 표 그대로 — 이벤트 중에만 행운의 금덩이 3개가 더해진다 (raw-foods 와 같이 비이벤트 값을 싣는다)
    "worm": "worm.lua: SetLootSetupFn(lootsetfn) 은 IsSpecialEventActive(SPECIAL_EVENTS.YOTS) 일 때만",
    # 두 패턴이 함께 있다 (#188, buildid 26797476): 보스 소환 개체는 전리품 없음, 이벤트 중에만 행운의 금덩이 5개 추가
    "shadowthrall_mouth": "shadowthrall_mouth.lua: SetLoot(nil)·SetLootSetupFn(nil) 은 OnShroudenSummon 안, SetLootSetupFn(lootsetfn) 은 IsSpecialEventActive(SPECIAL_EVENTS.YOTS) 일 때만",
    # #209 (buildid 27075228): 먹빛 변종(bat_boss_shadow) 전용 경로만 섞인 것 — 코드 모양은 VERIFIED_CHECKS 로 고정
    "bat_boss": "bat_boss.lua: AddRandomLoot·SetChanceLootTable(nil)·SetLootSetupFn 은 shadow_LootSetupFn/shadow_master_postinit(bat_boss_shadow) 안",
}

# VERIFIED 가운데 코드 모양까지 고정하는 것 (#209): id → (파일, [있어야 하는 코드 정규식], [공유 표와 내용이 같아야 하는 표], (SG 파일, [있어야 하는 정규식]))
# bat_boss.lua (buildid 27075228): commonfn 이 lootdropper 를 붙이고, normalfn → normal_master_postinit 이 SetChanceLootTable("bat_boss").
#   산성비에 젖으면(acidinfusible) OnAcidInfuse 가 표를 "bat_boss_acidinfused" 로, 마르면 OnAcidUninfuse 가 "bat_boss" 로 바꾸는데 두 표의 내용이 같다(박쥐 모자 1)
#   — 달라지면 상태별로 실어야 하므로 exit 1. shadowfn → shadow_master_postinit 의 SetLootSetupFn(shadow_LootSetupFn) 은 bat_boss_shadow(스크랩북 giant) 전용.
#   죽음은 SGbat 의 death 이벤트 → IsBoss 이고 IsShadow 가 아니면 death_hat 상태 → animover 에서 inst:DropDeathLoot()(entityscript.lua — lootdropper:DropLoot) 하나.
#   prefab 의 OnDeath 는 머리에 쓰고 있던 주인에게서 떨어지고(DropFromOwner) 비 면역을 붙일 뿐이다. 파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
VERIFIED_CHECKS: dict[str, tuple[str, list[str], list[str], tuple[str, list[str]]]] = {
    "bat_boss": ("bat_boss.lua", [
        r'local function OnAcidInfuse\(inst\)[^\n]*\n(?:(?!\nend\n)[\s\S])*?inst\.components\.lootdropper:SetChanceLootTable\("bat_boss_acidinfused"\)',
        r'local function OnAcidUninfuse\(inst\)[^\n]*\n(?:(?!\nend\n)[\s\S])*?inst\.components\.lootdropper:SetChanceLootTable\("bat_boss"\)',
        r'local function normal_master_postinit\(inst\)(?:(?!\nend\n)[\s\S])*?inst\.components\.lootdropper:SetChanceLootTable\("bat_boss"\)\s+inst\.components\.lootdropper\.nofling = true',
        r"local function shadow_LootSetupFn\(lootdropper\)\s+local inst = lootdropper\.inst\s+if inst\.cloneloot then\s+lootdropper:SetChanceLootTable\(nil\)\s+"
        r'lootdropper:AddRandomLoot\("horrorfuel", 2\)\s+lootdropper:AddRandomLoot\("nightmarefuel", 1\)\s+lootdropper\.numrandomloot = 1\s+else\s+'
        r'lootdropper:ClearRandomLoot\(\)\s+lootdropper:SetChanceLootTable\("bat_boss_shadow"\)\s+end\s+end',
        r"local function shadow_master_postinit\(inst\)(?:(?!\nend\n)[\s\S])*?inst\.components\.lootdropper:SetLootSetupFn\(shadow_LootSetupFn\)",
        r'local function normalfn\(\) return commonfn\("bat_boss", normal_common_postinit, normal_master_postinit\) end',
        r'local function shadowfn\(\) return commonfn\("bat_boss_shadow_actions", shadow_common_postinit, shadow_master_postinit\) end',
        r"local function OnDeath\(inst\)\s+DropFromOwner\(inst\)\s+if inst\.components\.acidinfusible and inst\.components\.acidinfusible:IsInfused\(\) then\s+"
        r'local rainimmunity = inst\.components\.rainimmunity or inst:AddComponent\("rainimmunity"\)\s+rainimmunity:AddSource\(inst\)\s+end\s+end',
        r'return Prefab\("bat_boss", normalfn, assets, prefabs\),\s+Prefab\("bat_bosshat_fx", fxfn, assets\),\s+Prefab\("bat_boss_shadow", shadowfn, assets_shadow, prefabs_shadow\),',
    ], ["bat_boss_acidinfused"], ("SGbat.lua", [
        r'EventHandler\("death", function\(inst, data\)\s+if not inst\.sg:HasStateTag\("dead"\) then\s+local use_corpse_state = [^\n]+\s+'
        r'if IsBoss\(inst\) and not IsShadow\(inst\) then\s+inst\.sg:GoToState\("death_hat", data\)',
        r'name = "death_hat",(?:(?!\n\tState\{)[\s\S])*?EventHandler\("animover", function\(inst\)\s+if inst\.AnimState:AnimDone\(\) then\s+inst:DropDeathLoot\(\)\s+inst\.persists = false\s+inst:Remove\(\)',
    ])),
}

# 공유 표에 AddRandomLoot + numrandomloot 가 더해지는 생물 (#178) — lootdropper.lua GenerateLoot 는 둘을 모두 굴린다.
# 코드를 읽어 RISKY 가 AddRandomLoot 하나뿐이고 생성 함수 안의 lootdropper 하나에 붙는 것을 확인한 것만 넣는다
MIXED_RANDOM: dict[str, str] = {
    "molebat": "molebat.lua fn(): SetChanceLootTable('molebat') + AddRandomLoot 2줄 + numrandomloot = 1",
}

# 생성 함수마다 다른 local 표를 SetLoot 하는 생물 (#181): id → (파일, 생성 함수, local 표, 확인한 전리품 경로 지문)
# koalefant.lua (buildid 26797476): create_summer/create_winter 가 SetLoot(loot_summer|loot_winter),
# create_base 의 SetLootSetupFn(lootsetfn) 은 불타는 중이거나 탄 상태일 때만 SetLoot(loot_fire) —
# 코가 더미 prefab "trunk"(구운 코알라판트 코로 바뀜)로 바뀔 뿐이라 평소 처치 전리품은 계절 표 그대로다
_KOALEFANT_PATHS = (["SetLoot(", "SetLootSetupFn"], ["loot_fire", "loot_summer", "loot_winter"])
CTOR_SETLOOT: dict[str, tuple[str, str, str, tuple[list[str], list[str]]]] = {
    "koalefant_summer": ("koalefant.lua", "create_summer", "loot_summer", _KOALEFANT_PATHS),
    "koalefant_winter": ("koalefant.lua", "create_winter", "loot_winter", _KOALEFANT_PATHS),
}


# 상태에 따라 전리품이 통째로 바뀌는 생물 (#187): id → (파일, 평소 local 표, 상태 키, 상태일 때의 공유 표)
# monkey.lua (buildid 26797476): fn() 과 SetNormalMonkey 가 SetLoot(LOOT) + SetChanceLootTable(nil),
# 악몽 상태(유적의 악몽 주기 wild·dawn 에 Nightmare 구역 안 — TestNightmarePhase)에서는 SetNightmareMonkeyLoot(inst, false) 가
# SetLoot(nil) + SetChanceLootTable("monkey") — 평소 전리품 대신 공유 표만 굴린다.
# forcenightmarestate 이벤트로 강제된 악몽 상태(SetNightmareMonkeyLoot(inst, true))는 여기에 악몽 연료 1개(FORCED_NIGHTMARE_LOOT)가
# 더해지는데, 그 조건을 부를 인게임 이름이 ko.po 에 없어 싣지 않는다
STATE_LOOT: dict[str, tuple[str, str, str, str]] = {
    "monkey": ("monkey.lua", "LOOT", "nightmare", "monkey"),
}
_MONKEY_FINGERPRINT = (
    ["SetChanceLootTable(nil", "SetLoot("],
    ["FORCED_NIGHTMARE_LOOT", "LOOT", "LOOT", "nil"],
    ['"monkey"', "nil"],
)

# 상태에 따라 공유 표를 다른 공유 표로 갈아 끼우는 생물 (#200): id → (파일, 상태 키, 상태일 때의 공유 표, 확인한 SetChanceLootTable 인자 목록, 코드 연결 정규식)
# 평소 줄은 TABLE_ALIASES 의 표로 1) 에서 실리고, 여기서는 상태 줄만 더한다.
# fruitdragon.lua (buildid 26797476): fn() 이 SetChanceLootTable('fruit_dragon'), MakeRipe 가 _is_ripe = true 와 함께 'fruit_dragon_ripe',
#   MakeUnripe 가 _is_ripe = false 와 함께 다시 'fruit_dragon'. 영그는 조건은 Sleeper_OnWakeUp — 방해받지 않고 낮잠에서 깼을 때
#   집(열원)이 NAP_DIST_FROM_HOME(4) 안에 있고 열이 RIPEN_NAP_MIN_HEAT(90) 이상이면 QueueRipen → SGfruitdragon do_ripen 이 MakeRipe.
#   getstatus 가 "RIPE" 를 돌려준다(DESCRIBE.FRUITDRAGON.RIPE "잘 영글은 것 같아.") — 라벨 "영글었을 때"의 근거
STATE_TABLE: dict[str, tuple[str, str, str, list[str], list[str]]] = {
    "fruitdragon": (
        "fruitdragon.lua",
        "ripe",
        "fruit_dragon_ripe",
        ["'fruit_dragon'", "'fruit_dragon'", "'fruit_dragon_ripe'"],
        [
            r"local function MakeRipe\(inst, force\)\s+if inst\._ripen_pending or force then\s+inst\._ripen_pending = false\s+inst\._is_ripe = true\s+inst\.components\.lootdropper:SetChanceLootTable\('fruit_dragon_ripe'\)",
            r"local function MakeUnripe\(inst, force\)\s+if inst\._unripen_pending or force then\s+inst\._unripen_pending = false\s+inst\._is_ripe = false\s+inst\.components\.lootdropper:SetChanceLootTable\('fruit_dragon'\)",
            r"inst:AddComponent\(\"lootdropper\"\)\s+inst\.components\.lootdropper:SetChanceLootTable\('fruit_dragon'\)",
            r"and IsHomeGoodEnough\(inst, TUNING\.FRUITDRAGON\.NAP_DIST_FROM_HOME, TUNING\.FRUITDRAGON\.RIPEN_NAP_MIN_HEAT\) then\s+QueueRipen\(inst\)",
            r"return inst\._is_ripe and \"RIPE\" or nil",
        ],
    ),
}

# lootdropper 는 공용 함수에 하나, SetLoot({...}) 리터럴·AddChanceLoot 는 생성 함수 쪽에 있는 생물 (#189):
# id → (파일, 생성 함수, 전리품 호출을 읽을 함수들, 확인한 전리품 경로 지문)
# frog.lua (buildid 26797476): commonfn 이 AddComponent("lootdropper") + SetLoot({"froglegs"}), normalfn·lunarfn 이 commonfn 을 부르고
#   lunarfn 만 AddChanceLoot("froglegs", TUNING.LUNARFROG_ADDITIONAL_LOOT_CHANCE) 를 더한다 (lootdropper.lua GenerateLoot 는 둘 다 굴린다)
# smallbird.lua (buildid 26797476): create_common 이 AddComponent("lootdropper"), create_smallbird 가 SetLoot({"smallmeat"}),
#   create_teen_smallbird 가 SetLoot({"meat"})
_FROG_PATHS = (["AddChanceLoot", "SetLoot("], ['{"froglegs"}'], ['"froglegs", TUNING.LUNARFROG_ADDITIONAL_LOOT_CHANCE'])
_SMALLBIRD_PATHS = (["SetLoot("], ['{"meat"}', '{"smallmeat"}'], [])
INLINE_SETLOOT: dict[str, tuple[str, str, list[str], tuple[list[str], list[str], list[str]]]] = {
    "frog": ("frog.lua", "normalfn", ["commonfn", "normalfn"], _FROG_PATHS),
    "lunarfrog": ("frog.lua", "lunarfn", ["commonfn", "lunarfn"], _FROG_PATHS),
    "smallbird": ("smallbird.lua", "create_smallbird", ["create_common", "create_smallbird"], _SMALLBIRD_PATHS),
    "teenbird": ("smallbird.lua", "create_teen_smallbird", ["create_common", "create_teen_smallbird"], _SMALLBIRD_PATHS),
}


# 상태 전환 함수·변종별 master 함수가 전리품을 나눠 정하는 생물 (#191): id → (파일, 평소 전리품을 정하는 함수들(부르는 순서),
#   {상태 키: 그 상태의 함수들}, [있어야 하는 코드 정규식 — prefab 과 함수의 연결])
# 함수 본문의 lootdropper 호출을 lootdropper.lua 대로 차례로 적용한다 (buildid 26797476 에서 읽음):
#   SetLoot 은 loot 를 바꾸고 randomloot·numrandomloot·chanceloot 를 비운다 / SetChanceLootTable 은 표만 더한다 /
#   GenerateLoot 은 numrandomloot 번 가중치 뽑기 + 공유 표 + loot 를 모두 굴린다
# pigman.lua: normal()·guard() 가 common(false) 뒤에 SetNormalPig/SetGuardPig 를 부르고 werebeast 의 OnNormalFn 으로도 건다.
#   common() 은 moonbeast 가 아니면 werebeast:SetOnWereFn(SetWerePig) — 보름달(werebeast.lua OnIsFullmoon)이거나
#   체력이 깎이는 고기를 4번 먹으면(OnEat → TriggerDelta, SetTriggerLimit(4)) 늑대돼지가 되고 전리품이 통째로 바뀐다.
#   MakeFrankenPig(프랑켄 돼지)의 SetLoot·AddChanceLoot 는 IsSpecialEventActive(HALLOWED_NIGHTS) 일 때만 불린다 — 싣지 않는다
# merm.lua: MakeMerm(name, ..., master_postinit) 이 lootdropper 를 붙인 뒤 master_postinit 을 부른다. 그림자·달 변종의 master 는
#   common_master/guard_master 를 먼저 부르고 SetLoot(merm_shadow_loot) 로 덮어쓰거나 SetChanceLootTable('merm_lunar_loot') 를 더한다.
#   MakeMummyMerm(미라 어인)은 HALLOWED_NIGHTS 일 때만 — 싣지 않는다
# 파일의 lootdropper 줄 전체가 확인했던 것과 한 글자라도 다르면(FN_LOOT_FINGERPRINT) exit 1
def _merm(common: str, master: str, variant: str | None = None) -> tuple:
    fns = [master] if variant is None else [master, variant]
    checks = [r'MakeMerm\("%s", assets, prefabs, %s, %s[,)]']
    if variant is not None:
        checks.append(r"local function %s\(inst\)\s+%s\(inst\)" % (variant, master))
    return ("merm.lua", fns, {}, checks, (common, fns[-1]))


FN_LOOT: dict[str, tuple] = {
    "pigman": ("pigman.lua", ["SetNormalPig"], {"werepig": ["SetWerePig"]}, [
        r'Prefab\("pigman", normal,', r"local function normal\(\)\s+local inst = common\(false\)",
        r"werebeast:SetOnNormalFn\(SetNormalPig\)\s+SetNormalPig\(inst\)",
        r'if not moonbeast then\s+inst:AddComponent\("werebeast"\)\s+inst\.components\.werebeast:SetOnWereFn\(SetWerePig\)\s+inst\.components\.werebeast:SetTriggerLimit\(4\)',
    ], None),
    "pigguard": ("pigman.lua", ["SetGuardPig"], {"werepig": ["SetWerePig"]}, [
        r'Prefab\("pigguard", guard,', r"local function guard\(\)\s+local inst = common\(false\)",
        r"werebeast:SetOnNormalFn\(SetGuardPig\)\s+SetGuardPig\(inst\)",
    ], None),
    "merm": _merm("common_common", "common_master"),
    "mermguard": _merm("guard_common", "guard_master"),
    "merm_shadow": _merm("shadow_merm_common", "common_master", "shadow_merm_master"),
    "mermguard_shadow": _merm("shadow_mermguard_common", "guard_master", "shadow_mermguard_master"),
    "merm_lunar": _merm("lunar_merm_common", "common_master", "lunar_merm_master"),
    "mermguard_lunar": _merm("lunar_mermguard_common", "guard_master", "lunar_mermguard_master"),
}
# 파일별: 주석을 뺀 뒤 'lootdropper' 가 든 줄들(공백 정리)의 sha1 앞 12자
FN_LOOT_FINGERPRINT: dict[str, str] = {
    "pigman.lua": "dd4ca0cd0d2d",
    "merm.lua": "0c1d846e2871",
    "warg.lua": "85ffedd5d960",
    "bunnyman.lua": "35b5ccf43823",
    "rabbit.lua": "e82d46ea50b7",
    "birds.lua": "8526830498f6",
    "babybeefalo.lua": "9715eb8df2a4",
    "gnarwail.lua": "6810a6ec2740",
    "rocky.lua": "ec15025cd2d1",
    "bat_boss.lua": "2ba5b327c23b",
    "oceanfish.lua": "cc12cc578fa0",
    "wobster.lua": "5a7e2c7a3cd2",
}

# 새 (#199): id → (깃털 가중치, 깃털 아이템, makebird 호출 정규식)
# birds.lua (buildid 26797476): makebird(name, soundname, no_feather, bank, custom_loot_setup, water_bank) 가
#   custom_loot_setup 이 없으면 AddRandomLoot("feather_"..name, name == "canary" and .1 or 1) + AddRandomLoot("smallmeat", 1),
#   numrandomloot = 1 — 깃털과 고깃조각 중 하나를 가중치로 뽑는다. 카나리아만 깃털 가중치 0.1.
#   바다오리는 puffin_loot_setup(검은 깃털 1 : 고깃조각 1, 1개). 죽을 때는 SGbird death 상태의 inst:DropDeathLoot()(entityscript.lua — lootdropper:DropLoot) 하나뿐이다.
#   quagmire_pigeon 은 이벤트 전용이라 싣지 않는다. 코드 모양은 아래 정규식 + FN_LOOT_FINGERPRINT 로 고정한다
_BIRD_COMMON = (
    r'inst:AddComponent\("lootdropper"\)\s+if custom_loot_setup ~= nil then\s+custom_loot_setup\(inst\)\s+else\s+if not no_feather then\s+'
    r'inst\.components\.lootdropper:AddRandomLoot\("feather_"\.\.name, name == "canary" and \.1 or 1\)\s+end\s+'
    r'inst\.components\.lootdropper:AddRandomLoot\(name == "quagmire_pigeon" and "quagmire_smallmeat" or "smallmeat", 1\)\s+'
    r'inst\.components\.lootdropper\.numrandomloot = 1\s+end'
)
_BIRD_PUFFIN = (
    r'local function puffin_loot_setup\(inst\)\s+inst\.components\.lootdropper:AddRandomLoot\("feather_crow", 1\)\s+'
    r'inst\.components\.lootdropper:AddRandomLoot\("smallmeat", 1\)\s+inst\.components\.lootdropper\.numrandomloot = 1\s+end'
)
BIRD_LOOT: dict[str, tuple[float, str, str]] = {
    "crow": (1, "feather_crow", r'makebird\("crow", "crow"\)'),
    "robin": (1, "feather_robin", r'makebird\("robin", "robin"\)'),
    "robin_winter": (1, "feather_robin_winter", r'makebird\("robin_winter", "junco"\)'),
    "canary": (0.1, "feather_canary", r'makebird\("canary", "canary"\)'),
    "puffin": (1, "feather_crow", r'makebird\("puffin", \{name="puffin", bank="turnoftides"\}, true, "puffin", puffin_loot_setup, "puffin_water"\)'),
}

# 생성 함수가 표 이름을 변수로 넘기는 생물 (#196): id → (파일, 공유 표, [있어야 하는 코드 정규식])
# warg.lua (buildid 26797476): MakeWarg(data) 가 name = data.name 으로 받아, 변이 개체(tag == "lunar_aligned")가 아니면
#   SetChanceLootTable(name) — 바르그는 tag 없이 name = "warg" 로 만들어지므로 공유 표 'warg' 를 그대로 굴린다.
#   죽을 때는 SGwarg death 상태의 inst:DropDeathLoot() (entityscript.lua — lootdropper:DropLoot) 하나뿐이다.
#   점토 바르그(claywarg)·진저브레드 바르그(gingerbreadwarg)는 이벤트 전용이라 싣지 않는다.
#   파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
NAME_VAR_TABLE: dict[str, tuple[str, str, list[str]]] = {
    "warg": ("warg.lua", "warg", [
        r"local function MakeWarg\(data\)\s+local name\s+= data\.name\b",
        r"local tag\s+= data\.tag\b",
        r'local is_mutated = \(tag == "lunar_aligned"\)',
        r'inst:AddComponent\("lootdropper"\)\s+if is_mutated then\s+inst\.components\.lootdropper:SetLootSetupFn\(LootSetupFn_mutated\)\s+else\s+inst\.components\.lootdropper:SetChanceLootTable\(name\)\s+end',
        r'MakeWarg\(\{\s+name = "warg",\s+bank = "warg",\s+build = "warg_build",\s+prefabs = prefabs_basic,\s+\}\)',
        r"return Prefab\(name, fn, assets, prefabs\)",
    ]),
}

# 죽는 순간 처치자의 정신력을 보고 전리품을 정하는 생물 (#197): id → (파일, 건너뛸 조건 줄, [있어야 하는 코드 정규식])
# bunnyman.lua · rabbit.lua (buildid 26797476): fn() 이 SetLootSetupFn(LootSetupFunction) — lootdropper.lua GenerateLoot 가 전리품을
#   굴리기 직전에 부른다. LootSetupFunction 은 세 갈래다:
#     1. IsForcedNightmare(inst) — "forcenightmare" 타이머(ms_forcenightmarestate 이벤트, 그림자 덫)로 강제된 상태. 그 조건을 부를
#        인게임 이름이 없어 싣지 않는다 (#187 원숭이와 같은 판단)
#     2. IsCrazyGuy(처치자 — 추종자가 죽였으면 그 주인) — 광기 모드이고 정신력 비율이 TUNING.BEARDLING_SANITY(.4) 이하
#        ("dappereffects" 태그가 있으면 DAPPER_BEARDLING_SANITY(.3) — 그 태그는 waxwell.lua 만 붙인다) → when "insane" 줄
#     3. 그 밖 → 평소 줄
#   갈래가 `함수(lootdropper)` 한 줄이면 그 함수 본문을 읽는다 (rabbit.lua 의 SetRabbitLoot·SetBeardlingLoot).
#   rabbit.lua 의 `_fixedloot` 조건은 scripts/ 전체에서 그 값을 세우는 곳이 없어(읽기 3곳뿐) 항상 통과한다 — 건너뛸 조건 줄로 적는다.
#   bunnyman.lua 의 MakeVampireBunny(SetLootSetupFn(nil) + SetLoot + 사탕)는 HALLOWED_NIGHTS 일 때만 불린다 — 싣지 않는다.
#   두 파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
_SETUP_HEAD = r"local function LootSetupFunction\(lootdropper\)\s+local guy = lootdropper\.inst\.causeofdeath\s+if IsForcedNightmare\(lootdropper\.inst\) then(.*?)\n\s*elseif IsCrazyGuy\(guy ~= nil and guy\.components\.follower ~= nil and guy\.components\.follower:GetLeader\(\) or guy\) then(.*?)\n\s*else\n(.*?)\n\s*end\nend"
_CRAZY_GUY = r'local function IsCrazyGuy\(guy\)\s+local sanity = guy ~= nil and guy\.replica\.sanity or nil\s+return sanity ~= nil and sanity:IsInsanityMode\(\) and sanity:GetPercentNetworked\(\) <= \(guy:HasTag\("dappereffects"\) and TUNING\.DAPPER_BEARDLING_SANITY or TUNING\.BEARDLING_SANITY\)\s+end'
_FORCED = r'local function IsForcedNightmare\(inst\)\s+return inst\.components\.timer:TimerExists\("forcenightmare"\)\s+end'
SETUP_FN_LOOT: dict[str, tuple[str, list[str], list[str]]] = {
    "bunnyman": ("bunnyman.lua", [], [
        _CRAZY_GUY, _FORCED,
        r'Prefab\("bunnyman", fn,',
        r'inst:AddComponent\("lootdropper"\)\s+inst\.components\.lootdropper:SetLootSetupFn\(LootSetupFunction\)',
        # 뱀파이어 토끼로 바뀌는 길 둘 다 할로윈 이벤트 안
        r"if data\.vampire then\s+if IsSpecialEventActive\(SPECIAL_EVENTS\.HALLOWED_NIGHTS\) then\s+inst:MakeVampireBunny\(\)\s+else",
        r"if IsSpecialEventActive\(SPECIAL_EVENTS\.HALLOWED_NIGHTS\) then\s+inst\._inithallowednights = inst:DoTaskInTime\(0, OnInitHallowedNights\)\s+end",
    ]),
    "rabbit": ("rabbit.lua", [
        "if lootdropper.loot ~= rabbitloot and not lootdropper.inst._fixedloot then",
        "if not lootdropper.inst._fixedloot then",
    ], [
        _CRAZY_GUY, _FORCED,
        r'Prefab\("rabbit", fn,',
        r'inst:AddComponent\("lootdropper"\)\s+inst\.components\.lootdropper:SetLootSetupFn\(LootSetupFunction\)\s+LootSetupFunction\(inst\.components\.lootdropper\)',
    ]),
}
SETUP_FN_WHEN = "insane"

# 성장 단계마다 SetLoot 이 바뀌는 생물 (#204): id → (파일, [(단계 함수, local 표, 상태 키 또는 None=태어났을 때)], [있어야 하는 코드 정규식])
# babybeefalo.lua (buildid 27075228): fn() 이 lootdropper 를 붙이고 growable.stages = growth_stages, SetStage(1) → SetBaby 가 SetLoot(babyloot).
#   growable.lua SetStage 가 단계의 fn 을 부른다 (OnLoad 도 SetStage 로 복원) — SetToddler 가 toddlerloot, SetTeen 이 teenloot,
#   네 번째 단계 SetFullyGrown 은 비팔로(beefalo)로 바꾼다. 단계 사이 시간은 GetRandomWithVariance(3일, 2일) = 1~5일 (util.lua: base ± random).
#   죽을 때는 SGBeefalo death 상태의 inst:DropDeathLoot() 하나뿐이다. 단계에 인게임 이름이 없어 라벨은 "두 번째/세 번째 성장 단계"로 적는다.
#   파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
GROWTH_LOOT: dict[str, tuple[str, list[tuple[str, str, str | None]], list[str]]] = {
    "babybeefalo": ("babybeefalo.lua", [("SetBaby", "babyloot", None), ("SetToddler", "toddlerloot", "stage2"), ("SetTeen", "teenloot", "stage3")], [
        r'local growth_stages =\s+\{\s+\{name="baby", time = GetGrowTime, fn = SetBaby\},\s+\{name="toddler", time = GetGrowTime, fn = SetToddler, growfn = Grow\},\s+'
        r'\{name="teen", time = GetGrowTime, fn = SetTeen, growfn = Grow\},\s+\{name="grown", time = GetGrowTime, fn = SetFullyGrown, growfn = Grow\},\s+\}',
        r"inst\.components\.growable\.stages = growth_stages\s+inst\.components\.growable\.growonly = true\s+inst\.components\.growable:SetStage\(1\)\s+inst\.components\.growable:StartGrowing\(\)",
        r"return GetRandomWithVariance\(TUNING\.BABYBEEFALO_GROW_TIME\.base, TUNING\.BABYBEEFALO_GROW_TIME\.random\)",
        r'local grown = SpawnPrefab\("beefalo"\)',
        r'inst:SetStateGraph\("SGBeefalo"\)',
        r'return Prefab\("babybeefalo", fn, assets, prefabs\)',
    ]),
}


# 한 함수의 분기로 SetLoot 이 갈리는 생물 (#205): id → (파일, 함수, 평소 local 표, 상태 키, 상태일 때의 local 표, 그 파일의 다른 SetLoot 인자, [있어야 하는 코드 정규식])
# gnarwail.lua (buildid 27075228): gnarwail() 이 lootdropper 를 붙이고 POPULATING 이 아니면 SetHornBroken(false) → SetLoot(gnarwail_loot_horn)
#   (불러올 때는 OnLoad 가 저장된 horn_broken 으로 SetHornBroken). 뿔이 부러지는 길은 하나 — 배를 뚫은 뿔(prefab gnarwail_attack_horn,
#   체력 TUNING.GNARWAIL.HORN_HEALTH = 130)이 파괴되면 OnAttackHornKilled 가 그 자리에서 DropLoot(gnarwail_attack_horn_loot = 뿔 1개)하고,
#   HornBroken(Wide)_AnimOver → horn_retreat(horn_inst, true, …) 가 다시 떠오르는 호각고래에 SetHornBroken(true) → SetLoot(gnarwail_loot).
#   SetHornBroken(false) 를 다시 부르는 곳은 없다 — 뿔은 다시 자라지 않는다. 죽을 때는 SGgnarwail death 상태의 inst:DropDeathLoot() 하나뿐.
#   GetStatus 가 뿔이 부러졌으면 "BROKENHORN" 을 돌려준다(DESCRIBE.GNARWAIL.BROKENHORN, 월터 "저런! 뿔이 부러졌구나!") — 라벨 "뿔이 부러졌을 때"의 근거.
#   파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
BRANCH_LOOT: dict[str, tuple[str, str, str, str, str, list[str], list[str]]] = {
    "gnarwail": ("gnarwail.lua", "SetHornBroken", "gnarwail_loot_horn", "hornbroken", "gnarwail_loot", ["gnarwail_attack_horn_loot"], [
        r"local function SetHornBroken\(inst, horn_is_broken\)\s+if horn_is_broken and not inst\._horn_broken then\s+"
        r'inst\.AnimState:OverrideSymbol\("gn_main_horn", "gnarwail_build", "gn_main_horn_broken"\)\s+'
        r"inst\.components\.lootdropper:SetLoot\(gnarwail_loot\)\s+inst\._horn_broken = true\s+"
        r"elseif not horn_is_broken and \(inst\._horn_broken == nil or inst\._horn_broken\) then\s+"
        r'inst\.AnimState:ClearOverrideSymbol\("gn_main_horn"\)\s+inst\.components\.lootdropper:SetLoot\(gnarwail_loot_horn\)\s+'
        r"inst\._horn_broken = false\s+end\s+end",
        r"inst\.SetHornBroken = SetHornBroken\s+if not POPULATING then\s+inst:SetHornBroken\(false\)\s+end",
        r"if data\.horn_broken ~= nil then\s+inst:SetHornBroken\(data\.horn_broken\)\s+end",
        r"data\.horn_broken = inst\._horn_broken",
        r"if horn_broken then\s+gnarwail:SetHornBroken\(true\)\s+end",
        r"local function OnAttackHornKilled\(horn_inst\)\s+horn_inst\.components\.lootdropper:DropLoot\(\)",
        r'horn_inst:ListenForEvent\("death", OnAttackHornKilled\)',
        r"local function HornBroken_AnimOver\(horn_inst\)\s+horn_retreat\(horn_inst, true, ",
        r"local function HornBrokenWide_AnimOver\(horn_inst\)\s+horn_retreat\(horn_inst, true, ",
        r"local function HornAttack_AnimOver\(horn_inst\)\s+horn_retreat\(horn_inst, false, ",
        r"horn_inst\.components\.health:SetMaxHealth\(TUNING\.GNARWAIL\.HORN_HEALTH\)",
        r'local broken_horn = inst:HornIsBroken\(\)',
        r'Prefab\("gnarwail_attack_horn", gnarwail_attack_horn, assets, attack_horn_prefabs\),\s+Prefab\("gnarwail", gnarwail, assets, prefabs\)',
    ]),
}


# 두 함수가 SetLoot 표를 갈아 끼우는 생물 (#207): id → (파일, 평소 local 표, 평소로 돌리는 함수, 상태 키, 상태일 때의 local 표, 상태로 바꾸는 함수, [있어야 하는 코드 정규식])
# rocky.lua (buildid 27075228): fn() 이 lootdropper 를 붙이고 SetLoot(loot). acidlevel 컴포넌트(최대 100, 산성비 틱마다 오르고 보통 비 틱마다 내린다)의
#   acidleveldelta 를 OnAcidLevelDelta 가 듣는다 — 오르는 중에 TUNING.ROCKY_ACIDRAIN_NITRE_STARTS_PERCENT(0.5) 이상이면 nitregrowth = true,
#   SetPercent(1), SetNitre → SetLoot(nitreloot). 내리는 중에 0 이 되면 nitregrowth = nil, ClearNitre → SetLoot(loot).
#   껍데기에 숨은 상태(workable MINE)를 다 캐면 OnWorkFinished 가 초석(nitre)이 자라 있을 때 SpawnLootPrefab("nitre") 2번 + acidlevel:SetPercent(0)
#   → 위 경로로 ClearNitre. 죽을 때는 SGrocky 의 inst:DropDeathLoot() 하나뿐.
#   GetStatus 가 nitregrowth 면 "ACID" 를 돌려준다(DESCRIBE.ROCKY.ACID). 상태에 인게임 이름이 없어 라벨은 "초석이 자랐을 때"로 적는다(초석 = STRINGS.NAMES.NITRE 의 ko.po 이름).
#   파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
TOGGLE_LOOT: dict[str, tuple[str, str, str, str, str, str, list[str]]] = {
    "rocky": ("rocky.lua", "loot", "ClearNitre", "nitre", "nitreloot", "SetNitre", [
        r"if newacidic > oldacidic then\s+if newacidic >= TUNING\.ROCKY_ACIDRAIN_NITRE_STARTS_PERCENT then\s+if not inst\.nitregrowth then\s+"
        r"inst\.nitregrowth = true\s+inst\.components\.acidlevel:SetPercent\(1\)\s+SetNitre\(inst\)\s+end\s+end\s+"
        r"elseif newacidic < oldacidic then\s+if newacidic < TUNING\.ROCKY_ACIDRAIN_NITRE_STARTS_PERCENT then\s+if newacidic == 0 then\s+"
        r"if inst\.nitregrowth then\s+inst\.nitregrowth = nil\s+inst\.components\.acidlevel:SetPercent\(0\)\s+ClearNitre\(inst\)\s+end\s+end\s+end\s+end",
        r"local function OnStopIsAcidRaining\(inst\)\s+if not inst\.nitregrowth then\s+ClearNitre\(inst\)\s+end\s+end",
        r'inst:ListenForEvent\("acidleveldelta", OnAcidLevelDelta\)',
        r'if inst\.nitregrowth then\s+inst\.components\.lootdropper:SpawnLootPrefab\("nitre"\)\s+inst\.components\.lootdropper:SpawnLootPrefab\("nitre"\)\s+'
        r"inst\.components\.acidlevel:SetPercent\(0\)\s+end",
        r"inst\.components\.workable:SetOnFinishCallback\(OnWorkFinished\)",
        r'local lootdropper = inst:AddComponent\("lootdropper"\)\s+lootdropper:SetLoot\(loot\)',
        r'return Prefab\("rocky", fn, assets, prefabs\)',
    ]),
}


# 바다 물고기 (#210): 물고기마다 정의 표(oceanfishdef.lua FISH_DEFS)의 loot / heavy_loot 를 읽는다.
# oceanfish.lua (buildid 27075228): `for _, fish_def in pairs(FISH_DATA.fish) do MakeFish(fish_def) end` 가 물고기마다 두 prefab 을 만든다 —
#   물속의 `<id>`(water_common, lootdropper 없음)와 잡아서 들고 있는 `<id>_inv`(inv_common, 스크랩북에 실리는 쪽).
#   inv_common 은 murderable + lootdropper:SetLoot(fish_def.loot), heavy_loot 가 있으면 SetLootSetupFn(Inv_LootSetupFn) —
#   Inv_LootSetupFn 은 weighable:GetWeightPercent() >= TUNING.WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT(0.7) 이면 SetLoot(heavy_loot).
#   무게 비율은 weighable.lua 가 Remap(weight, min_weight, max_weight, 0, 1) 로 낸다(그 물고기 종의 최소~최대 무게 사이 위치).
#   체력이 없어 "처치"는 살해(ACTIONS.MURDER)다 — actions.lua 가 lootdropper:GenerateLoot() 을 불러 살해한 플레이어에게 준다
#   (GenerateLoot 첫머리가 lootsetupfn 을 부른다). 산 채로 굽는 것(cooking_product)·상하는 것(perish_product)은 전리품이 아니라 싣지 않는다.
#   인게임 "무거운" 물고기 판정(WEIGHABLE_HEAVY_WEIGHT_PERCENT 0.8)과 전리품 기준(0.7)은 다른 값이라 라벨에 '무거운'을 쓰지 않고 수치로 적는다.
#   잉어 2종(oceanfish_medium_6·7)은 싣지 않는다 — 떼 가중치가 SpecialEventSetup(해맞이 이벤트) 안에서만 붙고, 그때 loot 도 MEDIUM_YOT 로 바뀐다.
#   quagmire_pigeon 처럼 이벤트 전용은 싣지 않는 방침. 파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
FISH_WHEN = "heavyfish"
FISH_EVENT_ONLY = ["oceanfish_medium_6", "oceanfish_medium_7"]
FISH_CHECKS: dict[str, list[str]] = {
    "prefabs/oceanfish.lua": [
        r'local FISH_DATA = require\("prefabs/oceanfishdef"\)',
        r"local function Inv_LootSetupFn\(lootdropper\)\s+local inst = lootdropper\.inst\s+if inst\.components\.weighable ~= nil and\s+"
        r"inst\.components\.weighable:GetWeightPercent\(\) >= TUNING\.WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT\s+then\s+"
        r"lootdropper:SetLoot\(inst\.fish_def\.heavy_loot\)\s+end\s+end",
        r'inst:AddComponent\("murderable"\)\s+inst:AddComponent\("lootdropper"\)\s+inst\.components\.lootdropper:SetLoot\(fish_def\.loot\)\s+'
        r"if fish_def\.heavy_loot ~= nil then\s+inst\.components\.lootdropper:SetLootSetupFn\(Inv_LootSetupFn\)\s+end",
        r"weighable:Initialize\(fish_def\.weight_min, fish_def\.weight_max\)",
        r'table\.insert\(fish_prefabs, Prefab\(data\.prefab\.\."_inv", function\(\) return inv_common\(data\) end\)\)',
        r"for _, fish_def in pairs\(FISH_DATA\.fish\) do\s+MakeFish\(fish_def\)\s+end",
    ],
    "prefabs/oceanfishdef.lua": [
        r"return \{fish = FISH_DEFS, school = SCHOOL_WEIGHTS, SpecialEventSetup = SpecialEventSetup\}",
        r"local function SpecialEventSetup\(\)\s+if IsAny_YearOfThe_EventActive\(\) then\s+FISH_DEFS\.oceanfish_medium_6\.loot = LOOT\.MEDIUM_YOT",
    ],
    "components/weighable.lua": [
        r"self\.weight_percent = \(self\.min_weight ~= nil and self\.max_weight ~= nil\) and math\.clamp\(Remap\(self\.weight or 0, self\.min_weight, self\.max_weight, 0, 1\), 0, 1\) or \.5",
    ],
    "components/lootdropper.lua": [
        r"function LootDropper:GenerateLoot\(\)\s+local loots = \{\}\s+if self\.lootsetupfn then\s+self\.lootsetupfn\(self\)\s+end",
    ],
    "actions.lua": [
        r"ACTIONS\.MURDER\.fn = function\(act\)\s+local murdered = act\.invobject or act\.target\s+"
        r"if murdered ~= nil and \(murdered\.components\.health ~= nil or murdered\.components\.murderable ~= nil\) then",
        r"if murdered\.components\.lootdropper ~= nil then\s+murdered\.causeofdeath = act\.doer\s+local pos = Vector3\(x, y, z\)\s+"
        r"for i = 1, stacksize do\s+local loots = murdered\.components\.lootdropper:GenerateLoot\(\)\s+for k, v in pairs\(loots\) do\s+"
        r"local loot = SpawnPrefab\(v\)\s+if loot ~= nil then\s+act\.doer\.components\.inventory:GiveItem\(loot, nil, pos\)",
    ],
}


# 왑스터 (#211): 땅 위의 왑스터 2종. 전리품은 정의 표(WOBSTER_FISH_DEF / MOONGLASS_WOBSTER_FISH_DEF)의 loot 한 개다.
# wobster.lua (buildid 27075228): base_land_wobster(build, nameoverride, fish_def, fadeout, cook_product) 가
#   inst.fish_def = fish_def, murderable + lootdropper:SetLoot(inst.fish_def.loot), inst._fades_out = fadeout 을 건다.
#   SGwobsterland.lua death: _fades_out(달 왑스터)이면 lootdropper:DropLoot, 아니면(왑스터) animover 에서 fish_def.loot[1] 을 그 자리에 놓는다
#   — 어느 쪽이든 loot 한 개. 소지품에서 살해하면 actions.lua MURDER → GenerateLoot (FISH_CHECKS 가 고정) 로 같은 것을 받는다.
#   정의 표에 heavy_loot 가 없고 SetLootSetupFn 도 없어 무게와 무관하다. 물속 쪽(wobster_sheller·wobster_moonglass)은 lootdropper 가 없다.
#   산 채로 굽는 것(cook_product)·상하는 것은 전리품이 아니라 싣지 않는다. 파일의 lootdropper 줄 전체는 FN_LOOT_FINGERPRINT 로 고정한다
# id → (생성 함수, 정의 표 변수, fadeout)
WOBSTER_DEFS: dict[str, tuple[str, str, str]] = {
    "wobster_sheller_land": ("wobster_land", "WOBSTER_FISH_DEF", "false"),
    "wobster_moonglass_land": ("moonglass_land", "MOONGLASS_WOBSTER_FISH_DEF", "true"),
}
WOBSTER_CHECKS: list[str] = [
    r"local function base_land_wobster\(build_name, nameoverride, fish_def, fadeout, cook_product\)",
    r"inst\.fish_def = fish_def\s+inst:AddComponent\(\"locomotor\"\)\s+inst\.components\.locomotor\.runspeed = TUNING\.WOBSTER\.SPEED\.GROUND",
    r'inst:AddComponent\("murderable"\)\s+inst:AddComponent\("lootdropper"\)\s+inst\.components\.lootdropper:SetLoot\(inst\.fish_def\.loot\)',
    r"inst\.components\.health\.nofadeout = not fadeout\s+inst\._fades_out = fadeout",
    r'inst:SetStateGraph\("SGwobsterland"\)',
]
WOBSTER_SG_CHECKS: list[str] = [
    r'name = "death",\s+tags = \{"busy"\},\s+onenter = function\(inst\)\s+inst\.components\.locomotor:StopMoving\(\)\s+inst\.AnimState:PlayAnimation\("death"\)\s+'
    r"RemovePhysicsColliders\(inst\)\s+if inst\._fades_out then\s+inst\.components\.lootdropper:DropLoot\(inst:GetPosition\(\)\)\s+end\s+end,",
    r'EventHandler\("animover", function\(inst\)\s+if not inst\._fades_out then\s+local loot_prefab = inst\.fish_def\.loot\[1\]\s+'
    r"SpawnPrefab\(loot_prefab\)\.Transform:SetPosition\(inst\.Transform:GetWorldPosition\(\)\)\s+inst:Remove\(\)\s+end\s+end\),",
]


def parse_random(fname: str, text: str) -> list[tuple[str, float, int, int]]:
    """AddRandomLoot(아이템, 가중치) 줄들 + numrandomloot = N → (아이템, 가중치/합, 1, N)"""
    rand = re.findall(r"lootdropper:AddRandomLoot\(([^)]*)\)", text)
    nrand = re.findall(r"lootdropper\.numrandomloot\s*=\s*([^\s]+)", text)
    if len(nrand) != 1 or not nrand[0].isdigit():
        raise SystemExit(f"ERROR: {fname} numrandomloot 이 숫자 하나가 아님: {nrand}")
    rows = []
    for arg in rand:
        m = re.fullmatch(r"\s*['\"](\w+)['\"]\s*,\s*([\d.]+)\s*", arg)
        if not m or not NUM.match(m.group(2)):
            raise SystemExit(f"ERROR: {fname} AddRandomLoot 인자가 리터럴이 아님: {arg!r}")
        rows.append((m.group(1), float(m.group(2))))
    total = sum(w for _, w in rows)
    return [(item, w / total, 1, int(nrand[0])) for item, w in rows]

ENTRY = re.compile(r"\{\s*['\"](\w+)['\"]\s*,\s*([^}]*?)\s*\}")
NUM = re.compile(r"^(?:\d+(?:\.\d*)?|\.\d+)$")


def parse_tables(sources: dict[str, str]) -> dict[str, list[tuple[str, float]]]:
    tables: dict[str, list[tuple[str, float]]] = {}
    for fname, text in sources.items():
        # 주석 줄 제거 (-- 뒤)
        text = re.sub(r"--[^\n]*", "", text)
        for m in re.finditer(r"SetSharedLootTable\(\s*['\"](\w+)['\"]\s*,\s*\{", text):
            name = m.group(1)
            # 바깥 { 의 짝을 찾는다
            i, depth = m.end(), 1
            while depth and i < len(text):
                depth += {"{": 1, "}": -1}.get(text[i], 0)
                i += 1
            body = text[m.end() : i - 1]
            entries: list[tuple[str, float]] = []
            for item, chance in ENTRY.findall(body):
                chance = chance.rstrip(",").strip()
                if not NUM.match(chance):
                    raise SystemExit(f"ERROR: {fname} 표 '{name}' 의 {item} 확률이 숫자가 아님: {chance!r}")
                entries.append((item, float(chance)))
            if not entries:
                continue  # 변수로 만든 표 등 — 아래 생물 매칭에 걸리면 '표 비어 있음'으로 알린다
            if name in tables and tables[name] != entries:
                raise SystemExit(f"ERROR: 표 '{name}' 가 서로 다른 내용으로 두 번 정의됨 ({fname})")
            tables[name] = entries
    return tables


def main() -> None:
    sources = {p.name: p.read_text(encoding="utf-8", errors="replace") for p in sorted(PREFABS.glob("*.lua"))}
    assert len(sources) > 1000, f"prefab 파일이 너무 적음 ({len(sources)}) — 스냅샷 경로 확인"
    tables = parse_tables(sources)
    assert len(tables) > 100, f"SetSharedLootTable 파싱 실패 ({len(tables)})"

    creatures = re.findall(r'^  ([a-z0-9_]+): \{type: "creature"', STATS.read_text(encoding="utf-8"), re.M)
    assert len(creatures) > 150, f"scrapbook-stats.ts creature 파싱 실패 ({len(creatures)})"

    prefab_files: dict[str, list[str]] = {}
    for fname, text in sources.items():
        for p in re.findall(r"Prefab\(\s*['\"](?:[\w]+/)*(\w+)['\"]", text):
            prefab_files.setdefault(p, []).append(fname)
        # 생성 함수로 만드는 prefab — 그 파일에 정의된 `local function MakeX(name, ...)` 를 문자열 인자로 부르는 것
        # (bishop.lua 의 MakeBishop("bishop", ...) 처럼 Prefab(name, ...) 이 변수를 받는 경우)
        for maker in re.findall(r"^local function (Make\w+)\(", text, re.M):
            for p in re.findall(r"\b%s\(\s*['\"](\w+)['\"]" % maker, text):
                if fname not in prefab_files.setdefault(p, []):
                    prefab_files[p].append(fname)

    # (아이템, 확률, 개수, pick 또는 None)
    loot: "OrderedDict[str, list[tuple[str, float, int, int | None]]]" = OrderedDict()
    skipped: list[str] = []
    for cid in creatures:
        table = TABLE_ALIASES.get(cid, cid)
        if table not in tables:
            continue
        callers = [
            f
            for f in prefab_files.get(cid, [])
            if re.search(r"SetChanceLootTable\(\s*['\"]%s['\"]\s*\)" % re.escape(table), sources[f])
        ]
        if not callers:
            continue
        risky = sorted({k for f in callers for k in RISKY if k in sources[f]})
        mixed: list = []
        if cid in MIXED_RANDOM:
            text = re.sub(r"--[^\n]*", "", sources[callers[0]])
            if len(set(callers)) != 1 or risky != ["AddRandomLoot"] or text.count('AddComponent("lootdropper")') != 1 or "chancerandomloot" in text:
                raise SystemExit(f"ERROR: MIXED_RANDOM 의 {cid} 전리품 경로가 바뀌었다 ({callers}: {risky}) — 게임 코드를 다시 확인할 것")
            mixed = parse_random(callers[0], text)
        elif cid in STATE_LOOT:
            continue  # 아래 4) 에서 상태별로 싣는다
        elif risky and cid not in VERIFIED:
            skipped.append(f"{cid} ({', '.join(callers)}: {', '.join(risky)})")
            continue
        # 같은 (아이템, 확률) 은 개수로 묶는다. 순서는 표 순서
        grouped: "OrderedDict[tuple[str, float], int]" = OrderedDict()
        for item, chance in tables[table]:
            grouped[(item, chance)] = grouped.get((item, chance), 0) + 1
        loot[cid] = [(item, chance, n, None) for (item, chance), n in grouped.items()] + mixed

    # 1-1) 표 이름을 변수로 넘기는 생성 함수 (#196) — NAME_VAR_TABLE 에 적은 것만
    for cid, (fname, table, checks) in NAME_VAR_TABLE.items():
        if cid not in creatures or cid in loot or table not in tables or fname not in FN_LOOT_FINGERPRINT:
            raise SystemExit(f"ERROR: NAME_VAR_TABLE 의 {cid} 가 스크랩북 생물이 아니거나 이미 실렸거나, 표 {table}·지문이 없다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        for pat in checks:
            if not re.search(pat, text):
                raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        grouped7: "OrderedDict[tuple[str, float], int]" = OrderedDict()
        for item, chance in tables[table]:
            grouped7[(item, chance)] = grouped7.get((item, chance), 0) + 1
        loot[cid] = [(item, chance, n, None) for (item, chance), n in grouped7.items()]

    for cid, (item, checks) in DEATH_EXTRA.items():
        if cid not in loot:
            raise SystemExit(f"ERROR: DEATH_EXTRA 의 {cid} 가 공유 표로 실리지 않았다 — 게임 코드를 다시 확인할 것")
        for rel, pat in checks:
            if not re.search(pat, (SNAPSHOT / "scripts" / rel).read_text(encoding="utf-8", errors="replace")):
                raise SystemExit(f"ERROR: {rel} 에서 {cid} 의 사망 드롭({item}) 코드가 바뀌었다 — 게임 코드를 다시 확인할 것")
        loot[cid].append((item, 1.0, 1, None))
    missing_alias = sorted(set(TABLE_ALIASES) - set(loot))
    if missing_alias:
        raise SystemExit(f"ERROR: TABLE_ALIASES 에 있는데 실리지 않은 생물 {missing_alias} — 게임 코드가 바뀌었다. 다시 확인할 것")

    shared_ids = set(loot)
    # 2) 공유 표가 없는 생물 (#176) — prefab 파일 하나에 lootdropper 가 하나뿐이고 그 전리품 경로가 아래 둘 중 하나뿐일 때
    #    a. AddRandomLoot(아이템, 가중치) 여러 줄 + numrandomloot = N  → 가중치 비율로 N번 뽑기 (lootdropper.lua PickRandomLoot)
    #    b. SetLoot({ "아이템", ... }) 리터럴 (또는 그 파일에서 딱 한 번 쓰이는 local 표) → 항상 떨어짐
    #    AddRandomHauntedLoot 는 유령이 홀렸을 때만이라 무시한다
    for cid in creatures:
        if cid in loot:
            continue
        # 생성 함수까지 적힌 정의(Prefab("id", fn, ...))가 있는 파일 하나만 — 다른 파일의 Prefab("id") 는 의존성 목록이다
        defs = [(f, m.group(1)) for f in prefab_files.get(cid, []) for m in [re.search(r"Prefab\(\s*['\"]%s['\"]\s*,\s*(\w+)\s*[,)]" % re.escape(cid), sources[f])] if m]
        if len(defs) != 1:
            continue
        files = [defs[0][0]]
        text = re.sub(r"--[^\n]*", "", sources[files[0]])
        if text.count('AddComponent("lootdropper")') != 1:
            continue
        # 그 lootdropper 가 이 생물의 생성 함수 안, 또는 생성 함수가 직접 부르는 함수 안에 있어야 한다
        # (한 파일에 다른 prefab 이 같이 있을 때 남의 전리품을 붙이지 않게)
        funcs: dict[str, tuple[int, int]] = {}
        starts = [(m.start(), m.group(1)) for m in re.finditer(r"^(?:local )?function ([\w.:]+)\(", text, re.M)]
        ends = [m.start() for m in re.finditer(r"^(?:local function|function|return)\b", text, re.M)] + [len(text)]
        for st, name in starts:
            funcs[name] = (st, min(e for e in ends if e > st))
        ctor = defs[0][1]
        if ctor not in funcs:
            continue
        ld = text.index('AddComponent("lootdropper")')
        cst, cen = funcs[ctor]
        owner = next((n for n, (a, b) in funcs.items() if a <= ld < b), None)
        if owner is None or not (owner == ctor or re.search(r"\b%s\(" % re.escape(owner), text[cst:cen])):
            continue
        others = [k for k in [r for r in RISKY if r != "AddRandomLoot"] + ["SetChanceLootTable(", "chancerandomloot", "AddIfNotChanceLoot", "droprecipeloot"] if k in text]
        rand = re.findall(r"lootdropper:AddRandomLoot\(([^)]*)\)", text)
        nrand = re.findall(r"lootdropper\.numrandomloot\s*=\s*([^\s]+)", text)
        if rand and not others:
            loot[cid] = parse_random(files[0], text)
            continue
        if others == ["SetLoot("] and not rand and not nrand and text.count("SetLoot(") == 1:
            arg = re.search(r"lootdropper:SetLoot\(\s*(\{[^}]*\}|\w+)\s*\)", text)
            if not arg:
                continue
            body = arg.group(1)
            if not body.startswith("{"):
                # local 표 — 정의 1번 + SetLoot 1번 외에 쓰이면(table.insert 등) 믿지 않는다
                if len(re.findall(r"\b%s\b" % re.escape(body), text)) != 2:
                    continue
                d = re.search(r"local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(body), text)
                if not d:
                    continue
                body = d.group(1)
            items = re.findall(r"['\"](\w+)['\"]", body)
            if not items:
                continue  # SetLoot({}) — 전리품 없음
            if re.sub(r"['\"]\w+['\"]|[\s,{}]", "", body):
                raise SystemExit(f"ERROR: {files[0]} SetLoot 표가 문자열 리터럴만이 아님: {body!r}")
            grouped: "OrderedDict[str, int]" = OrderedDict()
            for i in items:
                grouped[i] = grouped.get(i, 0) + 1
            loot[cid] = [(i, 1.0, n, None) for i, n in grouped.items()]

    # 3) 생성 함수마다 다른 local 표를 SetLoot 하는 생물 (#181) — CTOR_SETLOOT 에 적은 것만.
    #    파일의 전리품 경로가 확인했던 모양(지문)과 다르면 exit 1
    for cid, (fname, ctor, var, fingerprint) in CTOR_SETLOOT.items():
        if cid not in creatures or cid in loot:
            raise SystemExit(f"ERROR: CTOR_SETLOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 다른 경로로 실렸다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        risky = sorted(k for k in RISKY + ["SetChanceLootTable(", "numrandomloot", "chancerandomloot", "AddIfNotChanceLoot"] if k in text)
        setloots = sorted(re.findall(r"lootdropper:SetLoot\(\s*([^)]*?)\s*\)", text))
        if (risky, setloots) != fingerprint or text.count('AddComponent("lootdropper")') != 1:
            raise SystemExit(f"ERROR: {fname} 전리품 경로가 바뀌었다 ({risky}, {setloots}) — 게임 코드를 다시 확인할 것")
        if not re.search(r"Prefab\(\s*['\"]%s['\"]\s*,\s*%s\s*," % (re.escape(cid), re.escape(ctor)), text):
            raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 생성 함수가 {ctor} 가 아니다")
        fm = re.search(r"^local function %s\(.*?^end\b" % re.escape(ctor), text, re.M | re.S)
        if not fm or re.findall(r"lootdropper:SetLoot\(\s*(\w+)\s*\)", fm.group(0)) != [var]:
            raise SystemExit(f"ERROR: {fname} {ctor} 가 SetLoot({var}) 하나만 부르지 않는다")
        d = re.search(r"^local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(var), text, re.M)
        if not d or re.sub(r"['\"]\w+['\"]|[\s,{}]", "", d.group(1)):
            raise SystemExit(f"ERROR: {fname} local {var} 가 문자열 리터럴 표가 아니다")
        grouped3: "OrderedDict[str, int]" = OrderedDict()
        for i in re.findall(r"['\"](\w+)['\"]", d.group(1)):
            grouped3[i] = grouped3.get(i, 0) + 1
        loot[cid] = [(i, 1.0, n, None) for i, n in grouped3.items()]

    # 3-1) lootdropper 는 공용 함수에, SetLoot 리터럴·AddChanceLoot 는 생성 함수 쪽에 있는 생물 (#189) — INLINE_SETLOOT 에 적은 것만
    tuning = (SNAPSHOT / "scripts/tuning.lua").read_text(encoding="utf-8", errors="replace")
    for cid, (fname, ctor, fns, fingerprint) in INLINE_SETLOOT.items():
        if cid not in creatures or cid in loot:
            raise SystemExit(f"ERROR: INLINE_SETLOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 다른 경로로 실렸다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        risky = sorted(k for k in RISKY + ["SetChanceLootTable(", "numrandomloot", "chancerandomloot", "AddIfNotChanceLoot"] if k in text)
        setloots = sorted(re.findall(r"lootdropper:SetLoot\(\s*([^)]*?)\s*\)", text))
        chances = sorted(re.findall(r"lootdropper:AddChanceLoot\(\s*([^)]*?)\s*\)", text))
        if (risky, setloots, chances) != fingerprint or text.count('AddComponent("lootdropper")') != 1:
            raise SystemExit(f"ERROR: {fname} 전리품 경로가 바뀌었다 ({risky}, {setloots}, {chances}) — 게임 코드를 다시 확인할 것")
        if not re.search(r"Prefab\(\s*['\"]%s['\"]\s*,\s*%s\s*," % (re.escape(cid), re.escape(ctor)), text):
            raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 생성 함수가 {ctor} 가 아니다")
        bodies = []
        for fn in fns:
            fm = re.search(r"^local function %s\(.*?^end\b" % re.escape(fn), text, re.M | re.S)
            if not fm:
                raise SystemExit(f"ERROR: {fname} 에 함수 {fn} 가 없다")
            bodies.append(fm.group(0))
        if 'AddComponent("lootdropper")' not in bodies[0] or not all(re.search(r"\b%s\(" % re.escape(fns[0]), b) for b in bodies[1:]):
            raise SystemExit(f"ERROR: {fname} {fns} 의 호출 관계가 바뀌었다 — 게임 코드를 다시 확인할 것")
        joined = "\n".join(bodies)
        lit = re.findall(r"lootdropper:SetLoot\(\s*(\{[^}]*\})\s*\)", joined)
        if len(lit) != 1 or re.sub(r"['\"]\w+['\"]|[\s,{}]", "", lit[0]):
            raise SystemExit(f"ERROR: {fname} {fns} 의 SetLoot 가 문자열 리터럴 표 하나가 아니다: {lit}")
        grouped6: "OrderedDict[tuple[str, float], int]" = OrderedDict()
        for i in re.findall(r"['\"](\w+)['\"]", lit[0]):
            grouped6[(i, 1.0)] = grouped6.get((i, 1.0), 0) + 1
        for item, expr in re.findall(r"lootdropper:AddChanceLoot\(\s*['\"](\w+)['\"]\s*,\s*([^)]*?)\s*\)", joined):
            if expr.startswith("TUNING."):
                tv = re.findall(r"^\s*%s\s*=\s*([\d.]+)\s*," % re.escape(expr[7:]), tuning, re.M)
                if len(tv) != 1:
                    raise SystemExit(f"ERROR: tuning.lua 의 {expr} 가 숫자 하나가 아님: {tv}")
                expr = tv[0]
            if not NUM.match(expr):
                raise SystemExit(f"ERROR: {fname} AddChanceLoot 확률이 숫자가 아님: {expr!r}")
            grouped6[(item, float(expr))] = grouped6.get((item, float(expr)), 0) + 1
        loot[cid] = [(i, c, n, None) for (i, c), n in grouped6.items()]

    # 4) 상태에 따라 전리품이 통째로 바뀌는 생물 (#187) — STATE_LOOT 에 적은 것만. 평소 줄은 loot 에,
    #    상태 줄은 state_rows 에 (출력 때 when 필드를 붙인다). 경로가 확인했던 모양과 다르면 exit 1
    state_rows: dict[str, list[tuple[str, float, int, str, int | None]]] = {}
    for cid, (fname, var, when, table) in STATE_LOOT.items():
        if cid not in creatures or cid in loot:
            raise SystemExit(f"ERROR: STATE_LOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 다른 경로로 실렸다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        risky = sorted(k for k in RISKY + ["numrandomloot", "chancerandomloot", "AddIfNotChanceLoot"] if k in text)
        setloots = sorted(re.findall(r"lootdropper:SetLoot\(\s*([^)]*?)\s*\)", text))
        chancetables = sorted(re.findall(r"lootdropper:SetChanceLootTable\(\s*([^)]*?)\s*\)", text))
        if (risky, setloots, chancetables) != _MONKEY_FINGERPRINT or text.count('AddComponent("lootdropper")') != 1:
            raise SystemExit(f"ERROR: {fname} 전리품 경로가 바뀌었다 ({risky}, {setloots}, {chancetables}) — 게임 코드를 다시 확인할 것")
        nm = re.search(r"^local function SetNightmareMonkeyLoot\(inst, forced\)(.*?)^end\b", text, re.M | re.S)
        if not nm or not re.search(r"else\s+inst\.components\.lootdropper:SetLoot\(nil\)\s+end\s+inst\.components\.lootdropper:SetChanceLootTable\(\"%s\"\)" % table, nm.group(1)):
            raise SystemExit(f"ERROR: {fname} SetNightmareMonkeyLoot 의 모양이 바뀌었다 — 게임 코드를 다시 확인할 것")
        d = re.search(r"^local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(var), text, re.M)
        if not d or re.sub(r"['\"]\w+['\"]|[\s,{}]", "", d.group(1)) or table not in tables:
            raise SystemExit(f"ERROR: {fname} local {var} 가 문자열 리터럴 표가 아니거나 공유 표 {table} 가 없다")
        grouped4: "OrderedDict[str, int]" = OrderedDict()
        for i in re.findall(r"['\"](\w+)['\"]", d.group(1)):
            grouped4[i] = grouped4.get(i, 0) + 1
        loot[cid] = [(i, 1.0, n, None) for i, n in grouped4.items()]
        grouped5: "OrderedDict[tuple[str, float], int]" = OrderedDict()
        for item, chance in tables[table]:
            grouped5[(item, chance)] = grouped5.get((item, chance), 0) + 1
        state_rows[cid] = [(item, chance, n, when, None) for (item, chance), n in grouped5.items()]

    # 4-1) 상태에 따라 공유 표를 갈아 끼우는 생물 (#200) — STATE_TABLE 에 적은 것만. 평소 줄은 1) 에서 이미 실렸다
    for cid, (fname, when, table, want_tables, checks) in STATE_TABLE.items():
        if cid not in loot or cid in state_rows or table not in tables:
            raise SystemExit(f"ERROR: STATE_TABLE 의 {cid} 가 평소 표로 실리지 않았거나 상태 표 {table} 가 없다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        risky = sorted(k for k in RISKY + ["numrandomloot", "chancerandomloot", "AddIfNotChanceLoot", "SpawnLootPrefab"] if k in text)
        chancetables = sorted(re.findall(r"lootdropper:SetChanceLootTable\(\s*([^)]*?)\s*\)", text))
        if risky or chancetables != want_tables or text.count('AddComponent("lootdropper")') != 1:
            raise SystemExit(f"ERROR: {fname} 전리품 경로가 바뀌었다 ({risky}, {chancetables}) — 게임 코드를 다시 확인할 것")
        for pat in checks:
            if not re.search(pat, text):
                raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        grouped8: "OrderedDict[tuple[str, float], int]" = OrderedDict()
        for item, chance in tables[table]:
            grouped8[(item, chance)] = grouped8.get((item, chance), 0) + 1
        state_rows[cid] = [(item, chance, n, when, None) for (item, chance), n in grouped8.items()]

    # 5) 상태 전환 함수·변종별 master 함수가 전리품을 정하는 생물 (#191) — FN_LOOT 에 적은 것만
    def fn_loot_rows(fname: str, text: str, fns: list[str]) -> list[tuple[str, float, int, int | None]]:
        fixed: list[str] = []
        rand: list[tuple[str, float]] = []
        nrand = 0
        table: str | None = None
        for fn in fns:
            fm = re.search(r"^local function %s\(.*?^end\b" % re.escape(fn), text, re.M | re.S)
            if not fm:
                raise SystemExit(f"ERROR: {fname} 에 함수 {fn} 가 없다")
            for line in fm.group(0).splitlines():
                if "lootdropper" not in line:
                    continue
                line = line.strip()
                m = re.fullmatch(r"inst\.components\.lootdropper:SetLoot\((\{[^}]*\}|\w+)\)", line)
                if m:
                    body = m.group(1)
                    if not body.startswith("{"):
                        d = re.findall(r"^local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(body), text, re.M)
                        if len(d) != 1:
                            raise SystemExit(f"ERROR: {fname} local {body} 가 리터럴 표 하나가 아니다")
                        body = d[0]
                    if re.sub(r"['\"]\w+['\"]|[\s,{}]", "", body):
                        raise SystemExit(f"ERROR: {fname} {fn} SetLoot 표가 문자열 리터럴만이 아님: {body!r}")
                    fixed, rand, nrand = re.findall(r"['\"](\w+)['\"]", body), [], 0
                    continue
                m = re.fullmatch(r"inst\.components\.lootdropper:AddRandomLoot\(\"(\w+)\", (\d+(?:\.\d+)?)\)", line)
                if m:
                    rand.append((m.group(1), float(m.group(2))))
                    continue
                m = re.fullmatch(r"inst\.components\.lootdropper\.numrandomloot = (\d+)", line)
                if m:
                    nrand = int(m.group(1))
                    continue
                m = re.fullmatch(r"inst\.components\.lootdropper:SetChanceLootTable\('(\w+)'\)", line)
                if m and m.group(1) in tables:
                    table = m.group(1)
                    continue
                raise SystemExit(f"ERROR: {fname} {fn} 에 읽지 못하는 lootdropper 줄: {line!r}")
        g: "OrderedDict[tuple[str, float], int]" = OrderedDict()
        for i in fixed:
            g[(i, 1.0)] = g.get((i, 1.0), 0) + 1
        for i, c in tables.get(table, []) if table else []:
            g[(i, c)] = g.get((i, c), 0) + 1
        rows: list[tuple[str, float, int, int | None]] = [(i, c, n, None) for (i, c), n in g.items()]
        if nrand:
            total = sum(w for _, w in rand)
            if not rand:
                raise SystemExit(f"ERROR: {fname} {fns} numrandomloot 는 있는데 AddRandomLoot 가 없다")
            rows += [(i, w / total, 1, nrand) for i, w in rand]
        if not rows:
            raise SystemExit(f"ERROR: {fname} {fns} 의 전리품이 비었다")
        return rows

    for fname, want in FN_LOOT_FINGERPRINT.items():
        ld_lines = [" ".join(l.split()) for l in re.sub(r"--[^\n]*", "", sources[fname]).splitlines() if "lootdropper" in l]
        got = hashlib.sha1("\n".join(ld_lines).encode()).hexdigest()[:12]
        if got != want:
            print("\n".join("   " + l for l in ld_lines), file=sys.stderr)
            raise SystemExit(f"ERROR: {fname} 의 lootdropper 줄이 확인했던 것과 다르다 (지문 {got}) — 위 줄들과 게임 코드를 다시 읽고 FN_LOOT 를 고칠 것")
    for cid, (fname, fns, states, checks, fmt) in FN_LOOT.items():
        if cid not in creatures or cid in loot:
            raise SystemExit(f"ERROR: FN_LOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 다른 경로로 실렸다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        for i, pat in enumerate(checks):
            if fmt is not None and i == 0:
                pat = pat % (cid, fmt[0], fmt[1])
            if not re.search(pat, text):
                raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        loot[cid] = fn_loot_rows(fname, text, fns)
        for when, sfns in states.items():
            state_rows[cid] = [(i, c, n, when, None) for i, c, n, pk in fn_loot_rows(fname, text, sfns) if pk is None]
            if len(state_rows[cid]) != len(fn_loot_rows(fname, text, sfns)):
                raise SystemExit(f"ERROR: {cid} 의 {when} 상태 전리품에 뽑기 줄이 있다 — 출력 형식이 못 싣는다")

    # 6) 죽는 순간 처치자의 정신력으로 전리품을 정하는 생물 (#197) — SETUP_FN_LOOT 에 적은 것만
    def setup_rows(fname: str, text: str, body: str, guards: list[str]) -> list[tuple[str, float, int, int | None]]:
        call = re.fullmatch(r"\s*(\w+)\(lootdropper\)\s*", body)
        if call:
            fm = re.findall(r"^local function %s\(lootdropper\)\n(.*?)^end\b" % re.escape(call.group(1)), text, re.M | re.S)
            if len(fm) != 1:
                raise SystemExit(f"ERROR: {fname} 에 함수 {call.group(1)}(lootdropper) 가 하나가 아니다")
            body = fm[0]
        fixed: list[str] = []
        rand: list[tuple[str, float]] = []
        nrand = 0
        for line in body.splitlines():
            line = line.strip()
            if "lootdropper" not in line or line in guards:
                continue
            m = re.fullmatch(r"lootdropper:SetLoot\((nil|\w+)\)", line)
            if m:
                fixed, rand, nrand = [], [], 0
                if m.group(1) != "nil":
                    d = re.findall(r"^local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(m.group(1)), text, re.M)
                    if len(d) != 1 or re.sub(r"['\"]\w+['\"]|[\s,{}]", "", d[0]) or len(re.findall(r"\b%s\b" % re.escape(m.group(1)), text)) > 3:
                        raise SystemExit(f"ERROR: {fname} local {m.group(1)} 가 문자열 리터럴 표 하나가 아니거나 다른 곳에서도 쓰인다")
                    fixed = re.findall(r"['\"](\w+)['\"]", d[0])
                continue
            m = re.fullmatch(r"lootdropper:AddRandomLoot\(\"(\w+)\", (\d*\.?\d+)\)", line)
            if m:
                rand.append((m.group(1), float(m.group(2))))
                continue
            m = re.fullmatch(r"lootdropper\.numrandomloot = (\d+)", line)
            if m:
                nrand = int(m.group(1))
                continue
            raise SystemExit(f"ERROR: {fname} LootSetupFunction 갈래에 읽지 못하는 lootdropper 줄: {line!r}")
        g: "OrderedDict[str, int]" = OrderedDict()
        for i in fixed:
            g[i] = g.get(i, 0) + 1
        rows: list[tuple[str, float, int, int | None]] = [(i, 1.0, n, None) for i, n in g.items()]
        if bool(nrand) != bool(rand):
            raise SystemExit(f"ERROR: {fname} AddRandomLoot 와 numrandomloot 가 짝이 안 맞는다")
        total = sum(w for _, w in rand)
        rows += [(i, w / total, 1, nrand) for i, w in rand]
        if not rows:
            raise SystemExit(f"ERROR: {fname} LootSetupFunction 갈래의 전리품이 비었다")
        return rows

    for key, want in (("BEARDLING_SANITY", ".4"), ("DAPPER_BEARDLING_SANITY", ".3")):
        tv = re.findall(r"^\s*%s\s*=\s*([\d.]+)\s*," % key, tuning, re.M)
        if tv != [want]:
            raise SystemExit(f"ERROR: tuning.lua 의 {key} 가 {want} 가 아니다 ({tv}) — labels.ts creatureLootWhenNote.insane 의 수치를 같이 고칠 것")
    dapper = sorted(f for f, t in sources.items() if 'AddTag("dappereffects")' in t)
    if dapper != ["waxwell.lua"]:
        raise SystemExit(f"ERROR: dappereffects 태그를 붙이는 prefab 이 맥스웰만이 아니다 ({dapper}) — creatureLootWhenNote.insane 을 고칠 것")
    fixedloot = {f: t.count("_fixedloot") for f, t in sources.items() if "_fixedloot" in t}
    if fixedloot != {"rabbit.lua": 3}:
        raise SystemExit(f"ERROR: _fixedloot 를 쓰는 곳이 바뀌었다 ({fixedloot}) — 게임 코드를 다시 확인할 것")
    for cid, (fname, guards, checks) in SETUP_FN_LOOT.items():
        if cid not in creatures or cid in loot or fname not in FN_LOOT_FINGERPRINT:
            raise SystemExit(f"ERROR: SETUP_FN_LOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 실렸거나 지문이 없다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        for pat in checks:
            if not re.search(pat, text):
                raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        if text.count('AddComponent("lootdropper")') != 1 or text.count("SetLootSetupFn(LootSetupFunction)") != 1:
            raise SystemExit(f"ERROR: {fname} 의 lootdropper 가 하나가 아니다")
        head = re.findall(_SETUP_HEAD, text, re.S)
        if len(head) != 1:
            raise SystemExit(f"ERROR: {fname} LootSetupFunction 의 모양이 바뀌었다 — 게임 코드를 다시 확인할 것")
        _forced, crazy, normal = head[0]
        loot[cid] = setup_rows(fname, text, normal, guards)
        state_rows[cid] = [(i, c, n, SETUP_FN_WHEN, pk) for i, c, n, pk in setup_rows(fname, text, crazy, guards)]

    # 7) 새 (#199) — BIRD_LOOT 에 적은 것만
    btext = re.sub(r"--[^\n]*", "", sources["birds.lua"])
    if len(re.findall(_BIRD_COMMON, btext)) != 1 or len(re.findall(_BIRD_PUFFIN, btext)) != 1 or btext.count('AddComponent("lootdropper")') != 1:
        raise SystemExit("ERROR: birds.lua 의 전리품 코드 모양이 바뀌었다 — 게임 코드를 다시 확인할 것")
    sgbird = (SNAPSHOT / "scripts/stategraphs/SGbird.lua").read_text(encoding="utf-8", errors="replace")
    if len(re.findall(r"lootdropper|DropDeathLoot|SpawnLootPrefab", sgbird)) != 1 or "inst:DropDeathLoot()" not in sgbird:
        raise SystemExit("ERROR: SGbird.lua 의 전리품 경로가 바뀌었다 — 게임 코드를 다시 확인할 것")
    for cid, (fw, feather, call) in BIRD_LOOT.items():
        if cid not in creatures or cid in loot:
            raise SystemExit(f"ERROR: BIRD_LOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 실렸다")
        if len(re.findall(call, btext)) != 1:
            raise SystemExit(f"ERROR: birds.lua 에서 {cid} 의 makebird 호출이 바뀌었다 — 게임 코드를 다시 확인할 것")
        loot[cid] = [(feather, fw / (fw + 1), 1, 1), ("smallmeat", 1 / (fw + 1), 1, 1)]

    # 8) 성장 단계마다 SetLoot 이 바뀌는 생물 (#204) — GROWTH_LOOT 에 적은 것만
    if not re.search(r"^\s*BABYBEEFALO_GROW_TIME = \{base=3\*day_time, random=2\*day_time\},", tuning, re.M):
        raise SystemExit("ERROR: tuning.lua 의 BABYBEEFALO_GROW_TIME 이 3일±2일이 아니다 — labels.ts creatureLootWhenNote.stage2 의 '1~5일'을 같이 고칠 것")
    sgbeef = (SNAPSHOT / "scripts/stategraphs/SGBeefalo.lua").read_text(encoding="utf-8", errors="replace")
    if len(re.findall(r"lootdropper|DropDeathLoot|SpawnLootPrefab", sgbeef)) != 1 or "inst:DropDeathLoot()" not in sgbeef:
        raise SystemExit("ERROR: SGBeefalo.lua 의 전리품 경로가 바뀌었다 — 게임 코드를 다시 확인할 것")
    for cid, (fname, stages, checks) in GROWTH_LOOT.items():
        if cid not in creatures or cid in loot or fname not in FN_LOOT_FINGERPRINT:
            raise SystemExit(f"ERROR: GROWTH_LOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 실렸거나 지문이 없다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        for pat in checks:
            if not re.search(pat, text):
                raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        if text.count('AddComponent("lootdropper")') != 1 or sorted(re.findall(r"lootdropper:SetLoot\(\s*(\w+)\s*\)", text)) != sorted(v for _, v, _ in stages):
            raise SystemExit(f"ERROR: {fname} 의 SetLoot 가 단계 표 {[v for _, v, _ in stages]} 와 다르다")
        for fn, var, when in stages:
            fm = re.search(r"^local function %s\(inst\)(.*?)^end\b" % re.escape(fn), text, re.M | re.S)
            if not fm or re.findall(r"lootdropper:(\w+)\(\s*(\w+)\s*\)", fm.group(1)) != [("SetLoot", var)]:
                raise SystemExit(f"ERROR: {fname} {fn} 가 SetLoot({var}) 하나만 부르지 않는다")
            d = re.findall(r"^local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(var), text, re.M)
            if len(d) != 1 or re.sub(r"['\"]\w+['\"]|[\s,{}]", "", d[0]) or len(re.findall(r"\b%s\b" % re.escape(var), text)) != 2:
                raise SystemExit(f"ERROR: {fname} local {var} 가 문자열 리터럴 표 하나가 아니거나 다른 곳에서도 쓰인다")
            g9: "OrderedDict[str, int]" = OrderedDict()
            for i in re.findall(r"['\"](\w+)['\"]", d[0]):
                g9[i] = g9.get(i, 0) + 1
            if when is None:
                loot[cid] = [(i, 1.0, n, None) for i, n in g9.items()]
            else:
                state_rows.setdefault(cid, []).extend((i, 1.0, n, when, None) for i, n in g9.items())

    # 9) 한 함수의 분기로 SetLoot 이 갈리는 생물 (#205) — BRANCH_LOOT 에 적은 것만
    if not re.search(r"^\s*HORN_HEALTH = 130,", tuning, re.M):
        raise SystemExit("ERROR: tuning.lua 의 GNARWAIL.HORN_HEALTH 가 130 이 아니다 — labels.ts creatureLootWhenNote.hornbroken 의 '체력 130'을 같이 고칠 것")
    sggnar = (SNAPSHOT / "scripts/stategraphs/SGgnarwail.lua").read_text(encoding="utf-8", errors="replace")
    if len(re.findall(r"lootdropper|DropDeathLoot|SpawnLootPrefab", sggnar)) != 1 or "inst:DropDeathLoot()" not in sggnar:
        raise SystemExit("ERROR: SGgnarwail.lua 의 전리품 경로가 바뀌었다 — 게임 코드를 다시 확인할 것")
    for cid, (fname, fn, base_var, when, state_var, other_vars, checks) in BRANCH_LOOT.items():
        if cid not in creatures or cid in loot or fname not in FN_LOOT_FINGERPRINT:
            raise SystemExit(f"ERROR: BRANCH_LOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 실렸거나 지문이 없다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        for pat in checks:
            if len(re.findall(pat, text)) != 1:
                raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        if sorted(re.findall(r"lootdropper:SetLoot\(\s*(\w+)\s*\)", text)) != sorted([base_var, state_var] + other_vars):
            raise SystemExit(f"ERROR: {fname} 의 SetLoot 가 {[base_var, state_var] + other_vars} 와 다르다")
        if len(re.findall(r"\b%s\(" % re.escape(fn), text)) != 4 or len(re.findall(r"\b%s\(\s*false\s*\)" % re.escape(fn), text)) != 1:
            raise SystemExit(f"ERROR: {fname} 에서 {fn} 를 부르는 곳이 달라졌다 — 게임 코드를 다시 확인할 것")
        for var, w in ((base_var, None), (state_var, when)):
            d = re.findall(r"^local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(var), text, re.M)
            if len(d) != 1 or re.sub(r"['\"]\w+['\"]|[\s,{}]", "", d[0]) or len(re.findall(r"\b%s\b" % re.escape(var), text)) != 2:
                raise SystemExit(f"ERROR: {fname} local {var} 가 문자열 리터럴 표 하나가 아니거나 다른 곳에서도 쓰인다")
            g10: "OrderedDict[str, int]" = OrderedDict()
            for i in re.findall(r"['\"](\w+)['\"]", d[0]):
                g10[i] = g10.get(i, 0) + 1
            if w is None:
                loot[cid] = [(i, 1.0, n, None) for i, n in g10.items()]
            else:
                state_rows.setdefault(cid, []).extend((i, 1.0, n, w, None) for i, n in g10.items())

    # 10) 두 함수가 SetLoot 표를 갈아 끼우는 생물 (#207) — TOGGLE_LOOT 에 적은 것만
    if not re.search(r"^\s*ROCKY_ACIDRAIN_NITRE_STARTS_PERCENT = 0\.5,", tuning, re.M):
        raise SystemExit("ERROR: tuning.lua 의 ROCKY_ACIDRAIN_NITRE_STARTS_PERCENT 가 0.5 가 아니다 — labels.ts creatureLootWhenNote.nitre 의 '절반'을 같이 고칠 것")
    acid = (SNAPSHOT / "scripts/components/acidlevel.lua").read_text(encoding="utf-8", errors="replace")
    if "self.max = 100" not in acid or 'WatchWorldState("isacidraining", self.OnIsAcidRaining)' not in acid or 'WatchWorldState("israining", self.OnIsRaining)' not in acid:
        raise SystemExit("ERROR: acidlevel.lua 가 바뀌었다 — 산성비로 오르고 비로 내리는지 게임 코드를 다시 확인할 것")
    sgrocky = (SNAPSHOT / "scripts/stategraphs/SGrocky.lua").read_text(encoding="utf-8", errors="replace")
    if len(re.findall(r"lootdropper|DropDeathLoot|SpawnLootPrefab", sgrocky)) != 1 or "inst:DropDeathLoot()" not in sgrocky:
        raise SystemExit("ERROR: SGrocky.lua 의 전리품 경로가 바뀌었다 — 게임 코드를 다시 확인할 것")
    for cid, (fname, base_var, base_fn, when, state_var, state_fn, checks) in TOGGLE_LOOT.items():
        if cid not in creatures or cid in loot or fname not in FN_LOOT_FINGERPRINT:
            raise SystemExit(f"ERROR: TOGGLE_LOOT 의 {cid} 가 스크랩북 생물이 아니거나 이미 실렸거나 지문이 없다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        for pat in checks:
            if len(re.findall(pat, text)) != 1:
                raise SystemExit(f"ERROR: {fname} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        if text.count('AddComponent("lootdropper")') != 1 or sorted(re.findall(r"lootdropper:SetLoot\(\s*(\w+)\s*\)", text)) != sorted([base_var, base_var, state_var]):
            raise SystemExit(f"ERROR: {fname} 의 SetLoot 가 {[base_var, base_var, state_var]} 와 다르다")
        # 함수를 부르는 곳: 정의 1 + 호출 수 (상태로 1곳, 평소로 2곳)
        for fn, var, w, ncall, nvar in ((base_fn, base_var, None, 2, 3), (state_fn, state_var, when, 1, 2)):
            fm = re.search(r"^local function %s\(inst\)(.*?)^end\b" % re.escape(fn), text, re.M | re.S)
            if not fm or re.findall(r"lootdropper:(\w+)\(\s*(\w+)\s*\)", fm.group(1)) != [("SetLoot", var)]:
                raise SystemExit(f"ERROR: {fname} {fn} 가 SetLoot({var}) 하나만 부르지 않는다")
            if len(re.findall(r"\b%s\(" % re.escape(fn), text)) != 1 + ncall:
                raise SystemExit(f"ERROR: {fname} 에서 {fn} 를 부르는 곳이 달라졌다 — 게임 코드를 다시 확인할 것")
            d = re.findall(r"^local\s+%s\s*=\s*(\{[^}]*\})" % re.escape(var), text, re.M)
            if len(d) != 1 or re.sub(r"['\"]\w+['\"]|[\s,{}]", "", d[0]) or len(re.findall(r"\b%s\b" % re.escape(var), text)) != nvar:
                raise SystemExit(f"ERROR: {fname} local {var} 가 문자열 리터럴 표 하나가 아니거나 다른 곳에서도 쓰인다")
            g11: "OrderedDict[str, int]" = OrderedDict()
            for i in re.findall(r"['\"](\w+)['\"]", d[0]):
                g11[i] = g11.get(i, 0) + 1
            if w is None:
                loot[cid] = [(i, 1.0, n, None) for i, n in g11.items()]
            else:
                state_rows.setdefault(cid, []).extend((i, 1.0, n, w, None) for i, n in g11.items())

    # 11) 바다 물고기 (#210) — oceanfishdef.lua 의 물고기별 loot / heavy_loot
    if not re.search(r"^\s*WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT = 0\.7,", tuning, re.M):
        raise SystemExit("ERROR: tuning.lua 의 WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT 가 0.7 이 아니다 — labels.ts creatureLootWhen·creatureLootWhenNote.heavyfish 의 '70%'를 같이 고칠 것")
    for rel, pats in FISH_CHECKS.items():
        ftext = re.sub(r"--[^\n]*", "", re.sub(r"--\[\[.*?\]\]", "", (SNAPSHOT / "scripts" / rel).read_text(encoding="utf-8", errors="replace"), flags=re.S))
        for pat in pats:
            if len(re.findall(pat, ftext)) != 1:
                raise SystemExit(f"ERROR: {rel} 에서 바다 물고기 전리품의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
    if "oceanfish.lua" not in FN_LOOT_FINGERPRINT:
        raise SystemExit("ERROR: oceanfish.lua 의 지문이 없다")
    fdef = re.sub(r"--[^\n]*", "", re.sub(r"--\[\[.*?\]\]", "", sources["oceanfishdef.lua"], flags=re.S))

    def fish_tables(name: str) -> dict[str, list[str]]:
        m = re.findall(r"^local %s = \{\n(.*?)^\}" % name, fdef, re.M | re.S)
        if len(m) != 1:
            raise SystemExit(f"ERROR: oceanfishdef.lua 의 local {name} 표를 못 읽었다")
        out: dict[str, list[str]] = {}
        for line in m[0].splitlines():
            if not line.strip():
                continue
            e = re.fullmatch(r"\s*(\w+)\s*=\s*\{((?:\s*\"\w+\"\s*,?)+)\s*\},?\s*", line)
            if not e or e.group(1) in out:
                raise SystemExit(f"ERROR: oceanfishdef.lua {name} 의 줄을 못 읽었다: {line.strip()}")
            out[e.group(1)] = re.findall(r'"(\w+)"', e.group(2))
        return out

    fish_loot, fish_heavy = fish_tables("LOOT"), fish_tables("HEAVY_LOOT")
    fish_defs = re.findall(r'^\t(oceanfish_\w+) = \{[^\n]*\n\t\tprefab = "(\w+)",\n(.*?)^\t\},', fdef, re.M | re.S)
    fish_ids = [d[0] for d in fish_defs]
    want_fish = sorted(c[: -len("_inv")] for c in creatures if c.startswith("oceanfish_"))
    if sorted(fish_ids) != want_fish or len(fish_ids) != len(set(fish_ids)) or any(not c.endswith("_inv") for c in creatures if c.startswith("oceanfish_")):
        raise SystemExit(f"ERROR: oceanfishdef.lua 의 물고기 정의 {sorted(fish_ids)} 가 스크랩북 물고기 {want_fish} 와 다르다")
    # 정의 밖에서 loot 를 바꾸는 곳은 SpecialEventSetup 의 잉어 2종뿐이어야 하고, 잉어는 그 함수 밖에서 떼 가중치를 받지 않아야 한다
    reassigned = sorted(re.findall(r"FISH_DEFS\.(\w+)\.(?:heavy_)?loot\s*=", fdef))
    if reassigned != sorted(FISH_EVENT_ONLY * 2) or len(re.findall(r"\b(?:heavy_)?loot\s*=", fdef)) != sum(1 + ("heavy_loot = " in d[2]) for d in fish_defs) + 4:
        raise SystemExit(f"ERROR: oceanfishdef.lua 에서 loot 를 바꾸는 곳이 달라졌다 ({reassigned}) — 게임 코드를 다시 확인할 것")
    before_event = fdef[: fdef.index("local function SpecialEventSetup()")]
    for fid in FISH_EVENT_ONLY:
        # 정의 3곳(키·prefab·build) 말고는 이벤트 함수 밖에 나오지 않아야 한다
        if fid not in fish_ids or len(re.findall(r"\b%s\b" % fid, before_event)) != 3:
            raise SystemExit(f"ERROR: {fid} 가 이벤트 밖에서도 쓰인다 — 이벤트 전용이 아니게 됐는지 게임 코드를 다시 확인할 것")
    for fid, prefab, body in fish_defs:
        lk, hk = re.findall(r"^\t\tloot = LOOT\.(\w+),", body, re.M), re.findall(r"^\t\theavy_loot = HEAVY_LOOT\.(\w+),", body, re.M)
        if prefab != fid or len(lk) != 1 or len(hk) > 1 or lk[0] not in fish_loot or (hk and hk[0] not in fish_heavy) or len(re.findall(r"loot\s*=", body)) != 1 + len(hk):
            raise SystemExit(f"ERROR: oceanfishdef.lua {fid} 의 loot / heavy_loot 를 못 읽었다")
        cid = fid + "_inv"
        if fid in FISH_EVENT_ONLY:
            continue
        if cid in loot or cid in state_rows:
            raise SystemExit(f"ERROR: {cid} 가 이미 다른 경로로 실렸다")
        for key, src, w in ((lk[0], fish_loot, None),) + (((hk[0], fish_heavy, FISH_WHEN),) if hk else ()):
            g12: "OrderedDict[str, int]" = OrderedDict()
            for i in src[key]:
                g12[i] = g12.get(i, 0) + 1
            if w is None:
                loot[cid] = [(i, 1.0, n, None) for i, n in g12.items()]
            else:
                state_rows[cid] = [(i, 1.0, n, w, None) for i, n in g12.items()]

    # 12) 왑스터 (#211) — wobster.lua 정의 표의 loot 한 개
    wtext = re.sub(r"--[^\n]*", "", sources["wobster.lua"])
    wsg = re.sub(r"--[^\n]*", "", (SNAPSHOT / "scripts/stategraphs/SGwobsterland.lua").read_text(encoding="utf-8", errors="replace"))
    for src, pats, body in (("wobster.lua", WOBSTER_CHECKS, wtext), ("SGwobsterland.lua", WOBSTER_SG_CHECKS, wsg)):
        for pat in pats:
            if len(re.findall(pat, body)) != 1:
                raise SystemExit(f"ERROR: {src} 에서 왑스터 전리품의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
    if "wobster.lua" not in FN_LOOT_FINGERPRINT or wsg.count("lootdropper") != 1 or len(re.findall(r"\bloot\b", wsg)) != 1:
        raise SystemExit("ERROR: wobster.lua 의 지문이 없거나 SGwobsterland.lua 의 전리품 경로가 늘었다 — 게임 코드를 다시 확인할 것")
    if sorted(c for c in creatures if c.startswith("wobster_")) != sorted(WOBSTER_DEFS) or len(re.findall(r"\bbase_land_wobster\(", wtext)) != 1 + len(WOBSTER_DEFS):
        raise SystemExit("ERROR: 스크랩북의 왑스터나 base_land_wobster 를 부르는 곳이 WOBSTER_DEFS 와 다르다 — 게임 코드를 다시 확인할 것")
    if len(re.findall(r"\b(?:heavy_)?loot\s*=", wtext)) != len(WOBSTER_DEFS) or "heavy_loot" in wtext:
        raise SystemExit("ERROR: wobster.lua 에서 loot 를 정하는 곳이 달라졌다 — 게임 코드를 다시 확인할 것")
    for cid, (ctor, var, fadeout) in WOBSTER_DEFS.items():
        if cid in loot or cid in state_rows:
            raise SystemExit(f"ERROR: {cid} 가 이미 다른 경로로 실렸다")
        d = re.findall(r"^local %s =\s*\{\n(.*?)^\}" % var, wtext, re.M | re.S)
        call = re.findall(r'^local function %s\(\)\s+local inst = base_land_wobster\("\w+", "\w+", %s, %s[,)]' % (ctor, var, fadeout), wtext, re.M)
        reg = re.findall(r'Prefab\("%s", %s,' % (cid, ctor), wtext)
        if len(d) != 1 or len(call) != 1 or len(reg) != 1:
            raise SystemExit(f"ERROR: wobster.lua 에서 {cid} 의 정의({var})·생성 함수({ctor})·등록을 못 읽었다")
        wl = re.findall(r'^\s*loot = \{"(\w+)"\},$', d[0], re.M)
        if len(wl) != 1 or len(re.findall(r"loot", d[0])) != 1:
            raise SystemExit(f"ERROR: wobster.lua {var} 의 loot 가 아이템 한 개가 아니다 — SGwobsterland 는 loot[1] 만 놓는다. 게임 코드를 다시 확인할 것")
        loot[cid] = [(wl[0], 1.0, 1, None)]

    # VERIFIED_CHECKS (#209) — 확인했던 코드 모양이 그대로인지
    for cid, (fname, checks, same_tables, (sgname, sgchecks)) in VERIFIED_CHECKS.items():
        if cid not in VERIFIED or cid not in loot or fname not in FN_LOOT_FINGERPRINT:
            raise SystemExit(f"ERROR: VERIFIED_CHECKS 의 {cid} 가 VERIFIED 에 없거나 실리지 않았거나 지문이 없다")
        text = re.sub(r"--[^\n]*", "", sources[fname])
        sgtext = re.sub(r"--[^\n]*", "", (SNAPSHOT / "scripts/stategraphs" / sgname).read_text(encoding="utf-8", errors="replace"))
        for src, pats in ((fname, checks), (sgname, sgchecks)):
            for pat in pats:
                if len(re.findall(pat, text if src == fname else sgtext)) != 1:
                    raise SystemExit(f"ERROR: {src} 에서 {cid} 의 코드 연결이 바뀌었다 ({pat}) — 게임 코드를 다시 확인할 것")
        if text.count('AddComponent("lootdropper")') != 1:
            raise SystemExit(f"ERROR: {fname} 의 lootdropper 개수가 바뀌었다 — 게임 코드를 다시 확인할 것")
        base = tables[TABLE_ALIASES.get(cid, cid)]
        for t in same_tables:
            if tables.get(t) != base:
                raise SystemExit(f"ERROR: {fname} 의 표 {t} 가 {cid} 의 평소 표와 달라졌다 — 상태별 전리품으로 실을 것")

    stale = sorted((set(VERIFIED) | set(MIXED_RANDOM)) - set(loot))
    if stale:
        raise SystemExit(f"ERROR: VERIFIED 에 있는데 실리지 않은 생물 {stale} — 게임 코드가 바뀌었다. 다시 확인할 것")
    assert len(loot) >= 40, f"전리품이 실린 생물이 너무 적음 ({len(loot)}) — 파싱 규칙 확인"

    names = item_names.parse_po(item_names.KO_PO.read_text(encoding="utf-8"))
    po_keys = set(names)
    names = item_names.with_en_fallback(names)
    items = sorted({row[0] for rows in list(loot.values()) + list(state_rows.values()) for row in rows})
    missing = [i for i in items if i.upper() not in names or not names[i.upper()][0]]
    if missing:
        raise SystemExit(f"ERROR: 이름 없는 전리품 아이템 {missing}")
    for i in items:
        if i.upper() not in po_keys:
            print(f"[warn] {i}: ko.po 에 없음 — 영문 이름으로 대신", file=sys.stderr)

    def q(s: str) -> str:
        return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'

    def num(x: float) -> str:
        return ("%g" % x)

    lines = [
        "// 자동 생성 — scripts/extract-creature-loot.py. 수동 편집 금지 (#175)",
        "// Source: prefabs/*.lua 의 SetSharedLootTable + SetChanceLootTable, AddRandomLoot + numrandomloot, SetLoot 리터럴 (#176), 이름은 ko.po STRINGS.NAMES",
        "",
        "/** 처치 전리품 한 줄: 아이템·확률(0~1)·그 확률로 떨어지는 개수(각각 따로 굴린다).",
        " *  pick 이 있으면 따로 굴리지 않고, pick 이 붙은 줄들 가운데 pick 개를 뽑는다 (chance = 가중치/합, AddRandomLoot)",
        " *  when 이 있으면 그 상태일 때만의 줄 — 그 상태에서는 when 없는 줄 대신 when 줄만 떨어진다 (#187, #191, #197, #200, #205, #207, #210).",
        " *  상태가 여럿이면(#204 성장 단계) 죽을 때의 상태 하나의 줄만 떨어진다.",
        " *  when 줄에 pick 이 있으면 그 상태의 줄들 안에서 뽑는다 */",
        "export type CreatureLootWhen = \"nightmare\" | \"werepig\" | \"insane\" | \"ripe\" | \"stage2\" | \"stage3\" | \"hornbroken\" | \"nitre\" | \"heavyfish\";",
        "export type CreatureLootRow = { item: string; chance: number; count: number; pick?: number; when?: CreatureLootWhen };",
        "",
        "export const creatureLoot: Record<string, CreatureLootRow[]> = {",
    ]
    for cid, rows in loot.items():
        body = ", ".join(
            f"{{ item: {q(i)}, chance: {num(round(c, 4))}, count: {n}{'' if pk is None else f', pick: {pk}'} }}" for i, c, n, pk in rows
        )
        for i, c, n, when, pk in state_rows.get(cid, []):
            body += f", {{ item: {q(i)}, chance: {num(round(c, 4))}, count: {n}{'' if pk is None else f', pick: {pk}'}, when: {q(when)} }}"
        lines.append(f"  {cid}: [{body}],")
    lines += ["};", "", "/** 전리품 아이템 이름 [en, ko] */", "export const creatureLootNames: Record<string, [string, string]> = {"]
    for i in items:
        en, ko = names[i.upper()]
        lines.append(f"  {i}: [{q(en)}, {q(ko or en)}],")
    lines += ["};", ""]
    OUT.write_text("\n".join(lines), encoding="utf-8")

    print(f"  공유 표 밖(#176): 무작위 뽑기 {sorted(c for c in loot if c not in shared_ids and loot[c][0][3] is not None)} · 고정 {sorted(c for c in loot if c not in shared_ids and loot[c][0][3] is None)}")
    print(f"creature-loot: 생물 {len(loot)}종 · 아이템 {len(items)}개 → {OUT.relative_to(ROOT)}")
    if skipped:
        print(f"  다른 전리품 경로가 섞여 뺀 생물 {len(skipped)}종 (확인 후 VERIFIED 에 추가):")
        for s in skipped:
            print("   - " + s)


if __name__ == "__main__":
    main()
