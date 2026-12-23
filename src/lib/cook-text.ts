/**
 * 요리 조건·조리 도구·특수 효과를 화면 글자로 바꾸는 곳 (#227).
 * 요리 탭(CookingApp)과 요리 SEO 페이지(FoodPageContent, seo-text)가 같이 쓴다.
 */
import type { CookingStation } from "@/data/recipes";
import { cookpotIngredients } from "@/data/cookpot-ingredients";
import { t, type Locale, type TranslationKey } from "@/lib/i18n";

// ── 조건 문자열 (`recipes.ts`의 requirements) ─────────────────────────────

/** Ingredient lookup by display name (from cookpot-ingredients — single source of truth) */
export const ingredientByName = new Map(cookpotIngredients.map((ing) => [ing.name, ing]));
// Aliases for requirement names that differ from canonical ingredient names.
// Each alias points the requirement string used in recipes.ts to the matching
// cookpot ingredient, so ItemSlot resolves an icon + Korean label instead of "?".
ingredientByName.set("Kelp", ingredientByName.get("Kelp Fronds")!);
ingredientByName.set("Lichen", ingredientByName.get("Cut Lichen")!);
ingredientByName.set("Moleworm", ingredientByName.get("Naked Mole Bat")!);
ingredientByName.set("Acorn", ingredientByName.get("Birchnut")!);
ingredientByName.set("Small Fish", ingredientByName.get("Small Fish Morsel")!);   // fishmeat_small
ingredientByName.set("Small Meat", ingredientByName.get("Morsel")!);              // smallmeat

/** Tag-only translations (ingredient translations come from cookpot-ingredients) */
const reqTagTranslations: Record<string, Record<string, string>> = {
  ko: {
    "Meat": "고기", "Veggie": "채소", "Fruit": "과일", "Fish": "생선",
    "Egg": "알", "Sweetener": "감미료", "Monster": "괴물", "Inedible": "못먹는것",
    "Frozen": "얼음", "Dairy": "유제품", "Fat": "지방", "Seed": "씨앗", "Seeds": "씨앗",
    "Magic": "마법",
  },
};

export function translateReq(text: string, locale: Locale): string {
  if (locale === "en") return text;
  // 1. cookpot-ingredients에서 재료 이름 찾기
  const ing = ingredientByName.get(text);
  if (ing?.nameKo && locale === "ko") return ing.nameKo;
  // 2. 태그 번역 폴백
  return reqTagTranslations[locale]?.[text] ?? text;
}

/** Parse a single requirement entry like "Meat ≥ 3" or "Asparagus ×2" into name + badge */
export function parseReqEntry(text: string): { name: string; badge?: string } {
  // Strip parenthetical notes like "(or Lesser ×2)"
  const clean = text.replace(/\s*\(.*?\)\s*/, " ").trim();
  // Handle "Name ≥ 0.5 or AltName" → split into "Name / AltName" with badge
  const orMatch = clean.match(/^(.+?)\s*(×|≥|>|<|≤)\s*(\d+(?:\.\d+)?)\s+or\s+(.+)$/i);
  if (orMatch) {
    const op = orMatch[2];
    const badge = op === "×" ? orMatch[3] : `${op}${orMatch[3]}`;
    return { name: `${orMatch[1].trim()} / ${orMatch[4].trim()}`, badge };
  }
  // Match patterns: "Name ×2", "Name ≥ 3", "Name > 2", "Name < 1", "Name ≤ 1"
  const m = clean.match(/^(.+?)\s*(×|≥|>|<|≤)\s*(\d+(?:\.\d+)?)$/);
  if (m) {
    const op = m[2];
    return { name: m[1].trim(), badge: op === "×" ? m[3] : `${op}${m[3]}` };
  }
  return { name: clean };
}

const OP_KO: Record<string, string> = { "≥": "이상", ">": "초과", "<": "미만", "≤": "이하" };

