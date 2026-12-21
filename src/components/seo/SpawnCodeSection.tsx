import Link from "next/link";
import { CopyCommandArea } from "@/components/ui/CopyCommandArea";
import { spawnCommand } from "@/lib/spawn-code";
import { scrapbookStats } from "@/data/scrapbook-stats";
import { L, type SeoLang } from "./labels";

/** 명령어 버튼 — `CopyCommandArea` 안에서 누르면 복사된다 */
export function CommandButton({ command }: { command: string }) {
  return (
    <button
      type="button"
      data-copy={command}
      className="max-w-full rounded-md border border-border bg-muted/50 px-2 py-1 text-left font-mono text-xs text-foreground break-all hover:border-ring transition-colors data-[copied]:border-green-500 data-[copied]:text-green-600 dark:data-[copied]:text-green-400"
    >
      {command}
    </button>
  );
}

/** 상세 페이지의 소환 코드 (#229). prefab으로 확인되지 않은 id는 그리지 않는다 */
export function SpawnCodeSection({
  ids,
  names,
  lang,
}: {
  ids: (string | undefined)[];
  /** 한 페이지가 여러 개체를 묶을 때의 이름 */
  names?: string[];
  lang: SeoLang;
}) {
  const known = ids.flatMap((id, i) => (id && scrapbookStats[id] ? [{ command: spawnCommand(id), name: names?.[i] }] : []));
  if (known.length === 0) return null;
  return (
    <section>
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{L.spawnCode[lang]}</h2>
      <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
        {(known[0].command.startsWith("c_give") ? L.spawnCodeGive : L.spawnCodeSpawn)[lang]}{" "}
        <Link href={`${lang === "ko" ? "/ko" : ""}/console`} className="underline hover:text-foreground">
          {L.spawnCodeAll[lang]}
        </Link>
      </p>
      <CopyCommandArea className="flex flex-wrap gap-2">
        {known.map((k) => (
          <span key={k.command} className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            {k.name}
            <CommandButton command={k.command} />
          </span>
        ))}
      </CopyCommandArea>
    </section>
  );
}
