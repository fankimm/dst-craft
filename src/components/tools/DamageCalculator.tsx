"use client";

import { useMemo, useSyncExternalStore } from "react";
import { TagChip } from "@/components/ui/TagChip";
import { assetPath, bossImageSrc } from "@/lib/asset-path";
import { calcHits, FIGHTERS, type Boosts, type CalcTarget, type CalcWeapon, type HelmetId } from "@/lib/damage-calc";

/**
 * 보스·캐릭터·버프를 고르면 무기마다 한 번의 피해와 처치까지 때릴 횟수를 표로 보여 준다 (#236).
 * 고른 값은 주소(`?boss=…&who=…&helmet=…&on=…`)에만 있다 — 주소를 복사하면 그대로 공유된다.
 * 서버 HTML은 쿼리가 없는 기본값으로 그려지고, 쿼리는 hydration 뒤에 읽는다.
 */

export interface ToolWeapon extends CalcWeapon {
  key: string;
  name: string;
  note?: string;
  image: string;
  href?: string;
  uses?: number;
  only?: string;
}
export interface ToolTarget extends CalcTarget {
  key: string;
  name: string;
  image: string;
  href: string;
  note?: string;
}
export interface ToolText {
  boss: string;
  fighter: string;
  helmet: string;
  noHelmet: string;
  buffs: string;
  weapon: string;
  perHit: string;
  hits: string;
  needed: string;
  health: string;
  traits: { planar: string; lunar: string; shadow: string; electricImmune: string; damageTaken: string };
  fighters: Record<string, string>;
  helmets: Record<HelmetId, string>;
  helmetNotes: Record<HelmetId, string>;
  toggles: Record<Toggle, string>;
  bossPage: string;
}

const TOGGLES = ["chili", "jelly", "wet"] as const;
type Toggle = (typeof TOGGLES)[number];
const HELMETS: HelmetId[] = ["wagpunkhat", "lunarplanthat", "voidclothhat"];

const CHANGE = "dst-damage-query";
function subscribe(fn: () => void) {
  window.addEventListener(CHANGE, fn);
  window.addEventListener("popstate", fn);
  return () => {
    window.removeEventListener(CHANGE, fn);
    window.removeEventListener("popstate", fn);
  };
}
const readQuery = () => window.location.search;
const serverQuery = () => "";

function setQuery(key: string, value: string | undefined) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(CHANGE));
}

const num = (n: number) => (Math.round(n * 10) / 10).toLocaleString("en-US");

