import Link from "next/link";
import { commandCategories, consoleCommands, resolveCommand, type CommandCategoryId } from "@/data/console-commands";
import { AdSlot } from "@/components/ads/AdSlot";
import { CopyCommandArea } from "@/components/ui/CopyCommandArea";
import { itemHref } from "@/lib/catalog-slug";
import { creatureHref } from "@/lib/creature-slug";
import { canonicalForBoss, canonicalForFood } from "@/lib/slug";
import { spawnGroups, type SpawnGroupId } from "@/lib/spawn-code";
import { t } from "@/lib/i18n";
import { pp } from "@/lib/seo-text";
import { L, type SeoLang } from "./labels";
import { JsonLd } from "./JsonLd";
import { CommandButton } from "./SpawnCodeSection";
import { DataSourceNote, FaqSection, faqLd, fillTemplate as fill, type FaqEntry } from "./list-schema";

/**
 * `/console`, `/ko/console` — 콘솔 명령어·소환 코드 (#229).
 * 명령은 콘솔 탭과 같은 `console-commands.ts`, 소환 코드는 `spawn-code.ts`에서 온다.
 * prefab마다 페이지를 만들지는 않는다 — 코드 한 줄뿐인 얇은 페이지가 된다.
 */

const SITE_URL = "https://www.dstcraft.com";
type Text = Record<SeoLang, string>;

const T = {
  howTitle: { en: "How to Use the Console", ko: "콘솔 여는 법과 쓰는 법" },
  // 여는 키: dontstarve.wiki.gg/wiki/Console. Remote/Local 전환·권한: consolescreen.lua
  how: [
    {
      en: "Press ` (the ~ key, below Esc) to open the console, type or paste a command, and press Enter. If the key does not respond, check the console key under Options → Controls.",
      ko: "키보드 Esc 아래의 `(~) 키로 콘솔을 열고, 명령어를 입력하거나 붙여 넣은 뒤 Enter를 누릅니다. 열리지 않으면 게임 설정의 조작 항목에서 콘솔 키를 확인하세요.",
    },
    {
      en: "On a server, commands that change the world need admin rights. With them, the input line shows “Remote:” — press Ctrl to switch between Remote and Local. Use Remote for the commands on this page.",
      ko: "서버에서 월드를 바꾸는 명령은 관리자 권한이 있어야 합니다. 권한이 있으면 입력줄 앞에 'Remote:'가 보이고 Ctrl 키로 Remote와 Local을 바꿀 수 있습니다. 이 페이지의 명령어는 Remote로 입력하세요.",
    },
    {
      en: "Click any command or code below to copy it.",
      ko: "아래 명령어나 코드를 누르면 복사됩니다.",
    },
  ] satisfies Text[],
  commands: { en: "Console Commands", ko: "콘솔 명령어" },
  codes: { en: "Spawn Codes", ko: "소환 코드 목록" },
  codesIntro: {
    en: "c_give puts items in your inventory; c_spawn places things at the cursor. Add a number for more than one: {example} gives 10. Clicking a code copies the full command.",
    ko: "c_give는 인벤토리에 넣고, c_spawn은 커서 위치에 소환합니다. 여러 개가 필요하면 숫자를 붙이세요. {example}은 10개입니다. 코드를 누르면 명령어 전체가 복사됩니다.",
  },
  faq: { en: "FAQ", ko: "자주 묻는 질문" },
} as const;

const GROUP_LABEL: Record<SpawnGroupId, Text> = {
  giant: { en: "Boss Spawn Codes", ko: "보스 소환 코드" },
  creature: { en: "Creature Spawn Codes", ko: "생물 소환 코드" },
  item: { en: "Item Codes", ko: "아이템 코드" },
  food: { en: "Food Codes", ko: "음식 코드" },
  thing: { en: "Structure and Object Codes", ko: "구조물·지형물 코드" },
};

function command(category: CommandCategoryId, id: string): string {
  const cmd = consoleCommands[category].find((c) => c.id === id);
  if (!cmd) throw new Error(`console command not found: ${category}/${id}`);
  return resolveCommand(cmd);
}

