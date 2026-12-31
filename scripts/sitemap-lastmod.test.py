#!/usr/bin/env python3
"""python3 scripts/sitemap-lastmod.test.py"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sitemap-lastmod.py")
SITE = "https://www.dstcraft.com"
OLD, NEW = "2026-01-01T00:00:00.000Z", "2026-02-01T00:00:00.000Z"


def page(body, chunk="a", desc="d"):
    return (f'<html><head><title>t</title><meta name="description" content="{desc}"/>'
            f'<script src="/_next/{chunk}.js"></script></head><body><main class="c-{chunk}">{body}</main>'
            f'<footer>{chunk}</footer><script>self.__next_f.push("{chunk}")</script></body></html>')


def release(root, name, pages, stamp):
    base = os.path.join(root, name)
    for path, html in pages.items():
        full = os.path.join(base, (path.strip("/") or "index") + ".html")
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as fh:
            fh.write(html)
    with open(os.path.join(base, "sitemap.xml"), "w", encoding="utf-8") as fh:
        fh.write("<urlset>" + "".join(
            f"<url>\n<loc>{SITE}{p.rstrip('/')}</loc>\n<lastmod>{stamp}</lastmod>\n</url>\n" for p in pages) + "</urlset>")
    return base


class Test(unittest.TestCase):
    def run_pair(self, old, new):
        with tempfile.TemporaryDirectory() as root:
            a, b = release(root, "a", old, OLD), release(root, "b", new, NEW)
            out = os.path.join(root, "changed")
            done = subprocess.run([sys.executable, SCRIPT, b, a, "--changed-out", out], capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stderr)
            with open(os.path.join(b, "sitemap.xml"), encoding="utf-8") as fh:
                xml = fh.read()
            with open(out, encoding="utf-8") as fh:
                changed = fh.read().split()
            with open(os.path.join(b, "sitemap-status.json"), encoding="utf-8") as fh:
                return xml, changed, json.load(fh)

    def test_only_content_counts(self):
        xml, changed, status = self.run_pair(
            {"/": page("home"), "/x": page("x"), "/link": page('<a href="/1">l</a>'), "/meta": page("m"), "/gone": page("g")},
            {"/": page("home", "b"), "/x": page("x2", "b"), "/link": page('<a href="/2">l</a>', "b"),
             "/meta": page("m", "b", "d2"), "/new": page("n", "b")})
        self.assertEqual(changed, [SITE + p for p in ("/x", "/link", "/meta", "/new", "/gone")])
        self.assertEqual((xml.count(OLD), xml.count(NEW)), (1, 4))
        self.assertIn(f"<loc>{SITE}</loc>\n<lastmod>{OLD}", xml)
        self.assertEqual(status, {"total": 5, "changed": 4, "removed": 1, "fullStreak": 0})

    def test_full_change_starts_streak(self):
        _, _, status = self.run_pair({"/x": page("1")}, {"/x": page("2")})
        self.assertEqual(status["fullStreak"], 1)


if __name__ == "__main__":
    unittest.main()
