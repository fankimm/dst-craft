import Link from "next/link";
import { characters } from "@/data/characters";
import { itemNames } from "@/data/item-names";
import { AdSlot } from "@/components/ads/AdSlot";
import { itemHref } from "@/lib/catalog-slug";
import {
  baseHit,
  bodyArmor,
  ELECTRIC_MULT,
  headArmor,
  meleeWeapons,
  rangedWeapons,
  shields,
  slingshotAmmo,
  TOOL_DAMAGE_FLOOR,
  tools,
  type Gear,
  type GearKind,
} from "@/lib/gear-compare";
import { pp } from "@/lib/seo-text";
import { WEAPON_CONDITION_LABELS } from "@/lib/weapon-conditions";
import { L, type SeoLang } from "./labels";
import { Breadcrumb } from "./Breadcrumb";
import { JsonLd } from "./JsonLd";
import { DataSourceNote, FaqSection, faqLd, itemListLd, type FaqEntry } from "./list-schema";

/**
 * `/weapons`, `/armor` (+ `/ko`) — 무기·방어구 수치 비교표 (#242).
 * 수치와 설명은 스크랩북, 대상·정렬은 `lib/gear-compare.ts`. 규칙 문장은 게임 코드에서 확인한 것만 적고
 * `scripts/check-gear-rules.py`가 그 코드가 그대로인지 본다.
 */

const SITE_URL = "https://www.dstcraft.com";
const DAY = 480;

const T = {
  item: { en: "Item", ko: "아이템" },
  damage: { en: "Damage", ko: "공격력" },
  durability: { en: "Durability", ko: "내구도" },
  absorb: { en: "Absorbs", ko: "방어율" },
  planarDef: { en: "Planar defense", ko: "차원 방어" },
  planar: { en: "planar", ko: "차원" },
  wet: { en: "vs wet target", ko: "젖은 적에게" },
  singleUse: { en: "Single use", ko: "1회용" },
  notCraftable: { en: "Not craftable", ko: "제작 불가" },
  range: { en: "Range", ko: "사거리" },
  waterproof: { en: "Waterproof", ko: "방수" },
  warm: { en: "Insulation", ko: "보온" },
  cool: { en: "Cooling", ko: "내열" },
  sanity: { en: "Sanity", ko: "정신력" },
};

interface Section {
  id: string;
  title: Record<SeoLang, string>;
  note?: Record<SeoLang, string>;
  list: Gear[];
  /** 내구도 칸이 의미 없는 표 (탄약은 전부 1회용, 도구의 내구도는 작업 횟수 기준) */
  hideDurability?: boolean;
}

const SECTIONS: Record<GearKind, Section[]> = {
  weapons: [
    { id: "melee", title: { en: "Melee Weapons", ko: "근접 무기" }, list: meleeWeapons },
    { id: "ranged", title: { en: "Ranged and Thrown Weapons", ko: "원거리·투척 무기" }, list: rangedWeapons },
    {
      id: "ammo",
      title: { en: "Slingshot Ammo", ko: "새총 탄약" },
      note: {
        en: "Only Walter can craft these. Damage is per shot.",
        ko: "월터만 만들 수 있습니다. 한 발의 공격력입니다.",
      },
      list: slingshotAmmo,
      hideDurability: true,
    },
    {
      id: "tools",
      title: { en: "Tools", ko: "도구" },
      note: {
        en: `Tools that deal more than ${TOOL_DAMAGE_FLOOR} damage. The rest deal ${TOOL_DAMAGE_FLOOR} or less.`,
        ko: `공격력이 ${TOOL_DAMAGE_FLOOR}보다 높은 도구입니다. 나머지 도구는 모두 ${TOOL_DAMAGE_FLOOR} 이하입니다.`,
      },
      list: tools,
      hideDurability: true,
    },
  ],
  armor: [
    { id: "body", title: { en: "Body Armor", ko: "갑옷" }, list: bodyArmor },
    { id: "head", title: { en: "Helmets", ko: "투구" }, list: headArmor },
    {
      id: "shields",
      title: { en: "Shields", ko: "방패" },
      note: { en: "Held in the hand slot and usable as weapons.", ko: "손에 들고, 무기로도 씁니다." },
      list: shields,
    },
  ],
};

