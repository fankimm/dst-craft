import { scrapbookStats } from "@/data/scrapbook-stats";

/**
 * WX-78 회로의 인게임 스크랩북 문구를 문단으로 가른다 — 회로판 탭·현황 탭·`/wx78-circuits`가 같이 쓴다 (#230).
 *
 * 첫 문단(회로판 종류·스캔 대상)은 화면이 따로 그리므로 뺀다. 소켓 수 문구도 같은 이유로 뗀다.
 * 문구 형식이 바뀌면 `scripts/extract-wx78-circuits.py`의 `check_scrapbook_text`가 sync 때 멈춘다 — 정규식을 같이 고칠 것.
 */

const SKILL_RE = {
  ko: /^(알파|베타|감마) 회로 제조 (I{1,2}):?\s*/,
  en: /^(Alpha|Beta|Gamma) Circuits? Tinkering (I{1,2})\s+/,
};
// Klei 문구는 "Requires N sockets and ", "Requires N sockets, ", "Requires N sockets." 세 형태를 섞어 쓴다
const SOCKET_RE = {
  ko: /^(?:소켓 \d+개 필요\.\s*)+/,
  en: /^(?:Requires \d+ sockets?(?:\s+and\s+|,\s*|\.\s*))+/i,
};
const GROUP: Record<string, string> = {
  알파: "alpha", 베타: "beta", 감마: "gamma", Alpha: "alpha", Beta: "beta", Gamma: "gamma",
};

export interface CircuitParagraph {
  /** 원문에서의 순서 — 목록 key용 */
  index: number;
  /** 스킬 이름·소켓 문구를 뗀 본문 */
  body: string;
  /** 이 효과를 켜는 스킬. 없으면 회로를 꽂기만 해도 적용된다 */
  skill?: { id: string; label: string };
}

export function circuitParagraphs(moduleId: string, locale: string): CircuitParagraph[] {
  const lang = locale === "ko" ? "ko" : "en";
  const stats = scrapbookStats[moduleId];
  const text = lang === "ko" ? stats?.specialinfo_ko : stats?.specialinfo_en;
  if (!text) return [];
  return text
    .split(/\n\n+/)
    .slice(1)
    .map((para, index): CircuitParagraph => {
      const m = para.match(SKILL_RE[lang]);
      if (!m) return { index, body: para.replace(SOCKET_RE[lang], "").trim() };
      return {
        index,
        body: para.slice(m[0].length).trim(),
        skill: {
          id: `wx78_circuitry_${GROUP[m[1]]}buffs_${m[2].length}`,
          label: m[0].replace(/:?\s*$/, ""),
        },
      };
    })
    .filter((p) => p.body);
}
