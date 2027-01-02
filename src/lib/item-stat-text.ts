import { scrapbookStats, type ScrapbookStats } from "@/data/scrapbook-stats";
import { fuelAmount } from "@/lib/fuel-amount";
import { ELECTRIC_MULT } from "@/lib/gear-compare";
import { WEAPON_CONDITION_LABELS } from "@/lib/weapon-conditions";
import { pp } from "@/lib/seo-text";

/**
 * 제작 아이템 페이지의 수치 문장·FAQ·메타 설명 (#251). 수치는 전부 게임 스크랩북(`scrapbook-stats.ts`)에서 온다.
 * 같은 페이지의 표(`ItemStatsPanel`)와 숫자가 달라 보이면 안 되므로 내림·반올림 규칙을 표와 같게 둔다.
 * 사람이 들고 쓰는 것(`type: "item"`)만 다룬다 — 구조물·음식·생물은 문장을 내지 않는다.
 */

type Lang = "en" | "ko";

const DAY = 480;
/** "한 대에 얼마" 질문이 성립하는 분류. 안장·가시 갑옷·함정·풍선의 피해는 휘두르는 피해가 아니다 */
const HITTING = new Set(["weapon", "tool", "slingshotammo", "pocketwatch"]);
/** 스크랩북 분류가 무기지만 물고기 밥 */
const NOT_HITTING = new Set(["chum"]);
/** 연회 음식의 "횟수"는 식탁에서 먹는 시간(wintersfeastcookedfoods.lua)이라 문장으로 옮기면 틀린 말이 된다 */
const SKIP_SUBCAT = new Set(["wintersfeastfood"]);
const floor = (v: number | string) => (typeof v === "number" ? String(Math.floor(v)) : v);
const trim = (n: number, digits: number) => String(Number(n.toFixed(digits)));
const plural = (n: string, unit: string) => `${n} ${unit}${n === "1" ? "" : "s"}`;

function days(seconds: number, lang: Lang): string {
  const d = trim(seconds / DAY, 1);
  return lang === "ko" ? `${d}일` : plural(d, "day");
}

/** 75 → "1분 15초", 2880 → "6일(48분)". 표는 한 시간 미만을 분으로 적으므로 하루가 넘으면 둘 다 적는다 */
function duration(seconds: number, lang: Lang): string {
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  const clock =
    lang === "ko"
      ? [m && `${m}분`, s && `${s}초`].filter(Boolean).join(" ")
      : [m && plural(String(m), "minute"), s && plural(String(s), "second")].filter(Boolean).join(" ");
  if (total < DAY) return clock;
  return lang === "ko" ? `${days(total, lang)}(${clock})` : `${days(total, lang)} (${clock})`;
}

interface Facts {
  damage?: string;
  planar?: string;
  /** 조건부 최대 피해 — 조건 이름을 모르면 싣지 않는다 */
  damageMax?: { value: string; when: string };
  armor?: string;
  absorb?: string;
  planarDefense?: string;
  uses?: string;
  lasts?: string;
  spoils?: string;
  waterproof?: string;
  insulation?: { value: string; summer: boolean };
  sanity?: string;
}

function factsOf(id: string, s: ScrapbookStats, lang: Lang): Facts {
  const dmg = s.weapondamage ?? s.damage;
  const cond = WEAPON_CONDITION_LABELS[id];
  const perMin = s.dapperness ? Number((s.dapperness * 60).toFixed(2)) : 0;
  const fuel = fuelAmount(s);
  return {
    damage: dmg ? floor(dmg) : undefined,
    planar: s.planardamage ? `${Math.floor(s.planardamage)}${s.planardamage_max != null ? `–${s.planardamage_max}` : ""}` : undefined,
    damageMax: s.weapondamage_max != null && cond ? { value: floor(s.weapondamage_max), when: cond[lang] } : undefined,
    armor: s.armor ? floor(s.armor) : undefined,
    absorb: s.absorb_percent ? `${Math.round(s.absorb_percent * 100)}%` : undefined,
    planarDefense: s.armor_planardefense ? String(s.armor_planardefense) : undefined,
    uses: s.finiteuses ? floor(s.finiteuses) : fuel && s.fueleduses ? floor(fuel) : undefined,
    lasts: fuel && !s.fueleduses ? duration(fuel, lang) : undefined,
    spoils: s.perishable ? days(s.perishable, lang) : undefined,
    waterproof: s.waterproofer ? `${Math.round(s.waterproofer * 100)}%` : undefined,
    insulation: s.insulator ? { value: String(s.insulator), summer: s.insulator_type === "summer" } : undefined,
    sanity: perMin ? `${perMin > 0 ? "+" : ""}${perMin}` : undefined,
  };
}

function bitsOf(f: Facts, lang: Lang): string[] {
  const ko = lang === "ko";
  const bits = [
    f.damage && (ko ? `공격력 ${f.damage}` : `${f.damage} damage`),
    f.planar && (ko ? `차원 피해 ${f.planar}` : `${f.planar} planar damage`),
    f.damageMax && (ko ? `최대 공격력 ${f.damageMax.value}(${f.damageMax.when})` : `up to ${f.damageMax.value} damage (${f.damageMax.when})`),
    f.absorb && (ko ? `방어율 ${f.absorb}` : `${f.absorb} damage absorption`),
    f.armor && (ko ? `방어력 ${f.armor}` : `${f.armor} armor`),
    f.planarDefense && (ko ? `차원 방어 ${f.planarDefense}` : `${f.planarDefense} planar defense`),
    f.uses && (ko ? `내구도 ${f.uses}회` : plural(f.uses, "use")),
    f.lasts && (ko ? `지속 시간 ${f.lasts}` : `a duration of ${f.lasts}`),
    f.spoils && (ko ? `부패까지 ${f.spoils}` : `a spoil time of ${f.spoils}`),
    f.waterproof && (ko ? `방수 ${f.waterproof}` : `${f.waterproof} waterproofing`),
    f.insulation &&
      (ko
        ? `${f.insulation.summer ? "내열" : "보온"} ${f.insulation.value}`
        : `${f.insulation.value} ${f.insulation.summer ? "summer" : "winter"} insulation`),
    f.sanity && (ko ? `분당 정신력 ${f.sanity}` : `${f.sanity} sanity per minute`),
  ];
  return bits.filter((b): b is string => !!b);
}

