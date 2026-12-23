import { cookSeconds } from "@/lib/cook-time";
import { cookingRecipes } from "@/data/recipes";
import { cookpotIngredients } from "@/data/cookpot-ingredients";
import { ko } from "@/data/locales/ko";
import { generateFoodSeoText, generateFoodSeoTextKo } from "@/lib/seo-text";
import { COOK_STATION, effectLabel, requirementsKo } from "@/lib/cook-text";
import { canonicalForFood, resolveFoodSlug } from "@/lib/slug";
import { ingredientHref } from "@/lib/ingredient-slug";
import { nextOf } from "@/lib/next-of";
import { notFound } from "next/navigation";
import Link from "next/link";
import { L, type SeoLang } from "./labels";
import { JsonLd } from "./JsonLd";
import { Breadcrumb } from "./Breadcrumb";
import { SpawnCodeSection } from "./SpawnCodeSection";
import { AdSlot } from "@/components/ads/AdSlot";
import { AdBleed } from "@/components/ads/AdBleed";

const SITE_URL = "https://www.dstcraft.com";

const foodTypeKey = {
  meat: "ftMeat",
  veggie: "ftVeggie",
  goodies: "ftGoodies",
  roughage: "ftRoughage",
  nonfood: "ftNonfood",
  generic: "ftGeneric",
  seeds: "ftSeeds",
} as const;

const foodTypeColors: Record<string, string> = {
  meat: "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/30",
  veggie: "text-green-600 dark:text-green-400 bg-green-500/10 border-green-500/30",
  goodies: "text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  roughage: "text-lime-600 dark:text-lime-400 bg-lime-500/10 border-lime-500/30",
  nonfood: "text-zinc-500 bg-zinc-500/10 border-zinc-500/30",
  generic: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30",
};