const nameOf = (id: string, lang: SeoLang) => itemNames[id][lang === "ko" ? 1 : 0];
/** 소수 둘째 자리까지, 끝의 0은 뗀다. toFixed 가 28.9 × 1.5 = 43.349…를 43.35로 맞춘다 */
const num = (n: number) => String(Number((n + 1e-9).toFixed(2)));
const pct = (n: number) => `${Math.round(n * 100)}%`;
const listNames = (gear: Gear[], lang: SeoLang) => {
  const names = gear.map((g) => nameOf(g.id, lang));
  if (lang === "ko" || names.length < 2) return names.join(", ");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
};

function durability({ stats: s }: Gear, lang: SeoLang): string {
  const ko = lang === "ko";
  const uses = (n: number) => (ko ? `${Math.floor(n)}회` : `${Math.floor(n)} uses`);
  if (s.armor) return num(s.armor);
  if (s.finiteuses) return uses(s.finiteuses);
  if (s.fueledmax && s.fueledrate) {
    const t = s.fueledmax / s.fueledrate;
    if (s.fueleduses) return uses(t);
    return t < 120 ? (ko ? `${t}초` : `${t}s`) : ko ? `${num(t / 60)}분` : `${num(t / 60)} min`;
  }
  if (s.perishable) return ko ? `${num(s.perishable / DAY)}일 뒤 상함` : `Spoils in ${num(s.perishable / DAY)} days`;
  return s.stacksize ? T.singleUse[lang] : "—";
}

/** 이름 아래 작은 글씨: 만들 수 있는 사람, 사거리, 부가 능력 */
function tags({ stats: s, crafter, craftable }: Gear, kind: GearKind, lang: SeoLang): string[] {
  const out: string[] = [];
  const char = characters.find((c) => c.id === crafter);
  if (char) out.push(lang === "ko" ? `${char.nameKo} 제작` : `Crafted by ${char.name}`);
  else if (!craftable) out.push(T.notCraftable[lang]);
  if (kind === "weapons") {
    if (s.weaponrange) out.push(`${T.range[lang]} ${s.weaponrange}`);
    return out;
  }
  if (s.waterproofer) out.push(`${T.waterproof[lang]} ${pct(s.waterproofer)}`);
  if (s.insulator) out.push(`${T[s.insulator_type === "summer" ? "cool" : "warm"][lang]} ${s.insulator}`);
  if (s.dapperness) {
    const perMin = s.dapperness * 60;
    out.push(`${T.sanity[lang]} ${perMin > 0 ? "+" : ""}${num(perMin)}${lang === "ko" ? "/분" : "/min"}`);
  }
  return out;
}

function DamageCell({ gear, lang }: { gear: Gear; lang: SeoLang }) {
  const { id, stats: s } = gear;
  const base = s.weapondamage ?? 0;
  const electric = ELECTRIC_MULT[id];
  const planar = (n: number, max?: number) => `+${num(n)}${max ? `~${num(max)}` : ""} ${T.planar[lang]}`;
  const sub = "block text-[11px] sm:whitespace-nowrap font-normal leading-snug text-muted-foreground";
  const cond = WEAPON_CONDITION_LABELS[id]?.[lang];
  return (
    <>
      {(base > 0 || !s.planardamage) && num(base * (electric?.dry ?? 1))}
      {s.planardamage != null && (
        <span className={base > 0 ? sub : undefined}>
          {planar(s.planardamage, s.weapondamage_max == null ? s.planardamage_max : undefined)}
        </span>
      )}
      {electric && <span className={sub}>{T.wet[lang]} {num(base * electric.wet)}</span>}
      {s.weapondamage_max != null && (
        <span className={sub}>
          {cond} {num(s.weapondamage_max)}
          {s.planardamage_max != null && ` ${planar(s.planardamage_max)}`}
        </span>
      )}
    </>
  );
}

