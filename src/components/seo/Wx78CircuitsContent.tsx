import Link from "next/link";
import { allItems } from "@/data/items";
import { circuitDefs, circuitTuning as T, scanTargetNames } from "@/data/wx78-circuit-defs";
import { circuitsByType, TYPE_COLORS, typeLabel, WX78_CIRCUITS, type CircuitModule, type CircuitType } from "@/data/wx78-circuits";
import { itemNames } from "@/data/item-names";
import { materials } from "@/data/materials";
import { AdSlot } from "@/components/ads/AdSlot";
import { itemHref, materialHref } from "@/lib/catalog-slug";
import { creatureHref } from "@/lib/creature-slug";
import { materialName } from "@/lib/i18n";
import { canonicalForBoss } from "@/lib/slug";
import { skillTitle } from "@/lib/skill-tree-text";
import { circuitParagraphs } from "@/lib/wx78-circuit-text";
import { pp } from "@/lib/seo-text";
import { L, type SeoLang } from "./labels";
import { JsonLd } from "./JsonLd";
import { DataSourceNote, FaqSection, faqLd, itemListLd, type FaqEntry } from "./list-schema";

/**
 * `/wx78-circuits`, `/ko/wx78-circuits` — WX-78 회로 전체 표 (#230).
 * 회로판·소켓·스캔 대상은 생성 파일, 효과는 인게임 스크랩북 문구, 재료는 제작 데이터에서 온다.
 */

const SITE_URL = "https://www.dstcraft.com";
const PATH = "/wx78-circuits";
const TYPES: CircuitType[] = ["alpha", "beta", "gamma"];
type Text = Record<SeoLang, string>;

const T_ = {
  slots: { en: "Slots", ko: "소켓" },
  effect: { en: "Effect", ko: "효과" },
  scan: { en: "Scan from", ko: "스캔 대상" },
  recipe: { en: "Recipe", ko: "재료" },
  board: { en: "{x} Circuits", ko: "{x} 회로" },
  howTitle: { en: "How Circuits Work", ko: "회로 쓰는 법" },
  scanNote: {
    en: "The number after a scan target is the Bio Data it gives.",
    ko: "스캔 대상 옆 숫자는 얻는 생체 데이터 개수입니다.",
  },
} satisfies Record<string, Text>;

const pct = (n: number) => `${Math.round(n * 100)}%`;
const nameOf = (id: string, lang: SeoLang) =>
  (circuitDefs[id]?.name ?? itemNames[id])[lang === "ko" ? 1 : 0];

function scanHref(prefab: string, routePrefix: string): string | undefined {
  const boss = canonicalForBoss(prefab);
  if (boss) return `${routePrefix}/boss/${boss}`;
  return creatureHref(prefab, routePrefix) ?? itemHref(prefab, routePrefix);
}

function howLines(lang: SeoLang): string[] {
  const ko = lang === "ko";
  const slotSkill = skillTitle("wx78_circuitry_slot_1", lang);
  const scanner = nameOf("wx78_scanner_item", lang);
  const data = nameOf("scandata", lang);
  // 소켓: upgrademoduleowner.lua(회로판마다 따로 센다) · 스캔: wx78_scanner.lua, dataanalyzer.lua(16구간 = 하루에 다시 찬다)
  // 새: wx78_moduledefs.lua GetIsBirdFn(새장·덫 안의 새만)
  return ko
    ? [
        `회로판은 알파·베타·감마 세 개이고 소켓은 각각 ${T.INITIAL_MAXCHARGELEVEL}개입니다. '${slotSkill}' 스킬을 배우면 ${T.MAXCHARGELEVEL_SKILL}개가 됩니다. 다른 회로판의 소켓은 빌려 쓸 수 없습니다.`,
        `${pp(scanner, "으로", "로")} 대상을 스캔하면 회로 제작법과 ${pp(data, "을", "를")} 얻습니다. 한 번 스캔한 대상의 데이터는 게임 시간으로 하루에 걸쳐 다시 찹니다.`,
        "새는 새장이나 덫에 들어 있을 때만 스캔됩니다.",
      ]
    : [
        `There are three circuit boards — Alpha, Beta and Gamma — with ${T.INITIAL_MAXCHARGELEVEL} slots each, or ${T.MAXCHARGELEVEL_SKILL} with the “${slotSkill}” skill. Boards cannot share slots.`,
        `Scan a target with the ${scanner} to learn the circuit's recipe and collect ${data}. A scanned target's data refills over one in-game day.`,
        "Birds can only be scanned while they are in a Birdcage or a trap.",
      ];
}

