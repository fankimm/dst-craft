#!/usr/bin/env python3
"""검색·AI 유입 첫 화면 집계 (#221) — 월요일 점검용 (docs/autopilot.md 2.2).

맥미니 nginx 접속 로그에서 "검색엔진(또는 AI 답변)에서 넘어와 처음 연 페이지"를 센다.
로그는 맥미니에서 읽고 **합계만** 가져온다 — IP·UA·검색어는 출력하지 않는다.

  python3 scripts/search-landings.py                 # 어제까지 7일 vs 그 앞 7일
  python3 scripts/search-landings.py --days 3
  python3 scripts/search-landings.py --end 2026-12-27 --top 30
  python3 scripts/search-landings.py --logs <파일...>  # 로컬 로그 파일로 (ssh 안 함)

세는 기준
- GET, 상태 200·304, 페이지 주소만(정적 파일·/api 제외), 봇 UA 제외
- 봇 UA 목록은 bun-api/src/lib/util.ts 의 BOT_RE 를 그대로 읽는다 (방문 통계와 같은 기준)
- 검색: 리퍼러 호스트가 검색엔진. AI: 리퍼러 호스트 또는 utm_source 가 AI 서비스
- 날짜는 로그에 찍힌 시각(KST) 기준. 로그는 약 3주치만 남는다 — 기간을 다 덮지 못하면
  경고하고 종료 코드 2, 검색 유입이 0건이면(형식·경로가 바뀐 것) 종료 코드 1
"""
import argparse
import collections
import datetime as dt
import glob
import gzip
import json
import multiprocessing
import os
import re
import subprocess
import sys

LOG_GLOB = "/usr/local/var/log/nginx/access.log*"
SSH_HOST = "mac-mini"

