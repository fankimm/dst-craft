import { describe, expect, test } from "bun:test";
import { checkRateLimit } from "./rate-limit";

describe("checkRateLimit", () => {
  test("max번까지는 통과, 그 뒤는 차단", () => {
    const key = `t:${Math.random()}`;
    for (let i = 0; i < 3; i++) expect(checkRateLimit(key, 3, 60)).toBe(false);
    expect(checkRateLimit(key, 3, 60)).toBe(true);
    expect(checkRateLimit(key, 3, 60)).toBe(true);
  });

  test("키가 다르면 따로 센다 — 하루 상한(#220)은 날짜·IP가 키에 들어간다", () => {
    const r = Math.random();
    expect(checkRateLimit(`pvh:2026-12-15:${r}`, 1, 86400)).toBe(false);
    expect(checkRateLimit(`pvh:2026-12-15:${r}`, 1, 86400)).toBe(true);
    expect(checkRateLimit(`pvh:2026-12-16:${r}`, 1, 86400)).toBe(false);
    expect(checkRateLimit(`pvh:2026-12-15:other${r}`, 1, 86400)).toBe(false);
  });
});
