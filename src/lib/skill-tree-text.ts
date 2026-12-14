import { allItems } from "@/data/items";
import { getItemsBySkill } from "@/data/skill-trees/skill-items";
import { groupTranslations, lockTranslations, skillTranslations } from "@/data/skill-trees/translations";
import type { CharacterSkillTree, LockCondition, SkillNode } from "@/data/skill-trees/types";
import { t, type Locale, type TranslationKey } from "@/lib/i18n";
import type { CraftingItem } from "@/lib/types";

/**
 * 스킬 포인트(인게임 "통찰력") 한 점마다 드는 경험치 — `tuning.lua` SKILL_THRESHOLDS.
 * 경험치는 그 캐릭터로 하루(TOTAL_DAY_TIME)를 보낼 때마다 1 (`components/experiencecollector.lua`).
 * `scripts/check-skill-texts.py`가 게임 값과 대조한다.
 */
export const SKILL_POINT_XP = [3, 3, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];
export const MAX_SKILL_POINTS = SKILL_POINT_XP.length;
export const MAX_SKILL_XP = SKILL_POINT_XP.reduce((a, b) => a + b, 0);

/** 잠금 노드 id와 게임 문구 키가 다른 것 — 게임 `skilltree_<캐릭터>.lua`의 `desc` 키 */
const LOCK_TEXT_KEYS: Record<string, string> = {
  wilson_torch_lock_1: "wilson_torch_1_lock",
  wilson_beard_lock_1: "wilson_beard_1_lock",
  willow_bernie_lock_2: "willow_bernie_double_lock",
  wortox_lifebringer_lock: "wortox_nice_lock",
  wortox_soulprotector_lock: "wortox_nice_lock",
  wortox_souldecoy_lock: "wortox_naughty_lock",
  wortox_thief_lock: "wortox_naughty_lock",
};

function genericLockLabel(lock: LockCondition, locale: Locale): string {
  switch (lock.type) {
    case "skill_count":
      return t(locale, "skills_gate_skill_count" as TranslationKey).replace("{count}", String(lock.count));
    case "total_skills":
      return t(locale, "skills_gate_total_skills" as TranslationKey).replace("{count}", String(lock.count));
    case "boss_kill":
      return lock.boss === "fuelweaver"
        ? t(locale, "skills_gate_boss_fuelweaver" as TranslationKey)
        : t(locale, "skills_gate_boss_celestialchampion" as TranslationKey);
    case "no_opposing_faction":
      return lock.faction === "lunar"
        ? t(locale, "skills_gate_no_shadow" as TranslationKey)
        : t(locale, "skills_gate_no_lunar" as TranslationKey);
    case "manual":
    case "disabled":
      return locale === "ko" ? lock.desc_ko : lock.desc_en;
    default:
      return "";
  }
}

/** 잠금 조건 문구. 게임 문구가 있으면 그것, 없으면 조건에서 만든 일반 문구 */
export function lockLabel(lock: LockCondition, locale: Locale, lockId?: string): string {
  const tr = lockId ? lockTranslations[LOCK_TEXT_KEYS[lockId] ?? lockId] : undefined;
  if (tr) return locale === "ko" ? tr.ko : tr.en;
  return genericLockLabel(lock, locale);
}

const titleCase = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

/** 갈래 이름. 영문은 게임 표기가 전부 대문자라 문장에 넣기 좋게 첫 글자만 대문자로 */
export function branchName(groupId: string, locale: Locale): string {
  const tr = groupTranslations[groupId];
  if (locale === "ko") return tr?.ko ?? tr?.en ?? groupId;
  return titleCase(tr?.en ?? groupId);
}

export function skillTitle(id: string, locale: Locale): string {
  const title = skillTranslations[id]?.title;
  return (locale === "ko" ? title?.ko : undefined) ?? title?.en ?? id;
}

export interface SkillEntry {
  node: SkillNode;
  /** 먼저 배워야 하는 스킬. 바깥 배열은 전부, 안쪽 배열은 그중 하나 */
  requires: string[][];
  /** 잠금 조건 문구 */
  conditions: string[];
  /** 배우면 만들 수 있는 아이템 */
  items: CraftingItem[];
}