LINE_RE = re.compile(
    r'^\S+ \S+ \S+ \[(\d\d)/(\w{3})/(\d{4}):(\d\d:\d\d:\d\d) [^\]]+\] '
    r'"(\S+) (\S+)[^"]*" (\d{3}) \S+ "([^"]*)" "([^"]*)"'
)
MONTHS = {m: i + 1 for i, m in enumerate(
    "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split())}

SEARCH = [
    ("google", re.compile(r"^(www\.|m\.)?google\.[a-z.]{2,6}$|^com\.google\.android\.googlequicksearchbox$")),
    ("naver", re.compile(r"^(m\.)?search\.naver\.com$")),
    ("bing", re.compile(r"^([a-z]+\.)?bing\.com$")),
    ("daum", re.compile(r"^(m\.)?search\.daum\.net$")),
    ("duckduckgo", re.compile(r"^([a-z]+\.)?duckduckgo\.com$")),
    ("yahoo", re.compile(r"(^|\.)search\.yahoo\.|^(www\.)?yahoo\.com$")),
    ("yandex", re.compile(r"^(www\.)?yandex\.[a-z.]{2,6}$")),
    ("baidu", re.compile(r"^(www|m)\.baidu\.com$")),
    ("기타 검색", re.compile(r"^(search\.brave\.com|www\.ecosia\.org|www\.startpage\.com|coccoc\.com|www\.qwant\.com|kagi\.com)$")),
]
AI = [
    ("chatgpt", re.compile(r"^(www\.)?(chatgpt\.com|chat\.openai\.com)$|^openai$")),
    ("perplexity", re.compile(r"^(www\.)?perplexity(\.ai)?$")),
    ("gemini", re.compile(r"^gemini\.google\.com$|^gemini$")),
    ("claude", re.compile(r"^claude\.ai$")),
    ("copilot", re.compile(r"^copilot\.(microsoft\.)?com$")),
    ("doubao", re.compile(r"^(www\.)?doubao\.com$")),
]
AI_BOTS = ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Perplexity-User",
           "ClaudeBot", "Claude-User", "Claude-SearchBot", "Bytespider", "Amazonbot",
           "Applebot", "meta-externalagent", "CCBot"]
AI_BOT_RE = re.compile("|".join(re.escape(b) for b in AI_BOTS), re.I)
AI_BOT_NAME = {b.lower(): b for b in AI_BOTS}
# 로그 대부분은 자산·API 요청이다 — 정규식보다 훨씬 싼 문자열 비교로 먼저 버린다
SKIP = ("GET /images/", "GET /_next/", "GET /api/", "GET /icons/", "POST ", "HEAD ", "OPTIONS ")
# 그다음 검색·AI와 무관한 줄을 버린다
HINT_RE = re.compile(
    r"google|naver|bing|daum|duckduckgo|yahoo|yandex|baidu|brave|ecosia|startpage|coccoc|qwant|kagi"
    r"|utm_source=|chatgpt|openai|perplexity|claude|copilot|doubao|" + AI_BOT_RE.pattern, re.I)
PAGE_RE = re.compile(r"^/[A-Za-z0-9/_%.()'-]*$")
DETAIL = {"item", "creature", "food", "ingredient", "boss", "character", "skill-tree", "quest", "event"}


def label(table, value):
    for name, rx in table:
        if rx.search(value):
            return name
    return None


def page_of(target):
    """요청 주소 → 페이지 경로. 페이지가 아니면 None."""
    path = target.split("?", 1)[0]
    if not PAGE_RE.match(path) or path.startswith(("/api/", "/_next/", "/images/", "/icons/")):
        return None
    if path.endswith(".html"):
        path = path[:-5]
    if "." in path.rsplit("/", 1)[-1]:
        return None
    return path.rstrip("/") or "/"


def family(path):
    parts = path.strip("/").split("/")
    lang = "en"
    if parts[0] == "ko":
        lang, parts = "ko", parts[1:] or [""]
    if not parts[0]:
        return lang + " 홈"
    return f"{lang} {parts[0]}/*" if parts[0] in DETAIL and len(parts) > 1 else f"{lang} {parts[0]}"


def scan(job):
    path, periods, bot_pattern = job
    bot_re = re.compile(bot_pattern, re.I)
    counts = [collections.Counter() for _ in periods]
    first = last = None
    op = gzip.open if path.endswith(".gz") else open
    with op(path, "rt", encoding="utf-8", errors="replace") as fh:
        for line in fh:
            if first is not None:
                q = line.find('"') + 1
                if line.startswith(SKIP, q) or not HINT_RE.search(line):
                    continue
            m = LINE_RE.match(line)
            if not m:
                continue
            dd, mon, yyyy, hms, method, target, status, ref, ua = m.groups()
            day = f"{yyyy}-{MONTHS[mon]:02d}-{dd}"
            stamp = f"{day} {hms}"
            first = min(first or stamp, stamp)
            last = max(last or stamp, stamp)
            if method != "GET" or status not in ("200", "304"):
                continue
            idx = next((i for i, (a, b) in enumerate(periods) if a <= day <= b), None)
            if idx is None:
                continue
            page = page_of(target)
            if page is None:
                continue
            c = counts[idx]
            ai_bot = AI_BOT_RE.search(ua)
            if ai_bot:
                c["aibot", AI_BOT_NAME[ai_bot.group(0).lower()]] += 1
                continue
            if not ua.strip() or ua == "-" or bot_re.search(ua):
                continue
            host = re.sub(r"^[a-z-]+://", "", ref).split("/", 1)[0].split("?", 1)[0].lower()
            utm = re.search(r"[?&]utm_source=([^&]+)", target)
            ai = label(AI, host) or (label(AI, utm.group(1).lower()) if utm else None)
            kind, src = ("ai", ai) if ai else ("search", label(SEARCH, host))
            if src is None:
                continue
            c[kind, "total"] += 1
            c[kind + "-src", src] += 1
            c[kind + "-day", day] += 1
            c[kind + "-fam", family(page)] += 1
            c[kind + "-page", page] += 1
    return counts, first, last


def collect(cfg):
    """로그가 있는 기기에서 돈다."""
    periods = [tuple(p) for p in cfg["periods"]]
    since = min(a for a, _ in periods)
    files = cfg["logs"] or glob.glob(LOG_GLOB)
    # 기간이 시작되기 전에 이미 닫힌 로그는 열지 않는다 (mtime = 마지막 기록 시각)
    files = [f for f in files if cfg["logs"]
             or dt.date.fromtimestamp(os.path.getmtime(f)).isoformat() >= since]
    jobs = [(f, periods, cfg["bot"]) for f in files]
    total = [collections.Counter() for _ in periods]
    firsts, lasts = [], []
    if jobs:
        # 서비스 중인 서버라 코어를 다 쓰지 않는다
        with multiprocessing.get_context("fork").Pool(min(3, len(jobs))) as pool:
            for counts, first, last in pool.imap_unordered(scan, jobs):
                for t, c in zip(total, counts):
                    t.update(c)
                if first:
                    firsts.append(first)
                    lasts.append(last)
    return {
        "files": len(files),
        "first": min(firsts) if firsts else None,
        "last": max(lasts) if lasts else None,
        "counts": [[[k[0], k[1], n] for k, n in c.items()] for c in total],
    }


def load_bot_pattern(root):
    with open(os.path.join(root, "bun-api/src/lib/util.ts"), encoding="utf-8") as fh:
        src = fh.read()
    block = re.search(r"const BOT_RE = new RegExp\(\s*\[(.*?)\]\.join\(\"\|\"\)", src, re.S)
    tokens = re.findall(r'String\.raw`([^`]*)`|"([^"]*)"', block.group(1)) if block else []
    tokens = [a or b for a, b in tokens]
    if len(tokens) < 30:
        sys.exit("BOT_RE 를 bun-api/src/lib/util.ts 에서 읽지 못했다 — 형식이 바뀌었으면 load_bot_pattern 을 고칠 것")
    return "|".join(tokens)


def change(now, before):
    return f"{(now - before) / before * 100:+.0f}%" if before else "—"


def table(title, now, before, kind, days, limit=None):
    a = {k[1]: n for k, n in now.items() if k[0] == kind}
    b = {k[1]: n for k, n in before.items() if k[0] == kind}
    keys = sorted(set(a) | set(b), key=lambda k: (-a.get(k, 0), -b.get(k, 0), k))[:limit]
    print(f"\n### {title}")
    if not keys:
        print("없음")
        return
    print("| | 이번 | 앞 | 하루 평균 | 변화 |\n|---|---|---|---|---|")
    for k in keys:
        x, y = a.get(k, 0), b.get(k, 0)
        print(f"| {k} | {x:,} | {y:,} | {x / days:.1f} | {change(x, y)} |")


def main():
    ap = argparse.ArgumentParser(description="검색·AI 유입 첫 화면 집계")
    ap.add_argument("--days", type=int, default=7)
    ap.add_argument("--end", help="마지막 날 YYYY-MM-DD (기본: 어제)")
    ap.add_argument("--top", type=int, default=20, help="상위 페이지 수")
    ap.add_argument("--host", default=SSH_HOST)
    ap.add_argument("--logs", nargs="+", help="로컬 로그 파일")
    args = ap.parse_args()
    if args.days < 1:
        ap.error("--days 는 1 이상")

    end = dt.date.fromisoformat(args.end) if args.end else dt.date.today() - dt.timedelta(days=1)
    day = dt.timedelta(days=1)
    start = end - day * (args.days - 1)
    periods = [[start.isoformat(), end.isoformat()],
               [(start - day * args.days).isoformat(), (start - day).isoformat()]]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    cfg = {"periods": periods, "logs": args.logs, "bot": load_bot_pattern(root)}

    if args.logs:
        res = collect(cfg)
    else:
        # 이 파일 자체를 맥미니의 python3 로 보내 돌린다 — 로그 원문은 넘어오지 않는다
        with open(os.path.abspath(__file__), encoding="utf-8") as fh:
            src = fh.read()
        src = src.rsplit('\nif __name__ == "__main__":', 1)[0]
        src += f"\nprint(json.dumps(collect(json.loads({json.dumps(json.dumps(cfg))}))))\n"
        p = subprocess.run(["ssh", "-o", "ConnectTimeout=10", "-o", "BatchMode=yes", args.host, "python3 -"],
                           input=src, text=True, capture_output=True, timeout=300)
        if p.returncode:
            sys.exit(f"맥미니에서 집계 실패 (ssh {args.host}):\n{p.stderr.strip()[-800:]}")
        res = json.loads(p.stdout)

    now, before = [collections.Counter({(a, b): n for a, b, n in rows}) for rows in res["counts"]]
    print(f"## 검색·AI 유입 첫 화면 — {periods[0][0]} ~ {periods[0][1]} (앞: {periods[1][0]} ~ {periods[1][1]})")
    print(f"로그 {res['files']}개, {res['first']} ~ {res['last']}")
    code = 0
    if not res["first"] or res["first"][:10] >= periods[1][0] and res["first"][11:] > "00:10:00" \
            or res["first"][:10] > periods[1][0]:
        print(f"⚠️ 로그가 {periods[1][0]} 부터 덮지 못한다 — 앞 기간과의 비교는 믿지 말 것 (--days 를 줄인다)")
        code = 2
    if not res["last"] or res["last"][:10] < periods[0][1]:
        print(f"⚠️ 로그가 {periods[0][1]} 까지 오지 않는다 — 이번 기간이 덜 찼다")
        code = 2
    for kind, name in (("search", "검색"), ("ai", "AI")):
        x, y = now[kind, "total"], before[kind, "total"]
        print(f"\n**{name}에서 들어온 첫 화면 {x:,}건** (하루 {x / args.days:.0f}) · 앞 {y:,}건 · {change(x, y)}")
    table("검색엔진별", now, before, "search-src", args.days)
    table("유형별 (검색)", now, before, "search-fam", args.days)
    table(f"상위 페이지 (검색, {args.top}개)", now, before, "search-page", args.days, args.top)
    table("AI 서비스별", now, before, "ai-src", args.days)
    table("유형별 (AI)", now, before, "ai-fam", args.days, 15)
    table("AI 봇이 읽은 페이지 수 (UA 자칭 기준)", now, before, "aibot", args.days)
    print("\n### 날짜별 (검색 / AI)")
    for i in range(args.days):
        d = (start + day * i).isoformat()
        print(f"- {d}: {now['search-day', d]:,} / {now['ai-day', d]:,}")
    if not now["search", "total"]:
        print("\n🔴 검색 유입이 0건 — 로그 형식이나 경로가 바뀐 것이다. 숫자로 쓰지 말 것")
        code = 1
    sys.exit(code)


if __name__ == "__main__":
    main()
