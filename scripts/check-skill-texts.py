#!/usr/bin/env python3
"""
스킬트리 문구(src/data/skill-trees/translations.ts)를 게임 문구와 대조한다 (#217).

- 스킬: skilltree_<캐릭터>.lua 의 title·desc 가 가리키는 STRINGS.SKILLTREE 키 → ko.po 의 msgid(en)·msgstr(ko)
- 잠금 조건: 같은 이름의 *_DESC 키. 한 잠금을 여러 조건으로 나눠 적은 것(SPLIT_LOCKS)은 게임 문구의 한 줄이어야 한다
- 스킬 포인트: tuning.lua SKILL_THRESHOLDS ↔ src/lib/skill-tree-text.ts SKILL_POINT_XP

다르면 exit 1. `--fix` 는 스킬의 title·desc 만 게임 문구로 바꿔 쓴다 (잠금·포인트는 게임 코드를 다시 읽고 손으로).

Usage: python3 scripts/check-skill-texts.py [--fix]  (bash scripts/sync-game-data.sh 가 호출)
"""

import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = Path(os.environ.get("DST_SNAPSHOT", Path.home() / "dst-game-snapshot"))
TRANSLATIONS = ROOT / "src/data/skill-trees/translations.ts"
STR = r'"((?:[^"\\]|\\.)*)"'
ENTRY = re.compile(
    rf'^(  "?([\w-]+)"?: \{{\n    title: \{{ en: ){STR}(, ko: ){STR}( \}},\n    desc: \{{ en: ){STR}(, ko: ){STR}( \}})', re.M
)
# 게임은 한 문구에 조건 여럿을 적는데 사이트는 잠금 노드를 나눠 하나씩 보여 준다
SPLIT_LOCKS = {
    "walter_ammo_lunar_lock", "walter_ammo_shadow_lock", "walter_woby_lunar_lock", "walter_woby_shadow_lock",
    "willow_allegiance_lock_1", "willow_allegiance_lock_4",
    "wx78_allegiance_lunar_lock_1", "wx78_shadow_allegiance_lock_1",
}


def game_strings() -> dict[str, tuple[str, str]]:
    """STRINGS.SKILLTREE 키(마지막 조각) → (en, ko). 값은 이스케이프된 그대로 — TS 문자열과 같은 표기다"""
    text = (SNAPSHOT / "ko.po").read_text(encoding="utf-8")
    quoted = rf'((?:{STR.replace("(", "(?:", 1)}\s*)+)'
    out: dict[str, tuple[str, str]] = {}
    for m in re.finditer(rf'msgctxt "STRINGS\.SKILLTREE\.([\w.]+)"\s*\nmsgid {quoted}msgstr {quoted}', text):
        key = m[1].split(".")[-1]
        value = tuple("".join(re.findall(STR, part)) for part in (m[2], m[3]))
        assert out.get(key, value) == value, f"같은 키에 다른 문구: {key}"
        out[key] = value  # type: ignore[assignment]
    assert len(out) > 500, f"ko.po 파싱 결과가 너무 적다 ({len(out)})"
    return out


def skill_keys() -> dict[str, dict[str, str]]:
    """스킬 id → {title, desc} 가 가리키는 문자열 키 (명시하지 않은 스킬은 게임도 <ID>_TITLE/_DESC 를 쓴다)"""
    out: dict[str, dict[str, str]] = {}
    for path in sorted((SNAPSHOT / "scripts/prefabs").glob("skilltree_*.lua")):
        current = None
        for line in path.read_text(encoding="utf-8").splitlines():
            if m := re.match(r"\s*(?:\[\")?([a-z][a-z0-9_]+)(?:\"\])?\s*=\s*\{\s*(?:--.*)?$", line):
                current = m[1]
            elif current and (m := re.match(r"\s*(title|desc)\s*=\s*(?:STRINGS\.SKILLTREE|SKILLTREESTRINGS)\.([\w.]+)", line)):
                out.setdefault(current, {}).setdefault(m[1], m[2].split(".")[-1])
    return out


