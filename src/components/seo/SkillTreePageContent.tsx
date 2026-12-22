import { SkillIcon } from "@/components/ui/SkillIcon";
import { characters } from "@/data/characters";
import { CHARACTERS_WITH_SKILLS, skillTrees } from "@/data/skill-trees/registry";
import { skillTranslations } from "@/data/skill-trees/translations";
import { itemName } from "@/lib/i18n";
import { skillBranches, skillTitle, type SkillEntry } from "@/lib/skill-tree-text";
import { assetPath } from "@/lib/asset-path";
import { generateSkillTreeSeoText, generateSkillTreeSeoTextKo } from "@/lib/seo-text";
import { canonicalForItem } from "@/lib/slug";
import { nextOf } from "@/lib/next-of";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Fragment } from "react";
import { L, type SeoLang } from "./labels";
import { JsonLd } from "./JsonLd";
import { Breadcrumb } from "./Breadcrumb";
import { DataSourceNote, FaqSection, faqLd } from "./list-schema";
import { AdSlot } from "@/components/ads/AdSlot";
import { AdBleed } from "@/components/ads/AdBleed";
import { SharedBuildRedirect } from "./SharedBuildRedirect";

const SITE_URL = "https://www.dstcraft.com";

const skillCountText = (n: number, lang: SeoLang) =>
  lang === "ko" ? `스킬 ${n}개` : `${n} skill${n === 1 ? "" : "s"}`;

