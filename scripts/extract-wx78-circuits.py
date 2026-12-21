#!/usr/bin/env python3
"""
WX-78 회로 정의 → src/data/wx78-circuit-defs.ts  (#230)

- 회로판 종류·소켓 수·스캔 대상: scripts/wx78_moduledefs.lua
- 회로·스캔 대상 이름, 제작 설명: ko.po STRINGS.NAMES / STRINGS.RECIPE_DESC (msgid = en, msgstr = ko)
- 수치: scripts/tuning.lua

손으로 적던 스캔 대상 영문 이름이 게임과 달랐고(Skittersquid 를 "Rockjaw" 로 등) 겨울 축제 패치의 새 스캔 대상이
빠져 있었다 — 그래서 생성으로 바꿨다. 파싱이 어긋나거나 스크랩북 문구 형식이 바뀌면 exit 1.

Usage: python3 scripts/extract-wx78-circuits.py  (평소엔 bash scripts/sync-game-data.sh 가 호출)
"""

import importlib.util
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("extract_item_names", HERE / "extract-item-names.py")
names_mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(names_mod)

SCRIPTS = names_mod.SNAPSHOT / "scripts"
OUT = names_mod.ROOT / "src/data/wx78-circuit-defs.ts"

# 화면이 쓰는 수치만. 값이 단순 숫자/숫자 표가 아니게 바뀌면 파싱에서 멈춘다
TUNING_KEYS = [
    "WX78_INITIAL_MAXCHARGELEVEL", "WX78_MAXCHARGELEVEL_SKILL", "WX78_MODULE_USES",
    "WX78_MAXHEALTH_BOOST", "WX78_MAXHEALTH2_MULT", "WX78_MAXSANITY1_BOOST", "WX78_MAXSANITY_BOOST",
    "WX78_MAXHUNGER1_BOOST", "WX78_MAXHUNGER_BOOST", "WX78_MAXHUNGER_SLOWPERCENT", "WX78_MOVESPEED_CHIPBOOSTS",
    "MAXHUNGER_SLOWPERCENT_ALPHABUFF", "MAXHUNGER_SLOWPERCENT_ALPHABUFF_2",
    "MAXHUNGER1_SLOWPERCENT_ALPHABUFF", "MAXHUNGER1_SLOWPERCENT_ALPHABUFF_2",
    "MAXSANITY1_SANITY_MOD_ALPHABUFF", "MAXSANITY_SANITY_MOD_ALPHABUFF",
    "MAXSANITY1_DAPPERNESS_MULT", "MAXSANITY_DAPPERNESS_MULT",
    "MAXHEALTH_ARMOR_ALPHABUFF_2", "MAXHEALTH2_ARMOR_MULT",
]


def parse_modules(src: str) -> dict[str, dict]:
    mods = {
        name: {"type": bar.lower(), "slots": int(slots), "scan": []}
        for name, bar, slots in re.findall(
            r'_MODULE_DATA =\s*\{\s*name = "(\w+)",\s*type = CIRCUIT_BARS\.(\w+),\s*slots = (\d+)', src)
    }
    inserted = len(re.findall(r"^table\.insert\(module_definitions, ", src, re.M))
    assert len(mods) == inserted >= 20, f"회로 정의 파싱 {len(mods)}개 ≠ 등록 {inserted}개"

    scans = re.findall(r'^AddCreatureScanDataDefinition\("(\w+)", "(\w+)", (\d+)\)', src, re.M)
    scans += re.findall(r'^AddSpecialCreatureScanDataDefinition\("(\w+)", \w+, "(\w+)", (\d+)\)', src, re.M)
    calls = len(re.findall(r"^Add(?:Special)?CreatureScanDataDefinition\(", src, re.M))
    assert len(scans) == calls, f"스캔 대상 파싱 {len(scans)}개 ≠ 호출 {calls}개"
    for prefab, module, amount in scans:
        mods[module]["scan"].append((prefab, int(amount)))
    empty = [n for n, m in mods.items() if not m["scan"]]
    assert not empty, f"스캔 대상 없는 회로: {empty}"
    return mods


def parse_tuning(src: str) -> dict[str, object]:
    out: dict[str, object] = {}
    for key in TUNING_KEYS:
        found = re.findall(rf"^\s*{key} = (\{{[\d., ]+\}}|[\d.]+)\s*,", src, re.M)
        assert len(found) == 1, f"tuning.lua {key}: {len(found)}번 나옴"
        v = found[0]
        out[key.removeprefix("WX78_")] = [float(x) for x in v.strip("{}").split(",")] if v[0] == "{" else float(v)
    return out


