"""search-landings.py 판정 테스트 — python3 scripts/search-landings.test.py"""
import gzip
import importlib.util
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "search-landings.py")
spec = importlib.util.spec_from_file_location("sl", SCRIPT)
sl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sl)

UA = "Mozilla/5.0 (Windows NT 10.0) Chrome/159.0.0.0 Safari/537.36"


def line(day, target, ref="-", ua=UA, method="GET", status=200, hms="12:00:00"):
    return f'203.0.113.9 - - [{day}/Dec/2026:{hms} +0900] "{method} {target} HTTP/1.1" {status} 10 "{ref}" "{ua}"\n'


class Landings(unittest.TestCase):
    def run_logs(self, *files, args=()):
        with tempfile.TemporaryDirectory() as d:
            paths = []
            for i, rows in enumerate(files):
                p = os.path.join(d, f"access.log.{i}" + (".gz" if i else ""))
                with (gzip.open if i else open)(p, "wt", encoding="utf-8") as fh:
                    fh.writelines(rows)
                paths.append(p)
            return subprocess.run([sys.executable, SCRIPT, "--days", "1", "--end", "2026-12-20", *args, "--logs", *paths],
                                  capture_output=True, text=True)

    def test_counts_only_human_search_pages(self):
        g = "https://www.google.com/"
        r = self.run_logs([
            "Mac-mini newsyslog[1]: logfile turned over\n",
            line(19, "/", hms="00:00:01"),
            line(20, "/ko/item/spear?srsltid=x", g),
            line(20, "/ko/item/spear.html", "https://m.search.naver.com/search?q=secret"),
            line(20, "/images/a.png", g),
            line(20, "/sw.js", g),
            line(20, "/api/x", g),
            line(20, "/item/spear", g, ua="Googlebot/2.1"),
            line(20, "/wp-login", g, status=404),
            line(20, "/item/spear", g, method="HEAD"),
            line(20, "/item/spear", "https://www.dstcraft.com/?from=google"),
            line(20, "/item/spear", "https://google.evil.com/"),
        ])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn("검색에서 들어온 첫 화면 2건", r.stdout)
        self.assertIn("| ko item/* | 2 | 0 |", r.stdout)
        self.assertIn("| /ko/item/spear | 2 | 0 |", r.stdout)
        for leak in ("203.0.113.9", "secret", "Mozilla"):
            self.assertNotIn(leak, r.stdout)

    def test_ai_by_utm_and_bots(self):
        r = self.run_logs([line(19, "/", hms="00:00:01"), line(20, "/", "https://www.bing.com/")], [
            line(20, "/skill-tree/wolfgang?utm_source=chatgpt.com"),
            line(20, "/farming", "https://chatgpt.com/"),
            line(20, "/farming", ua="Mozilla/5.0; compatible; ChatGPT-User/1.0"),
            line(20, "/images/a.png", ua="ChatGPT-User/1.0"),
        ])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn("AI에서 들어온 첫 화면 2건", r.stdout)
        self.assertIn("| ChatGPT-User | 1 | 0 |", r.stdout)

    def test_zero_and_uncovered_are_loud(self):
        r = self.run_logs([line(19, "/", hms="00:00:01"), line(20, "/")])
        self.assertEqual(r.returncode, 1)
        self.assertIn("0건", r.stdout)
        r = self.run_logs([line(20, "/", "https://www.google.com/")])
        self.assertEqual(r.returncode, 2)
        self.assertIn("덮지 못한다", r.stdout)

    def test_bot_pattern_comes_from_api(self):
        self.assertIn("meta-webindexer", sl.load_bot_pattern(os.path.dirname(HERE)))


if __name__ == "__main__":
    unittest.main()
