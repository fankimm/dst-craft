import Link from "next/link";
import { AdSlot } from "@/components/ads/AdSlot";
import { DamageCalculator, type ToolTarget, type ToolText, type ToolWeapon } from "@/components/tools/DamageCalculator";
import { bosses } from "@/data/bosses";
import { characters } from "@/data/characters";
import { cookingRecipes } from "@/data/recipes";
import { itemNames } from "@/data/item-names";
import { itemHref } from "@/lib/catalog-slug";
import {
  calcHits, CHILI_MULT, ELECTRIC, FIGHTERS, SET_BONUS, VOID_RAMP, WAGPUNK_MULT, WAGPUNK_SECONDS,
  type Boosts, type HelmetId,
} from "@/lib/damage-calc";
import { targetRows, weaponRows } from "@/lib/damage-data";
import { foodName } from "@/lib/i18n";
import { canonicalForBoss } from "@/lib/slug";
import { pp } from "@/lib/seo-text";
import { Breadcrumb } from "./Breadcrumb";
import { JsonLd } from "./JsonLd";
import { L, type SeoLang } from "./labels";
import { DataSourceNote, FaqSection, faqLd, type FaqEntry } from "./list-schema";
import { pageMetadata } from "./page-metadata";

/**
 * `/damage-calculator` (+ `/ko`) — 보스 데미지 계산기 (#236).
 * 목록은 `lib/damage-data.ts`, 공식은 `lib/damage-calc.ts`. 규칙은 `scripts/check-damage-calc.py`가 게임과 대조한다.
 */

const itemName = (id: string, lang: SeoLang) => itemNames[id][lang === "ko" ? 1 : 0];
const pct = (mult: number) => `${Math.round((mult - 1) * 100)}%`;
const jelly = cookingRecipes.find((r) => r.id === "voltgoatjelly")!;

function text(lang: SeoLang): ToolText {
  const ko = lang === "ko";
  const char = (id: string) => {
    const c = characters.find((x) => x.id === id)!;
    return (ko && c.nameKo) || c.name;
  };
  const item = (id: string) => itemName(id, lang);
  const set = (weapons: string[]) => {
    const names = weapons.map(item);
    return ko
      ? `${pp(names.join("·"), "을", "를")} 들었을 때 피해 +${pct(SET_BONUS.mult)}, 차원 피해 +${SET_BONUS.planar}.`
      : `With ${names.map((n) => `the ${n}`).join(" or ")}: +${pct(SET_BONUS.mult)} damage and +${SET_BONUS.planar} planar damage.`;
  };
  const voidSet = set(["voidcloth_scythe", "shadow_battleaxe"]);
  return {
    boss: ko ? "보스" : "Boss",
    fighter: ko ? "캐릭터" : "Character",
    helmet: ko ? "투구" : "Helmet",
    noHelmet: ko ? "그 밖의 투구·없음" : "Other or none",
    buffs: ko ? "버프와 상태" : "Buffs and conditions",
    weapon: ko ? "무기" : "Weapon",
    perHit: ko ? "한 대 피해" : "Per hit",
    hits: ko ? "횟수" : "Hits",
    needed: ko ? "필요 개수" : "Needed",
    health: ko ? "체력" : "Health",
    traits: {
      planar: ko
        ? "차원 존재라서 일반 피해를 크게 줄여 받습니다. 차원 피해는 그대로 들어갑니다."
        : "Planar entity: regular damage is heavily reduced, planar damage is not.",
      lunar: ko ? "달 진영입니다." : "Lunar-aligned.",
      shadow: ko ? "그림자 진영입니다." : "Shadow-aligned.",
      electricImmune: ko ? "전기에 면역이라 전기 배수가 붙지 않습니다." : "Immune to electricity, so electric multipliers do not apply.",
      damageTaken: ko ? "두른 폐품 때문에 일반 피해를 20% 줄여 받습니다." : "Its scrap armor reduces regular damage by 20%.",
    },
    fighters: {
      default: ko ? "공격력 보정 없음" : "No damage modifier",
      wigfrid: char("wigfrid"),
      "wolfgang-mighty": `${char("wolfgang")} ${ko ? "(강해진 상태)" : "(mighty)"}`,
      "wolfgang-wimpy": `${char("wolfgang")} ${ko ? "(약해진 상태)" : "(wimpy)"}`,
      "wanda-young": `${char("wanda")} ${ko ? "(젊음)" : "(young)"}`,
      "wanda-middle": `${char("wanda")} ${ko ? "(중년)" : "(middle-aged)"}`,
      "wanda-old": `${char("wanda")} ${ko ? "(늙음)" : "(old)"}`,
      wendy: char("wendy"),
      wes: char("wes"),
    },
    helmets: { wagpunkhat: item("wagpunkhat"), lunarplanthat: item("lunarplanthat"), voidclothhat: item("voidclothhat") },
    helmetNotes: {
      wagpunkhat: ko
        ? `같은 적을 ${WAGPUNK_SECONDS}초 넘게 쫓아 효과가 최대일 때 피해 +${pct(WAGPUNK_MULT)}.`
        : `+${pct(WAGPUNK_MULT)} damage at full charge, after ${WAGPUNK_SECONDS} seconds on the same target.`,
      lunarplanthat: set(["sword_lunarplant"]),
      voidclothhat: ko
        ? `${voidSet} 여기에 때릴 때마다 차원 피해가 쌓여 ${VOID_RAMP.hits}대째에 +${VOID_RAMP.planar}가 됩니다. 맞지 않고 계속 때린다고 보고 계산하며, '한 대 피해'는 최대로 쌓인 값입니다.`
        : `${voidSet} Each hit also adds planar damage, up to +${VOID_RAMP.planar} on hit ${VOID_RAMP.hits}. This assumes you keep attacking without being hit; "Per hit" shows the full stack.`,
    } satisfies Record<HelmetId, string>,
    toggles: {
      chili: ko ? `${item("spice_chili")} 뿌린 요리 +${pct(CHILI_MULT)}` : `Dish with ${item("spice_chili")} +${pct(CHILI_MULT)}`,
      jelly: ko ? `${foodName(jelly, "ko")} (전기 공격)` : `${jelly.name} (electric hits)`,
      wet: ko ? "보스가 완전히 젖음" : "Boss is fully wet",
    },
    bossPage: ko ? "보스 정보" : "Boss guide",
  };
}

