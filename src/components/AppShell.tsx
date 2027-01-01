"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { CraftingApp } from "./crafting/CraftingApp";
import { FloatingSupportPill } from "./ui/FloatingSupportPill";
import { InstallCard } from "./ui/InstallCard";
import { LegacyPwaNotice } from "./ui/LegacyPwaNotice";
import { NewsDot } from "./ui/NewsDot";
// 개발 전용 진단 오버레이 (#103) — 일반 번들에서 분리
const EnvDiagOverlay = dynamic(
  () => import("./dev/EnvDiagOverlay").then((m) => m.EnvDiagOverlay),
  { ssr: false },
);
import { TabFallback } from "./ui/TabFallback";
import { AdSlot } from "./ads/AdSlot";
import { useSettings } from "@/hooks/use-settings";
import { useScrollLockHeal } from "@/hooks/use-scroll-lock-heal";
import { ANCHOR_AD_SELECTOR } from "@/lib/ad-anchor";
import { useAuth } from "@/hooks/use-auth";
import { markNewsSeen, useUnseenNews } from "@/hooks/use-news";
import { useUrlStateSync } from "@/hooks/use-url-state";
import { t } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type TabId = "crafting" | "cooking" | "cookpot" | "bosses" | "skills" | "skins" | "quests" | "farming" | "console" | "settings";

/**
 * 제작 탭 외 8개는 청크로 분리한다 (#91).
 *
 * 전부 정적 import이던 시절, 홈은 첫 로드에 14청크 3,204KB(원본)를 받았다. 그중
 * 스킨 데이터 + 콘솔 prefab 목록만 1,130KB, scrapbook 스펙 + 요리 데이터가 409KB —
 * 제작 탭만 보는 사용자가 스킨·콘솔·스킬·요리 데이터를 전부 받아서 파싱하고 있었다.
 *
 * `ssr: false` 인 이유: 프리렌더 HTML에는 어차피 제작 탭만 들어간다(`isTabMounted`).
 * 서버에서 렌더해봐야 쓰이지 않는 마크업으로 HTML만 불린다.
 *
 * 제작 탭(`CraftingApp`)은 정적 import로 남긴다 — 기본 탭이라 프리렌더 HTML과 첫
 * 페인트에 반드시 있어야 하고, 쪼개면 첫 화면에 청크 왕복이 하나 더 끼어든다.
 */
// 옵션은 반드시 각 호출부에 객체 리터럴로 둔다 — 공통 상수로 빼면 Turbopack이
// `next/dynamic options must be an object literal` 로 빌드를 막는다. 공통 헬퍼로
// 감싸는 것도 안 된다 (`dynamic` 이 추론한 props가 `never` 로 뭉개진다).
const CookingApp = dynamic(() => import("./cooking/CookingApp").then((m) => m.CookingApp), { ssr: false, loading: () => <TabFallback /> });
const CookpotApp = dynamic(() => import("./cookpot/CookpotApp").then((m) => m.CookpotApp), { ssr: false, loading: () => <TabFallback /> });
const BossesApp = dynamic(() => import("./bosses/BossesApp").then((m) => m.BossesApp), { ssr: false, loading: () => <TabFallback /> });
const SkillSimulatorApp = dynamic(() => import("./skills/SkillSimulatorApp").then((m) => m.SkillSimulatorApp), { ssr: false, loading: () => <TabFallback /> });
const SkinsApp = dynamic(() => import("./skins/SkinsApp").then((m) => m.SkinsApp), { ssr: false, loading: () => <TabFallback /> });
const QuestsApp = dynamic(() => import("./quests/QuestsApp").then((m) => m.QuestsApp), { ssr: false, loading: () => <TabFallback /> });
const FarmingApp = dynamic(() => import("./farming/FarmingApp").then((m) => m.FarmingApp), { ssr: false, loading: () => <TabFallback /> });
const ConsoleApp = dynamic(() => import("./console/ConsoleApp").then((m) => m.ConsoleApp), { ssr: false, loading: () => <TabFallback /> });
const SettingsPage = dynamic(() => import("./settings/SettingsPage").then((m) => m.SettingsPage), { ssr: false, loading: () => <TabFallback /> });