export interface SkillBranch {
  id: string;
  name: string;
  color: string;
  skills: SkillEntry[];
}

/** 스킬 수로 여는 잠금인데 게임 문구가 "왼쪽 가지 스킬"처럼 화면 위치로만 말할 때(웜우드) — 세는 갈래를 적는다 */
function skillCountLabel(tree: CharacterSkillTree, lock: LockCondition & { type: "skill_count" }, locale: Locale): string {
  const counted = tree.nodes.filter((n) => n.icon && n.tags?.includes(lock.tag));
  const groups = [...new Set(counted.map((n) => n.group))];
  if (groups.length !== 1) return genericLockLabel(lock, locale);
  const branch = branchName(groups[0], locale);
  const excluded = tree.nodes
    .filter((n) => n.icon && n.group === groups[0] && !n.tags?.includes(lock.tag))
    .map((n) => skillTitle(n.id, locale));
  if (locale === "ko") {
    return `${branch} 스킬 ${lock.count}개를 습득하세요.${excluded.length ? ` (${excluded.join(", ")} 제외)` : ""}`;
  }
  return `Learn ${lock.count} ${branch} skills to unlock.${excluded.length ? ` (${excluded.join(", ")} not counted)` : ""}`;
}

/**
 * 스킬트리 전체를 갈래별로 — 스킬마다 선행 스킬·잠금 조건·해금 아이템을 붙인다.
 * 이름이 같은 갈래(웜우드의 친화 둘)는 하나로 합친다.
 */
export function skillBranches(tree: CharacterSkillTree, locale: Locale): SkillBranch[] {
  const byId = new Map(tree.nodes.map((n) => [n.id, n]));
  const parents = new Map<string, string[]>();
  for (const n of tree.nodes) {
    for (const child of n.connects ?? []) parents.set(child, [...(parents.get(child) ?? []), n.id]);
  }

  const collect = (node: SkillNode, entry: SkillEntry, seen: Set<string>) => {
    const parentNodes = (parents.get(node.id) ?? []).map((id) => byId.get(id)!);
    const skills = parentNodes.filter((n) => n.icon).map((n) => n.id);
    if (skills.length) entry.requires.push(skills);
    const lockIds = new Set([...parentNodes.filter((n) => !n.icon).map((n) => n.id), ...(node.locks ?? [])]);
    for (const id of lockIds) {
      const lock = byId.get(id);
      if (!lock || seen.has(id)) continue;
      seen.add(id);
      if (lock.icon) {
        entry.requires.push([id]);
        continue;
      }
      if (lock.lockType) {
        const hasText = !!lockTranslations[LOCK_TEXT_KEYS[id] ?? id];
        const label = lock.lockType.type === "skill_count" && !hasText
          ? skillCountLabel(tree, lock.lockType, locale)
          : lockLabel(lock.lockType, locale, id);
        if (label && !entry.conditions.includes(label)) entry.conditions.push(label);
        if (lock.lockType.type === "compound") {
          for (const skill of lock.lockType.required_skills ?? []) {
            if (!entry.requires.some((anyOf) => anyOf.length === 1 && anyOf[0] === skill)) entry.requires.push([skill]);
          }
        }
      }
      collect(lock, entry, seen);
    }
  };

  const branches: SkillBranch[] = [];
  for (const group of tree.groups) {
    const skills = tree.nodes
      .filter((n) => n.icon && n.group === group.id)
      .map((node) => {
        const ids = new Set(getItemsBySkill(node.id));
        const entry: SkillEntry = { node, requires: [], conditions: [], items: allItems.filter((i) => ids.has(i.id)) };
        collect(node, entry, new Set());
        return entry;
      });
    if (!skills.length) continue;
    const name = branchName(group.id, locale);
    const same = branches.find((b) => b.name === name);
    if (same) same.skills.push(...skills);
    else branches.push({ id: group.id, name, color: group.color, skills });
  }
  return branches;
}