def parse_recipe_desc(po: str) -> dict[str, tuple[str, str]]:
    strs = r'((?:"(?:[^"\\]|\\.)*"\n?)+)'
    pat = re.compile(r'^msgctxt "STRINGS\.RECIPE_DESC\.(WX78MODULE_\w+)"\nmsgid ' + strs + r"msgstr " + strs, re.M)

    def join(block: str) -> str:
        s = "".join(re.findall(r'"((?:[^"\\]|\\.)*)"', block))
        return re.sub(r"\s+", " ", s.replace("\\n", " ").replace('\\"', '"')).strip()

    return {k: (join(en), join(ko) or join(en)) for k, en, ko in pat.findall(po)}


def check_scrapbook_text(mods: dict[str, dict]) -> None:
    """src/lib/wx78-circuit-text.ts 가 문단을 가르는 형식과 한 세트.
    2026-12: 게임 문구가 "Circuits Tinkering II" / "회로 제조 II:" 로 바뀐 걸 앱이 못 따라가
    배우지 않은 스킬 효과까지 켜진 것으로 나왔다 (#230)."""
    text = names_mod.STATS.read_text(encoding="utf-8")
    forms = {
        "en": ("Tinkering", r"(?:Alpha|Beta|Gamma) Circuits? Tinkering I{1,2}\s", r"Requires \d+ sockets?\b"),
        "ko": ("회로 제조", r"(?:알파|베타|감마) 회로 제조 I{1,2}:", r"소켓 \d+개 필요\."),
    }
    for name in mods:
        for lang, (word, skill, socket) in forms.items():
            m = re.search(rf'^  wx78module_{name}: .*?specialinfo_{lang}: ("(?:[^"\\]|\\.)*")', text, re.M)
            assert m, f"{name}: 스크랩북 문구({lang}) 없음"
            paras = json.loads(m.group(1)).split("\n\n")
            assert re.match(socket, paras[1]), f"{name}({lang}): 소켓 문구 형식이 바뀜 — {paras[1]!r}"
            for p in paras:
                if word in p:
                    assert re.match(skill, p), f"{name}({lang}): 스킬 문구 형식이 바뀜 — {p!r}"


def main() -> None:
    mods = parse_modules((SCRIPTS / "wx78_moduledefs.lua").read_text(encoding="utf-8"))
    tuning = parse_tuning((SCRIPTS / "tuning.lua").read_text(encoding="utf-8"))
    po = names_mod.KO_PO.read_text(encoding="utf-8")
    names = names_mod.with_en_fallback(names_mod.parse_po(po))
    descs = parse_recipe_desc(po)
    check_scrapbook_text(mods)

    def name_of(prefab: str) -> list[str]:
        en, ko = names[prefab.upper()]
        assert en, f"{prefab}: 이름 없음"
        return [en, ko or en]

    q = lambda v: json.dumps(v, ensure_ascii=False)
    num = lambda v: q([num_plain(x) for x in v]) if isinstance(v, list) else q(num_plain(v))
    num_plain = lambda v: int(v) if v == int(v) else v

    lines = [
        "// Auto-generated by scripts/extract-wx78-circuits.py — DO NOT EDIT MANUALLY",
        "// Source: wx78_moduledefs.lua, tuning.lua, ko.po (STRINGS.NAMES / STRINGS.RECIPE_DESC)",
        "",
        "type Names = readonly [en: string, ko: string];",
        "",
        "export interface CircuitDef {",
        '  type: "alpha" | "beta" | "gamma";',
        "  slots: number;",
        "  name: Names;",
        "  desc: Names;",
        "  /** 스캔하면 제작법을 알려 주는 대상 [prefab, 얻을 수 있는 생체 데이터 최대치] */",
        "  scan: readonly (readonly [prefab: string, data: number])[];",
        "}",
        "",
        "export const circuitDefs: Record<string, CircuitDef> = {",
    ]
    for name, m in mods.items():
        id_ = f"wx78module_{name}"
        lines.append(f"  {id_}: {{ type: {q(m['type'])}, slots: {m['slots']}, name: {q(name_of(id_))}, "
                     f"desc: {q(list(descs[id_.upper()]))}, scan: {q(m['scan'])} }},")
    lines += ["};", "", "/** 스캔 대상 prefab → 이름 */", "export const scanTargetNames: Record<string, Names> = {"]
    for prefab in dict.fromkeys(p for m in mods.values() for p, _ in m["scan"]):
        lines.append(f"  {prefab}: {q(name_of(prefab))},")
    lines += ["};", "", "/** tuning.lua 의 WX78_* 와 SKILLS.WX78.* (접두어 WX78_ 는 뺐다) */", "export const circuitTuning = {"]
    lines += [f"  {k}: {num(v)}," for k, v in tuning.items()]
    lines += ["} as const;", ""]
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"✓ {OUT.relative_to(names_mod.ROOT)}: 회로 {len(mods)}개")


if __name__ == "__main__":
    main()