const target = (key: string) => targetRows.find((t) => t.key === key)!;
const weapon = (key: string) => weaponRows.find((w) => w.key === key)!;
const hitsOf = (w: string, t: string, boosts: Boosts = {}, who = "default") =>
  calcHits(weapon(w), target(t), FIGHTERS.find((f) => f.id === who)!, boosts);
const n = (v: number) => (Math.round(v * 10) / 10).toLocaleString("en-US");

function faqOf(lang: SeoLang): FaqEntry[] {
  const ko = lang === "ko";
  const name = (key: string) => weapon(key).name[lang];
  const boss = (key: string) => target(key).name[lang];
  const list = ["spear", "hambat", "nightsword"].map((w) => ({ w, ...hitsOf(w, "deerclops") }));
  const klaus = hitsOf("nightsword", "klaus");
  const plain = hitsOf("nightsword", "mutateddeerclops");
  const lunar = hitsOf("sword_lunarplant", "mutateddeerclops");
  const spices = hitsOf("hambat", "beequeen");
  const spiced = hitsOf("hambat", "beequeen", { chili: true });
  const uses = weapon("nightsword").uses!;
  return [
    {
      question: ko ? `${pp(boss("deerclops"), "은", "는")} 몇 대 때려야 잡나요?` : `How many hits does it take to kill ${boss("deerclops")}?`,
      answer: ko
        ? `공격력 보정이 없는 캐릭터가 버프 없이 때리면 ${list.map((r) => `${pp(name(r.w), "으로", "로")} ${r.hits}대`).join(", ")}입니다.`
        : `For a character with no damage modifier and no buffs: ${list.map((r) => `${r.hits} hits with a ${name(r.w)}`).join(", ")}.`,
    },
    {
      question: ko ? `${boss("klaus")}를 잡으려면 ${name("nightsword")}이 몇 자루 필요한가요?` : `How many ${name("nightsword")}s do I need for ${boss("klaus")}?`,
      answer: ko
        ? `부활한 뒤까지 합쳐 ${klaus.hits}대를 때려야 하고, ${name("nightsword")}은 ${uses}번 쓸 수 있으니 혼자 잡으면 ${Math.ceil(klaus.hits / uses)}자루가 필요합니다.`
        : `Counting his second life, it takes ${klaus.hits} hits. A ${name("nightsword")} lasts ${uses} hits, so one player needs ${Math.ceil(klaus.hits / uses)}.`,
    },
    {
      question: ko ? "차원 존재 보스에게는 왜 피해가 적게 들어가나요?" : "Why do I deal so little damage to planar bosses?",
      answer: ko
        ? `차원 존재는 일반 피해를 크게 줄여 받고 차원 피해는 그대로 받습니다. ${boss("mutateddeerclops")} 상대로 ${pp(name("nightsword"), "은", "는")} 한 대에 ${n(plain.perHit)}, 차원 피해가 있는 ${pp(name("sword_lunarplant"), "은", "는")} ${n(lunar.perHit)}이 들어갑니다.`
        : `Planar entities heavily resist regular damage but take planar damage in full. Against ${boss("mutateddeerclops")}, a ${name("nightsword")} deals ${n(plain.perHit)} per hit, while a ${name("sword_lunarplant")}, which has planar damage, deals ${n(lunar.perHit)}.`,
    },
    {
      question: ko ? `${itemName("spice_chili", "ko")}는 얼마나 도움이 되나요?` : `How much do ${itemName("spice_chili", "en")} help?`,
      answer: ko
        ? `일반 피해가 ${pct(CHILI_MULT)} 늘어납니다. ${name("hambat")}로 ${pp(boss("beequeen"), "을", "를")} 때리는 횟수가 ${spices.hits}대에서 ${spiced.hits}대로 줄어듭니다. 차원 피해는 늘지 않습니다.`
        : `They add ${pct(CHILI_MULT)} regular damage. With a ${name("hambat")}, ${boss("beequeen")} drops from ${spices.hits} hits to ${spiced.hits}. Planar damage is not increased.`,
    },
    {
      question: ko ? "전기 공격은 어떻게 계산하나요?" : "How are electric attacks calculated?",
      answer: ko
        ? `전기 공격은 일반 피해가 ${ELECTRIC.dry}배, 완전히 젖은 적에게는 ${ELECTRIC.wet}배입니다. ${name("spear_wathgrithr_lightning")}은 예외로, 젖은 적에게만 1.5배가 되고 마른 적에게는 배수가 없습니다.`
        : `Electric hits multiply regular damage by ${ELECTRIC.dry}, or ${ELECTRIC.wet} against a fully wet target. The ${name("spear_wathgrithr_lightning")} is an exception: 1.5 against wet targets and no multiplier against dry ones.`,
    },
  ];
}