function joinEn(bits: string[]): string {
  return bits.length < 3 ? bits.join(" and ") : `${bits.slice(0, -1).join(", ")}, and ${bits[bits.length - 1]}`;
}

export interface ItemStatText {
  /** 본문 한 문장 */
  sentence: string;
  /** 메타 설명용 짧은 표기 */
  short: string;
  faq: { question: string; answer: string }[];
}

/** 수치가 하나도 없으면 undefined — 문장을 지어내지 않는다 */
export function itemStatText(scrapbookId: string | undefined, name: string, lang: Lang): ItemStatText | undefined {
  const s = scrapbookId ? scrapbookStats[scrapbookId] : undefined;
  if (!scrapbookId || !s || s.type !== "item" || SKIP_SUBCAT.has(s.subcat ?? "")) return undefined;
  const f = factsOf(scrapbookId, s, lang);
  const bits = bitsOf(f, lang);
  if (bits.length === 0) return undefined;

  const faq: ItemStatText["faq"] = [];
  const hits = (f.damage || f.planar) && HITTING.has(s.subcat ?? "") && !NOT_HITTING.has(scrapbookId);
  const electric = ELECTRIC_MULT[scrapbookId];
  // 신선도에 따라 절반까지 — scripts/check-gear-rules.py 가 hambat.lua 와 대조한다
  const rots = scrapbookId === "hambat";
  if (lang === "ko") {
    if (hits) {
      const hit = [f.damage && `공격력은 ${f.damage}`, f.planar && `차원 피해는 ${f.planar}`].filter(Boolean).join(", ");
      faq.push({
        question: `${name}의 공격력은 얼마인가요?`,
        answer: `${name}의 ${hit}입니다.${f.damageMax ? ` 최대 공격력은 ${f.damageMax.value}입니다(${f.damageMax.when}).` : ""}${electric ? ` 전기 피해라서 마른 적에게는 ${electric.dry}배, 젖은 적에게는 ${electric.wet}배로 들어갑니다.` : ""}${rots ? " 상할수록 약해져 절반까지 떨어집니다." : ""}`,
      });
    }
    if (f.absorb && f.armor) {
      faq.push({
        question: `${name}의 방어율은 얼마인가요?`,
        answer: `${pp(name, "은", "는")} 피해의 ${f.absorb}를 막고, 방어력(내구도)은 ${f.armor}입니다.${f.planarDefense ? ` 차원 방어는 ${f.planarDefense}입니다.` : ""}`,
      });
    }
    const life = [
      f.uses && `내구도는 ${f.uses}회입니다.`,
      f.lasts && `지속 시간은 ${f.lasts}입니다.`,
      f.spoils && `${f.spoils} 뒤에 부패합니다.`,
      s.sewable && "바느질로 수선할 수 있습니다.",
    ].filter(Boolean);
    if (f.uses || f.lasts || f.spoils) {
      faq.push({ question: `${pp(name, "은", "는")} 얼마나 오래 쓸 수 있나요?`, answer: life.join(" ") });
    }
    return { sentence: `인게임 스크랩북 기준 ${name}의 수치는 ${bits.join(", ")}입니다.`, short: `${bits.join(", ")}.`, faq };
  }

  if (hits) {
    const hit = [f.damage && `${f.damage} damage`, f.planar && `${f.planar} planar damage`].filter(Boolean).join(" plus ");
    faq.push({
      question: `How much damage does ${name} do in DST?`,
      answer: `${name} does ${hit} per hit.${f.damageMax ? ` It goes up to ${f.damageMax.value} (${f.damageMax.when}).` : ""}${electric ? ` The damage is electric, so it is multiplied by ${electric.dry} against dry targets and ${electric.wet} against wet ones.` : ""}${rots ? " It gets weaker as it spoils, down to half." : ""}`,
    });
  }
  if (f.absorb && f.armor) {
    faq.push({
      question: `How much damage does ${name} absorb?`,
      answer: `${name} absorbs ${f.absorb} of incoming damage and has ${f.armor} armor durability.${f.planarDefense ? ` It also gives ${f.planarDefense} planar defense.` : ""}`,
    });
  }
  const life = [
    f.uses && `${name} has ${plural(f.uses, "use")}.`,
    f.lasts && `${name} lasts ${f.lasts}.`,
    f.spoils && `${name} spoils in ${f.spoils}.`,
    s.sewable && "It can be repaired by sewing.",
  ].filter(Boolean);
  if (f.uses || f.lasts || f.spoils) {
    faq.push({ question: `How long does ${name} last in DST?`, answer: life.join(" ") });
  }
  const list = joinEn(bits);
  return { sentence: `The in-game Scrapbook lists ${name} at ${list}.`, short: `${list.charAt(0).toUpperCase()}${list.slice(1)}.`, faq };
}