export function FoodPageContent({ slug, lang }: { slug: string; lang: SeoLang }) {
  const id = resolveFoodSlug(slug);
  const recipe = id ? cookingRecipes.find((r) => r.id === id) : undefined;
  if (!recipe) notFound();

  const nameKo = ko.foods?.[recipe.id]?.name;
  const displayName = lang === "ko" ? (nameKo ?? recipe.name) : recipe.name;
  const subtitleName = lang === "ko" && nameKo ? recipe.name : null;

  const isWarlyOnly = recipe.station === "portablecookpot";
  const station = COOK_STATION[recipe.station];
  const stationLabel = station[lang].label;
  const usesPot = recipe.station === "cookpot" || isWarlyOnly;
  const reqKo = requirementsKo(recipe.requirements);
  const requirementsText = lang === "ko"
    ? reqKo.needed + (reqKo.excluded ? ` (제외: ${reqKo.excluded})` : "")
    : recipe.requirements;
  const cookSecs = cookSeconds(recipe);

  // Generate SEO text
  const ingredientNames = cookpotIngredients.map((i) => ({ id: i.id, name: i.name }));
  const ingredientKoNames = cookpotIngredients.map((i) => ({ id: i.id, nameKo: i.nameKo ?? i.name }));
  const seo = lang === "ko"
    ? generateFoodSeoTextKo(recipe, displayName, ingredientKoNames)
    : generateFoodSeoText(recipe, ingredientNames);

  // 게임의 요리 카드(cardIngredients)에 같은 재료가 있는 요리 — 겹치는 재료가 많은 순 (#228)
  const cardIds = new Set(recipe.cardIngredients?.map(([cardId]) => cardId));
  const sharedCount = (r: (typeof cookingRecipes)[number]) =>
    r.cardIngredients?.filter(([cardId]) => cardIds.has(cardId)).length ?? 0;
  const sameIngredientRecipes = nextOf(cookingRecipes, recipe, cookingRecipes.length)
    .filter((r) => sharedCount(r) > 0)
    .sort((a, b) => sharedCount(b) - sharedCount(a))
    .slice(0, 4);
  const relatedRecipes = nextOf(
    cookingRecipes.filter((r) => r.foodType === recipe.foodType && !sameIngredientRecipes.includes(r)),
    recipe,
    4,
  );

  const ingredientList = recipe.cardIngredients
    ? recipe.cardIngredients.map(([id, qty]) => {
        const ing = cookpotIngredients.find((x) => x.id === id);
        const ingName = lang === "ko" ? (ing?.nameKo ?? ing?.name ?? id) : (ing?.name ?? id);
        return `${ingName} ×${qty}`;
      })
    : [requirementsText];

  const routePrefix = lang === "ko" ? "/ko" : "";
  const canonicalSlug = canonicalForFood(recipe.id) ?? slug;
  const pageUrl = `${SITE_URL}${routePrefix}/food/${canonicalSlug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: displayName,
    description: lang === "ko"
      ? `굶지마 투게더(Don't Starve Together) ${station.ko.title}. 필요 재료: ${requirementsText}`
      : `${station.en.title} in Don't Starve Together. Requirements: ${requirementsText}`,
    image: `${SITE_URL}/images/game-items/${recipe.id}.png`,
    inLanguage: lang === "ko" ? "ko-KR" : "en-US",
    author: {
      "@type": "Organization",
      name: "DST Craft",
      url: SITE_URL,
    },
    ...(cookSecs !== null && {
      cookTime: `PT${Math.round(cookSecs)}S`,
      prepTime: "PT0S",
      totalTime: `PT${Math.round(cookSecs)}S`,
    }),
    recipeYield: lang === "ko" ? "1인분" : "1 serving",
    recipeCategory: L[foodTypeKey[recipe.foodType]]?.[lang] ?? recipe.foodType,
    recipeCuisine: "Don't Starve Together",
    recipeIngredient: ingredientList,
    recipeInstructions: !usesPot
      ? [{ "@type": "HowToStep", text: `${requirementsText} — ${station[lang].action}` }]
      : lang === "ko"
      ? [
          { "@type": "HowToStep", text: `${stationLabel}에 다음 재료를 넣습니다: ${ingredientList.join(", ")}` },
          { "@type": "HowToStep", text: cookSecs !== null ? `${stationLabel}을 작동시키고 ${cookSecs}초간 조리합니다.` : `${stationLabel}을 작동시켜 조리합니다.` },
          { "@type": "HowToStep", text: `${displayName} 완성. 효과: 체력 ${recipe.health}, 허기 ${recipe.hunger}, 정신력 ${recipe.sanity}.` },
        ]
      : [
          { "@type": "HowToStep", text: `Add to the ${stationLabel}: ${ingredientList.join(", ")}` },
          { "@type": "HowToStep", text: cookSecs !== null ? `Activate the ${stationLabel} and cook for ${cookSecs} seconds.` : `Activate the ${stationLabel} and wait for it to finish.` },
          { "@type": "HowToStep", text: `${displayName} is ready. Effects: Health ${recipe.health}, Hunger ${recipe.hunger}, Sanity ${recipe.sanity}.` },
        ],
    keywords: [
      "Don't Starve Together",
      "DST",
      displayName,
      stationLabel,
      L[foodTypeKey[recipe.foodType]]?.[lang] ?? recipe.foodType,
      station[lang].title,
      ...(subtitleName ? [subtitleName] : []),
    ].join(", "),
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang === "ko" ? "ko-KR" : "en-US",
    mainEntity: seo.faq.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={jsonLd} />
      <JsonLd data={faqLd} />

      <header className="border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link
            href={`${routePrefix}/?tab=cooking&cat=all&recipe=${recipe.id}`}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {L.backHome[lang]}
          </Link>
          <span className="text-xs text-muted-foreground">{L.cookingGuide[lang]}</span>
        </div>
        <Breadcrumb lang={lang} trail={[
            { name: L.browseAll[lang], path: `${routePrefix}/browse` },
            { name: L.crockPotRecipes[lang], path: `${routePrefix}/browse#recipes` },
            { name: displayName },
          ]} />
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <section className="flex gap-6 items-start">
          <div className="shrink-0 size-24 rounded-xl border border-border bg-surface flex items-center justify-center">
            <img
              src={`/images/game-items/${recipe.id}.png`}
              alt={displayName}
              className="size-20 object-contain"
            />
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="text-2xl font-bold text-foreground leading-tight">
              {lang === "ko"
                ? `${displayName} 레시피 | 굶지마 투게더`
                : `${displayName} Recipe | Don't Starve Together`}
            </h1>
            {subtitleName && (
              <p className="text-base text-muted-foreground mt-0.5">{subtitleName}</p>
            )}
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span
                className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border ${
                  foodTypeColors[recipe.foodType] ?? "text-muted-foreground border-border"
                }`}
              >
                {L[foodTypeKey[recipe.foodType]]?.[lang] ?? recipe.foodType}
              </span>
              {isWarlyOnly && (
                <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full border text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/30">
                  {L.warlyExclusive[lang]}
                </span>
              )}
            </div>
          </div>
        </section>

        <AdBleed>
          <AdSlot variant="top" />
        </AdBleed>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            {lang === "ko" ? `${displayName} ${L.howToCook.ko}` : `${L.howToCook.en} ${displayName}`}
          </h2>
          <p className="text-sm text-foreground/80 leading-relaxed">{seo.howToCook}</p>
        </section>

        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {L.stats[lang]}
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <StatCard icon="/images/ui/health.webp" label={lang === "ko" ? "체력" : "Health"} value={recipe.health} color="red" />
            <StatCard icon="/images/ui/hunger.webp" label={lang === "ko" ? "허기" : "Hunger"} value={recipe.hunger} color="yellow" />
            <StatCard icon="/images/ui/sanity.webp" label={lang === "ko" ? "정신력" : "Sanity"} value={recipe.sanity} color="blue" />
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            {displayName} {lang === "ko" ? "스탯" : "Stats"}
          </h2>
          <p className="text-sm text-foreground/80 leading-relaxed">{seo.statsExplanation}</p>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border bg-surface px-4 py-3">
            <p className="text-xs text-muted-foreground">{L.perish[lang]}</p>
            <p className="text-sm font-semibold mt-0.5">
              {recipe.perishDays === null ? L.never[lang] : `${recipe.perishDays} ${L.days[lang]}`}
            </p>
          </div>
          {cookSecs !== null && (
            <div className="rounded-lg border border-border bg-surface px-4 py-3">
              <p className="text-xs text-muted-foreground">{L.cookTime[lang]}</p>
              <p className="text-sm font-semibold mt-0.5">{cookSecs}s</p>
            </div>
          )}
          {recipe.temperature !== undefined && (
            <div className="rounded-lg border border-border bg-surface px-4 py-3">
              <p className="text-xs text-muted-foreground">{L.temperature[lang]}</p>
              <p className="text-sm font-semibold mt-0.5">
                {recipe.temperature > 0 ? "+" : ""}
                {recipe.temperature}°C / {recipe.temperatureDuration}s
              </p>
            </div>
          )}
          {recipe.specialEffect && (
            <div className="rounded-lg border border-border bg-surface px-4 py-3">
              <p className="text-xs text-muted-foreground">{L.specialEffect[lang]}</p>
              <p className="text-sm font-semibold mt-0.5">{effectLabel(recipe.specialEffect, lang)}</p>
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {L.requirements[lang]}
          </h2>
          <div className="rounded-lg border border-border bg-surface px-4 py-3">
            <p className="text-sm text-foreground leading-relaxed">{requirementsText}</p>
          </div>
        </section>

        {recipe.cardIngredients && recipe.cardIngredients.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {L.recommendedIngredients[lang]}
            </h2>
            <div className="flex flex-wrap gap-3">
              {recipe.cardIngredients.map(([id, qty]) => {
                const ing = cookpotIngredients.find((x) => x.id === id);
                const ingName = lang === "ko" ? (ing?.nameKo ?? ing?.name ?? id) : (ing?.name ?? id);
                const imgFile = ing?.image ?? `${id}.png`;
                const href = ingredientHref(id, routePrefix);
                const chipClass = "flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2";
                const chip = (
                  <>
                    <div className="relative shrink-0">
                      <img
                        src={`/images/game-items/${imgFile}`}
                        alt={ingName}
                        className="size-10 object-contain"
                        loading="lazy"
                      />
                      <span className="absolute -bottom-1 -right-1 bg-foreground text-background text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center leading-none">
                        {qty}
                      </span>
                    </div>
                    <span className="text-xs font-medium">{ingName}</span>
                  </>
                );
                return href ? (
                  <Link key={id} href={href} className={`${chipClass} hover:bg-surface-hover transition-colors`}>
                    {chip}
                  </Link>
                ) : (
                  <div key={id} className={chipClass}>
                    {chip}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {seo.bestIngredients && (
          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              {lang === "ko" ? `${displayName} 추천 조합` : `${L.bestIngredientsFor.en} ${displayName}`}
            </h2>
            <p className="text-sm text-foreground/80 leading-relaxed">{seo.bestIngredients}</p>
          </section>
        )}

        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {L.cookingStation[lang]}
          </h2>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
            <img
              src={`/images/game-items/${station.image}`}
              alt={stationLabel}
              className="size-8 object-contain"
              loading="lazy"
            />
            <span className="text-sm font-medium">{stationLabel}</span>
          </div>
        </section>

        <SpawnCodeSection ids={[recipe.id]} lang={lang} />

        <section>
          <h2 className="text-base font-semibold text-foreground mb-3">{L.faq[lang]}</h2>
          <div className="space-y-3">
            {seo.faq.map((q, i) => (
              <details key={i} className="rounded-lg border border-border bg-surface group">
                <summary className="px-4 py-3 text-sm font-medium text-foreground cursor-pointer select-none">
                  {q.question}
                </summary>
                <p className="px-4 pb-3 text-sm text-foreground/80 leading-relaxed">{q.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <RecipeGrid title={L.sameIngredientRecipes[lang]} recipes={sameIngredientRecipes} lang={lang} />
        <RecipeGrid
          title={`${L.relatedRecipes[lang]} ${L[foodTypeKey[recipe.foodType]]?.[lang] ?? ""} ${L.recipesSuffix[lang]}`}
          recipes={relatedRecipes}
          lang={lang}
        />

        <section className="rounded-xl border border-border bg-surface p-5 text-center space-y-2">
          <p className="text-sm font-medium text-foreground">{L.findMoreCookpot[lang]}</p>
          <p className="text-xs text-muted-foreground">{L.ctaCookHelper[lang]}</p>
          <Link
            href={`${routePrefix}/?tab=cooking&cat=all&recipe=${recipe.id}`}
            className="inline-block mt-1 rounded-lg bg-foreground text-background text-sm font-semibold px-5 py-2 hover:opacity-80 transition-opacity"
          >
            {L.openCookingGuide[lang]}
          </Link>
        </section>
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: "red" | "yellow" | "blue";
}) {
  const colorMap = {
    red: "text-red-600 dark:text-red-400",
    yellow: "text-yellow-600 dark:text-yellow-400",
    blue: "text-blue-600 dark:text-blue-400",
  };
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-3 text-center">
      <img src={icon} alt={label} className="size-5 object-contain mx-auto mb-1" loading="lazy" />
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-base font-bold mt-0.5 ${colorMap[color]}`}>
        {value > 0 ? "+" : ""}
        {value}
      </p>
    </div>
  );
}