/** 조건 한 덩이("Fish ≥ 1.5", "Small Fish / Eel ×1")를 한국어로 */
function reqTermKo(term: string): string {
  const m = term.trim().match(/^(.+?)(?:\s*(×|≥|>|<|≤)\s*(\d+(?:\.\d+)?))?$/)!;
  const [, names, op, value] = m;
  // 비교 조건은 태그 합계다 — "Egg ≥ 3"은 재료 '달걀'이 아니라 태그 '알'
  const isTag = op !== "×";
  const label = names
    .split(/\s*\/\s*/)
    .map((n) => (isTag && reqTagTranslations.ko[n]) || translateReq(n === "Lesser" ? "Lesser Glow Berry" : n, "ko"))
    .join(" 또는 ");
  if (!op) return label;
  return op === "×" ? `${label} ×${value}` : `${label} ${value} ${OP_KO[op]}`;
}

/** 조건 전체를 한국어로 — 들어가야 하는 것과 넣으면 안 되는 것 */
export function requirementsKo(requirements: string): { needed: string; excluded: string } {
  if (requirements === "Anything (default)") {
    return { needed: "다른 요리의 조건에 맞지 않는 조합", excluded: "" };
  }
  const needed: string[] = [];
  const excluded: string[] = [];
  for (const entry of requirements.split(",").map((s) => s.trim()).filter(Boolean)) {
    if (entry.startsWith("No ")) {
      excluded.push(reqTermKo(entry.slice(3)));
      continue;
    }
    const note = entry.match(/^(.+?)\s*\(or (.+)\)$/);
    if (note) needed.push(`${reqTermKo(note[1])} (또는 ${reqTermKo(note[2])})`);
    else needed.push(entry.split(/\s+or\s+/).map(reqTermKo).join(" 또는 "));
  }
  return { needed: needed.join(", "), excluded: excluded.join(", ") };
}

// ── 조리 도구 ─────────────────────────────────────────────────────────────

interface StationText {
  label: string;
  /** 페이지 제목에서 이름 뒤에 붙는 말 */
  title: string;
  /** "X는 … {made} 요리입니다" / "X is a dish {made} …" */
  made: string;
  /** 조리하라는 한 문장 */
  action: string;
}

/** 요리마다 만드는 곳이 다르다 — 육포·구운 당근은 요리솥 요리가 아니다 */
export const COOK_STATION: Record<CookingStation, { image: string; en: StationText; ko: StationText }> = {
  cookpot: {
    image: "cookpot.png",
    en: { label: "Crock Pot", title: "Crock Pot Recipe", made: "that can be cooked in the Crock Pot", action: "Cook it in a Crock Pot." },
    ko: { label: "요리솥", title: "요리솥 레시피", made: "요리솥으로 만들 수 있는", action: "요리솥에서 조리하세요." },
  },
  portablecookpot: {
    image: "portablecookpot_item.png",
    en: { label: "Portable Crock Pot", title: "Crock Pot Recipe", made: "that can be cooked in the Portable Crock Pot", action: "Cook it in a Portable Crock Pot." },
    ko: { label: "휴대용 요리솥", title: "휴대용 요리솥 레시피", made: "휴대용 요리솥으로 만들 수 있는", action: "휴대용 요리솥에서 조리하세요." },
  },
  campfire: {
    image: "campfire.png",
    en: { label: "Campfire", title: "Campfire Cooking", made: "cooked over a fire", action: "Cook it over a Campfire." },
    ko: { label: "모닥불", title: "모닥불 구이", made: "모닥불에 구워 만드는", action: "모닥불에 구우세요." },
  },
  dryingrack: {
    image: "meatrack.png",
    en: { label: "Drying Rack", title: "Drying Rack Recipe", made: "made by drying food on a Drying Rack", action: "Hang it on a Drying Rack." },
    ko: { label: "건조대", title: "건조대 레시피", made: "건조대에 말려 만드는", action: "건조대에 걸어 말리세요." },
  },
  teashop: {
    image: "hermitcrab_teashop.png",
    en: { label: "Pearl's Tea Shop", title: "Pearl's Tea Shop Recipe", made: "made at Pearl's Tea Shop", action: "Get it at Pearl's Tea Shop." },
    ko: { label: "진주네 찻집", title: "진주네 찻집 레시피", made: "진주네 찻집에서 만드는", action: "진주네 찻집에서 만들 수 있습니다." },
  },
};

// ── 특수 효과 ─────────────────────────────────────────────────────────────

export function effectLabel(effect: string, locale: Locale): string {
  const key = `effect_${effect}` as TranslationKey;
  const label = t(locale, key);
  return label !== key ? label : effect;
}