function GearTable({ section, kind, lang, routePrefix }: { section: Section; kind: GearKind; lang: SeoLang; routePrefix: string }) {
  const th = "px-2 py-2 text-right sm:px-3 font-medium";
  const td = "px-2 py-2.5 text-right sm:px-3 font-semibold tabular-nums";
  return (
    <div className="rounded-lg border border-border bg-surface">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            <th scope="col" className="px-3 py-2 text-left font-medium">{T.item[lang]}</th>
            <th scope="col" className={th}>{T[kind === "weapons" ? "damage" : "absorb"][lang]}</th>
            {!section.hideDurability && <th scope="col" className={th}>{T.durability[lang]}</th>}
          </tr>
        </thead>
        <tbody>
          {section.list.map((g) => {
            const href = itemHref(g.id, routePrefix);
            const name = nameOf(g.id, lang);
            const note = lang === "ko" ? g.stats.specialinfo_ko : g.stats.specialinfo_en;
            const meta = tags(g, kind, lang);
            return (
              <tr key={g.id} id={g.id} className="scroll-mt-4 border-b border-border/50 align-top last:border-0 target:bg-muted">
                <th scope="row" className="px-3 py-2.5 text-left font-normal">
                  <div className="flex gap-3">
                    <img src={`/images/game-items/${g.image}`} alt="" className="size-9 shrink-0 object-contain" loading="lazy" />
                    <div className="min-w-0">
                      <p className="font-semibold leading-tight">
                        {href ? <Link href={href} className="hover:underline">{name}</Link> : name}
                      </p>
                      {meta.length > 0 && <p className="mt-0.5 text-[11px] text-muted-foreground">{meta.join(" · ")}</p>}
                      {note && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {note.replace(/\s*\n\s*/g, " ")}
                        </p>
                      )}
                    </div>
                  </div>
                </th>
                <td className={td}>
                  {kind === "weapons" ? (
                    <DamageCell gear={g} lang={lang} />
                  ) : (
                    <>
                      {pct(g.stats.absorb_percent!)}
                      {g.stats.armor_planardefense != null && (
                        <span className="block text-[11px] sm:whitespace-nowrap font-normal leading-snug text-muted-foreground">
                          {T.planarDef[lang]} {g.stats.armor_planardefense}
                        </span>
                      )}
                    </>
                  )}
                </td>
                {!section.hideDurability && <td className={`${td} font-normal sm:whitespace-nowrap`}>{durability(g, lang)}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const byId = (list: Gear[], id: string) => list.find((g) => g.id === id)!;
/** 누구나 만들 수 있는 것 가운데 value 가 가장 큰 것들 (동률 전부) */
function best(list: Gear[], value: (g: Gear) => number): Gear[] {
  const open = list.filter((g) => g.craftable && !g.crafter);
  const top = Math.max(...open.map(value));
  return open.filter((g) => value(g) === top);
}

function weaponFaq(lang: SeoLang): FaqEntry[] {
  const ko = lang === "ko";
  const top = best(meleeWeapons, baseHit);
  const hit = num(baseHit(top[0]));
  const ham = byId(meleeWeapons, "hambat");
  const hamDmg = ham.stats.weapondamage!;
  const star = nameOf("nightstick", lang);
  const starDmg = byId(meleeWeapons, "nightstick").stats.weapondamage!;
  const { dry, wet } = ELECTRIC_MULT.nightstick;
  // planarentity.lua AbsorbDamage
  const sword = byId(meleeWeapons, "nightsword").stats.weapondamage!;
  const resisted = (Math.sqrt(sword * 4 + 64) - 8) * 4;
  return [
    {
      question: ko ? "누구나 만들 수 있는 근접 무기 중 가장 센 것은?" : "What is the strongest melee weapon anyone can craft?",
      answer: ko
        ? `${pp(listNames(top, lang), "이", "가")} 한 번에 ${hit}의 피해로 가장 높습니다. 차원 공격력이 있는 무기는 공격력과 차원 공격력을 더한 값입니다.`
        : `${listNames(top, lang)} ${top.length > 1 ? "tie" : "leads"} at ${hit} damage per hit. For weapons with planar damage, that is regular plus planar damage.`,
    },
    {
      question: ko ? "차원 공격력은 일반 공격력과 무엇이 다른가요?" : "How is planar damage different from regular damage?",
      answer: ko
        ? `차원 존재는 일반 피해를 크게 줄여 받지만 차원 피해는 그대로 받습니다. 예를 들어 공격력 ${num(sword)}짜리 공격은 차원 존재에게 약 ${Math.round(resisted)}만 들어갑니다. 차원 피해는 대상의 차원 방어로만 줄어듭니다.`
        : `Planar entities resist regular damage but not planar damage. A ${num(sword)}-damage hit, for example, only deals about ${Math.round(resisted)} to a planar entity. Planar damage is reduced only by the target's planar defense.`,
    },
    {
      question: ko ? "전기 무기는 피해를 얼마나 더 주나요?" : "How much extra damage do electric weapons deal?",
      answer: ko
        ? `${star}의 기본 공격력은 ${num(starDmg)}이지만 전기 공격이라 ${dry}배인 ${num(starDmg * dry)}의 피해를 주고, 완전히 젖은 적에게는 ${wet}배인 ${num(starDmg * wet)}의 피해를 줍니다. 전기에 면역인 적에게는 배수가 붙지 않습니다.`
        : `The ${star} has ${num(starDmg)} base damage, but electric hits are multiplied by ${dry} for ${num(starDmg * dry)}, or by ${wet} for ${num(starDmg * wet)} against a fully wet target. Targets immune to electricity take the base damage.`,
    },
    {
      question: ko ? `${pp(nameOf("hambat", lang), "은", "는")} 상하면 약해지나요?` : `Does the ${nameOf("hambat", lang)} get weaker as it spoils?`,
      answer: ko
        ? `네. 신선할 때 ${num(hamDmg)}에서 시작해 상할수록 절반인 ${num(hamDmg / 2)}까지 줄어듭니다. ${num(ham.stats.perishable! / DAY)}일이 지나면 완전히 상합니다.`
        : `Yes. It starts at ${num(hamDmg)} when fresh and drops to half, ${num(hamDmg / 2)}, as it spoils over ${num(ham.stats.perishable! / DAY)} days.`,
    },
  ];
}

function armorFaq(lang: SeoLang): FaqEntry[] {
  const ko = lang === "ko";
  const all = [...bodyArmor, ...headArmor];
  const absorb = (g: Gear) => g.stats.absorb_percent!;
  const helmet = byId(headArmor, "footballhat");
  const log = byId(bodyArmor, "armorwood");
  const marble = byId(bodyArmor, "armormarble");
  const top = best(all, absorb);
  const tough = best(all, (g) => g.stats.armor!);
  const h = nameOf(helmet.id, lang);
  const m = nameOf(marble.id, lang);
  const l = nameOf(log.id, lang);
  return [
    {
      question: ko ? "갑옷과 투구를 같이 쓰면 방어율이 더해지나요?" : "Does wearing body armor and a helmet together stack?",
      answer: ko
        ? `아니요. 착용한 것 중 가장 높은 방어율 하나만 적용됩니다. ${m}(${pct(absorb(marble))})과 ${h}(${pct(absorb(helmet))})을 같이 써도 방어율은 ${pct(absorb(marble))}입니다. 대신 내구도 소모를 둘이 나눠서 더 오래 버팁니다.`
        : `No. Only the highest absorption you are wearing applies. A ${m} (${pct(absorb(marble))}) with a ${h} (${pct(absorb(helmet))}) still absorbs ${pct(absorb(marble))}. The two share the durability loss, though, so both last longer.`,
    },
    {
      question: ko ? "방어구 내구도는 무엇을 뜻하나요?" : "What does armor durability mean?",
      answer: ko
        ? `방어구가 부서질 때까지 대신 막아 주는 피해량입니다. ${l}(내구도 ${num(log.stats.armor!)}, 방어율 ${pct(absorb(log))})만 입고 100의 피해를 받으면 ${num(100 * absorb(log))}을 막고 내구도가 그만큼 줄며, 체력은 ${num(100 - 100 * absorb(log))} 깎입니다.`
        : `It is how much damage the armor absorbs before it breaks. Wearing only a ${l} (${num(log.stats.armor!)} durability, ${pct(absorb(log))}), a 100-damage hit costs the armor ${num(100 * absorb(log))} durability and you ${num(100 - 100 * absorb(log))} health.`,
    },
    {
      question: ko ? "누구나 만들 수 있는 방어구 중 방어율이 가장 높은 것은?" : "Which armor anyone can craft absorbs the most damage?",
      answer: ko
        ? `${pp(listNames(top, lang), "이", "가")} ${pct(absorb(top[0]))}로 가장 높습니다. 내구도는 ${pp(listNames(tough, lang), "이", "가")} ${num(tough[0].stats.armor!)}으로 가장 높습니다.`
        : `${listNames(top, lang)} absorb${top.length > 1 ? "" : "s"} the most at ${pct(absorb(top[0]))}. ${listNames(tough, lang)} ${tough.length > 1 ? "have" : "has"} the highest durability at ${num(tough[0].stats.armor!)}.`,
    },
    {
      question: ko ? "차원 방어는 어떻게 적용되나요?" : "How does planar defense work?",
      answer: ko
        ? "차원 피해는 방어율로 줄지 않고 차원 방어 수치만큼만 줄어듭니다. 방어율과 달리 차원 방어는 갑옷과 투구의 수치가 모두 적용됩니다."
        : "Planar damage ignores absorption and is reduced by a flat amount equal to your planar defense. Unlike absorption, planar defense from body armor and a helmet both count.",
    },
  ];
}

const HOW: Record<GearKind, Record<SeoLang, string>> = {
  weapons: {
    en: "Sorted by damage per hit against a dry target, with planar damage added. Character bonuses and buffs are not included.",
    ko: "젖지 않은 적을 한 번 때릴 때의 피해가 높은 순서이고, 차원 공격력을 더해서 셉니다. 캐릭터 보정과 버프는 넣지 않았습니다.",
  },
  armor: {
    en: "Sorted by absorption, then durability.",
    ko: "방어율이 높은 순서이고, 같으면 내구도가 높은 순서입니다.",
  },
};

export function GearCompareContent({ kind, lang }: { kind: GearKind; lang: SeoLang }) {
  const routePrefix = lang === "ko" ? "/ko" : "";
  const path = `${routePrefix}/${kind}`;
  const sections = SECTIONS[kind];
  const faq = kind === "weapons" ? weaponFaq(lang) : armorFaq(lang);
  const title = L[`${kind}Compare`][lang];
  const other = kind === "weapons" ? "armor" : "weapons";
  const listLd = itemListLd(
    title,
    path,
    sections.flatMap((s) => s.list).map((g) => ({
      name: nameOf(g.id, lang),
      path: itemHref(g.id, routePrefix) ?? `${path}#${g.id}`,
      image: `/images/game-items/${g.image}`,
    })),
    lang,
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={listLd} />
      <JsonLd data={faqLd(faq, lang)} />

      <header className="border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href={`${routePrefix}/`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            {L.backHome[lang]}
          </Link>
          <span className="text-xs text-muted-foreground">{title}</span>
        </div>
        <Breadcrumb trail={[{ name: L.browseAll[lang], path: `${routePrefix}/browse` }, { name: title }]} lang={lang} />
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="space-y-3">
          <h1 className="text-2xl font-bold">{lang === "ko" ? `굶지마 투게더 ${title}` : `DST ${title}`}</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{L[`${kind}CompareIntro`][lang]}</p>
          <nav className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-xs rounded-full border border-border bg-surface px-2.5 py-1 text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
              >
                {s.title[lang]} {s.list.length}
              </a>
            ))}
          </nav>
        </section>

        <AdSlot variant="top" />

        <p className="text-xs text-muted-foreground">{HOW[kind][lang]}</p>

        {sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-4 space-y-3">
            <h2 className="text-lg font-semibold">{s.title[lang]}</h2>
            {s.note && <p className="text-xs text-muted-foreground">{s.note[lang]}</p>}
            <GearTable section={s} kind={kind} lang={lang} routePrefix={routePrefix} />
          </section>
        ))}

        <FaqSection title={L.faq[lang]} faq={faq} />

        {kind === "weapons" && (
          <p className="text-sm">
            <Link href={`${routePrefix}/damage-calculator`} className="underline underline-offset-2">
              {L.damageCalc[lang]} →
            </Link>
          </p>
        )}

        <p className="text-sm">
          <Link href={`${routePrefix}/${other}`} className="underline underline-offset-2">
            {L[`${other}CompareAll`][lang]}
          </Link>
        </p>

        <DataSourceNote kind="extracted" lang={lang} />
      </main>
    </div>
  );
}

export function buildGearCompareMetadata(kind: GearKind, lang: SeoLang) {
  const n = new Set(SECTIONS[kind].flatMap((s) => s.list).map((g) => g.id)).size;
  const text = {
    weapons: {
      en: [
        `DST Weapon Damage Chart — ${n} Weapons & Tools Compared`,
        `Compare the damage, planar damage and durability of ${n} weapons and tools in Don't Starve Together: melee, ranged, slingshot ammo and tools, sorted by damage per hit.`,
      ],
      ko: [
        `굶지마 투게더 무기 공격력 비교표 — 무기·도구 ${n}종 순위`,
        `굶지마 투게더 무기와 도구 ${n}종의 공격력, 차원 공격력, 내구도를 높은 순서로 비교합니다. 근접 무기, 원거리 무기, 새총 탄약, 도구를 모두 담았습니다.`,
      ],
    },
    armor: {
      en: [
        `DST Armor Chart — All ${n} Armors & Helmets Compared`,
        `Compare the damage absorption, durability and planar defense of ${n} armors, helmets and shields in Don't Starve Together, and see whether armor stacks.`,
      ],
      ko: [
        `굶지마 투게더 갑옷·투구 방어율 비교표 — ${n}종`,
        `굶지마 투게더 갑옷, 투구, 방패 ${n}종의 방어율, 내구도, 차원 방어를 비교합니다. 갑옷과 투구를 같이 쓸 때 방어율이 어떻게 적용되는지도 볼 수 있습니다.`,
      ],
    },
  }[kind][lang];
  const [title, description] = text;
  const enUrl = `${SITE_URL}/${kind}`;
  const koUrl = `${SITE_URL}/ko/${kind}`;
  const canonical = lang === "ko" ? koUrl : enUrl;
  const image = kind === "weapons" ? "nightsword" : "armorruins";
  return {
    title,
    description,
    alternates: { canonical, languages: { en: enUrl, "x-default": enUrl, ko: koUrl } },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: [{ url: `${SITE_URL}/images/game-items/${image}.png` }],
    },
  };
}