function consoleFaq(lang: SeoLang, nameOf: (id: string) => string): FaqEntry[] {
  const ko = lang === "ko";
  const log = nameOf("log");
  const boss = nameOf("deerclops");
  return [
    {
      question: ko ? "굶지마 투게더에서 아이템을 콘솔로 어떻게 받나요?" : "How do I give myself items in Don't Starve Together?",
      answer: ko
        ? '콘솔에 c_give("프리팹 ID", 개수)를 입력합니다. 예를 들어 c_give("log", 10)은 인벤토리에 ' + `${log} 10개를 넣습니다.`
        : 'Enter c_give("prefab ID", amount) in the console. For example, c_give("log", 10) puts ' + `${log} ×10 in your inventory.`,
    },
    {
      question: ko ? "보스는 콘솔로 어떻게 소환하나요?" : "How do I spawn a boss with the console?",
      answer: ko
        ? `c_spawn("프리팹 ID")를 입력하면 커서 위치에 나타납니다. ${pp(boss, "은", "는")} c_spawn("deerclops")입니다.`
        : `Enter c_spawn("prefab ID") and it appears at the cursor. For ${boss} it is c_spawn("deerclops").`,
    },
    {
      question: ko ? "유령이 됐을 때 콘솔로 부활하려면?" : "How do I revive myself with the console?",
      answer: ko
        ? `유령 상태에서 ${command("player", "revive")} 또는 c_godmode()를 입력합니다.`
        : `While you are a ghost, enter ${command("player", "revive")} or c_godmode().`,
    },
    {
      question: ko ? "무적은 어떻게 켜고 끄나요?" : "How do I turn god mode on and off?",
      answer: ko
        ? "c_godmode()를 입력하면 켜지고, 한 번 더 입력하면 꺼집니다. c_supergodmode()는 체력·허기·정신력까지 채워 줍니다."
        : "Enter c_godmode() to turn it on and enter it again to turn it off. c_supergodmode() also refills health, hunger and sanity.",
    },
    {
      question: ko ? "계절은 어떻게 바꾸나요?" : "How do I change the season?",
      answer: ko
        ? `${command("world", "setseason")}을 입력합니다. winter 자리에 autumn, spring, summer를 넣으면 그 계절로 바뀝니다.`
        : `Enter ${command("world", "setseason")}. Replace winter with autumn, spring or summer for the other seasons.`,
    },
  ];
}

