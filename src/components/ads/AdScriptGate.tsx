"use client";

import { useEffect } from "react";

/**
 * 광고 로더(`adsbygoogle.js`)를 **hydration 뒤에** 실행시키는 신호 (#194).
 *
 * 로더 자체는 `layout.tsx`의 `adBootstrapScript`가 `window.__dstLoadAds`로 들고 있다.
 * 여기서는 그 함수를 부르기만 한다. 이유는 그 상수의 주석 참조 — 자동 광고가 hydration 전에
 * 본문을 고치면 React #418이 난다.
 *
 * effect에서 바로 부르지 않고 한 번 더 미루는 이유: 루트가 커밋된 뒤에도 Suspense 경계
 * 안쪽은 뒤이은 작업으로 hydration 된다. 메인 스레드가 한가해질 때(`requestIdleCallback`)는
 * React가 예약한 그 작업들이 끝난 뒤다. 사파리에는 `requestIdleCallback`이 없어 짧은
 * 타이머로 대신한다.
 *
 * 화면에는 아무것도 그리지 않는다.
 */
const IDLE_TIMEOUT_MS = 1500;
const NO_IDLE_DELAY_MS = 200;

export function AdScriptGate() {
  useEffect(() => {
    const load = () => (window as unknown as { __dstLoadAds?: () => void }).__dstLoadAds?.();
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(load, { timeout: IDLE_TIMEOUT_MS });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(load, NO_IDLE_DELAY_MS);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}