/**
 * 탭 버튼에 포인터가 닿거나 누르는 순간 그 탭 청크를 미리 받아둔다. 클릭 → 렌더
 * 사이의 청크 왕복을 사용자가 체감하지 못하게 하는 용도.
 *
 * `window load` 이후 idle에 전부 미리 받는 방식은 쓰지 않는다 — Ezoic이 `load`
 * 이후에야 광고 파이프라인을 시작하는데(#86·#88), 그 구간에 우리 청크로 대역폭을
 * 밀면 첫 광고가 그만큼 늦어진다. 상호작용 시점 프리페치는 그 경쟁이 없다.
 *
 * webpack이 아래 `import()` 를 위 `dynamic()` 의 것과 같은 청크로 묶으므로 중복 요청은
 * 생기지 않는다.
 */
const TAB_PREFETCH: Partial<Record<TabId, () => Promise<unknown>>> = {
  cooking: () => import("./cooking/CookingApp"),
  cookpot: () => import("./cookpot/CookpotApp"),
  bosses: () => import("./bosses/BossesApp"),
  skills: () => import("./skills/SkillSimulatorApp"),
  skins: () => import("./skins/SkinsApp"),
  quests: () => import("./quests/QuestsApp"),
  farming: () => import("./farming/FarmingApp"),
  console: () => import("./console/ConsoleApp"),
  settings: () => import("./settings/SettingsPage"),
};

const prefetched = new Set<TabId>();
function prefetchTab(id: TabId) {
  if (prefetched.has(id)) return;
  prefetched.add(id);
  TAB_PREFETCH[id]?.().catch(() => prefetched.delete(id));
}

const allTabs: { id: TabId; labelKey: TranslationKey; image?: string; adminOnly?: boolean }[] = [
  { id: "crafting", labelKey: "tab_crafting", image: "/images/category-icons/tools.webp" },
  { id: "cooking", labelKey: "tab_cooking", image: "/images/category-icons/cooking.webp" },
  { id: "cookpot", labelKey: "tab_cookpot", image: "/images/game-items/cookpot.png" },
  { id: "bosses", labelKey: "tab_bosses", image: "/images/game-items/deerclops_eyeball.png" },
  { id: "skills", labelKey: "tab_skills", image: "/images/ui/skill_eye.webp" },
  { id: "skins", labelKey: "tab_skins", image: "/images/skins/axe_heart.png" },
  { id: "quests", labelKey: "tab_quests", image: "/images/game-items/hermitcrab_npc.png" },
  { id: "farming", labelKey: "tab_farming", image: "/images/game-items/farm_hoe.png" },
  { id: "console", labelKey: "tab_console", image: "/images/game-items/papyrus.png" },
  { id: "settings", labelKey: "tab_settings", image: "/images/game-items/gears.png" },
];

/** Read tab from current URL. No `tab` param → crafting (backwards compat). */
function readTabFromUrl(): TabId {
  if (typeof window === "undefined") return "crafting";
  const tab = new URLSearchParams(window.location.search).get("tab");
  if (tab === "cooking" || tab === "cookpot" || tab === "bosses" || tab === "skills" || tab === "skins" || tab === "quests" || tab === "farming" || tab === "console" || tab === "settings") return tab;
  return "crafting";
}