export function ConsoleContent({ lang }: { lang: SeoLang }) {
  const routePrefix = lang === "ko" ? "/ko" : "";
  const collator = new Intl.Collator(lang);
  const groups = spawnGroups().map((g) => ({
    ...g,
    entries: [...g.entries].sort((a, b) => collator.compare(a[lang], b[lang]) || a.id.localeCompare(b.id)),
  }));
  const hrefOf = (group: SpawnGroupId, id: string): string | undefined => {
    if (group === "creature") return creatureHref(id, routePrefix);
    if (group === "giant") {
      const slug = canonicalForBoss(id);
      return slug && `${routePrefix}/boss/${slug}`;
    }
    if (group === "food") {
      const slug = canonicalForFood(id);
      return slug && `${routePrefix}/food/${slug}`;
    }
    return itemHref(id, routePrefix);
  };
  const nameOf = (id: string) => groups.flatMap((g) => g.entries).find((e) => e.id === id)?.[lang] ?? id;
  const faq = consoleFaq(lang, nameOf);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: L.consolePageHeading[lang].replace("\n", " "),
    description: L.consoleIntro[lang],
    url: `${SITE_URL}${routePrefix}/console`,
    inLanguage: lang === "ko" ? "ko-KR" : "en-US",
    image: `${SITE_URL}/images/game-items/papyrus.png`,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd data={jsonLd} />
      <JsonLd data={faqLd(faq, lang)} />

      <header className="border-b border-border px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href={`${routePrefix}/`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            {L.backHome[lang]}
          </Link>
          <span className="text-xs text-muted-foreground">{L.consoleGuide[lang]}</span>
        </div>
      </header>

      <CopyCommandArea>
        <main className="max-w-4xl mx-auto px-4 py-8 space-y-10">
          <section className="text-center space-y-4">
            <img src="/images/game-items/papyrus.png" alt="" className="mx-auto size-16 object-contain" />
            <h1 className="text-3xl font-bold whitespace-pre-line">{L.consolePageHeading[lang]}</h1>
            <p className="text-muted-foreground max-w-lg mx-auto">{L.consoleIntro[lang]}</p>
            <Link
              href={`${routePrefix}/?tab=console`}
              className="inline-block rounded-lg bg-foreground text-background text-sm font-semibold px-6 py-3 hover:opacity-80 transition-opacity"
            >
              {L.openConsole[lang]}
            </Link>
          </section>

          <AdSlot variant="top" />

          <nav className="flex flex-wrap gap-1.5">
            {[
              ...commandCategories.map((c) => ({ href: `#cmd-${c.id}`, label: t(lang, c.labelKey), n: consoleCommands[c.id].length })),
              ...groups.map((g) => ({ href: `#codes-${g.id}`, label: GROUP_LABEL[g.id][lang], n: g.entries.length })),
            ].map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="text-xs rounded-full border border-border bg-surface px-2.5 py-1 text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
              >
                {n.label} <span className="tabular-nums">{n.n}</span>
              </a>
            ))}
          </nav>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{T.howTitle[lang]}</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-foreground/80 leading-relaxed">
              {T.how.map((h) => (
                <li key={h.en}>{h[lang]}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-6">
            <h2 className="text-lg font-semibold">{T.commands[lang]}</h2>
            {commandCategories.map((cat) => (
              <div key={cat.id} id={`cmd-${cat.id}`} className="scroll-mt-4 space-y-2">
                <h3 className="text-base font-semibold">{t(lang, cat.labelKey)}</h3>
                <dl className="rounded-lg border border-border bg-surface divide-y divide-border">
                  {consoleCommands[cat.id].map((cmd) => {
                    const desc = lang === "ko" ? cmd.descKo : cmd.descEn;
                    const options = cmd.params?.find((p) => p.options)?.options;
                    return (
                      <div key={cmd.id} className="px-3 py-2.5 sm:grid sm:grid-cols-2 sm:gap-4 space-y-2 sm:space-y-0">
                        <dt className="text-sm font-medium">
                          {lang === "ko" ? cmd.nameKo : cmd.nameEn}
                          {desc && <span className="block text-xs font-normal text-muted-foreground mt-0.5">{desc}</span>}
                          {options && (
                            <span className="block text-xs font-normal text-muted-foreground mt-0.5">
                              {options.map((o) => `${o.value} = ${lang === "ko" ? o.labelKo : o.labelEn}`).join(", ")}
                            </span>
                          )}
                        </dt>
                        <dd>
                          <CommandButton command={resolveCommand(cmd)} />
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            ))}
          </section>

          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold">{T.codes[lang]}</h2>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                {fill(T.codesIntro[lang], { example: 'c_give("log", 10)' })}
              </p>
            </div>
            {groups.map((g) => (
              <div key={g.id} id={`codes-${g.id}`} className="scroll-mt-4 space-y-2">
                <h3 className="text-base font-semibold">
                  {GROUP_LABEL[g.id][lang]}{" "}
                  <span className="text-sm font-normal text-muted-foreground tabular-nums">{g.entries.length}</span>
                </h3>
                {/* 천 줄이 넘어 줄마다 클래스를 붙이지 않고 목록에서 한 번에 준다 */}
                <ul
                  data-copy-template={`${g.id === "item" || g.id === "food" ? "c_give" : "c_spawn"}("%s")`}
                  className="sm:columns-2 gap-x-8 text-sm [&_a]:underline [&_a]:decoration-dotted [&_a:hover]:text-foreground [&_button]:text-right [&_button]:font-mono [&_button]:text-xs [&_button]:text-muted-foreground [&_button]:break-all [&_button:hover]:text-foreground [&_button[data-copied]]:text-green-600 dark:[&_button[data-copied]]:text-green-400 [&_li]:flex [&_li]:items-baseline [&_li]:justify-between [&_li]:gap-3 [&_li]:break-inside-avoid [&_li]:border-b [&_li]:border-border/50 [&_li]:py-1"
                >
                  {g.entries.map((e) => {
                    const href = hrefOf(g.id, e.id);
                    return (
                      <li key={e.id}>
                        {href ? <a href={href}>{e[lang]}</a> : <span>{e[lang]}</span>}
                        <button type="button">{e.id}</button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>

          <FaqSection title={T.faq[lang]} faq={faq} />

          <DataSourceNote kind="verified" lang={lang} />
        </main>
      </CopyCommandArea>
    </div>
  );
}

export function buildConsoleMetadata(lang: SeoLang) {
  const title = lang === "ko"
    ? "굶지마 투게더 콘솔 명령어 — 아이템·보스 소환 코드 전체"
    : "DST Console Commands & Spawn Codes — Every Item, Boss and Mob ID";
  const description = lang === "ko"
    ? "굶지마 투게더 콘솔 명령어 모음: 무적, 부활, 계절·시간 변경, 무료 제작, 롤백. 아이템·음식·생물·보스의 소환 코드(프리팹 ID)를 눌러서 바로 복사하세요."
    : "Don't Starve Together console commands: god mode, revive, change season or time, free crafting, rollback. Plus copyable spawn codes (prefab IDs) for every item, food, creature and boss.";
  const enUrl = `${SITE_URL}/console`;
  const koUrl = `${SITE_URL}/ko/console`;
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
      images: [{ url: `${SITE_URL}/images/game-items/papyrus.png` }],
    },
  };
}