export function DamageCalculator({ weapons, targets, text }: { weapons: ToolWeapon[]; targets: ToolTarget[]; text: ToolText }) {
  const search = useSyncExternalStore(subscribe, readQuery, serverQuery);
  const query = useMemo(() => new URLSearchParams(search), [search]);

  const target = targets.find((t) => t.key === query.get("boss")) ?? targets[0];
  const fighter = FIGHTERS.find((f) => f.id === query.get("who")) ?? FIGHTERS[0];
  const helmet = HELMETS.find((h) => h === query.get("helmet"));
  const on = new Set((query.get("on") ?? "").split(","));
  const boosts: Boosts = { helmet, chili: on.has("chili"), jelly: on.has("jelly"), wet: on.has("wet") };

  const rows = weapons
    .filter((w) => !w.only || w.only === fighter.character)
    .map((w) => ({ w, ...calcHits(w, target, fighter, boosts) }))
    .sort((a, b) => a.hits - b.hits || b.perHit - a.perHit);

  const toggle = (id: Toggle) =>
    setQuery("on", TOGGLES.filter((t) => (t === id ? !on.has(t) : on.has(t))).join(","));

  const traits = [
    target.planar && text.traits.planar,
    target.align && text.traits[target.align],
    target.electricImmune && text.traits.electricImmune,
    target.damageTaken && text.traits.damageTaken,
  ].filter((v): v is string => !!v);

  const label = "text-xs font-semibold text-muted-foreground";
  const th = "px-2 py-2 text-right font-medium sm:px-3";
  const td = "px-2 py-2.5 text-right tabular-nums sm:px-3";

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="damage-boss" className={label}>{text.boss}</label>
        <div className="flex items-center gap-3">
          <img src={bossImageSrc(`/images/bosses/${target.image}`)} alt="" className="size-14 shrink-0 rounded-lg border border-border bg-surface object-contain p-1" />
          <div className="min-w-0 flex-1">
            <select
              id="damage-boss"
              value={target.key}
              onChange={(e) => setQuery("boss", e.target.value)}
              className="w-full rounded-md border border-input bg-surface px-3 py-2 text-base text-foreground sm:text-sm"
            >
              {targets.map((t) => (
                <option key={t.key} value={t.key}>{t.name}</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted-foreground">
              {text.health} {target.health.map((h) => h.toLocaleString("en-US")).join(" + ")}
              {" · "}
              <a href={target.href} className="underline underline-offset-2">{text.bossPage}</a>
            </p>
          </div>
        </div>
        {traits.map((tr) => <p key={tr} className="text-xs text-foreground/80">{tr}</p>)}
        {target.note && <p className="text-xs text-muted-foreground">{target.note}</p>}
      </div>

      <div className="space-y-2" role="group" aria-label={text.fighter}>
        <p className={label}>{text.fighter}</p>
        <div className="flex flex-wrap gap-1.5">
          {FIGHTERS.map((f) => (
            <TagChip
              key={f.id}
              label={text.fighters[f.id]}
              pressed={f === fighter}
              onClick={() => setQuery("who", f === FIGHTERS[0] ? undefined : f.id)}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2" role="group" aria-label={text.helmet}>
        <p className={label}>{text.helmet}</p>
        <div className="flex flex-wrap gap-1.5">
          <TagChip label={text.noHelmet} pressed={!helmet} onClick={() => setQuery("helmet", undefined)} />
          {HELMETS.map((h) => (
            <TagChip key={h} icon={`game-items/${h}.png`} label={text.helmets[h]} pressed={h === helmet} onClick={() => setQuery("helmet", h)} />
          ))}
        </div>
        {helmet && <p className="text-xs text-muted-foreground">{text.helmetNotes[helmet]}</p>}
      </div>

      <div className="space-y-2" role="group" aria-label={text.buffs}>
        <p className={label}>{text.buffs}</p>
        <div className="flex flex-wrap gap-1.5">
          {TOGGLES.map((id) => (
            <TagChip key={id} label={text.toggles[id]} pressed={on.has(id)} onClick={() => toggle(id)} />
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th scope="col" className="px-3 py-2 text-left font-medium">{text.weapon}</th>
              <th scope="col" className={th}>{text.perHit}</th>
              <th scope="col" className={th}>{text.hits}</th>
              <th scope="col" className={th}>{text.needed}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ w, perHit, hits }) => (
              <tr key={w.key} className="border-b border-border/50 last:border-0">
                <th scope="row" className="px-3 py-2 text-left font-normal">
                  <div className="flex items-center gap-2.5">
                    <img src={assetPath(`/images/game-items/${w.image}`)} alt="" className="size-8 shrink-0 object-contain" loading="lazy" />
                    <div className="min-w-0 leading-tight">
                      {w.href ? <a href={w.href} className="font-medium hover:underline">{w.name}</a> : <span className="font-medium">{w.name}</span>}
                      {w.note && <span className="block text-[11px] text-muted-foreground">{w.note}</span>}
                    </div>
                  </div>
                </th>
                <td className={td}>{num(perHit)}</td>
                <td className={`${td} font-semibold`}>{hits.toLocaleString("en-US")}</td>
                <td className={td}>{w.uses ? Math.ceil(hits / w.uses).toLocaleString("en-US") : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