function buildFaq(lang: SeoLang): FaqEntry[] {
  const ko = lang === "ko";
  const [, one, two, three] = T.MOVESPEED_CHIPBOOSTS;
  const speed = nameOf("wx78module_movespeed", lang);
  const speed2 = nameOf("wx78module_movespeed2", lang);
  const speedSlots = circuitDefs.wx78module_movespeed.slots;
  const speed2Slots = circuitDefs.wx78module_movespeed2.slots;
  const unplug = skillTitle("wx78_circuitry_betterunplug", lang);
  const night = nameOf("wx78module_nightvision", lang);
  const nightDef = circuitDefs.wx78module_nightvision;
  const nightSkill = skillTitle("wx78_circuitry_betabuffs_1", lang);
  const mole = scanTargetNames.mole[ko ? 1 : 0];
  return [
    {
      question: ko ? "WX-78은 회로를 몇 개까지 꽂을 수 있나요?" : "How many circuits can WX-78 equip?",
      answer: ko
        ? `회로판마다 소켓 ${T.INITIAL_MAXCHARGELEVEL}개까지입니다. 예를 들어 소켓 ${speed2Slots}개짜리 ${pp(speed2, "은", "는")} 베타 회로판에 ${T.INITIAL_MAXCHARGELEVEL / speed2Slots}개 들어갑니다. 알파와 감마 회로판은 따로 셉니다.`
        : `Up to ${T.INITIAL_MAXCHARGELEVEL} slots' worth on each board. For example, the ${speed2} takes ${speed2Slots} slots, so ${T.INITIAL_MAXCHARGELEVEL / speed2Slots} fit on the Beta board. The Alpha and Gamma boards are counted separately.`,
    },
    {
      question: ko ? "WX-78 이동 속도는 회로로 얼마나 오르나요?" : "How much speed do WX-78's circuits give?",
      answer: ko
        ? `가속 계열 회로 1개에 ${pct(one)}, 2개에 ${pct(two)}, 3개에 ${pct(three)}이고 그 이상은 오르지 않습니다. ${pp(speed, "은", "는")} 소켓 ${speedSlots}개를, ${pp(speed2, "은", "는")} ${speed2Slots}개를 씁니다.`
        : `One speed circuit gives +${pct(one)}, two give +${pct(two)} and three give +${pct(three)}, which is the maximum. The ${speed} takes ${speedSlots} slots; the ${speed2} takes ${speed2Slots}.`,
    },
    {
      question: ko ? "회로를 빼면 없어지나요?" : "Do circuits break when you remove them?",
      answer: ko
        ? `회로는 ${T.MODULE_USES}번 뽑으면 부서집니다. '${unplug}' 스킬을 배우면 내구도가 절반만 줄어 ${T.MODULE_USES * 2}번까지 뽑을 수 있습니다.`
        : `A circuit breaks after being unplugged ${T.MODULE_USES} times. The “${unplug}” skill halves the durability loss, so it lasts ${T.MODULE_USES * 2} times.`,
    },
    {
      question: ko ? "밤에 보이게 해 주는 회로는 무엇인가요?" : "Which circuit gives WX-78 night vision?",
      answer: ko
        ? `${night}입니다. ${pp(mole, "을", "를")} 스캔하면 제작법을 배우고, 베타 회로판의 소켓 ${nightDef.slots}개를 씁니다. '${nightSkill}' 스킬을 배우면 두더지 시야 효과가 사라집니다.`
        : `The ${night}. Scan a ${mole} to learn it; it takes ${nightDef.slots} slots on the Beta board. The “${nightSkill}” skill removes the mole vision effect.`,
    },
  ];
}