def main() -> None:
    strings, keys = game_strings(), skill_keys()
    text = TRANSLATIONS.read_text(encoding="utf-8")
    skills_part = text[: text.index("export const groupTranslations")]
    wrong: list[str] = []
    missing: list[str] = []
    count = 0

    def visit(m: re.Match[str]) -> str:
        nonlocal count
        count += 1
        skill = m[2]
        ref = keys.get(skill, {})
        title = strings.get(ref.get("title", f"{skill.upper()}_TITLE"))
        desc = strings.get(ref.get("desc", f"{skill.upper()}_DESC"))
        if not title or not desc:
            missing.append(skill)
            return m[0]
        if (m[3], m[5], m[7], m[9]) == (*title, *desc):
            return m[0]
        for cur, game in zip((m[3], m[5], m[7], m[9]), (*title, *desc)):
            if cur != game:
                wrong.append(f"  {skill}: {cur!r} → 게임 {game!r}")
        return f'{m[1]}"{title[0]}"{m[4]}"{title[1]}"{m[6]}"{desc[0]}"{m[8]}"{desc[1]}"{m[10]}'

    fixed = ENTRY.sub(visit, skills_part)
    expected = len(re.findall(r"^    title: \{", skills_part, re.M))
    assert count == expected and count > 280, f"translations.ts 파싱이 어긋났다 ({count}/{expected})"

    problems: list[str] = []
    if wrong and "--fix" in sys.argv:
        TRANSLATIONS.write_text(fixed + text[len(skills_part):], encoding="utf-8")
        print("\n".join(wrong))
        print(f"✓ 스킬 문구 {len(wrong)}개를 게임 문구로 바꿨다")
    elif wrong:
        problems += wrong + [f"✗ 스킬 문구가 게임과 다른 것 {len(wrong)}개 — --fix 로 고친다"]
    used = set(re.findall(r'\{ id: "([\w-]+)"', "".join(
        p.read_text(encoding="utf-8") for p in TRANSLATIONS.parent.glob("*.ts") if p != TRANSLATIONS)))
    used |= set(re.findall(r'^\s+id: "([\w-]+)"', "".join(
        p.read_text(encoding="utf-8") for p in TRANSLATIONS.parent.glob("*.ts") if p != TRANSLATIONS), re.M))
    lost = [s for s in missing if s in used]
    if lost:
        problems.append(f"✗ 게임 문구를 찾지 못한 스킬: {', '.join(lost)}")

    locks = 0
    for lock, en, ko in re.findall(rf"^  (\w+): \{{ en: {STR}, ko: {STR} \}}", text[text.index("const lockTranslations"):], re.M):
        game = strings.get(f"{lock.upper()}_DESC")
        if not game:
            continue
        locks += 1
        if lock in SPLIT_LOCKS:
            ok = en.rstrip(".") in game[0]
        else:
            ok = (en, ko) == game
        if not ok:
            problems.append(f"✗ 잠금 {lock}: {en!r} / {ko!r} → 게임 {game!r}")
    assert locks > 30, f"잠금 문구 파싱 결과가 너무 적다 ({locks})"

    tuning = (SNAPSHOT / "scripts/tuning.lua").read_text(encoding="utf-8")
    block = re.search(r"SKILL_THRESHOLDS\s*=\s*\{(.*?)\n\s*\},", tuning, re.S)
    assert block, "tuning.lua 에 SKILL_THRESHOLDS 가 없다"
    game_xp = [int(m[1]) for line in block[1].splitlines() if (m := re.match(r"\s*(\d+),", line))]
    site = re.search(r"SKILL_POINT_XP = \[([\d, ]+)\]", (ROOT / "src/lib/skill-tree-text.ts").read_text(encoding="utf-8"))
    assert site, "skill-tree-text.ts 에 SKILL_POINT_XP 가 없다"
    site_xp = [int(x) for x in site[1].split(",")]
    if game_xp != site_xp:
        problems.append(f"✗ 스킬 포인트 경험치: 사이트 {site_xp} → 게임 {game_xp}")

    if problems:
        print("\n".join(problems))
        sys.exit(1)
    print(f"✓ 스킬 문구 {count}개·잠금 {locks}개·스킬 포인트 {len(site_xp)}점이 게임과 일치"
          + (f" (화면에 안 쓰는 옛 항목 {len(missing)}개는 제외)" if missing else ""))


if __name__ == "__main__":
    main()
