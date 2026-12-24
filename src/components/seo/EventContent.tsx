import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AdSlot } from "@/components/ads/AdSlot";
import { creatureNames } from "@/data/creature-names";
import { itemHref } from "@/lib/catalog-slug";
import { eventBySlug, eventItems, gameEvents, type GameEvent } from "@/lib/game-events";
import { itemDesc, itemNameWithYield } from "@/lib/i18n";
import type { CraftingItem } from "@/lib/types";
import { Breadcrumb } from "./Breadcrumb";
import { JsonLd } from "./JsonLd";
import { L, type SeoLang } from "./labels";
import { DataSourceNote, FaqSection, faqLd, itemListLd, type FaqEntry } from "./list-schema";
import { MaterialInline } from "./MaterialInline";

/**
 * `/events`, `/event/<slug>` (+ `/ko`) — 이벤트별 제작 아이템 모음 (#234).
 * 이벤트 기간은 게임 데이터에 없어서 "진행 중" 표시나 날짜를 적지 않는다.
 * 손으로 적은 규칙(월드 설정, 축제 식탁 효과, 명절의 기운)은 `scripts/check-event-facts.py`가 게임과 대조한다.
 */

const SITE_URL = "https://www.dstcraft.com";
const PATH = "/events";
const prefixOf = (lang: SeoLang) => (lang === "ko" ? "/ko" : "");

function settingsFaq(name: string | null, lang: SeoLang): FaqEntry {
  if (lang === "ko") {
    return {
      question: name ? `${name} 기간이 아닐 때도 켤 수 있나요?` : "이벤트 기간이 아닐 때도 켤 수 있나요?",
      answer: `네. 월드 설정의 '이벤트' 항목에서 ${name ? `'${name}'` : "원하는 이벤트"}를 '항상'으로 바꾸면 됩니다. 여러 이벤트를 동시에 켤 수도 있습니다.`,
    };
  }
  return {
    question: name ? `Can I play ${name} out of season?` : "Can I turn on an event out of season?",
    answer: `Yes. In World Settings, find the Events group and set ${name ?? "the event you want"} to Always. You can have several events on at once.`,
  };
}

function eventFaq(event: GameEvent, lang: SeoLang): FaqEntry[] {
  const settings = settingsFaq(event.slug === "lunar-new-year" ? null : event.name[lang], lang);
  if (event.slug !== "winters-feast") return [settings];
  const i = lang === "ko" ? 1 : 0;
  const pig = creatureNames.gingerbreadpig[i];
  const varg = creatureNames.gingerbreadwarg[i];
  return lang === "ko"
    ? [
        settings,
        {
          question: "겨울 축제 요리는 어떻게 먹나요?",
          answer:
            "겨울 축제 탁자에 올려 두고 먹습니다. 먹고 나면 한동안 2초마다 체력 1과 약간의 허기가 차고, 정신력도 오르며, 허기가 줄지 않습니다. 함께 먹는 사람과 음식 종류가 많을수록 효과가 오래갑니다.",
        },
        {
          question: "명절의 기운은 어디서 얻나요?",
          answer: `${pig}를 잡으면 1개, ${varg}를 잡으면 5개 이상 나옵니다.`,
        },
      ]
    : [
        settings,
        {
          question: "How do you eat Winter's Feast food?",
          answer:
            "Place it on a Winter's Feast Table and feast there. For a while afterwards you gain 1 health and a little hunger every 2 seconds, gain sanity, and your hunger stops draining. The effect lasts longer with more people feasting and more kinds of food.",
        },
        {
          question: "Where do you get Holiday Cheer?",
          answer: `A ${pig} drops 1 and a ${varg} drops at least 5.`,
        },
      ];
}