/** 영문 문구는 소켓 문장을 떼면 소문자로 시작한다 */
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function CircuitRow({ circuit, lang, routePrefix }: { circuit: CircuitModule; lang: SeoLang; routePrefix: string }) {
  const name = circuit.nameI18n[lang];
  const href = itemHref(circuit.id, routePrefix);
  const recipe = allItems.find((i) => i.id === circuit.id)!;
  const paragraphs = circuitParagraphs(circuit.id, lang);
  const linkCls = "underline decoration-dotted hover:text-foreground";
  return (
    <li id={circuit.id} className="scroll-mt-4 px-3 py-3 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-4">
      <div className="flex items-center gap-3 sm:items-start">
        <img src={`/images/game-items/${circuit.id}.png`} alt="" className="size-11 shrink-0 object-contain" loading="lazy" />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-tight">
            {href ? <Link href={href} className="hover:underline">{name}</Link> : name}
          </h3>
          {lang === "ko" && <p className="text-[11px] text-muted-foreground">{circuit.nameI18n.en}</p>}
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            {T_.slots[lang]} {circuit.slots}
          </p>
        </div>
      </div>
      <div className="mt-2 space-y-1.5 text-sm sm:mt-0">
        {paragraphs.map(({ index, body, skill }) =>
          skill ? (
            <p key={index} className="text-xs leading-relaxed text-muted-foreground">
              <Link href={`${routePrefix}/skill-tree/wx-78#${skill.id}`} className={`font-medium text-foreground/80 ${linkCls}`}>
                {skill.label}
              </Link>
              {lang === "ko" ? ": " : " "}
              {body}
            </p>
          ) : (
            <p key={index} className="whitespace-pre-line leading-relaxed">{sentence(body)}</p>
          ),
        )}
        <dl className="space-y-1 pt-0.5 text-xs text-muted-foreground">
          <div className="flex gap-2">
            <dt className="shrink-0 font-medium">{T_.scan[lang]}</dt>
            <dd>
              {circuitDefs[circuit.id].scan.map(([prefab, data], i) => {
                const label = scanTargetNames[prefab][lang === "ko" ? 1 : 0];
                const to = scanHref(prefab, routePrefix);
                return (
                  <span key={prefab}>
                    {i > 0 && ", "}
                    {to ? <Link href={to} className={linkCls}>{label}</Link> : label}{" "}
                    <span className="tabular-nums">{data}</span>
                  </span>
                );
              })}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="shrink-0 font-medium">{T_.recipe[lang]}</dt>
            <dd className="flex flex-wrap gap-x-3 gap-y-1">
              {recipe.materials.map((m) => {
                const mat = materials.find((x) => x.id === m.materialId)!;
                const label = materialName(mat, lang);
                const to = materialHref(m.materialId, routePrefix);
                return (
                  <span key={m.materialId} className="inline-flex items-center gap-1">
                    <img src={`/images/game-items/${mat.image}`} alt="" className="size-5 object-contain" loading="lazy" />
                    {to ? <Link href={to} className={linkCls}>{label}</Link> : label}
                    <span className="tabular-nums">×{m.quantity}</span>
                  </span>
                );
              })}
            </dd>
          </div>
        </dl>
      </div>
    </li>
  );
}

