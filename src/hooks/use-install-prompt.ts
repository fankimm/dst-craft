"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { dayOf } from "@/lib/trainer-daily";
import {
  countShown, countVisit, isCardDue, isInAppBrowser, isIosDevice, parseInstallCard,
  type InstallCardState,
} from "@/lib/install-card";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * `beforeinstallprompt`는 페이지를 연 직후 한 번만 온다. 설정 탭은 지연 로딩이라 그때 듣고
 * 있지 않았고, 그래서 '설치' 버튼 대신 일반 안내가 나왔다 (#248). 모듈이 평가될 때부터 듣고
 * 이벤트를 보관한다 — AppShell이 정적으로 import하는 `InstallCard`가 이 모듈을 끌어온다.
 */
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

const STORAGE_KEY = "dst:install-card";
const todayKey = () => dayOf(new Date());

function load(): InstallCardState {
  try { return parseInstallCard(localStorage.getItem(STORAGE_KEY)); } catch { return parseInstallCard(null); }
}
function save(s: InstallCardState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* private mode 등 */ }
}

export const markInstallCardDone = () => save({ ...load(), done: true });
export const markInstallCardShown = () => save(countShown(load(), todayKey()));

/** 오늘 방문을 세고, 카드를 보일 차례인지 돌려준다. 같은 날 여러 번 불러도 결과가 같다. */
export function visitAndCheckCard(): boolean {
  const today = todayKey();
  const s = countVisit(load(), today);
  save(s);
  return isCardDue(s, today);
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    // 우리 카드가 나올 차례일 때만 브라우저의 기본 안내를 막는다 — 둘이 겹치지 않게,
    // 카드가 안 나오는 사람(첫 방문 등)에게서 기본 안내까지 빼앗지는 않게.
    if (visitAndCheckCard()) e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    markInstallCardDone();
    emit();
  });
}

/** 앱 설치 상태와 설치 실행 — 설정 탭과 설치 카드가 같이 쓴다. */
export function useInstallPrompt() {
  const prompt = useSyncExternalStore(subscribe, () => deferred, () => null);
  // 서버 HTML·첫 렌더는 "설치됨"으로 둔다 — 설치한 사람에게 안내가 번쩍이지 않게
  const [env, setEnv] = useState({ isPwa: true, isIos: false, inApp: false });

  useEffect(() => {
    const ua = navigator.userAgent;
    setEnv({
      isPwa:
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
      isIos: isIosDevice(ua, navigator.maxTouchPoints),
      inApp: isInAppBrowser(ua),
    });
  }, []);

  /** 설치 창을 띄운다. 설치했으면 true. 한 이벤트는 한 번만 쓸 수 있어 바로 비운다. */
  const install = useCallback(async (): Promise<boolean> => {
    const ev = deferred;
    if (!ev) return false;
    deferred = null;
    let accepted = false;
    try {
      await ev.prompt();
      accepted = (await ev.userChoice).outcome === "accepted";
    } catch { /* 브라우저가 거절 — 일반 안내로 돌아간다 */ }
    if (accepted) {
      markInstallCardDone();
      setEnv((v) => ({ ...v, isPwa: true }));
    }
    emit();
    return accepted;
  }, []);

  return { ...env, canPrompt: prompt !== null, install };
}