export function buildFoodMetadata(slug: string, lang: SeoLang) {
  const id = resolveFoodSlug(slug);
  const recipe = id ? cookingRecipes.find((r) => r.id === id) : undefined;
  if (!recipe) return {};
  const canonicalSlug = canonicalForFood(recipe.id) ?? slug;
  const nameKo = ko.foods?.[recipe.id]?.name;
  const displayName = lang === "ko" ? (nameKo ?? recipe.name) : recipe.name;
  const station = COOK_STATION[recipe.station];
  const signed = (v: number) => `${v > 0 ? "+" : ""}${v}`;
  const reqKo = requirementsKo(recipe.requirements);

  // 한국어 검색어는 '굶지마'다 — 제목에 넣는다 (#227)
  const title = lang === "ko"
    ? `${displayName} 만드는 법 — 굶지마 투게더 ${station.ko.title}`
    : `${displayName} — Don't Starve Together ${station.en.title}`;

  const description = lang === "ko"
    ? `굶지마 투게더(Don't Starve Together) ${station.ko.title}: ${displayName}. 재료: ${reqKo.needed}${reqKo.excluded ? ` (제외: ${reqKo.excluded})` : ""}. 허기 ${signed(recipe.hunger)}, 체력 ${signed(recipe.health)}, 정신력 ${signed(recipe.sanity)}.`
    : `Learn how to make ${displayName} in Don't Starve Together. ${station.en.label} recipe — Health: ${signed(recipe.health)}, Hunger: ${signed(recipe.hunger)}, Sanity: ${signed(recipe.sanity)}. See ingredients, stats, and tips.`;

  const enUrl = `${SITE_URL}/food/${canonicalSlug}`;
  const koUrl = `${SITE_URL}/ko/food/${canonicalSlug}`;
  const canonical = lang === "ko" ? koUrl : enUrl;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: enUrl,
        "x-default": enUrl,
        ko: koUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: [{ url: `${SITE_URL}/images/game-items/${recipe.id}.png` }],
    },
  };
}

function RecipeGrid({ title, recipes, lang }: { title: string; recipes: typeof cookingRecipes; lang: SeoLang }) {
  if (recipes.length === 0) return null;
  const routePrefix = lang === "ko" ? "/ko" : "";
  return (
    <section>
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        {title}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {recipes.map((r) => {
          const rNameKo = ko.foods?.[r.id]?.name;
          const rDisplayName = lang === "ko" ? (rNameKo ?? r.name) : r.name;
          const rSubtitle = lang === "ko" ? r.name : null;
          return (
            <Link
              key={r.id}
              href={`${routePrefix}/food/${canonicalForFood(r.id)}`}
              className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface px-3 py-3 hover:border-ring transition-colors text-center"
            >
              <img
                src={`/images/game-items/${r.id}.png`}
                alt={rDisplayName}
                className="size-10 object-contain"
                loading="lazy"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{rDisplayName}</p>
                {rSubtitle && (
                  <p className="text-[10px] text-muted-foreground truncate">{rSubtitle}</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
