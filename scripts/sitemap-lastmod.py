#!/usr/bin/env python3
"""sitemap.xml의 lastmod를 "내용이 실제로 바뀐 배포 시각"으로 고친다 (#231).

Next 빌드는 모든 URL에 빌드 시각을 넣는다. 하루에도 여러 번 배포하므로 그대로 두면
매번 "전부 바뀜"이 되고, 검색엔진은 믿을 수 없는 lastmod를 무시한다.

직전 release와 새 release의 HTML에서 **본문만** 뽑아 비교한다.
  - 같으면: 직전 sitemap의 lastmod를 물려받는다
  - 다르거나 새 페이지면: 이번 빌드 시각을 그대로 둔다
별도 상태 파일이 없다 — 직전 release 폴더가 곧 상태다.

사용 (deploy-frontend.sh main이 symlink swap 직전에 호출):
  sitemap-lastmod.py <새 release> <직전 release> [--changed-out <파일>] [--dry-run]

--changed-out  바뀐·새로 생긴·없어진 URL을 한 줄에 하나씩 (indexnow-ping.py --urls 입력)
새 release에 sitemap-status.json을 남긴다 — autopilot-watch.mjs가 읽어 헛도는지 본다.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
from html import unescape
from typing import Dict, List, Optional
from urllib.parse import unquote, urlsplit

# 이 비율 이상이 한꺼번에 바뀌면 "전부 바뀜"으로 센다. 화면 틀을 고치면 한 번은 그럴 수 있지만
# 이어지면 비교가 깨진 것이다 (빌드마다 달라지는 값이 본문에 섞임).
FULL_RATIO = 0.9
STATUS_FILE = "sitemap-status.json"

URL_BLOCK = re.compile(r"<url>.*?</url>", re.S)
LOC = re.compile(r"<loc>\s*(.*?)\s*</loc>", re.S)
LASTMOD = re.compile(r"<lastmod>\s*(.*?)\s*</lastmod>", re.S)

LD_JSON = re.compile(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', re.S)
TITLE = re.compile(r"<title[^>]*>(.*?)</title>", re.S)
META = re.compile(r'<meta name="(?:description|robots)"[^>]*>')
DROP = re.compile(r"<(script|style|template|noscript)\b.*?</\1>|<!--.*?-->", re.S)
MAIN = re.compile(r"<main\b.*</main>", re.S)
BODY = re.compile(r"<body\b.*</body>", re.S)
TAG = re.compile(r"<[^>]*>")
KEEP_ATTR = re.compile(r'\s(?:href|src|alt)="([^"]*)"')


def content_key(html: str) -> str:
    """제목·설명·구조화 데이터·본문의 글과 링크·그림만. 클래스·청크 해시·공통 머리말/꼬리말은 뺀다."""
    parts = TITLE.findall(html)[:1] + META.findall(html) + LD_JSON.findall(html)
    rest = DROP.sub(" ", html)
    area = MAIN.search(rest) or BODY.search(rest)
    text = area.group(0) if area else rest
    text = TAG.sub(lambda m: " " + " ".join(KEEP_ATTR.findall(m.group(0))) + " ", text)
    parts.append(" ".join(unescape(text).split()))
    return hashlib.sha256("\n".join(parts).encode("utf-8")).hexdigest()


def page_file(release: str, url: str) -> Optional[str]:
    path = unquote(urlsplit(unescape(url)).path).strip("/")
    for name in ([path + ".html", os.path.join(path, "index.html")] if path else ["index.html"]):
        full = os.path.join(release, name)
        if os.path.isfile(full):
            return full
    return None


def page_key(release: str, url: str) -> Optional[str]:
    full = page_file(release, url)
    if full is None:
        return None
    with open(full, encoding="utf-8") as fh:
        return content_key(fh.read())


def read_lastmods(sitemap: str) -> Dict[str, Optional[str]]:
    out: Dict[str, Optional[str]] = {}
    for block in URL_BLOCK.findall(sitemap):
        loc, mod = LOC.search(block), LASTMOD.search(block)
        if loc:
            out[loc.group(1)] = mod.group(1) if mod else None
    return out


def read_text(path: str) -> str:
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def previous_streak(prev: str) -> int:
    try:
        return int(json.loads(read_text(os.path.join(prev, STATUS_FILE)))["fullStreak"])
    except (OSError, ValueError, KeyError, TypeError):
        return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("new")
    ap.add_argument("prev")
    ap.add_argument("--changed-out")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    new_path = os.path.join(args.new, "sitemap.xml")
    sitemap = read_text(new_path)
    old = read_lastmods(read_text(os.path.join(args.prev, "sitemap.xml")))
    current = read_lastmods(sitemap)
    if not current or not old:
        print("[sitemap] <url> 항목을 못 읽음 — 형식이 바뀌었는지 확인", file=sys.stderr)
        return 1

    kept: Dict[str, str] = {}
    changed: List[str] = []
    missing: List[str] = []
    for url in current:
        key = page_key(args.new, url)
        if key is None:
            missing.append(url)
        before = old.get(url)
        if key is not None and before and key == page_key(args.prev, url):
            kept[url] = before
        else:
            changed.append(url)
    # 한두 개가 아니라 파일을 통째로 못 찾으면 경로 규칙이 바뀐 것이다 — 조용히 "전부 바뀜"으로 넘기지 않는다
    if len(missing) > len(current) * 0.05:
        print(f"[sitemap] HTML을 못 찾은 URL {len(missing)}개 (예: {missing[0]})", file=sys.stderr)
        return 1
    removed = [u for u in old if u not in current]

    def rewrite(m: "re.Match[str]") -> str:
        block = m.group(0)
        loc = LOC.search(block)
        before = kept.get(loc.group(1)) if loc else None
        return LASTMOD.sub(f"<lastmod>{before}</lastmod>", block) if before else block

    full = len(changed) >= len(current) * FULL_RATIO
    status = {
        "total": len(current),
        "changed": len(changed),
        "removed": len(removed),
        "fullStreak": previous_streak(args.prev) + 1 if full else 0,
    }
    print(f"[sitemap] {json.dumps(status)}")
    if args.dry_run:
        for url in changed[:15]:
            print(f"  {url}")
        return 0

    result = URL_BLOCK.sub(rewrite, sitemap)
    tmp = new_path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        fh.write(result)
    os.replace(tmp, new_path)
    with open(os.path.join(args.new, STATUS_FILE), "w", encoding="utf-8") as fh:
        json.dump(status, fh)
    if args.changed_out:
        with open(args.changed_out, "w", encoding="utf-8") as fh:
            fh.writelines(unescape(u) + "\n" for u in changed + removed)
    return 0


if __name__ == "__main__":
    sys.exit(main())