export function AppShell() {
  // 첫 렌더는 서버와 동일한 "crafting", layout effect에서 URL의 tab을 반영한다.
  const [activeTab, setActiveTab] = useState<TabId>("crafting");
  useUrlStateSync(readTabFromUrl, setActiveTab);
  // 시트 없이 남은 스크롤 잠금을 탭 전환·앱 복귀 때 지운다 (#105)
  useScrollLockHeal(activeTab);

  // 한 번이라도 연 탭만 마운트한다 (#91).
  //
  // 예전에는 9개 탭을 전부 마운트하고 비활성 탭을 `hidden`(=display:none)으로만
  // 감췄다. 화면에 안 보일 뿐 DOM·이미지·데이터 비용은 전부 발생한다 — 홈 실측에서
  // 안 보이는 탭이 이미지 1,724KB를 끌어왔고, 프리렌더된 index.html은 391KB였다.
  //
  // 한 번 마운트한 탭은 그대로 유지한다. 탭을 오갈 때 검색어·스크롤·스킬 시뮬레이터
  // 편집 상태가 날아가면 안 되기 때문 — 목적은 "안 연 탭을 미루는 것"이지
  // "떠난 탭을 버리는 것"이 아니다.
  // 갱신은 effect가 아니라 렌더 중에 한다 (React "렌더 중 상태 조정" 패턴). effect로
  // 미루면 `activeTab` 이 layout effect에서 바뀌는 딥링크(`?tab=bosses`) 진입 시
  // 페인트 한 번을 빈 화면으로 흘려보낸다 — `useUrlStateSync` 가 layout effect인 이유와
  // 같은 문제다. 여기서 setState하면 React가 커밋 없이 즉시 다시 렌더한다.
  const [openedTabs, setOpenedTabs] = useState<Set<TabId>>(() => new Set<TabId>(["crafting"]));
  if (!openedTabs.has(activeTab)) {
    setOpenedTabs(new Set(openedTabs).add(activeTab));
  }
  // 새 기능 소식 점 — 설정 탭을 열면 꺼진다 (#249)
  const hasNews = useUnseenNews("tab");
  useEffect(() => {
    if (activeTab === "settings") markNewsSeen("tab");
  }, [activeTab]);
  const isTabMounted = (id: TabId) => openedTabs.has(id);
  const { resolvedLocale, devMenuEnabled } = useSettings();
  const { isAdmin, token } = useAuth();
  const isDev = process.env.NODE_ENV === "development";
  const tabs = allTabs.filter((tab) => !tab.adminOnly || isAdmin || isDev);
  const showDevMenu = (isDev || isAdmin) && devMenuEnabled;
  const [toast, setToast] = useState<string | null>(null);
  const [pendingRecipeId, setPendingRecipeId] = useState<string | null>(null);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);
  // 환경 진단 오버레이 (#103). URL은 hydration 뒤 effect에서 읽는다 (docs/mistakes.md — lazy initializer 함정)
  const [showEnvDiag, setShowEnvDiag] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("diag") === "1") setShowEnvDiag(true);
  }, []);

  // Listen to popstate — sync tab from URL (browser back/forward)
  useEffect(() => {
    const onPopState = () => {
      setActiveTab(readTabFromUrl());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Tab click handler — pushState + setActiveTab
  // Re-tapping active tab navigates to tab home
  const handleTabClick = useCallback((tabId: TabId) => {
    if (tabId === activeTab) {
      window.dispatchEvent(new CustomEvent("dst-tab-go-home"));
      return;
    }
    let url: string;
    if (tabId === "crafting") {
      // Crafting uses no tab param (backwards compat) — clear all params
      url = window.location.pathname;
    } else {
      url = `${window.location.pathname}?tab=${tabId}`;
    }
    window.history.pushState({ _appNav: true }, "", url);
    setActiveTab(tabId);
    window.dispatchEvent(new CustomEvent("dst-tab-switch"));
  }, [activeTab]);

  // Cookpot → Cooking recipe shortcut
  const handleViewRecipe = useCallback((recipeId: string) => {
    // Push a cooking tab URL so back returns to cookpot
    const url = `${window.location.pathname}?tab=cooking`;
    window.history.pushState({ _appNav: true }, "", url);
    setPendingRecipeId(recipeId);
    setActiveTab("cooking");
  }, []);

  const handleClearPendingRecipe = useCallback(() => {
    setPendingRecipeId(null);
  }, []);

  // Boss/Cooking/Skill/Quest → Crafting item shortcut.
  // originTab: 외부 진입 시 DetailPanel에 표시할 "← <label>" 빠른 뒤로 버튼 + 클릭 시 돌아갈 탭
  const [craftingBack, setCraftingBack] = useState<{ tab: TabId; label: string } | null>(null);
  const handleViewCraftingItem = useCallback((itemId: string, origin?: { tab: TabId; label: string }) => {
    const url = `${window.location.pathname}`;
    window.history.pushState({ _appNav: true }, "", url);
    setPendingItemId(itemId);
    setCraftingBack(origin ?? null);
    setActiveTab("crafting");
  }, []);

  const handleClearPendingItem = useCallback(() => {
    setPendingItemId(null);
  }, []);

  const handleExternalBack = useCallback(() => {
    if (!craftingBack) return;
    const target = craftingBack.tab;
    const url = target === "crafting" ? window.location.pathname : `${window.location.pathname}?tab=${target}`;
    window.history.pushState({ _appNav: true }, "", url);
    setCraftingBack(null);
    setActiveTab(target);
  }, [craftingBack]);

  // 사용자가 탭바를 직접 누르거나 brower back으로 crafting을 떠나면 외부 back 라벨 해제
  useEffect(() => {
    if (activeTab !== "crafting" && craftingBack) {
      setCraftingBack(null);
    }
  }, [activeTab, craftingBack]);

  // Crafting → Boss loot search
  const [pendingLootItemId, setPendingLootItemId] = useState<string | null>(null);

  const handleBlueprintClick = useCallback((itemId: string) => {
    const url = `${window.location.pathname}?tab=bosses`;
    window.history.pushState({ _appNav: true }, "", url);
    setPendingLootItemId(itemId);
    setActiveTab("bosses");
  }, []);

  const handleClearPendingLoot = useCallback(() => {
    setPendingLootItemId(null);
  }, []);

  // Quest → Boss detail jump
  const [pendingBossId, setPendingBossId] = useState<string | null>(null);
  const [bossesBack, setBossesBack] = useState<{ tab: TabId; label: string } | null>(null);
  const handleViewBoss = useCallback((bossId: string, origin?: { tab: TabId; label: string }) => {
    const url = `${window.location.pathname}?tab=bosses&boss=${bossId}`;
    window.history.pushState({ _appNav: true }, "", url);
    setPendingBossId(bossId);
    setBossesBack(origin ?? null);
    setActiveTab("bosses");
  }, []);
  const handleClearPendingBoss = useCallback(() => {
    setPendingBossId(null);
  }, []);
  const handleBossesExternalBack = useCallback(() => {
    if (!bossesBack) return;
    const target = bossesBack.tab;
    const url = target === "crafting" ? window.location.pathname : `${window.location.pathname}?tab=${target}`;
    window.history.pushState({ _appNav: true }, "", url);
    setBossesBack(null);
    setActiveTab(target);
  }, [bossesBack]);
  // 사용자가 보스 탭을 떠나면 외부 back 라벨 해제
  useEffect(() => {
    if (activeTab !== "bosses" && bossesBack) {
      setBossesBack(null);
    }
  }, [activeTab, bossesBack]);

  const handleSkillClick = useCallback((skillId: string) => {
    // Extract character from skill ID (e.g., "wilson_alchemy_1" → "wilson")
    const charPrefixes = ["wilson", "willow", "wendy", "woodie", "wathgrithr", "wormwood", "winona", "wortox", "wurt", "walter", "wolfgang", "wx78"];
    // Map internal IDs to display IDs used in skill tree URL
    const charMap: Record<string, string> = { wathgrithr: "wigfrid", wx78: "wx-78" };
    let charId = "";
    for (const prefix of charPrefixes) {
      if (skillId.startsWith(prefix + "_")) {
        charId = charMap[prefix] ?? prefix;
        break;
      }
    }
    if (!charId) return;
    const url = `${window.location.pathname}?tab=skills&char=${charId}`;
    window.history.pushState({ _appNav: true }, "", url);
    setActiveTab("skills");
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, []);

  // Listen for local-only favorites warning
  useEffect(() => {
    const handler = () => {
      setToast(t(resolvedLocale, "favorites_local_warning"));
      setTimeout(() => setToast(null), 3000);
    };
    window.addEventListener("dst-fav-local-warning", handler);
    return () => window.removeEventListener("dst-fav-local-warning", handler);
  }, [resolvedLocale]);

  // Generic toast event listener (used by ShareButton etc.)
  useEffect(() => {
    const handler = (e: Event) => {
      const msg = (e as CustomEvent).detail;
      if (typeof msg === "string") {
        setToast(msg);
        setTimeout(() => setToast(null), 2000);
      }
    };
    window.addEventListener("dst-toast", handler);
    return () => window.removeEventListener("dst-toast", handler);
  }, []);

  // Lock body scroll + iOS Safari keyboard viewport fix.
  // iOS Safari doesn't properly recalculate 100dvh when the virtual keyboard
  // opens/closes, leaving a white gap. Using visualViewport.height directly
  // ensures the layout always matches the actual visible area.
  //
  // #58/#60: 높이는 body가 아니라 앱 루트 컨테이너(fixed)에 건다.
  // body height를 잠그는 방식은 서드파티(광고 동의 메시지 등)가 body에 iframe/div를
  // flow로 삽입하면 앱이 밀려 하단이 잘리고 흰 공간이 생겼다. fixed 컨테이너는
  // body 형제 요소의 영향을 받지 않으므로 구조적으로 면역.
  const shellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    // 문서 높이를 CSS 동적 단위로 잠근다 (px 스냅샷 금지 — #60에서 iOS
    // 흰 공간의 원인이 스냅샷 고정이었음). CMP가 body에 뭘 붙여도
    // scrollHeight가 뷰포트를 넘지 않아 iOS의 문서 스크롤 자체가 안 생긴다.
    root.style.height = "100dvh";
    body.style.height = "100dvh";

    // iOS는 overflow:hidden을 무시하고 문서를 밀 때가 있다 (CMP의 hidden
    // iframe focus 등). 문서 오프셋이 생기면 fixed 요소도 같이 밀려 하단이
    // 노출되므로, 스크롤을 항상 (0,0)으로 되돌린다.
    const pinScroll = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
    };
    window.addEventListener("scroll", pinScroll, { passive: true });

    const vv = window.visualViewport;
    const shell = shellRef.current;
    let cleanupVv = () => {};
    if (vv && shell) {
      let prevHeight = vv.height;
      const syncHeight = () => {
        // 키보드로 인한 대폭 축소일 때만 px로 고정한다. 그 외의 vv 변동
        // (URL바 확장/축소, CMP 스크립트가 유발하는 미세 진동 — #58/#60)은
        // 기본값 100dvh가 브라우저 기준으로 항상 옳으므로 덮어쓰지 않는다.
        // iOS에서 키보드는 innerHeight를 안 바꾸고 vv.height만 줄이므로
        // 그 차이(>150px)로 키보드 여부를 판별할 수 있다.
        const keyboardOpen = window.innerHeight - vv.height > 150;
        // `""` 는 `.app-shell` 클래스 높이(globals.css)로의 복귀다. 루트 높이가 인라인 style
        // 이면 이 한 줄이 높이 선언을 통째로 지워 모든 탭의 스크롤이 죽는다 (#105, #97 회귀).
        shell.style.height = keyboardOpen ? `${vv.height}px` : "";
        if (vv.height > prevHeight) window.scrollTo(0, 0);
        prevHeight = vv.height;
      };
      vv.addEventListener("resize", syncHeight);
      cleanupVv = () => {
        vv.removeEventListener("resize", syncHeight);
        shell.style.height = "";
      };
    }

    return () => {
      cleanupVv();
      window.removeEventListener("scroll", pinScroll);
      root.style.overflow = "";
      root.style.height = "";
      body.style.overflow = "";
      body.style.height = "";
    };
  }, []);

  /**
   * 앵커(하단 고정) 광고 높이를 `--ad-anchor-h` 로 노출한다 (#97).
   *
   * 광고망의 앵커는 `position: fixed` 로 화면 아래에 겹쳐 뜬다. 이 앱의 루트도
   * `fixed inset-x-0 top-0` 라 둘이 겹치면 앵커가 마지막 카드 줄을 그대로 덮는다
   * (Ezoic 시절 beta 실측: 앵커 91px가 목록 끝을 가렸다). 그래서 실제 앵커 엘리먼트의
   * 높이를 직접 재서 루트 높이에서 뺀다 — 눈에 보이는 것을 기준으로 삼는 편이 어긋나지 않는다.
   *
   * 앵커는 페이지 로드 한참 뒤에야 붙고 규격도 바뀌므로, 등장은 `MutationObserver` 로,
   * 이후 높이 변화는 `ResizeObserver` 로 쫓는다. 폴링은 쓰지 않는다 —
   * `getBoundingClientRect` 를 주기적으로 부르면 강제 레이아웃이 걸린다.
   * AdSense 앵커(#134)는 `data-anchor-status` 를 가진 `<ins>` 다 (`src/lib/ad-anchor.ts`).
   */
  useEffect(() => {
    const root = document.documentElement;
    // 앵커 후보. **`querySelector` 로 첫 번째를 집으면 안 된다** — 접힌(dismissed) 앵커는
    // 높이 0으로 남는다. 실제로 자리를 차지하는 건 `position: fixed` 이면서 높이가 있는
    // 쪽이므로 후보를 전부 훑는다. 후보 목록은 `src/lib/ad-anchor.ts` 에서 진단 오버레이와
    // 공유한다 (#105).
    const CANDS = ANCHOR_AD_SELECTOR;
    let ro: ResizeObserver | undefined;
    let watched: Element | null = null;

    const setH = (px: number) => {
      root.style.setProperty("--ad-anchor-h", px > 0 ? `${Math.round(px)}px` : "0px");
    };

    const pick = (): Element | null =>
      [...document.querySelectorAll(CANDS)].find(
        (e) => getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().height > 0,
      ) ?? null;

    const sync = () => {
      const el = pick();
      if (el !== watched) {
        ro?.disconnect();
        ro = undefined;
        watched = el;
        if (el) {
          ro = new ResizeObserver(() => setH(el.getBoundingClientRect().height));
          ro.observe(el);
        }
      }
      setH(el ? el.getBoundingClientRect().height : 0);
    };

    sync();
    const mo = new MutationObserver(sync);
    // `body` 가 아니라 `documentElement` 를 본다 — 광고망이 앵커를 `<html>` 직계 자식으로
    // 붙이는 경우가 있어 body 관찰로는 등장을 놓친다 (#105 실측).
    mo.observe(document.documentElement, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      ro?.disconnect();
      root.style.removeProperty("--ad-anchor-h");
    };
  }, []);

  return (
    <div
      ref={shellRef}
      // 높이는 `.app-shell`(globals.css) 클래스가 준다: `calc(100dvh - var(--ad-anchor-h))`.
      // 앵커(하단 고정) 광고가 뜬 만큼 앱 높이를 줄이는 값이다 (#97) — 앵커는 `fixed` 로
      // 겹쳐 뜨고 이 루트도 `fixed` 라 안 빼면 마지막 줄이 가려진다.
      // `--ad-anchor-h` 는 위 effect가 실제 앵커 높이로 채운다.
      // **인라인 style 로 옮기지 말 것** (#105): 위 vv 핸들러가 키보드가 닫힐 때
      // `style.height = ""` 로 지우는데, 인라인이면 그게 높이 선언 자체를 지워 앱이
      // 콘텐츠 높이로 늘어나고 모든 탭의 스크롤이 죽는다.
      className="app-shell fixed inset-x-0 top-0 flex flex-col bg-background text-foreground overflow-hidden"
    >
      {/* Status bar cover — sits above overlays so status bar area never dims */}
      <div
        className="fixed top-0 inset-x-0 bg-background z-[60]"
        style={{ height: "env(safe-area-inset-top, 0px)" }}
      />
      {/* Tab bar */}
      <div
        className="flex items-center justify-between gap-4 border-b border-border bg-background shrink-0 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-3"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <BetaTabIndicator />
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              onPointerEnter={() => prefetchTab(tab.id)}
              onPointerDown={() => prefetchTab(tab.id)}
              onFocus={() => prefetchTab(tab.id)}
              className={cn(
                "shrink-0 flex items-center justify-center gap-1 px-0 py-2 text-xs font-medium transition-colors relative touch-manipulation",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground/80"
              )}
            >
              {tab.image ? (
                <Image
                  src={tab.image}
                  alt=""
                  width={16}
                  height={16}
                  className={cn("size-4", !isActive && "opacity-50")}
                />
              ) : null}
              <span className="whitespace-nowrap">{t(resolvedLocale, tab.labelKey)}</span>
              {tab.id === "settings" && hasNews && (
                <NewsDot label={t(resolvedLocale, "news_unseen")} className="absolute top-1.5 -right-1.5" />
              )}
              {isActive && (
                <span className="absolute bottom-0 inset-x-0 h-0.5 bg-foreground rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content — 데스크탑에서는 좌우에 광고 레일이 붙는다 (#75).
          레일은 컨텐츠와 나란한 flex 아이템이라 본문을 가리지 않는다. 세로 소재가
          뷰포트보다 길어지는 경우가 있어(Ezoic 시절 실측 1068px vs 뷰포트 772px)
          `max-h-full overflow-y-auto`로 레일 안에서 높이를 흡수한다 — 잘라내면 광고
          정책 위반이라 스크롤로 접근 가능하게 둔다.
          1500px 미만에서는 아예 렌더하지 않는다 (그리드 896 + 좌우 352).
          넓은 화면에서는 컨텐츠 폭을 1024로 묶고 전체를 가운데 정렬한다 — 안 그러면
          컨텐츠가 flex-1로 늘어나 레일만 화면 양 끝으로 밀려나고 사이가 텅 빈다
          (QHD 2560에서 좌우 500px씩 공백). */}
      <div className="flex-1 min-h-0 flex justify-center overflow-hidden">
        <AdSlot variant="rail-left" className="hidden min-[1500px]:flex items-start self-stretch max-h-full overflow-y-auto overscroll-contain" />
        <div className="flex-1 min-w-0 max-w-[1024px] h-full overflow-hidden">
        <div data-tab-root="crafting" className={activeTab === "crafting" ? "h-full" : "hidden"}>
          <CraftingApp pendingItemId={pendingItemId} onClearPendingItem={handleClearPendingItem} onBlueprintClick={handleBlueprintClick} onSkillClick={handleSkillClick} externalBackLabel={craftingBack?.label ?? null} onExternalBack={craftingBack ? handleExternalBack : undefined} onPanelClose={() => setCraftingBack(null)} />
        </div>
        {isTabMounted("cooking") && (
        <div data-tab-root="cooking" className={activeTab === "cooking" ? "h-full" : "hidden"}>
          <CookingApp pendingRecipeId={pendingRecipeId} onClearPendingRecipe={handleClearPendingRecipe} onViewCraftingItem={handleViewCraftingItem} />
        </div>
        )}
        {isTabMounted("cookpot") && (
        <div data-tab-root="cookpot" className={activeTab === "cookpot" ? "h-full" : "hidden"}>
          <CookpotApp onViewRecipe={handleViewRecipe} />
        </div>
        )}
        {isTabMounted("bosses") && (
        <div data-tab-root="bosses" className={activeTab === "bosses" ? "h-full" : "hidden"}>
          <BossesApp onViewCraftingItem={handleViewCraftingItem} pendingLootItemId={pendingLootItemId} onClearPendingLoot={handleClearPendingLoot} pendingBossId={pendingBossId} onClearPendingBoss={handleClearPendingBoss} externalBackLabel={bossesBack?.label ?? null} onExternalBack={bossesBack ? handleBossesExternalBack : undefined} onPanelClose={() => setBossesBack(null)} />
        </div>
        )}
        {isTabMounted("skills") && (
        <div data-tab-root="skills" className={activeTab === "skills" ? "h-full" : "hidden"}>
          <SkillSimulatorApp onViewCraftingItem={handleViewCraftingItem} />
        </div>
        )}
        {isTabMounted("skins") && (
        <div data-tab-root="skins" className={activeTab === "skins" ? "h-full" : "hidden"}>
          <SkinsApp />
        </div>
        )}
        {isTabMounted("quests") && (
        <div data-tab-root="quests" className={activeTab === "quests" ? "h-full" : "hidden"}>
          <QuestsApp onViewCraftingItem={(id) => handleViewCraftingItem(id, { tab: "quests", label: t(resolvedLocale, "tab_quests") })} onViewBoss={(id) => handleViewBoss(id, { tab: "quests", label: t(resolvedLocale, "tab_quests") })} />
        </div>
        )}
        {isTabMounted("farming") && (
        <div data-tab-root="farming" className={activeTab === "farming" ? "h-full" : "hidden"}>
          <FarmingApp />
        </div>
        )}
        {isTabMounted("console") && (
        <div data-tab-root="console" className={activeTab === "console" ? "h-full" : "hidden"}>
          <ConsoleApp />
        </div>
        )}
        {isTabMounted("settings") && (
        <div data-tab-root="settings" className={activeTab === "settings" ? "h-full" : "hidden"}>
          <SettingsPage />
        </div>
        )}
        </div>
        <AdSlot variant="rail-right" className="hidden min-[1500px]:flex items-start self-stretch max-h-full overflow-y-auto overscroll-contain" />
      </div>


      {/* Floating ko-fi pill — docks into Footer when Footer is in view */}
      <FloatingSupportPill />

      {/* legacy PWA 설치본(하단 흰 띠) 재설치 안내 — 해당 설치본에서만 표시 (#61) */}
      <LegacyPwaNotice />

      {/* 다시 온 사람에게 앱 설치 안내 (#248) */}
      <InstallCard />

      {/* 환경 진단 오버레이 — DevMenu 또는 ?diag=1 (#103) */}
      {showEnvDiag && <EnvDiagOverlay onClose={() => setShowEnvDiag(false)} />}

      {/* Dev menu */}
      {showDevMenu && (
        <DevMenu
          onToggleEnvDiag={() => setShowEnvDiag((v) => !v)}
          token={token}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed inset-x-0 flex justify-center z-50 pointer-events-none"
          // 하단 앵커 광고 위로 (#195) — 4rem 은 기존 `bottom-16`.
          style={{ bottom: "calc(var(--ad-anchor-h, 0px) + 4rem)" }}
        >
          <div className="bg-foreground text-background text-xs font-medium px-4 py-2 rounded-full shadow-lg animate-in fade-in duration-200">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dev-only floating menu (stripped from production builds)
// ---------------------------------------------------------------------------

/**
 * Inline BETA pill rendered as the first element in the tab bar (left of "제작").
 * Pure label — not interactive. Sticks to the left during horizontal scroll
 * via `sticky left-0` so it remains visible regardless of tab bar scroll.
 */
function BetaTabIndicator() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hostname.startsWith("beta.")) setShow(true);
  }, []);
  if (!show) return null;
  return (
    <span
      className="sticky left-0 z-10 shrink-0 inline-flex items-center px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-widest shadow-sm"
      style={{ textShadow: "0 1px 1px rgba(0,0,0,0.3)" }}
      aria-label="Beta site"
    >
      BETA
    </span>
  );
}

function DevMenu({
  onToggleEnvDiag,
  token,
}: {
  onToggleEnvDiag: () => void;
  token: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 12, y: 80 }); // bottom-right offset
  const ref = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);
  const dragging = useRef(false);
  const dragStart = useRef({ px: 0, py: 0, sx: 0, sy: 0 });

  useEffect(() => {
    if (!open) return;
    const handler = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    pressed.current = true;
    dragging.current = false;
    dragStart.current = { px: e.clientX, py: e.clientY, sx: pos.x, sy: pos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [pos]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!pressed.current) return;
    const dx = e.clientX - dragStart.current.px;
    const dy = e.clientY - dragStart.current.py;
    if (!dragging.current && Math.abs(dx) + Math.abs(dy) < 5) return;
    dragging.current = true;
    setPos({
      x: Math.max(0, Math.min(window.innerWidth - 40, dragStart.current.sx - dx)),
      y: Math.max(0, Math.min(window.innerHeight - 40, dragStart.current.sy - dy)),
    });
  }, []);

  const onPointerUp = useCallback(() => {
    pressed.current = false;
    if (!dragging.current) return;
    setTimeout(() => { dragging.current = false; }, 0);
  }, []);

  const handleClick = useCallback(() => {
    if (dragging.current) return;
    setOpen((v) => !v);
  }, []);

  const items = [
    { label: "환경 진단 오버레이 (뷰포트·safe-area 눈금)", action: onToggleEnvDiag },
    { label: "스킬 아이콘 목록", action: () => window.open("/skill-icons", "_blank") },
    { label: "블루프린트 아이템", action: () => window.open("/blueprints", "_blank") },
    { label: "보스 전리품", action: () => window.open("/bosses", "_blank") },
    { label: "스탯 디자인 비교", action: () => window.open("/dev/stat-designs", "_blank") },
    { label: "플립보드 미리보기", action: () => window.open("/flip-board", "_blank") },
    { label: "아이템 스탯 리뷰", action: () => window.open("/item-stats", "_blank") },
    { label: "게임 아이템 DB (1028)", action: () => window.open("/dev/item-database", "_blank") },
    { label: "인기 조합 패널 비교", action: () => window.open("/dev/combo-panel", "_blank") },
    {
      label: (typeof window !== "undefined" && localStorage.getItem("dst:dev-show-all-circuit-effects") === "1")
        ? "현황: 모든 문구 표시 OFF (토글)"
        : "현황: 모든 문구 표시 ON (토글)",
      action: () => {
        const cur = localStorage.getItem("dst:dev-show-all-circuit-effects") === "1";
        if (cur) localStorage.removeItem("dst:dev-show-all-circuit-effects");
        else localStorage.setItem("dst:dev-show-all-circuit-effects", "1");
        location.reload();
      },
    },
    {
      label: "통계 전체 → 클립보드",
      action: async () => {
        try {
          const url = process.env.NEXT_PUBLIC_ANALYTICS_WORKER_URL ?? "";
          if (!url) { alert("ANALYTICS_WORKER_URL 미설정"); return; }
          const res = await fetch(`${url}/stats?days=365`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          const data = await res.json();
          await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
          alert("클립보드에 복사됨 ✓");
        } catch (e: any) {
          alert(`실패: ${e.message}`);
        }
      },
    },
  ];

  return (
    <div ref={ref} className="fixed z-[60]" style={{ right: pos.x, bottom: pos.y }}>
      {open && (
        <div className="absolute bottom-10 right-0 mb-1 min-w-[160px] rounded-lg border border-border bg-popover shadow-xl py-1 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground tracking-wider">개발자 메뉴</div>
          {items.map((item) => (
            <button
              key={item.label}
              onClick={() => { item.action(); setOpen(false); }}
              className={cn(
                "w-full text-left px-3 py-2 text-xs transition-colors",
                "highlight" in item && item.highlight
                  ? "text-amber-600 dark:text-amber-400 font-semibold hover:bg-amber-500/10"
                  : "text-popover-foreground hover:bg-accent/50",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      <button
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onClick={handleClick}
        className={cn(
          "size-9 rounded-full flex items-center justify-center shadow-lg transition-all touch-none select-none bg-white border-2 border-black",
          open && "ring-2 ring-primary"
        )}
      >
        <img src="/images/game-items/hammer.png" alt="Dev" className="size-7" draggable={false} loading="lazy" />
      </button>
    </div>
  );
}
