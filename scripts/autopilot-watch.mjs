#!/usr/bin/env node
// 자동 운영 감시 (#202) — "돌긴 도는데 헛도는" 상태를 텔레그램으로 알린다.
// .github/workflows/autopilot-watch.yml이 하루 한 번 돌린다(GitHub 호스팅 러너 —
// 운영 기기·맥미니가 꺼져 있어도 돈다). 같은 문제는 풀릴 때까지 하루 한 번 다시 알린다.
//
// 검사와 기준은 docs/autopilot.md 2.5절과 한 세트다. 기준을 바꾸면 같이 고칠 것.
//
// 입력(환경변수)
//   HEARTBEAT   레포 변수 AUTOPILOT_HEARTBEAT (scripts/autopilot-heartbeat.sh가 적는다)
//   TG_TOKEN, TG_CHAT   텔레그램. 없으면 문제를 찍고 exit 1(워크플로 빨간 X)
//   GITHUB_TOKEN        배포 워크플로 조회용(없어도 공개 레포라 읽힌다)
//   NOW                 테스트용 현재 시각(ISO)
//   SKIP_NETWORK=1      테스트용 — 피드백·배포 조회를 건너뛴다
// 인자: --test  문제가 없어도 현재 상태를 텔레그램으로 보낸다(연결 확인용)

const HOUR = 3600e3;
const DAY = 24 * HOUR;
export const LIMITS = {
  runHours: 36, // 하루 3회차 — 36시간 동안 한 번도 끝까지 못 갔다
  revenueDays: 3, // 첫 회차가 "어제" 줄을 적는다. 오늘-최근 줄 ≥ 3일 = 이틀 넘게 줄이 없다
  syncHours: 72, // 게임 업데이트 확인은 하루 한 번
  feedbackHours: 48, // 답변 없는 피드백
  sitemapFullStreak: 3, // sitemap이 연달아 "거의 전부 바뀜" — 비교가 깨졌다 (#231)
};

const kstDay = (ms) => Math.floor((ms + 9 * HOUR) / DAY);

/** 하트비트만 보고 판정 — 순수 함수(테스트 대상). */
export function checkHeartbeat(raw, now) {
  const problems = [];
  let hb;
  try {
    hb = JSON.parse(raw || "");
  } catch {
    hb = null;
  }
  if (!hb || typeof hb !== "object") {
    return ["하트비트 없음 — 회차가 scripts/autopilot-heartbeat.sh를 돌리지 않고 있다"];
  }
  const run = Date.parse(hb.run);
  if (Number.isNaN(run)) problems.push("회차 완료 기록이 없다");
  else if (now - run > LIMITS.runHours * HOUR)
    problems.push(`회차가 ${Math.floor((now - run) / HOUR)}시간째 끝까지 돌지 않았다 (마지막 ${hb.run})`);

  const rev = Date.parse(`${hb.revenue}T00:00:00+09:00`);
  if (Number.isNaN(rev)) problems.push("수익 기록이 한 줄도 없다");
  else if (kstDay(now) - kstDay(rev) >= LIMITS.revenueDays)
    problems.push(`수익 기록이 ${hb.revenue} 이후로 늘지 않았다 — 광고 콘솔 읽기 실패(크롬 연결·로그인 확인)`);

  const sync = Date.parse(hb.sync);
  if (Number.isNaN(sync)) problems.push("게임 업데이트 확인이 성공한 기록이 없다");
  else if (now - sync > LIMITS.syncHours * HOUR)
    problems.push(`게임 업데이트 확인이 ${Math.floor((now - sync) / DAY)}일째 성공하지 못했다 (마지막 ${hb.sync})`);
  return problems;
}

/** 답변 없는 오래된 피드백 — 순수 함수(테스트 대상). */
export function checkFeedback(items, now) {
  const stale = items.filter(
    (f) => !(f.reply || "").trim() && f.status === "new" && now - Number(f.time) > LIMITS.feedbackHours * HOUR,
  );
  return stale.length ? [`답변 없는 피드백 ${stale.length}건이 ${LIMITS.feedbackHours}시간을 넘겼다`] : [];
}

/** sitemap lastmod 보정이 헛도는지 — 순수 함수(테스트 대상). status는 배포가 남긴 sitemap-status.json, 없으면 null. */
export function checkSitemap(status) {
  if (!status || !(status.total > 0))
    return ["sitemap lastmod 보정이 마지막 배포에서 실패했다 (scripts/sitemap-lastmod.py, 배포 로그 확인)"];
  if (status.fullStreak >= LIMITS.sitemapFullStreak)
    return [`sitemap이 ${status.fullStreak}번 연속 거의 전부 바뀐 것으로 나왔다 — 빌드마다 달라지는 값이 본문에 섞였는지 확인`];
  return [];
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}

async function networkChecks(now) {
  const problems = [];
  try {
    const data = await fetchJson("https://www.dstcraft.com/api/feedback/public");
    problems.push(...checkFeedback(data.items ?? [], now));
  } catch (e) {
    problems.push(`피드백 목록을 읽지 못했다 (${e.message})`);
  }
  try {
    const headers = { accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const data = await fetchJson(
      "https://api.github.com/repos/fankimm/dst-craft/actions/workflows/deploy-beta.yml/runs?branch=main&status=completed&per_page=1",
      headers,
    );
    const last = data.workflow_runs?.[0];
    if (last && last.conclusion !== "success")
      problems.push(`main의 마지막 배포가 ${last.conclusion}로 끝났다 (${last.html_url})`);
  } catch (e) {
    problems.push(`배포 상태를 읽지 못했다 (${e.message})`);
  }
  try {
    const res = await fetch("https://www.dstcraft.com/sitemap-status.json", { signal: AbortSignal.timeout(20000) });
    // 없는 파일은 404 — 보정이 실패한 배포다. 5xx·네트워크 오류는 사이트 장애라 워치독 몫
    if (res.ok || res.status === 404) problems.push(...checkSitemap(res.ok ? await res.json() : null));
  } catch (e) {
    problems.push(`sitemap 상태를 읽지 못했다 (${e.message})`);
  }
  return problems;
}

async function sendTelegram(text) {
  const { TG_TOKEN, TG_CHAT } = process.env;
  if (!TG_TOKEN || !TG_CHAT) return false;
  const res = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: TG_CHAT, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`telegram HTTP ${res.status}`);
  return true;
}

async function main() {
  const test = process.argv.includes("--test");
  const now = process.env.NOW ? Date.parse(process.env.NOW) : Date.now();
  const problems = checkHeartbeat(process.env.HEARTBEAT, now);
  if (process.env.SKIP_NETWORK !== "1") problems.push(...(await networkChecks(now)));

  if (problems.length === 0 && !test) {
    console.log("autopilot-watch: 이상 없음");
    return;
  }
  const head = problems.length
    ? `⚠️ dstcraft 자동 운영: 조용한 실패 ${problems.length}건`
    : "✅ dstcraft 자동 운영 감시: 이상 없음";
  const text = [
    test ? `[연결 확인] ${head}` : head,
    ...problems.map((p) => `• ${p}`),
    ...(problems.length ? ["기준·대응: docs/autopilot.md 2.5절"] : []),
  ].join("\n");
  console.log(text);
  const sent = await sendTelegram(text);
  if (!sent) {
    console.error("autopilot-watch: 텔레그램 시크릿이 없어 알리지 못했다");
    process.exit(1);
  }
  console.log("autopilot-watch: 텔레그램 전송됨");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