export function DamageCalculatorContent({ lang }: { lang: SeoLang }) {
  const ko = lang === "ko";
  const routePrefix = ko ? "/ko" : "";
  const title = L.damageCalc[lang];
  const faq = faqOf(lang);
  const weapons: ToolWeapon[] = weaponRows.map(({ id, name, note, ...w }) => ({
    ...w, name: name[lang], note: note?.[lang], href: itemHref(id, routePrefix),
  }));
  const targets: ToolTarget[] = targetRows.map(({ bossId, name, note, ...t }) => ({
    ...t, name: name[lang], note: note?.[lang], href: `${routePrefix}/boss/${canonicalForBoss(bossId)}`,
  }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: ko ? `굶지마 투게더 ${title}` : `Don't Starve Together ${title}`,
          description: L.damageCalcIntro[lang],
          url: `https://www.dstcraft.com${routePrefix}/damage-calculator`,
          applicationCategory: "GameApplication",
          operatingSystem: "Any",
          inLanguage: ko ? "ko-KR" : "en-US",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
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
          <h1 className="text-2xl font-bold">{ko ? `굶지마 투게더 ${title}` : `DST ${title}`}</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{L.damageCalcIntro[lang]}</p>
        </section>

        <AdSlot variant="top" />

        <DamageCalculator weapons={weapons} targets={targets} text={text(lang)} />

        <section className="space-y-2 text-xs text-muted-foreground leading-relaxed">
          <p>
            {ko
              ? "혼자서 쉬지 않고 때린다고 보고 계산합니다. 보스가 회복하거나 무적인 구간, 스킬 트리 보너스, 아비게일과 볼프강의 코치 효과는 넣지 않았습니다. 햄 몽둥이는 신선할 때 기준입니다."
              : "Assumes one player attacking without a break. Boss healing and invulnerable moments, skill tree bonuses, Abigail and Wolfgang's coaching are not included. The Ham Bat is assumed to be fresh."}
          </p>
          <p>
            {ko
              ? "보스와 버프를 고르면 주소가 함께 바뀝니다. 주소를 복사하면 고른 조합 그대로 공유할 수 있습니다."
              : "The address updates with your choices, so you can copy it to share the exact setup."}
          </p>
        </section>

        <FaqSection title={L.faq[lang]} faq={faq} />

        <p className="text-sm">
          <Link href={`${routePrefix}/weapons`} className="underline underline-offset-2">{L.weaponsCompareAll[lang]}</Link>
        </p>

        <DataSourceNote kind="verified" lang={lang} />
      </main>
    </div>
  );
}

export function buildDamageCalculatorMetadata(lang: SeoLang) {
  return lang === "ko"
    ? pageMetadata(
        `굶지마 투게더 데미지 계산기 — 보스 ${bosses.length}종, 몇 대 때려야 잡을까`,
        `굶지마 투게더 보스 ${bosses.length}종을 무기별로 몇 대 때려야 잡는지, 무기가 몇 개 필요한지 계산합니다. 캐릭터, 투구, 고춧가루, 전기 공격, 차원 피해까지 게임 공식대로 반영합니다.`,
        "/damage-calculator", "nightsword.png", lang)
    : pageMetadata(
        `DST Damage Calculator — Hits to Kill All ${bosses.length} Bosses`,
        `Work out how many hits and weapons you need for all ${bosses.length} Don't Starve Together bosses, with character, helmet, Chili Flakes, electric and planar damage applied using the game's own formula.`,
        "/damage-calculator", "nightsword.png", lang);
}