function EventItemRow({ item, lang, routePrefix }: { item: CraftingItem; lang: SeoLang; routePrefix: string }) {
  const name = itemNameWithYield(item, lang);
  const href = itemHref(item.id, routePrefix);
  const costs = [
    { amount: item.healthCost, label: L.healthCost[lang] },
    { amount: item.sanityCost, label: L.sanityCost[lang] },
  ].filter((c) => c.amount);
  return (
    <li id={item.id} className="flex scroll-mt-4 gap-3 px-3 py-3 target:bg-muted">
      <img src={`/images/game-items/${item.image}`} alt="" className="size-11 shrink-0 object-contain" loading="lazy" />
      <div className="min-w-0">
        <h3 className="text-sm font-semibold leading-tight">
          {href ? <Link href={href} className="hover:underline">{name}</Link> : name}
          {lang === "ko" && itemNameWithYield(item, "en") !== name && (
            <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">{item.name}</span>
          )}
        </h3>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{itemDesc(item, lang)}</p>
        <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-foreground/80">
          <MaterialInline list={item.materials} lang={lang} routePrefix={routePrefix} />
          {costs.map((c) => (
            <span key={c.label} className="tabular-nums">{c.label} {c.amount}</span>
          ))}
        </p>
      </div>
    </li>
  );
}

function PageHeader({ event, lang }: { event?: GameEvent; lang: SeoLang }) {
  const p = prefixOf(lang);
  const title = event?.name[lang] ?? L.events[lang];
  return (
    <header className="border-b border-border px-4 py-3">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <Link href={`${p}/`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          {L.backHome[lang]}
        </Link>
        <span className="text-xs text-muted-foreground">{title}</span>
      </div>
      <Breadcrumb
        lang={lang}
        trail={[
          { name: L.browseAll[lang], path: `${p}/browse` },
          ...(event ? [{ name: L.events[lang], path: `${p}${PATH}` }] : []),
          { name: title },
        ]}
      />
    </header>
  );
}

function EventCard({ event, lang }: { event: GameEvent; lang: SeoLang }) {
  const n = eventItems(event).length;
  return (
    <Link
      href={`${prefixOf(lang)}/event/${event.slug}`}
      className="flex items-center gap-4 rounded-lg border border-border bg-surface px-4 py-3 hover:border-ring transition-colors"
    >
      <img src={`/images/game-items/${event.image}`} alt="" className="size-12 shrink-0 object-contain" loading="lazy" />
      <div className="min-w-0">
        <h2 className="text-base font-semibold">{event.name[lang]}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          {lang === "ko" ? `제작법 ${n}개` : `${n} recipes`} · {event.sections.map((s) => s.title[lang]).join(", ")}
        </p>
      </div>
    </Link>
  );
}

export function EventsListContent({ lang }: { lang: SeoLang }) {
  const faq = [settingsFaq(null, lang)];
  const p = prefixOf(lang);
  const listLd = itemListLd(
    L.events[lang],
    `${p}${PATH}`,
    gameEvents.map((e) => ({
      name: e.name[lang],
      path: `${p}/event/${e.slug}`,
      image: `/images/game-items/${e.image}`,
    })),
    lang,
  );
  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={listLd} />
      <JsonLd data={faqLd(faq, lang)} />
      <PageHeader lang={lang} />
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="space-y-3">
          <h1 className="text-2xl font-bold">{lang === "ko" ? "굶지마 투게더 이벤트 모음" : "DST Seasonal Events"}</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{L.eventsIntro[lang]}</p>
        </section>
        <AdSlot variant="top" />
        <div className="space-y-3">
          {gameEvents.map((e) => <EventCard key={e.slug} event={e} lang={lang} />)}
        </div>
        <FaqSection title={L.faq[lang]} faq={faq} />
        <DataSourceNote kind="verified" lang={lang} />
      </main>
    </div>
  );
}

function introOf(event: GameEvent, lang: SeoLang): string {
  const n = eventItems(event).length;
  const name = event.name[lang];
  if (event.slug === "lunar-new-year") {
    return lang === "ko"
      ? `설날 이벤트는 해마다 주인공이 다릅니다. 해마다 다른 사당과 그 사당에서 만드는 아이템 ${n}개의 재료를 모았습니다.`
      : `Each Lunar New Year event stars a different creature with its own shrine. Here are all ${n} recipes, with materials and what each shrine wants as an offering.`;
  }
  return lang === "ko"
    ? `${name} 이벤트에서만 얻을 수 있는 아이템 ${n}개와 재료입니다.`
    : `All ${n} recipes available only during the ${name} event, with their materials.`;
}