/** 스킬 한 개 — 설명은 인게임 문구 그대로, 선행 스킬은 같은 페이지의 그 스킬로 이어진다 */
function SkillCard({ entry, lang, routePrefix }: { entry: SkillEntry; lang: SeoLang; routePrefix: string }) {
  const { node, requires, conditions, items } = entry;
  const tr = skillTranslations[node.id];
  const title = skillTitle(node.id, lang);
  const titleEn = lang === "ko" ? tr?.title.en : null;
  return (
    <div id={node.id} className="scroll-mt-4 flex items-start gap-3 rounded-lg border border-border bg-surface px-4 py-3">
      {node.icon && <SkillIcon icon={node.icon} alt={title} className="size-10" />}
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium text-foreground leading-tight">{title}</h3>
        {titleEn && titleEn !== title && <p className="text-[10px] text-muted-foreground">{titleEn}</p>}
        {tr?.desc && <p className="text-xs text-foreground/80 mt-1 leading-relaxed whitespace-pre-line">{tr.desc[lang]}</p>}
        {tr?.details && (
          <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed whitespace-pre-line rounded-md bg-muted/50 px-2.5 py-1.5">
            {tr.details[lang]}
          </p>
        )}
        {requires.length > 0 && (
          <p className="text-[11px] text-muted-foreground mt-1.5">
            {L.skillRequires[lang]}:{" "}
            {requires.map((anyOf, i) => (
              <Fragment key={i}>
                {i > 0 && ", "}
                {anyOf.map((id, j) => (
                  <Fragment key={id}>
                    {j > 0 && L.skillRequiresOr[lang]}
                    <a href={`#${id}`} className="underline decoration-dotted hover:text-foreground">
                      {skillTitle(id, lang)}
                    </a>
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </p>
        )}
        {conditions.length > 0 && (
          <ul className="mt-1.5 space-y-0.5">
            {conditions.map((c) => (
              <li key={c} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                <img src={assetPath("/images/ui/skill_lock_large.webp")} alt="" className="size-3.5 shrink-0" loading="lazy" />
                <span className="whitespace-pre-line">{c}</span>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <div className="mt-2">
            <p className="text-[11px] text-muted-foreground mb-1">{L.skillUnlocks[lang]}</p>
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`${routePrefix}/item/${canonicalForItem(item.id)}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground hover:border-ring transition-colors"
                >
                  <img src={assetPath(`/images/game-items/${item.image}`)} alt="" className="size-6 object-contain" loading="lazy" />
                  {itemName(item, lang)}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function SkillTreePageContent({ slug, lang }: { slug: string; lang: SeoLang }) {
  const char = characters.find((c) => c.id === slug);
  const tree = skillTrees[slug];
  if (!char || !tree) notFound();

  const displayName = lang === "ko" ? (char.nameKo ?? char.name) : char.name;
  const subtitle = lang === "ko" ? char.name : null;

  const branches = skillBranches(tree, lang);
  const skillCount = branches.reduce((n, b) => n + b.skills.length, 0);
  const seo = lang === "ko"
    ? generateSkillTreeSeoTextKo(displayName, tree)
    : generateSkillTreeSeoText(displayName, tree);

  // 목록에서 다음 순서의 캐릭터 넷 — 페이지마다 다르고 빌드마다 같다
  const otherChars = nextOf(CHARACTERS_WITH_SKILLS, slug, 4)
    .map((id) => characters.find((c) => c.id === id)!)
    .filter(Boolean);

  const routePrefix = lang === "ko" ? "/ko" : "";
  const pageUrl = `${SITE_URL}${routePrefix}/skill-tree/${char.id}`;
  const inLanguage = lang === "ko" ? "ko-KR" : "en-US";

  const videoGame = {
    "@type": "VideoGame",
    name: "Don't Starve Together",
    url: "https://www.klei.com/games/dont-starve-together",
    applicationCategory: "Game",
    gamePlatform: ["PC", "Mac", "Linux", "PlayStation", "Xbox", "Nintendo Switch"],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: lang === "ko"
      ? `${displayName} 스킬트리 — Don't Starve Together`
      : `${displayName} Skill Tree — Don't Starve Together`,
    description: seo.overview,
    image: `${SITE_URL}/images/characters/${char.portrait}.png`,
    inLanguage,
    url: pageUrl,
    isPartOf: {
      "@type": "WebApplication",
      name: "Don't Craft Without Recipes",
      url: SITE_URL,
    },
    about: videoGame,
  };

  const softwareAppLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: lang === "ko"
      ? `${displayName} 스킬트리 시뮬레이터 — Don't Starve Together`
      : `${displayName} Skill Tree Simulator — Don't Starve Together`,
    description: L.skillSimulatorHelper[lang],
    url: pageUrl,
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    inLanguage,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    about: videoGame,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SharedBuildRedirect charId={char.id} />
      <JsonLd data={jsonLd} />
      <JsonLd data={softwareAppLd} />
      <JsonLd data={faqLd(seo.faq, lang)} />

      <header className="border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link
            href={`${routePrefix}/character/${char.id}`}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← {displayName}
          </Link>
          <span className="text-xs text-muted-foreground">{L.skillTreeGuide[lang]}</span>
        </div>
        <Breadcrumb lang={lang} trail={[
            { name: L.skillTreesLink[lang], path: `${routePrefix}/skill-trees` },
            { name: displayName },
          ]} />
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="flex gap-6 items-start">
          <div className="shrink-0 size-28 rounded-xl border border-border bg-surface flex items-center justify-center overflow-hidden">
            <img src={`/images/characters/${char.portrait}.png`} alt={displayName} className="h-24 object-contain" />
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="text-2xl font-bold text-foreground leading-tight">
              {displayName} {L.skillTreeOfX[lang]} | Don&apos;t Starve Together
            </h1>
            {subtitle && (
              <p className="text-base text-muted-foreground mt-0.5">
                {subtitle} {L.skillTreeOfX[lang]}
              </p>
            )}
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-primary/30 bg-primary/10 text-primary">
                {skillCountText(skillCount, lang)}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-muted-foreground/30 bg-muted text-muted-foreground">
                {lang === "ko" ? `갈래 ${branches.length}개` : `${branches.length} branches`}
              </span>
            </div>
          </div>
        </section>

        <AdBleed>
          <AdSlot variant="top" />
        </AdBleed>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            {lang === "ko" ? `${displayName} 스킬트리 소개` : `About ${displayName}'s Skill Tree`}
          </h2>
          <p className="text-sm text-foreground/80 leading-relaxed">{seo.overview}</p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">{L.skillPointsTitle[lang]}</h2>
          <p className="text-sm text-foreground/80 leading-relaxed">{seo.pointsDescription}</p>
        </section>

        <nav aria-label={L.skillBranches[lang]} className="flex flex-wrap gap-2">
          {branches.map((b) => (
            <a
              key={b.id}
              href={`#branch-${b.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-ring transition-colors"
            >
              <span className="size-2 rounded-full" style={{ backgroundColor: b.color }} />
              {b.name}
              <span className="text-muted-foreground">{b.skills.length}</span>
            </a>
          ))}
        </nav>

        {branches.map((b) => (
          <section key={b.id} id={`branch-${b.id}`} className="scroll-mt-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground mb-3">
              <span className="size-3 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
              {b.name}
              <span className="text-xs font-normal text-muted-foreground">
                {skillCountText(b.skills.length, lang)}
              </span>
            </h2>
            <div className="space-y-2">
              {b.skills.map((entry) => (
                <SkillCard key={entry.node.id} entry={entry} lang={lang} routePrefix={routePrefix} />
              ))}
            </div>
          </section>
        ))}

        {char.id === "wx-78" && (
          <p className="text-sm">
            <Link href={`${routePrefix}/wx78-circuits`} className="underline underline-offset-2 hover:text-foreground">
              {L.wx78CircuitsAll[lang]}
            </Link>
          </p>
        )}

        <FaqSection title={L.faq[lang]} faq={seo.faq} />

        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            <Link href={`${routePrefix}/skill-trees`} className="hover:underline">
              {L.otherSkillTrees[lang]} →
            </Link>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {otherChars.map((c) => {
              const primary = lang === "ko" ? (c.nameKo ?? c.name) : c.name;
              const secondary = lang === "ko" ? c.name : null;
              return (
                <Link
                  key={c.id}
                  href={`${routePrefix}/skill-tree/${c.id}`}
                  className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface px-3 py-3 hover:border-ring transition-colors text-center"
                >
                  <img src={`/images/characters/${c.portrait}.png`} alt={primary} className="h-12 object-contain" loading="lazy" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{primary}</p>
                    {secondary && secondary !== primary && (
                      <p className="text-[10px] text-muted-foreground truncate">{secondary}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 text-center space-y-2">
          <p className="text-sm font-medium text-foreground">
            {L.trySkillSimulator[lang].replace("{x}", displayName)}
          </p>
          <p className="text-xs text-muted-foreground">{L.skillSimulatorHelper[lang]}</p>
          <Link
            href={`/?tab=skills&char=${char.id}`}
            className="inline-block mt-1 rounded-lg bg-foreground text-background text-sm font-semibold px-5 py-2 hover:opacity-80 transition-opacity"
          >
            {L.openSkillTreeSimulator[lang]}
          </Link>
        </section>

        <DataSourceNote kind="verified" lang={lang} />
      </main>
    </div>
  );
}

export function buildSkillTreeMetadata(slug: string, lang: SeoLang) {
  const char = characters.find((c) => c.id === slug);
  const tree = skillTrees[slug];
  if (!char || !tree) return {};

  const displayName = lang === "ko" ? (char.nameKo ?? char.name) : char.name;
  const branches = skillBranches(tree, lang);
  const skillCount = branches.reduce((n, b) => n + b.skills.length, 0);
  const branchNames = branches.map((b) => b.name);

  const title = lang === "ko"
    ? `${displayName} 스킬트리 — Don't Starve Together 스킬트리 시뮬레이터`
    : `${displayName} Skill Tree — Don't Starve Together Skill Tree Simulator`;
  const description = lang === "ko"
    ? `${displayName}의 스킬 ${skillCount}개 전체: 인게임 설명, 선행 스킬, 해금 조건과 아이템. 갈래는 ${branchNames.join(", ")}. 시뮬레이터로 빌드도 짜 보세요.`
    : `All ${skillCount} of ${displayName}'s skills in Don't Starve Together: what each one does, what it requires and the items it unlocks. Branches: ${branchNames.join(", ")}.`;

  const enUrl = `${SITE_URL}/skill-tree/${slug}`;
  const koUrl = `${SITE_URL}/ko/skill-tree/${slug}`;
  const canonical = lang === "ko" ? koUrl : enUrl;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: enUrl, "x-default": enUrl, ko: koUrl },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: [{ url: `${SITE_URL}/images/characters/${char.portrait}.png` }],
    },
  };
}