export function Wx78CircuitsContent({ lang }: { lang: SeoLang }) {
  const routePrefix = lang === "ko" ? "/ko" : "";
  const faq = buildFaq(lang);
  const listLd = itemListLd(
    L.wx78Circuits[lang],
    `${routePrefix}${PATH}`,
    WX78_CIRCUITS.map((c) => ({
      name: c.nameI18n[lang],
      path: itemHref(c.id, routePrefix) ?? `${routePrefix}${PATH}#${c.id}`,
      image: `/images/game-items/${c.id}.png`,
    })),
    lang,
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={listLd} />
      <JsonLd data={faqLd(faq, lang)} />

      <header className="border-b border-border px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href={`${routePrefix}/`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            {L.backHome[lang]}
          </Link>
          <span className="text-xs text-muted-foreground">{L.wx78Circuits[lang]}</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-10">
        <section className="text-center space-y-4">
          <img src="/images/characters/wx78.png" alt="WX-78" className="mx-auto h-20 object-contain" />
          <h1 className="text-3xl font-bold">{L.wx78Circuits[lang]}</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">{L.wx78CircuitsIntro[lang]}</p>
          <Link
            href={`${routePrefix}/?tab=skills&char=wx-78`}
            className="inline-block rounded-lg bg-foreground text-background text-sm font-semibold px-6 py-3 hover:opacity-80 transition-opacity"
          >
            {L.openCircuitBoard[lang]}
          </Link>
        </section>

        <AdSlot variant="top" />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{T_.howTitle[lang]}</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-foreground/80 leading-relaxed">
            {howLines(lang).map((line) => <li key={line}>{line}</li>)}
          </ul>
        </section>

        {TYPES.map((type) => {
          const circuits = circuitsByType(type);
          return (
            <section key={type} id={type} className="scroll-mt-4 space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <span className="size-3 rounded-full" style={{ backgroundColor: TYPE_COLORS[type] }} />
                {T_.board[lang].replace("{x}", typeLabel(type, lang))}
                <span className="text-sm font-normal text-muted-foreground tabular-nums">{circuits.length}</span>
              </h2>
              <ul className="rounded-lg border border-border bg-surface divide-y divide-border">
                {circuits.map((c) => <CircuitRow key={c.id} circuit={c} lang={lang} routePrefix={routePrefix} />)}
              </ul>
            </section>
          );
        })}

        <p className="text-xs text-muted-foreground">{T_.scanNote[lang]}</p>

        <FaqSection title={L.faq[lang]} faq={faq} />

        <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <Link href={`${routePrefix}/skill-tree/wx-78`} className="underline underline-offset-2">
            WX-78 {L.skillTreeOfX[lang]}
          </Link>
          <Link href={`${routePrefix}/character/wx-78`} className="underline underline-offset-2">WX-78</Link>
        </p>

        <DataSourceNote kind="extracted" lang={lang} />
      </main>
    </div>
  );
}

export function buildWx78CircuitsMetadata(lang: SeoLang) {
  const n = WX78_CIRCUITS.length;
  const title = lang === "ko"
    ? `굶지마 투게더 WX-78 회로 ${n}종 — 효과·소켓·스캔 대상·재료`
    : `WX-78 Circuits — All ${n} Circuits, Slots, Effects & What to Scan (DST)`;
  const description = lang === "ko"
    ? `굶지마 투게더 WX-78 회로 ${n}종을 알파·베타·감마 회로판별로 정리했습니다. 소켓 수, 효과, 스킬 강화, 스캔할 생물, 제작 재료를 한 페이지에서 볼 수 있습니다.`
    : `Every WX-78 circuit in Don't Starve Together by Alpha, Beta and Gamma board: slots, effects, Circuits Tinkering skill boosts, which creature to scan and the recipe.`;
  const enUrl = `${SITE_URL}${PATH}`;
  const koUrl = `${SITE_URL}/ko${PATH}`;
  const canonical = lang === "ko" ? koUrl : enUrl;
  return {
    title,
    description,
    alternates: { canonical, languages: { en: enUrl, "x-default": enUrl, ko: koUrl } },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: [{ url: `${SITE_URL}/images/characters/wx78.png` }],
    },
  };
}