export function EventPageContent({ slug, lang }: { slug: string; lang: SeoLang }) {
  const event = eventBySlug(slug);
  if (!event) notFound();
  const p = prefixOf(lang);
  const path = `${p}/event/${event.slug}`;
  const faq = eventFaq(event, lang);
  const name = event.name[lang];
  const listLd = itemListLd(
    name,
    path,
    eventItems(event).map((i) => ({
      name: itemNameWithYield(i, lang),
      path: itemHref(i.id, p) ?? `${path}#${i.id}`,
      image: `/images/game-items/${i.image}`,
    })),
    lang,
  );
  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={listLd} />
      <JsonLd data={faqLd(faq, lang)} />
      <PageHeader event={event} lang={lang} />
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="space-y-3">
          <h1 className="text-2xl font-bold">
            {lang === "ko" ? `굶지마 투게더 ${name} 제작법` : `DST ${name} Recipes`}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{introOf(event, lang)}</p>
          <nav className="flex flex-wrap gap-2">
            {event.sections.map((s) => (
              <a
                key={s.id}
                href={`#section-${s.id}`}
                className="text-xs rounded-full border border-border bg-surface px-2.5 py-1 text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
              >
                {s.title[lang]} {s.items.length}
              </a>
            ))}
          </nav>
        </section>

        <AdSlot variant="top" />

        {event.sections.map((s) => (
          <section key={s.id} id={`section-${s.id}`} className="scroll-mt-4 space-y-3">
            <h2 className="text-lg font-semibold">{s.title[lang]}</h2>
            {s.note && <p className="text-xs text-muted-foreground">{s.note[lang]}</p>}
            <ul className="divide-y divide-border/50 rounded-lg border border-border bg-surface">
              {s.items.map((i) => <EventItemRow key={i.id} item={i} lang={lang} routePrefix={p} />)}
            </ul>
          </section>
        ))}

        <FaqSection title={L.faq[lang]} faq={faq} />

        <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {gameEvents.filter((e) => e !== event).map((e) => (
            <Link key={e.slug} href={`${p}/event/${e.slug}`} className="underline underline-offset-2">
              {e.name[lang]}
            </Link>
          ))}
        </nav>

        <DataSourceNote kind="verified" lang={lang} />
      </main>
    </div>
  );
}

function metadataOf(title: string, description: string, path: string, image: string, lang: SeoLang): Metadata {
  const enUrl = `${SITE_URL}${path}`;
  const koUrl = `${SITE_URL}/ko${path}`;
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
      images: [{ url: `${SITE_URL}/images/game-items/${image}` }],
    },
  };
}

export function buildEventsMetadata(lang: SeoLang): Metadata {
  const title = lang === "ko"
    ? "굶지마 투게더 이벤트 — 겨울 축제·신비의 밤·까악제·설날 제작법"
    : "DST Events — Winter's Feast, Hallowed Nights, Cawnival & Lunar New Year";
  return metadataOf(title, L.eventsIntro[lang], PATH, gameEvents[0].image, lang);
}

export function buildEventMetadata(slug: string, lang: SeoLang): Metadata {
  const event = eventBySlug(slug);
  if (!event) return {};
  const n = eventItems(event).length;
  const name = event.name[lang];
  const samples = event.sections.map((s) => s.title[lang]).slice(0, 4).join(", ");
  const title = lang === "ko" ? `굶지마 투게더 ${name} 제작법 ${n}개 — 재료 모음` : `DST ${name} Recipes — All ${n} Items & Materials`;
  const description = lang === "ko"
    ? `굶지마 투게더 ${name} 아이템 ${n}개의 재료와 만드는 곳을 한눈에 봅니다. ${samples}. 이벤트를 켜는 방법도 볼 수 있습니다.`
    : `Every ${name} recipe in Don't Starve Together with materials and where to craft it: ${samples}. Includes how to turn the event on.`;
  return metadataOf(title, description, `/event/${slug}`, event.image, lang);
}
