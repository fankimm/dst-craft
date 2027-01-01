"use client";

import { useSyncExternalStore } from "react";
import { markSeen, newsOf, parseNewsSeen, type NewsSeen } from "@/lib/news";
import { APP_VERSION } from "@/lib/version";

const STORAGE_KEY = "dst:news-seen";
const CURRENT = newsOf(APP_VERSION);

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

function load(): NewsSeen {
  try { return parseNewsSeen(localStorage.getItem(STORAGE_KEY), CURRENT); } catch { return parseNewsSeen(null, CURRENT); }
}
function save(s: NewsSeen) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* private mode 등 */ }
}

function subscribe(fn: () => void) {
  // 처음 온 사람의 기준점을 남긴다 — 다음 소식부터 점이 뜬다
  save(load());
  listeners.add(fn);
  // 릴리즈 노트에서 뒤로 오면 bfcache로 되살아난 화면이라 다시 읽어야 한다. storage는 다른 탭
  window.addEventListener("pageshow", fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("pageshow", fn);
    window.removeEventListener("storage", fn);
  };
}

export function markNewsSeen(where: "tab" | "page") {
  save(markSeen(load(), where, CURRENT));
  emit();
}

/** 아직 안 본 새 소식이 있는가 (`src/lib/news.ts`). 서버 HTML·첫 렌더는 false. */
export function useUnseenNews(where: "tab" | "page"): boolean {
  return useSyncExternalStore(subscribe, () => load()[where] !== CURRENT, () => false);
}
